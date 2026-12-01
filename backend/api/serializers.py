from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.db.models import Sum
from django.utils import timezone
from rest_framework import serializers

from .models import Budget, SavingsGoal, SupportRequest, Transaction, UserPreferences


User = get_user_model()


def make_initials(name):
    return ''.join(part[0] for part in name.split()[:2]).upper()


class UserSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source='first_name')
    initials = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'name', 'email', 'initials']
        read_only_fields = ['id', 'initials']

    def get_initials(self, obj):
        return make_initials(obj.first_name or obj.email)

    def update(self, instance, validated_data):
        instance.first_name = validated_data.get('first_name', instance.first_name).strip()
        email = validated_data.get('email', instance.email).strip().lower()
        if User.objects.exclude(pk=instance.pk).filter(email__iexact=email).exists():
            raise serializers.ValidationError({'email': 'An account with this email already exists.'})
        instance.email = email
        instance.username = email
        instance.save(update_fields=['first_name', 'email', 'username'])
        return instance


class SignupSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=150, trim_whitespace=True)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)

    def validate_email(self, value):
        normalized = value.strip().lower()
        if User.objects.filter(email__iexact=normalized).exists():
            raise serializers.ValidationError('An account with this email already exists.')
        return normalized

    def validate(self, attrs):
        candidate = User(username=attrs['email'], email=attrs['email'], first_name=attrs['name'])
        validate_password(attrs['password'], user=candidate)
        return attrs

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['email'],
            email=validated_data['email'],
            first_name=validated_data['name'],
            password=validated_data['password'],
        )
        UserPreferences.objects.create(user=user)
        return user


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)

    def validate_email(self, value):
        return value.strip().lower()


class TransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Transaction
        fields = ['id', 'title', 'category', 'date', 'amount', 'type', 'method', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']


class BudgetSerializer(serializers.ModelSerializer):
    limit = serializers.DecimalField(source='limit_amount', max_digits=12, decimal_places=2)
    spent = serializers.SerializerMethodField()
    remaining = serializers.SerializerMethodField()
    percent = serializers.SerializerMethodField()

    class Meta:
        model = Budget
        fields = ['id', 'category', 'limit', 'spent', 'remaining', 'percent', 'created_at', 'updated_at']
        read_only_fields = ['id', 'spent', 'remaining', 'percent', 'created_at', 'updated_at']

    def validate_category(self, value):
        user = self.context['request'].user
        existing = Budget.objects.filter(user=user, category__iexact=value)
        if self.instance:
            existing = existing.exclude(pk=self.instance.pk)
        if existing.exists():
            raise serializers.ValidationError('A budget for this category already exists.')
        return value

    def _spent(self, obj):
        today = timezone.localdate()
        start = today.replace(day=1)
        total = Transaction.objects.filter(
            user=obj.user,
            type=Transaction.TransactionType.EXPENSE,
            category__iexact=obj.category,
            date__gte=start,
            date__lte=today,
        ).aggregate(total=Sum('amount'))['total']
        return total or 0

    def get_spent(self, obj):
        return self._spent(obj)

    def get_remaining(self, obj):
        return max(obj.limit_amount - self._spent(obj), 0)

    def get_percent(self, obj):
        if obj.limit_amount <= 0:
            return 0
        return round(float(self._spent(obj) / obj.limit_amount) * 100)


class SavingsGoalSerializer(serializers.ModelSerializer):
    current = serializers.DecimalField(source='current_amount', max_digits=12, decimal_places=2, required=False)
    target = serializers.DecimalField(source='target_amount', max_digits=12, decimal_places=2)
    remaining = serializers.SerializerMethodField()
    percent = serializers.SerializerMethodField()

    class Meta:
        model = SavingsGoal
        fields = ['id', 'name', 'current', 'target', 'due_date', 'remaining', 'percent', 'created_at', 'updated_at']
        read_only_fields = ['id', 'current', 'remaining', 'percent', 'created_at', 'updated_at']

    def get_remaining(self, obj):
        return max(obj.target_amount - obj.current_amount, 0)

    def get_percent(self, obj):
        if obj.target_amount <= 0:
            return 0
        return min(round(float(obj.current_amount / obj.target_amount) * 100), 100)


class UserPreferencesSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserPreferences
        fields = ['currency', 'date_format', 'budget_alerts', 'weekly_summary', 'product_updates', 'updated_at']
        read_only_fields = ['updated_at']


class SupportRequestSerializer(serializers.ModelSerializer):
    class Meta:
        model = SupportRequest
        fields = ['id', 'name', 'email', 'message', 'status', 'created_at']
        read_only_fields = ['id', 'status', 'created_at']


class PredictionHistorySerializer(serializers.Serializer):
    month = serializers.RegexField(r'^\d{4}-(0[1-9]|1[0-2])$')
    total_expenses = serializers.FloatField(min_value=0)
    income = serializers.FloatField(min_value=0, required=False, default=0)
    by_category = serializers.DictField(child=serializers.FloatField(min_value=0), required=False, default=dict)


class ExpensePredictionRequestSerializer(serializers.Serializer):
    currency = serializers.CharField(max_length=3, default='NPR')
    start_month = serializers.RegexField(r'^\d{4}-(0[1-9]|1[0-2])$')
    horizon = serializers.IntegerField(min_value=1, max_value=12, default=3)
    history = PredictionHistorySerializer(many=True)

    def validate_history(self, value):
        if len(value) < 3:
            raise serializers.ValidationError('At least 3 completed months are required.')
        return value
