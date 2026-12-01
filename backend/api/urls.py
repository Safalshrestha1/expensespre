from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    AnalyticsSummaryView,
    BudgetsViewSet,
    CurrentUserView,
    CsrfTokenView,
    ExpensePredictionView,
    LoginView,
    LogoutView,
    PreferencesView,
    SavingsGoalsViewSet,
    SignupView,
    SupportRequestView,
    TransactionsViewSet,
)


router = DefaultRouter()
router.register('transactions', TransactionsViewSet, basename='transaction')
router.register('budgets', BudgetsViewSet, basename='budget')
router.register('goals', SavingsGoalsViewSet, basename='goal')

urlpatterns = [
    path('auth/csrf/', CsrfTokenView.as_view(), name='csrf-token'),
    path('auth/signup/', SignupView.as_view(), name='signup'),
    path('auth/login/', LoginView.as_view(), name='login'),
    path('auth/logout/', LogoutView.as_view(), name='logout'),
    path('auth/me/', CurrentUserView.as_view(), name='current-user'),
    path('preferences/', PreferencesView.as_view(), name='preferences'),
    path('support/requests/', SupportRequestView.as_view(), name='support-request'),
    path('analytics/summary/', AnalyticsSummaryView.as_view(), name='analytics-summary'),
    path('predictions/expenses/', ExpensePredictionView.as_view(), name='expense-prediction'),
    path('', include(router.urls)),
]
