// Probe mocks for /app/signal-trace, shaped like tests/unit/signalTrace*.test.jsx and
// lib/signalTraceStages.js (build_signal_detail).
const sig=(i,o={})=>({id:'sig_'+i,deployment_id:'dep_sig_a',strategy_id:'stg_sig_1',strategy_version:'1.2',symbol:i%2?'ETH/USDT':'BTC/USDT',decision:['BUY','SELL','HOLD'][i%3],status:['executed','blocked','pending'][i%3],order_lifecycle_state:['FILLED','REJECTED','PENDING'][i%3],quantity:i%2?1.5:0.05,generated_at:new Date(Date.UTC(2026,11,23,5,0)-i*600000).toISOString(),environment:'live',...o});
const list={signals:Array.from({length:12},(_,i)=>sig(i+1)),total:12,limit:50,offset:0};
const t='2026-12-23T04:50:00Z';
const detail={signal:{...sig(1),market_info:{symbol:'ETH/USDT',price:3120.5,bid:3120.4,ask:3120.6,timeframe:'15m',candle_close:'2026-12-23T04:45:00Z'},indicators:{rsi_14:28.4,ema_20:3098.2,ema_50:3140.7,atr_14:18.9}},
 trace:{dag_nodes:{source:'signal_trace_engine',nodes:[{node_id:'n1',type:'RSI',category:'INDICATOR',output:28.4,duration_ms:1.2},{node_id:'n2',type:'EMA_CROSS',category:'INDICATOR',output:false,duration_ms:0.8},{node_id:'n3',type:'AND',category:'LOGIC',output:true,duration_ms:0.1}]},
  ml_inference:{source:'signals_row',applicable:false,detail:null},
  risk_validation:{source:'signal_trace_engine',detail:{passed:true,checks:[{name:'max_position_size',passed:true},{name:'daily_loss_limit',passed:true}]}},
  execution:{source:'signal_trace_engine',outcome:{status:'filled',filled_quantity:1.5,average_price:3121.1,latency_ms:212},exchange_response:{exchange_order_id:'8812345567',status:'closed'}}},
 lifecycle_transitions:[{from:'PENDING',to:'SUBMITTED',at:t},{from:'SUBMITTED',to:'FILLED',at:'2026-12-23T04:50:01Z'}],
 timeline:[{event:'SIGNAL_GENERATED',timestamp:t,data:{decision:'SELL'}},{event:'RISK_EVALUATED',timestamp:t,data:{passed:true}},{event:'ORDER_CREATED',timestamp:t,data:{order_type:'market'}},{event:'EXCHANGE_RESPONSE',timestamp:'2026-12-23T04:50:00.180Z',data:{exchange_order_id:'8812345567'}},{event:'EXECUTED',timestamp:'2026-12-23T04:50:01Z',data:{average_price:3121.1}},{event:'POSITION_UPDATED',timestamp:'2026-12-23T04:50:01Z',data:{side:'short',quantity_change:1.5,not_available:['realised_pnl'],not_available_reason:'Realised P&L is computed when the position closes.'}}],
 lifecycle_state_source:'signals_row',degraded:null};
const strategies={strategies:[{id:'stg_sig_1',name:'Momentum Breakout',version:4,symbol:'BTC/USDT'}],total:1};
const deps={strategy_id:'stg_sig_1',deployments:[{deployment_id:'dep_sig_a',status:'running',environment:'live',worker:'w',started_at:t,health:'healthy'}],total:1};
module.exports={
 empty:{'/api/signal-trace/signals':{signals:[],total:0,limit:50,offset:0},'/api/strategies':strategies,'/api/strategies/stg_sig_1/deployments':deps},
 full:{'/api/signal-trace/signals':list,'/api/signal-trace/signals/sig_1':detail,'/api/strategies':strategies,'/api/strategies/stg_sig_1/deployments':deps},
};
