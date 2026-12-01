from django.contrib import admin

from .models import Budget, SavingsGoal, SupportRequest, Transaction, UserPreferences


@admin.register(Transaction)
class TransactionAdmin(admin.ModelAdmin):
    list_display = ['title', 'user', 'category', 'type', 'amount', 'date']
    list_filter = ['type', 'category', 'date']
    search_fields = ['title', 'user__email']


@admin.register(Budget)
class BudgetAdmin(admin.ModelAdmin):
    list_display = ['category', 'user', 'limit_amount', 'updated_at']
    search_fields = ['category', 'user__email']


@admin.register(SavingsGoal)
class SavingsGoalAdmin(admin.ModelAdmin):
    list_display = ['name', 'user', 'current_amount', 'target_amount', 'due_date']
    search_fields = ['name', 'user__email']


@admin.register(UserPreferences)
class UserPreferencesAdmin(admin.ModelAdmin):
    list_display = ['user', 'currency', 'date_format', 'updated_at']


@admin.register(SupportRequest)
class SupportRequestAdmin(admin.ModelAdmin):
    list_display = ['email', 'status', 'created_at']
    list_filter = ['status', 'created_at']
    search_fields = ['email', 'name', 'message']
