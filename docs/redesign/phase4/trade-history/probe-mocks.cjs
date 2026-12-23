// Probe mocks for /app/trades, shaped like tests/unit/phase3_adversarial_audit.test.jsx (live)
// and tests/unit/pages/tradeHistoryWinRate.test.jsx (paper).
const syms=['BTC_USDT','ETH_USDT','SOL_USDT','AVAX_USDT'];
const live=Array.from({length:64},(_,i)=>({id:'ord_'+(9000+i),timestamp:new Date(Date.UTC(2026,11,23,9,0)-i*3600000).toISOString(),symbol:syms[i%4],side:i%2?'sell':'buy',status:i%7===3?'canceled':'filled',amount:[0.05,1.5,20,100][i%4],price:[64250.5,3120.4,142.25,25.1][i%4],fee:[1.2,0.9,0.4,0.6][i%4],pnl:i%2?[42.1,-12.4,8.75,-3.2][i%4]:null}));
const paper=Array.from({length:30},(_,i)=>({id:'t'+i,symbol:'BTC-USDT',side:i%2?'sell':'buy',quantity:'0.0001',price:String(68000+i*12),pnl:i%2?(i%4===1?'1.24':'-0.38'):'0.0',realized_pnl:i%2?(i%4===1?'1.24':'-0.38'):'0.0',fee:'0.01',status:'filled',executed_at:new Date(Date.UTC(2026,10,13,8,10)+i*60000).toISOString()}));
module.exports={
 empty:{'/api/orders/history':[],'/api/paper/trades':{trades:[],count:0,execution_environment:'PAPER',is_simulated:true}},
 full:{'/api/orders/history':live,'/api/paper/trades':{trades:paper,count:paper.length,execution_environment:'PAPER',is_simulated:true}},
};
