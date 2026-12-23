// Probe mocks for /app/copy-trading, shaped like tests/unit/copyTrading.test.jsx. Not real data.
const F1={id:'f1',listing_name:'Momentum',symbol:'BTC/USDT',multiplier:1,pricing_model:'profit_share',profit_share_pct:20,status:'active'};
const F2={id:'f2',listing_name:'Aurora Grid',symbol:'ETH/USDT',multiplier:2,pricing_model:'subscription',status:'paused'};
const share={applies:true,current:{realised_pnl:50,high_water_mark:0,fee:10,currency:'USDT',test_mode:false},
 statements:[{id:'s1',period_start:'2026-02-01',period_end:'2026-02-28',fee_amount:10,currency:'USDT',status:'due',amount_minor:85500},
             {id:'s2',period_start:'2026-01-01',period_end:'2026-01-31',fee_amount:6.4,currency:'USDT',status:'paid',amount_minor:54700}]};
const base={'/api/copy-trading/status':{enabled:true},'/api/copy-trading/follows/f1/profit-share':share};
module.exports={
 full:{...base,'/api/copy-trading/follows':{follows:[F1,F2]},'/api/copy-trading/seller/followers':{listings:{'lst-8f2a91c4':{active:3,paused:1}},profit_share_accrued_test:12.5,billing_test_mode:false,profit_share_paid:40,profit_share_due:8}},
 empty:{...base,'/api/copy-trading/follows':{follows:[]},'/api/copy-trading/seller/followers':{listings:{}}},
};
