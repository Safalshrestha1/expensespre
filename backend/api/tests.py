from decimal import Decimal

from django.contrib.auth import get_user_model
from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Budget, SavingsGoal, Transaction


User = get_user_model()


class AuthenticationApiTests(APITestCase):
    def test_render_frontend_origin_is_allowed_for_credentials(self):
        response = self.client.get(
            reverse('csrf-token'),
            HTTP_ORIGIN='https://expensespre-1.onrender.com',
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(
            response['Access-Control-Allow-Origin'],
            'https://expensespre-1.onrender.com',
        )
        self.assertEqual(response['Access-Control-Allow-Credentials'], 'true')

    def test_signup_creates_user_and_session_without_returning_password(self):
        response = self.client.post(reverse('signup'), {
            'name': 'Aarav Sharma',
            'email': 'aarav@example.com',
            'password': 'Use-a-long-test-pass-91!',
        }, format='json')

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['user']['email'], 'aarav@example.com')
        self.assertNotIn('password', response.data['user'])
        user = User.objects.get(email='aarav@example.com')
        self.assertNotEqual(user.password, 'Use-a-long-test-pass-91!')
        self.assertEqual(self.client.get(reverse('current-user')).status_code, status.HTTP_200_OK)

    def test_login_rejects_invalid_password(self):
        User.objects.create_user(username='person@example.com', email='person@example.com', password='Correct-pass-91!')
        response = self.client.post(reverse('login'), {
            'email': 'person@example.com',
            'password': 'wrong-password',
        }, format='json')

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(response.data['detail'], 'Email or password is incorrect.')

    def test_logout_ends_session(self):
        self.client.post(reverse('signup'), {
            'name': 'Aarav Sharma',
            'email': 'aarav@example.com',
            'password': 'Use-a-long-test-pass-91!',
        }, format='json')

        response = self.client.post(reverse('logout'), {}, format='json')

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertNotEqual(self.client.get(reverse('current-user')).status_code, status.HTTP_200_OK)


class UserDataApiTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='owner@example.com', email='owner@example.com', password='Test-pass-91!')
        self.other_user = User.objects.create_user(username='other@example.com', email='other@example.com', password='Test-pass-91!')
        self.client.force_authenticate(self.user)

    def test_transactions_are_isolated_by_user(self):
        own = Transaction.objects.create(
            user=self.user, title='Groceries', category='Food & dining', date='2026-12-01',
            amount=Decimal('2400.00'), type='Expense', method='Cash',
        )
        Transaction.objects.create(
            user=self.other_user, title='Private record', category='Other', date='2026-12-01',
            amount=Decimal('90.00'), type='Expense', method='Cash',
        )

        response = self.client.get(reverse('transaction-list'))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual([item['id'] for item in response.data], [own.id])

    def test_budget_spend_is_aggregated_from_current_month_transactions(self):
        budget = Budget.objects.create(user=self.user, category='Food & dining', limit_amount=Decimal('10000.00'))
        Transaction.objects.create(
            user=self.user, title='Groceries', category='food & dining', date=timezone.localdate(),
            amount=Decimal('2500.00'), type='Expense', method='Cash',
        )

        response = self.client.get(reverse('budget-detail', args=[budget.id]))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['spent'], Decimal('2500.00'))
        self.assertEqual(response.data['remaining'], Decimal('7500.00'))

    def test_goal_contribution_uses_decimal_amounts(self):
        goal = SavingsGoal.objects.create(
            user=self.user, name='Emergency fund', current_amount=Decimal('10.00'), target_amount=Decimal('100.00'),
        )

        response = self.client.post(reverse('goal-contribute', args=[goal.id]), {'amount': '12.35'}, format='json')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        goal.refresh_from_db()
        self.assertEqual(goal.current_amount, Decimal('22.35'))

    def test_preferences_are_persisted_per_user(self):
        response = self.client.patch(
            reverse('preferences'),
            {'currency': 'USD', 'weekly_summary': True},
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['currency'], 'USD')
        self.assertTrue(response.data['weekly_summary'])

        self.client.force_authenticate(self.other_user)
        other_preferences = self.client.get(reverse('preferences'))

        self.assertEqual(other_preferences.status_code, status.HTTP_200_OK)
        self.assertEqual(other_preferences.data['currency'], 'NPR')
        self.assertFalse(other_preferences.data['weekly_summary'])

    def test_analytics_returns_period_totals(self):
        Transaction.objects.create(
            user=self.user, title='Salary', category='Salary', date='2026-12-01',
            amount=Decimal('50000.00'), type='Income', method='Bank Transfer',
        )
        Transaction.objects.create(
            user=self.user, title='Rent', category='Home & bills', date='2026-12-02',
            amount=Decimal('15000.00'), type='Expense', method='Bank Transfer',
        )

        response = self.client.get(reverse('analytics-summary'), {'start_date': '2026-12-01', 'end_date': '2026-12-31'})

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['totals']['net_savings'], Decimal('35000.00'))
        self.assertEqual(response.data['monthly'][0]['month'], '2026-12')

    def test_prediction_contract_returns_requested_horizon(self):
        response = self.client.post(reverse('expense-prediction'), {
            'currency': 'NPR',
            'start_month': '2027-01',
            'horizon': 2,
            'history': [
                {'month': '2026-10', 'total_expenses': 70000, 'income': 90000, 'by_category': {}},
                {'month': '2026-11', 'total_expenses': 76000, 'income': 92000, 'by_category': {}},
                {'month': '2026-12', 'total_expenses': 74000, 'income': 95000, 'by_category': {}},
            ],
        }, format='json')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual([point['month'] for point in response.data['predictions']], ['2027-01', '2027-02'])
        self.assertIn('lower', response.data['predictions'][0])
        self.assertIn('upper', response.data['predictions'][0])

    def test_prediction_requires_three_history_months(self):
        response = self.client.post(reverse('expense-prediction'), {
            'start_month': '2027-01',
            'horizon': 1,
            'history': [{'month': '2026-12', 'total_expenses': 74000}],
        }, format='json')

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
