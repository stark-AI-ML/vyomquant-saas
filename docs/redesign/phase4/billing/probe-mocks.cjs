// Probe mocks for /app/billing, shaped like tests/unit/pages/billingTrialOffer.test.jsx and
// billingHistoryPaymentMetadata.test.jsx. Synthetic, not real data or real prices.
const trial=(id,name,minor,interval)=>minor?{trial_days:10,trial_amount_minor:100,trial_currency:'INR',trial_price_source:'gateway_minimum',renewal_amount_minor:minor,renewal_currency:'INR',renewal_interval:interval,plan:id,plan_name:name,tier:id.toUpperCase(),autopay:true,cancellable_until_charge:true}:null;
const planRow=({id,name,monthly,renewalMinor,annualMinor})=>({id,name,description:`${name} plan`,currency:'INR',currency_symbol:'₹',localized_price:monthly,decimals:2,features:['strategy_builder','backtesting'],cta_label:'Start Automating',is_custom_priced:false,recommended:id==='pro',checkout_currency:'INR',
 annual:annualMinor?{localized_price:annualMinor/100,monthly_equivalent:Math.round(annualMinor/1200),savings_percent:17,checkout_amount_minor:annualMinor,checkout_currency:'INR'}:null,
 trial:trial(id,name,renewalMinor,'month'),trial_annual:trial(id,name,annualMinor,'year')});
const PLANS={currency:'INR',currency_symbol:'₹',plans:[planRow({id:'free',name:'Free',monthly:0,renewalMinor:null,annualMinor:null}),planRow({id:'starter',name:'Trader',monthly:499,renewalMinor:49900,annualMinor:499000}),planRow({id:'pro',name:'Pro Quant',monthly:999,renewalMinor:99900,annualMinor:999000})]};
const inv=(i,amt,plan)=>({id:`${i}0c8b5a2-1e77-4f30-bb19-6e4a2c9f0147`,date:`2026-${String(12-i).padStart(2,'0')}-04T08:12:44Z`,amtUSD:null,amtINR:amt,status:'paid',currency:'INR',provider:'razorpay',providerPaymentId:`pay_SyNth00${i}`,plan});
const base={'/api/billing/plans':PLANS,'/api/billing/trial-eligibility':{eligible:true,reason:null,message:null,trial_days:10,eligible_plans:['starter','pro','enterprise'],trial_amount_minor:100,trial_currency:'INR'},'/api/billing/payment-methods':[],'/api/auth/me':{id:'u1',email:'probe@example.test',name:'Probe'}};
module.exports={
 full:{...base,'/api/billing/entitlements':{plan:'pro',display_name:'Pro Quant',features:[],quotas:{},usage:{},subscription_status:'active',renewal_date:'2027-01-04T00:00:00Z',cancel_at_period_end:false,is_trialing:false,trial_consumed:true,has_gateway_subscription:true},
  '/api/billing/invoices':[inv(1,999,'pro'),inv(2,999,'pro'),{...inv(3,499,null),provider:null,providerPaymentId:null}]},
 empty:{...base,'/api/billing/entitlements':{plan:'free',display_name:'Free',features:[],quotas:{},usage:{},subscription_status:'active',cancel_at_period_end:false,is_trialing:false,trial_consumed:false,has_gateway_subscription:false},'/api/billing/invoices':[]},
};
