// Probe mocks for /app/leaderboard, shaped like tests/unit/trackRecords.test.jsx. Not real data.
const R=(o)=>({fills:24,closed_trades:12,return_pct:18.5,max_drawdown_pct:6.25,months_running:2.1,realized_pnl_usd:185,running:true,curve:[],...o});
const items=[
 {rank:1,listing:{id:'L1',name:'Trend Rider',symbol:'BTC/USDT'},record:R({})},
 {rank:2,listing:{id:'L2',name:'Aurora Momentum',symbol:'ETH/USDT'},record:R({return_pct:11.2,max_drawdown_pct:4.1,months_running:3.4,closed_trades:41})},
 {rank:3,listing:{id:'L3',name:'Helios Reversion Long Name Strategy For Wrapping',symbol:'SOL/USDT'},record:R({return_pct:2.05,max_drawdown_pct:9.9,months_running:1.2,closed_trades:15})},
 {rank:4,listing:{id:'L4',name:'Vega Breakout',symbol:'BNB/USDT'},record:R({return_pct:-3.25,max_drawdown_pct:12.4,months_running:5,closed_trades:120})},
];
const lb=(its)=>({environment:'paper',min_closed_trades:10,min_days_running:30,items:its});
module.exports={
 full:{'/api/track-records/leaderboard':lb(items)},
 empty:{'/api/track-records/leaderboard':lb([])},
};
