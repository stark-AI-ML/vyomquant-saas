// Probe mocks for /app/risk, shaped like tests/unit/pages/riskSettingsClampedLimitNotice.test.jsx
// and tests/unit/portfolioLimitsPanel.test.jsx. Not real data.
const CONFIG={max_daily_loss:4,max_positions:5,max_leverage:3,circuit_breaker_armed:true,kill_switches:{loss:true,drawdown:true,blackswan:false,streak:true,capital:false}};
const LIMITS={limits:[{strategy_id:'stg_1',strategy_name:'Momentum Breakout',max_position_size:25,max_daily_trades:12,allowed_symbols:['BTC/USDT','ETH/USDT'],enabled:true},{strategy_id:'stg_2',strategy_name:'Mean Reversion ETH',max_position_size:10,max_daily_trades:6,allowed_symbols:['ETH/USDT'],enabled:true},{strategy_id:'stg_3',strategy_name:'Funding Carry',max_position_size:40,max_daily_trades:null,allowed_symbols:[],enabled:false}]};
const NONE={max_total_exposure_usd:null,max_daily_loss_usd:null,max_asset_concentration_pct:null};
module.exports={
 full:{'/api/risk/settings':CONFIG,'/api/risk/strategy-limits':LIMITS,'/api/risk/margin-health':{margin_level:240,used_margin:42,free_margin:58,risk_score:17},
  '/api/risk/portfolio-limits':{available:true,limits:{...NONE,max_daily_loss_usd:250}},
  '/api/risk/portfolio':{limits:NONE,paper:{exposure_usd:1800,daily_loss_usd:25,exposure_by_asset:{BTC:1200,ETH:600}},live:{exposure_usd:0,daily_loss_usd:0,exposure_by_asset:{}}}},
 empty:{'/api/risk/settings':CONFIG,'/api/risk/strategy-limits':{limits:[]},'/api/risk/margin-health':{},'/api/risk/portfolio-limits':{available:true,limits:NONE},'/api/risk/portfolio':{limits:NONE,paper:{exposure_usd:0,daily_loss_usd:0,exposure_by_asset:{}},live:{exposure_usd:0,daily_loss_usd:0,exposure_by_asset:{}}}},
};
