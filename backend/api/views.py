from datetime import date
from decimal import Decimal, InvalidOperation
from math import sqrt

from django.contrib.auth import authenticate, login as auth_login, logout as auth_logout
from django.db.models import Sum
from django.middleware.csrf import get_token
from django.utils.decorators import method_decorator
from django.utils import timezone
from django.views.decorators.csrf import csrf_protect
from rest_framework import generics, status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Budget, SavingsGoal, Transaction, UserPreferences
from .serializers import (
    BudgetSerializer,
    ExpensePredictionRequestSerializer,
    LoginSerializer,
    SignupSerializer,
    SavingsGoalSerializer,
    SupportRequestSerializer,
    TransactionSerializer,
    UserPreferencesSerializer,
    UserSerializer,
)


class CsrfTokenView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def get(self, request):
        return Response({'csrfToken': get_token(request)})


@method_decorator(csrf_protect, name='dispatch')
class SignupView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = SignupSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        auth_login(request, user)
        return Response({
            'user': UserSerializer(user).data,
            'csrfToken': get_token(request),
        }, status=status.HTTP_201_CREATED)


@method_decorator(csrf_protect, name='dispatch')
class LoginView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = authenticate(
            request,
            username=serializer.validated_data['email'],
            password=serializer.validated_data['password'],
        )
        if user is None:
            return Response({'detail': 'Email or password is incorrect.'}, status=status.HTTP_400_BAD_REQUEST)
        auth_login(request, user)
        return Response({
            'user': UserSerializer(user).data,
            'csrfToken': get_token(request),
        })


class LogoutView(APIView):
    def post(self, request):
        auth_logout(request)
        return Response(status=status.HTTP_204_NO_CONTENT)


class CurrentUserView(APIView):
    def get(self, request):
        return Response(UserSerializer(request.user).data)

    def patch(self, request):
        serializer = UserSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class TransactionsViewSet(viewsets.ModelViewSet):
    serializer_class = TransactionSerializer

    def get_queryset(self):
        return Transaction.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class BudgetsViewSet(viewsets.ModelViewSet):
    serializer_class = BudgetSerializer

    def get_queryset(self):
        return Budget.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def perform_update(self, serializer):
        serializer.save(user=self.request.user)


class SavingsGoalsViewSet(viewsets.ModelViewSet):
    serializer_class = SavingsGoalSerializer

    def get_queryset(self):
        return SavingsGoal.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=True, methods=['post'], url_path='contributions')
    def contribute(self, request, pk=None):
        goal = self.get_object()
        try:
            amount = Decimal(str(request.data.get('amount')))
        except (InvalidOperation, TypeError, ValueError):
            raise ValidationError({'amount': 'Enter a valid contribution amount.'})
        if not amount.is_finite() or amount <= 0:
            raise ValidationError({'amount': 'Contribution must be greater than zero.'})
        goal.current_amount += amount
        goal.save(update_fields=['current_amount', 'updated_at'])
        return Response(self.get_serializer(goal).data)


