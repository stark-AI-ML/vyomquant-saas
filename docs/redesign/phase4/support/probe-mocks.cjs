// Probe mocks for /app/support, shaped like tests/unit/pages/supportCenter.test.jsx. Synthetic.
const T=(o={})=>({id:'tkt_1',subject:'Binance key rejected on order routing',status:'open',priority:'high',category:'trading',created_at:'2026-11-20T10:00:00Z',...o});
const tickets=[T(),T({id:'tkt_2',subject:'Backtest stuck at 90%',status:'in_progress',priority:'medium',category:'backtesting',created_at:'2026-11-18T08:00:00Z',updated_at:'2026-11-19T09:30:00Z'}),T({id:'tkt_3',subject:'Invoice currency question',status:'resolved',priority:'low',category:'billing',created_at:'2026-11-02T12:00:00Z'})];
const faqs=[{id:'f1',category:'trading',question:'Why was my order rejected?',answer:'Check that the API key has trading permission and that the symbol is enabled on the exchange.'},{id:'f2',category:'billing',question:'How do I cancel my plan?',answer:'Open Billing and choose Cancel subscription.'}];
const detail={...T(),description:'Orders on BTCUSDT are rejected with code -2015 since this morning.',strategy_id:'strat_42',order_id:'ord_9001',comments:[{id:'c1',message:'Thanks, we are checking the key permissions.',is_staff:true,created_at:'2026-11-20T11:00:00Z'},{id:'c2',message:'IP allow-list was the issue, fixed now.',is_staff:false,created_at:'2026-11-20T12:15:00Z'}]};
module.exports={
 full:{'/api/support/tickets':{tickets},'/api/support/faqs':{faqs},'/api/support/tickets/tkt_1':detail,'/api/support/categories':{}},
 empty:{'/api/support/tickets':{tickets:[]},'/api/support/faqs':{faqs:[]},'/api/support/categories':{}},
};
