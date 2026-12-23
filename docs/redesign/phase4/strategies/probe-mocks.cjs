// PROBE MOCKS ONLY — shapes copied from tests/unit/pages/strategiesCards.test.jsx and
// tests/unit/strategyDetail.test.jsx. Not real data; never sent anywhere.
const now=Date.parse('2026-12-22T10:00:00Z');const ago=m=>new Date(now-m*60000).toISOString();
const row=(o)=>({id:'s-1',name:'Momentum v2',description:null,symbol:'BTCUSDT',timeframe:'1h',status:'running',is_active:true,deployed_exchange:'binance',created_at:ago(60*24*40),updated_at:ago(90),version:'1.2',is_archived:false,archived_at:null,last_signal_at:ago(5),last_execution_at:ago(4),...o});
const rows=[row({}),
 row({id:'s-2',name:'ETH mean reversion',symbol:'ETHUSDT',timeframe:'15m',status:'paused',version:'3.0',last_signal_at:ago(300),last_execution_at:ago(310)}),
 row({id:'s-3',name:'SOL breakout with volatility filter and trailing stop on the four hour chart',symbol:'SOLUSDT',timeframe:'4h',status:'stopped',is_active:false,deployed_exchange:null,version:'0.4',last_signal_at:null,last_execution_at:null}),
 row({id:'s-4',name:'Draft: RSI divergence',symbol:'BNBUSDT',timeframe:'5m',status:'draft',is_active:false,deployed_exchange:null,version:'0.1',last_signal_at:null,last_execution_at:null}),
 row({id:'s-5',name:'Grid BTC',status:'error',version:'2.1',last_signal_at:ago(60*26),last_execution_at:ago(60*27)})];
const sub=(state,exp)=>({state,period_expiry:exp,renewal_state:null});
const lib={items:[
 {entry_id:'e-1',ownership:'OWNED',strategy_id:'s-1',name:'Momentum v2',symbol:'BTCUSDT',timeframe:'1h',status:'running',entitling:true,allowed_actions:['run_backtest','deploy_live','start_paper','view_performance'],subscription:null,unavailable_reason:null,running_paper_sessions:0},
 {entry_id:'e-2',ownership:'SUBSCRIBED',listing_id:'lst_1',subscription_id:'sub_1',listing:{name:'Momentum Breakout Pro'},symbol:'BTCUSDT',timeframe:'1h',status:'active',entitling:true,allowed_actions:['view_listing','run_backtest','start_paper','view_subscription','cancel_renewal'],subscription:sub('ACTIVE',ago(-60*24*20)),unavailable_reason:null,running_paper_sessions:1},
 {entry_id:'e-3',ownership:'SUBSCRIBED',listing_id:'lst_2',subscription_id:'sub_2',listing:{name:'Funding-rate carry'},symbol:'ETHUSDT',timeframe:'8h',status:'expired',entitling:false,allowed_actions:['view_listing','run_backtest','deploy_live','start_paper','renew'],subscription:sub('EXPIRED',ago(60*24*3)),unavailable_reason:'SUBSCRIPTION_EXPIRED',running_paper_sessions:0}],total:3};
const detail={strategy:{id:'s-1',name:'Momentum v2',description:'Trend continuation on the 1h with an ATR stop.',status:'running',symbol:'BTCUSDT',timeframe:'1h',environment:'live',current_version:'1.2',created_at:ago(60*24*40),updated_at:ago(90)},version:{id:'ver-2'},deployments:[],backtests:[],performance:{}};
const versions={versions:[{id:'ver-2',version:'1.2',is_current:true,is_draft:false,created_at:ago(90)},{id:'ver-1',version:'1.1',is_current:false,is_draft:false,created_at:ago(60*24*5)}]};
module.exports={
 list:{'/api/strategies':{strategies:rows,total:rows.length,include_archived:false,archived_total:1},'/api/library/my-strategies':lib,'/api/exchange/list':[],'/api/strategy-templates':{templates:[]}},
 empty:{'/api/strategies':{strategies:[],total:0,include_archived:false,archived_total:0},'/api/library/my-strategies':{items:[],total:0}},
 detail:{'/api/strategies/s-1':detail,'/api/strategies/s-1/versions':versions,'/api/strategies/s-1/backtests':{backtests:[]}},
};
