from app.bootstrap import DefaultBudgetGuard
from app.state import state


def test_budget_guard_switches_to_soft_limited():
    state.budget.current_usage = state.budget.soft_limit - 1
    guard = DefaultBudgetGuard()
    snapshot = guard.record_usage(2)
    assert snapshot.soft_limited is True
