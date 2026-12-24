// Probe mocks for /app/notifications, shaped like tests/unit/pages/notificationCenter.test.jsx. Synthetic.
const N=(o={})=>({id:'n-1',title:'Drawdown stop armed on BTCUSDT',message:'The position cap was reached and the strategy was halted.',category:'risk',severity:'critical',read:false,created_at:'2026-11-22T10:00:00Z',...o});
const items=[N({strategy_id:'strat_42abcdef99',exchange:'binance'}),
 N({id:'n-2',title:'Order filled: ETHUSDT buy',message:'0.5 ETH bought at market on the live strategy.',category:'trading',severity:'info',read:false,created_at:'2026-11-22T09:10:00Z',exchange:'binance'}),
 N({id:'n-3',title:'Support replied to your ticket',message:'We are checking the key permissions.',category:'system',severity:'info',read:true,created_at:'2026-11-21T15:00:00Z',metadata:{ticket_id:'tkt_1'}}),
 N({id:'n-4',title:'API key expires in 7 days',message:'Rotate the Binance key before it expires to keep orders routing.',category:'security',severity:'warning',read:true,created_at:'2026-11-20T08:00:00Z'})];
const settings={channels:{email:true,telegram:false,mobile:false},events:{trade_executed:true,stop_loss_triggered:true,daily_pnl_summary:true,bot_state_change:false,kill_switch_activated:true,new_login_detected:true,api_key_expiring:true,backtest_complete:false}};
const full={'/api/notifications/settings':settings,'/api/notifications':{items,unread_count:2},'/api/notifications/unread-count':{unread_count:2}};
const empty={'/api/notifications/settings':settings,'/api/notifications':{items:[],unread_count:0},'/api/notifications/unread-count':{unread_count:0}};
module.exports={full,empty};
