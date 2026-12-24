"""LIVE-STOP-01 -- a LIVE deployment may not hold a stop, target or limit that never fires.

``deployment_runtime`` refuses every signal whose order type is not in
``EXECUTABLE_ORDER_TYPES`` and only logs it, and no deployed strategy reads a stop or target
wired into an entry block. The live gate nevertheless counted a stop block as an exit, so a
strategy whose only exit could never fire was allowed to trade real money.
"""
import pytest

from backend_app.backend import deployment_binding as db
from backend_app.backend import strategy_compiler as compiler
from backend_app.backend import strategy_templates
from backend_app.backend.deployment_runtime import EXECUTABLE_ORDER_TYPES, GraphSignalEvaluator
from backend_app.backend.strategy_dag import block_specs
from backend_app.backend.strategy_dag import registry as registry_module
from backend_app.backend.strategy_dag.plan import CompiledPlan
from backend_app.routers.strategies import _compile_payload
from tests.test_live_exit01_live_strategy_must_be_able_to_exit import _FakeSvc, _plan
from tests.test_risk01_dynamic_risk import _atr_stop_graph

NOT_PLACED = [
    spec for spec in block_specs.action_specs()
    if spec.metadata["order_type"] not in EXECUTABLE_ORDER_TYPES
]


@pytest.fixture(scope="module")
def reg():
    return registry_module.build_registry()


def _refusal(plan):
    with pytest.raises(db.DeployRejected) as exc:
        db.assert_live_strategy_can_exit(plan, "live")
    assert exc.value.code == "LIVE_BLOCK_NOT_SUPPORTED"
    assert exc.value.http_status == 422
    return str(exc.value)


def test_the_blocks_in_question_are_the_stop_target_and_limit_ones():
    assert {spec.block_id for spec in NOT_PLACED} == {
        "action_buy_limit", "action_sell_limit", "action_stop_market", "action_stop_limit",
        "action_take_profit_market", "action_take_profit_limit",
    }


@pytest.mark.parametrize("spec", NOT_PLACED, ids=lambda spec: spec.block_id)
def test_the_runtime_places_nothing_for_it_so_live_refuses_it_by_name(spec):
    evaluator = object.__new__(GraphSignalEvaluator)
    evaluator.refusals, evaluator.deployment_id, evaluator.symbol = {}, "d", "BTC/USDT"
    evaluator.strategy_id, evaluator.market_type = "s", "spot"
    signal = {"decision": "CLOSE", "order_type": spec.metadata["order_type"]}
    assert evaluator._to_order(
        signal, price=100, equity=1000, free_quote=1000, position_base=1
    ) is None
    assert spec.display_name in _refusal(_plan("action_buy_market", spec.block_id))


def test_a_stop_is_refused_even_beside_a_working_exit():
    # The trader sized the position believing the stop was there.
    _refusal(_plan("action_buy_market", "action_sell_market", "action_stop_market"))


def test_paper_may_still_hold_one():
    plan = _plan("action_buy_market", "action_stop_market")
    assert db.assert_live_strategy_can_exit(plan, "paper")["checked"] is False


@pytest.mark.parametrize("port", db._BACKTEST_ONLY_RISK_PORTS)
def test_a_stop_or_target_wired_into_an_entry_block_is_refused(reg, port):
    graph, *_ = _atr_stop_graph(reg, stop_into=port)
    plan = compiler.compile_graph(graph, reg)
    expected = f"{port.replace('_pct', '').replace('_', ' ')} input on Buy (market)"
    assert expected in _refusal(plan)
    # The gate reads the stored row, so the wiring has to survive the round trip.
    assert expected in _refusal(CompiledPlan.from_dict(plan.to_dict()))


def test_a_size_input_is_not_refused_because_the_runtime_applies_it(reg):
    graph, *_ = _atr_stop_graph(reg, stop_into="size_pct")
    with pytest.raises(db.DeployRejected) as exc:
        db.assert_live_strategy_can_exit(compiler.compile_graph(graph, reg), "live")
    assert exc.value.code == "LIVE_STRATEGY_HAS_NO_EXIT"  # it only buys; the size is fine


@pytest.mark.parametrize("template", strategy_templates.TEMPLATES, ids=lambda t: t.id)
def test_every_shipped_template_can_still_go_live(template):
    payload = strategy_templates.build_strategy_payload(template.id)
    plan = _compile_payload(payload).plan
    assert db.assert_live_strategy_can_exit(plan, "live")["checked"] is True


@pytest.mark.asyncio
async def test_the_marketplace_route_refuses_it_without_naming_the_owners_blocks():
    svc = _FakeSvc(_plan("action_buy_market", "action_stop_market").to_dict())
    with pytest.raises(db.DeployRejected) as exc:
        await db.assert_version_can_exit_live(svc, "v1")
    assert exc.value.code == "LIVE_BLOCK_NOT_SUPPORTED"
    shown = f"{exc.value} {exc.value.details}"
    for spec in block_specs.action_specs():
        assert spec.display_name not in shown and spec.block_id not in shown


def test_the_builder_says_so_where_the_block_is_chosen():
    for spec in block_specs.action_specs():
        says_so = "no order is placed, and live deployment is refused" in spec.description
        assert says_so is (spec in NOT_PLACED), spec.block_id
        for port in spec.inputs:
            assert ("Backtests only" in port.description) is (
                port.name in db._BACKTEST_ONLY_RISK_PORTS
            ), (spec.block_id, port.name)
