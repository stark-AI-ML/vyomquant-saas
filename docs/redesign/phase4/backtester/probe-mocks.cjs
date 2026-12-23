// PROBE MOCKS ONLY — shapes copied from tests/unit/backtestResultTiers.test.jsx. Not real data.
const eq=[];let e=10000;for(let i=0;i<120;i++){e+=Math.sin(i/7)*90+25;eq.push({timestamp:new Date(Date.UTC(2024,0,1)+i*864e5).toISOString(),equity:+e.toFixed(2)})}
const trades=Array.from({length:24},(_,i)=>({trade_id:'t'+i,side:i%2?'short':'long',entry_time:eq[i*5].timestamp,exit_time:eq[i*5+3].timestamp,entry_price:42000+i*120,exit_price:42000+i*120+(i%3?150:-90),quantity:0.05,gross_pnl:i%3?7.92:-4.08,fees:0.42,net_pnl:i%3?7.5:-4.5,return_pct:i%3?0.36:-0.21}));
const result={backtest_id:'bt-7',status:'completed',results:{total_return_pct:12.5,total_pnl:1250,max_drawdown_pct:-8.25,sharpe_ratio:1.2,win_rate_pct:55,total_trades:24,total_fees_paid:10.08,charts:{equity_curve:{values:eq}},trades},strategy_id:'s-1',version_id:'v-1',version:'v1.0',configuration:{initial_capital:10000},ignored_fields:[]};
const saved=(i)=>({id:'bt-'+i,strategy_id:'s-1',version:'v1.'+i,dataset:'BTC/USDT',status:'completed',created_at:new Date(Date.UTC(2024,1,i+1)).toISOString(),total_return_pct:12.5-i*3,sharpe_ratio:1.2-i*0.3,total_trades:20+i,win_rate:55-i,max_drawdown:-8-i,equity_curve:[],blueprint:{name:'Momentum v2'}});
const base={'/api/strategies':[{id:'s-1',name:'Momentum v2'},{id:'s-2',name:'ETH mean reversion'}],'/api/strategies/s-1/versions':{versions:[{id:'v-1',is_current:true,version:'1.0'}]}};
module.exports={
 empty:{...base,'/api/backtests':{backtests:[],total:0}},
 saved:{...base,'/api/backtests':{backtests:[0,1,2].map(saved),total:3}},
 run:{...base,'/api/backtests':{backtests:[0,1].map(saved),total:2},'POST /api/strategy-operations/strategies/s-1/backtests/start':{backtest_id:'bt-7',status:'running'},'/api/strategy-operations/strategies/s-1/backtests/bt-7/result':result},
};