class PreferencesView(APIView):
    def get(self, request):
        preferences, _ = UserPreferences.objects.get_or_create(user=request.user)
        return Response(UserPreferencesSerializer(preferences).data)

    def patch(self, request):
        preferences, _ = UserPreferences.objects.get_or_create(user=request.user)
        serializer = UserPreferencesSerializer(preferences, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class SupportRequestView(generics.CreateAPIView):
    serializer_class = SupportRequestSerializer

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class AnalyticsSummaryView(APIView):
    def get(self, request):
        today = timezone.localdate()
        start_value = request.query_params.get('start_date')
        end_value = request.query_params.get('end_date')
        start = self._parse_date(start_value, 'start_date') if start_value else today.replace(day=1)
        end = self._parse_date(end_value, 'end_date') if end_value else today
        if start > end:
            raise ValidationError({'start_date': 'Start date must be on or before end date.'})

        transactions = Transaction.objects.filter(user=request.user, date__range=(start, end))
        income = transactions.filter(type=Transaction.TransactionType.INCOME).aggregate(total=Sum('amount'))['total'] or 0
        expenses = transactions.filter(type=Transaction.TransactionType.EXPENSE).aggregate(total=Sum('amount'))['total'] or 0

        months = {}
        cursor = start.replace(day=1)
        last_month = end.replace(day=1)
        while cursor <= last_month:
            key = cursor.strftime('%Y-%m')
            months[key] = {'month': key, 'income': 0, 'expense': 0}
            cursor = self._next_month(cursor)

        for item in transactions.values('date', 'type').annotate(total=Sum('amount')):
            key = item['date'].strftime('%Y-%m')
            field = 'income' if item['type'] == Transaction.TransactionType.INCOME else 'expense'
            months[key][field] += item['total']

        categories = transactions.filter(type=Transaction.TransactionType.EXPENSE).values('category').annotate(
            amount=Sum('amount'),
        ).order_by('-amount')

        return Response({
            'range': {'start_date': start, 'end_date': end},
            'totals': {
                'income': income,
                'expenses': expenses,
                'net_savings': income - expenses,
                'savings_rate': round(float((income - expenses) / income) * 100, 1) if income else 0,
            },
            'monthly': list(months.values()),
            'categories': list(categories),
        })

    @staticmethod
    def _parse_date(value, field):
        try:
            parsed = date.fromisoformat(value) if value else None
        except ValueError:
            parsed = None
        if parsed is None:
            raise ValidationError({field: 'Use an ISO date in YYYY-MM-DD format.'})
        return parsed

    @staticmethod
    def _next_month(value):
        year = value.year + (1 if value.month == 12 else 0)
        month = 1 if value.month == 12 else value.month + 1
        return date(year, month, 1)


class ExpensePredictionView(APIView):
    def post(self, request):
        serializer = ExpensePredictionRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        history = data['history'][-6:]
        totals = [float(item['total_expenses']) for item in history]
        count = len(totals)
        x_mean = (count - 1) / 2
        y_mean = sum(totals) / count
        denominator = sum((index - x_mean) ** 2 for index in range(count))
        slope = (
            sum((index - x_mean) * (value - y_mean) for index, value in enumerate(totals)) / denominator
            if denominator else 0
        )
        intercept = y_mean - slope * x_mean
        residuals = [value - (intercept + slope * index) for index, value in enumerate(totals)]
        spread = sqrt(sum(residual ** 2 for residual in residuals) / max(1, count - 2))
        recent_level = sum(totals[-3:]) / min(3, count)

        predictions = []
        category_totals = {}
        category_histories = [item.get('by_category', {}) for item in history[-3:]]
        for month_categories in category_histories:
            for category, amount in month_categories.items():
                category_totals[category] = category_totals.get(category, 0) + float(amount)
        category_predictions = [
            {
                'category': category,
                'amount': round(total / len(category_histories) / 100) * 100,
            }
            for category, total in sorted(category_totals.items(), key=lambda item: item[1], reverse=True)
        ]
        year, month = map(int, data['start_month'].split('-'))
        for offset in range(data['horizon']):
            month_index = year * 12 + month - 1 + offset
            forecast_year, forecast_month = divmod(month_index, 12)
            forecast_month += 1
            estimate = max(0, round((recent_level + slope * 0.5 * (offset + 2)) / 100) * 100)
            margin = spread * (1 + 0.2 * offset)
            predictions.append({
                'month': f'{forecast_year:04d}-{forecast_month:02d}',
                'amount': estimate,
                'lower': max(0, round((estimate - margin) / 100) * 100),
                'upper': round((estimate + margin) / 100) * 100,
            })

        return Response({
            'model': {'name': 'linear-trend-baseline', 'version': '1'},
            'predictions': predictions,
            'category_predictions': category_predictions,
            'insights': [],
        })
