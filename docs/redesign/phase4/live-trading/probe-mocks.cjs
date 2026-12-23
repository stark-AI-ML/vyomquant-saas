// Probe mocks for /app/live-trading, shaped like tests/unit/liveTrading.test.jsx fixtures.
const pos=(i,o={})=>({id:'p'+i,symbol:['BTC/USDT','ETH/USDT','SOL/USDT'][i%3],environment:'live',market_type:i%3===2?'spot':'future',side:i%2?'short':'long',contracts:[0.25,3.5,120][i%3],entry_price:[61000,3120.5,142.25][i%3],mark_price:[62000,3088.1,145.9][i%3],notional:[15500,10808.35,17508][i%3],unrealized_pnl:[250.5,113.4,-38.2][i%3],unrealized_pnl_pct:[1.64,1.05,-0.22][i%3],liquidation_price:i%3===2?null:[49600,3790][i%3],...o});
const dash=(positions,ex)=>({environment:'live',exchange:{total_exchanges:ex.length,connected_exchanges:ex.length,exchanges:ex},positions,overview:{today_realized_pnl:412.75,currency:'USDT'},risk:{risk_level:'elevated'},executions:[],degraded:null});
const ex=[{exchange_id:'binance',status:'connected',latency_ms:35,last_sync:'2026-12-23T05:58:00Z'}];
const strategies={strategies:[{id:'s1',name:'Momentum Breakout',version:4,symbol:'BTC/USDT'},{id:'s2',name:'Mean Reversion with Adaptive Volatility Bands and Trailing Exit',version:2,symbol:'ETH/USDT'}],total:2};
const dep=(id,o={})=>({deployment_id:id,status:'running',environment:'live',worker:'worker-a',started_at:'2026-12-20T08:00:00.000Z',health:'healthy',...o});
const order=(i)=>({id:'ord-'+i,symbol:i%2?'ETH/USDT':'BTC/USDT',side:i%2?'sell':'buy',type:'limit',amount:i%2?1.5:0.1,price:i%2?3200:60000,status:'open',timestamp:1782000000000+i*60000,datetime:new Date(1782000000000+i*60000).toISOString()});
module.exports={
  empty:{'/api/dashboard':dash([],ex),'/api/strategies':{strategies:[],total:0},'/api/orders/open':[]},
  full:{'/api/dashboard':dash([pos(0)],ex),'/api/strategies':strategies,
    '/api/strategies/s1/deployments':{strategy_id:'s1',deployments:[dep('dep-s1')],total:1},
    '/api/strategies/s2/deployments':{strategy_id:'s2',deployments:[dep('dep-s2',{health:'degraded',worker:'worker-b'})],total:1},
    '/api/orders/open':[0,1,2].map(order)},
};
