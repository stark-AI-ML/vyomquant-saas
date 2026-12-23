// Probe mocks for /app/tradingview, shaped like tests/unit/tradingView.test.jsx. Not real data.
const hooks=[{id:'w1',strategy_id:'s1',strategy_name:'TV BTC',last_alert_at:null},{id:'w2',strategy_id:'s2',strategy_name:'TV ETH 15m',last_alert_at:'2026-12-15T10:00:00Z'}];
const alerts=[{id:'a1',action:'buy',outcome:'rejected',reason:'NO_RUNNING_DEPLOYMENT',received_at:'2026-12-15T10:00:00Z'},
 {id:'a2',action:'sell',outcome:'queued',received_at:'2026-12-15T11:30:00Z'},{id:'a3',action:'exit',outcome:'queued',received_at:'2026-12-15T12:05:00Z'}];
module.exports={
 full:{'/api/tradingview/webhooks':{available:true,webhooks:hooks},'/api/tradingview/alerts':{available:true,alerts}},
 empty:{'/api/tradingview/webhooks':{available:true,webhooks:[]},'/api/tradingview/alerts':{available:true,alerts:[]}},
};
