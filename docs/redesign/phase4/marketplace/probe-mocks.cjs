// Probe mocks for /app/marketplace, from tests/unit/pages/strategyMarketplace.test.jsx. Not real data.
const FEATURED={listing_id:'lst-featured',name:'Aurora Momentum',creator_alias:'aurora-labs',category:'trend',performance_summary:{total_return_pct:12.5},risk_metrics:{sharpe_ratio:1.82},subscriber_count:120,price_minor:49900,price_display:'₹499',currency:'INR'};
const TRENDING={listing_id:'lst-trending',name:'Vega Breakout',creator_alias:'vega-desk',category:'breakout',performance_summary:{total_return_pct:-3.25},risk_metrics:{sharpe_ratio:0.94},subscriber_count:41,clone_count:210,avg_rating:4.2,price_minor:0,currency:'INR'};
const CAT={listing_id:'lst-catalogue',name:'Helios Reversion',creator_alias:'helios',category:'mean-reversion',performance_summary:{total_return_pct:4.1},risk_metrics:{sharpe_ratio:1.1},subscriber_count:9,avg_rating:3.5,price_minor:19900,price_display:'₹199',currency:'INR'};
const more=[CAT,{...FEATURED,listing_id:'l2'},{...TRENDING,listing_id:'l3'},{...CAT,listing_id:'l4',name:'Orion Mean Reversion Ultra Long Name Strategy',creator_alias:'orion-quant-research'},{...FEATURED,listing_id:'l5',name:'Lyra Grid',category:'grid'},{...TRENDING,listing_id:'l6',name:'Draco Carry'}];
const base={'/api/library/categories':{categories:[{name:'trend',count:3},{name:'breakout',count:2},{name:'mean-reversion',count:2},{name:'grid',count:1}]},'/api/library/lst-catalogue':{...CAT,condition_summaries:[]},'/api/library/subscription-status/lst-catalogue':{status:'not_subscribed'}};
module.exports={
 full:{...base,'/api/library/featured':{items:[FEATURED,{...FEATURED,listing_id:'f2',name:'Lyra Grid'},{...CAT,listing_id:'f3'}]},'/api/library/trending':{items:[TRENDING,{...TRENDING,listing_id:'t2',name:'Draco Carry'}]},'/api/library':{items:more,pages:1}},
 empty:{...base,'/api/library/featured':{items:[]},'/api/library/trending':{items:[]},'/api/library':{items:[],pages:1}},
};
