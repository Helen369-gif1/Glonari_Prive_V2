/* Privé V2.0 deterministic reference calculator. Internal design review; not a live offer. */
(function(root){
const round=n=>Math.round(n*100)/100;
function calculate(i){
 const V=Number(i.value), E=Number(i.personal), q=Number(i.qualification), f=Number(i.fee), esc=Number(i.escalation), oc=Number(i.ownership), pa=Number(i.propertyGrowth), ga=Number(i.gpaGrowth), term=Number(i.years)*12, apr=Number(i.apr), ltv=Number(i.ltv), mr=Number(i.mortgageRate), mt=Number(i.mortgageYears)*12, entry=Number(i.entry||100), hold=Number(i.holdMonths||0), min=Number(i.minHolding||0), down=Number(i.down);
 if (![V,E,q,f,esc,oc,pa,ga,term,apr,ltv,mr,mt,entry,hold,min,down].every(Number.isFinite)||V<=0||E<0||E>V||q<0||q>1||f<0||esc<=-1||oc<0||pa<=-1||ga<=-1||term<12||term>60||term%12||apr<0||ltv<0||ltv>=1||mr<0||mt<term||entry<=0||hold<0||min<0||down<0||down>V)throw Error('Check inputs and ranges.');
 const startWealth=Math.max(V,E), traditionalMonthly=V*oc/12, mortgage=V-down, r=mr/12, pmt=mortgage===0?0:r===0?mortgage/mt:mortgage*r/(1-Math.pow(1+r,-mt));
 let balance=mortgage, mortgageCash=0, ownCash=0; for(let m=1;m<=term;m++){const payment=Math.min(pmt,balance*(1+r));balance=balance*(1+r)-payment;mortgageCash+=payment+traditionalMonthly;ownCash+=traditionalMonthly;}
 const propertyEnd=V*Math.pow(1+pa,term/12);
 function traditional(name,initial,cash,debt){return {name,initial,month1:traditionalMonthly+(initial===V?0:pmt),cash,fees:ownCash,interest:initial===V?0:mortgageCash-ownCash-(mortgage-balance),shares:0,gross:propertyEnd,debt,net:propertyEnd-debt,wealth:startWealth-initial-cash+propertyEnd-debt,shortfall:0,flags:[]};}
 const trad=[traditional('Traditional mortgage',down,mortgageCash,balance),traditional('Traditional all cash',V,ownCash,0)];
 const price=m=>i.curve&&m<=i.curve.length-1?i.curve[m]:entry*Math.pow(1+ga,m/12);
 function member(mode,leveraged){
  const gross0=leveraged?E/(1-ltv):E; let debt=gross0-E, shares=gross0/entry, cash=0, fees=0, interest=0, sold=0, drawn=0, shortfall=0, peak=0, month1=0, monthly=[], flags=new Set();
  if(gross0+0.01<V*q)flags.add('Below illustrative initial GPA qualification');
  if(leveraged&&ltv>0)flags.add('Starts at assumed collateral limit; first draw requires available capacity');
  for(let m=1;m<=term;m++){
   const P=price(m), fee=V*f/12*Math.pow(1+esc,Math.floor((m-1)/12)), dueInterest=debt*apr/12, target=mode==='full'?fee:mode==='matched'?Math.min(fee,traditionalMonthly):0;
   let personal=target, feeNeed=fee-target, funded=0, extra=0, sharesSold=0, interestPaid=0;
   if(leveraged){const cap=Math.max(0,ltv*shares*P-debt);const desired=feeNeed+dueInterest;funded=Math.min(cap,desired);debt+=funded;drawn+=funded;extra=desired-funded;personal+=extra;interestPaid=dueInterest; if(debt>ltv*shares*P+0.01)flags.add('Collateral limit exceeded; potential margin call');if(extra>0.005)flags.add('Additional personal cash required; collateral draw insufficient');}
   else{const available=m<=hold?0:Math.max(0,shares-min/P); sharesSold=Math.min(available,feeNeed/P); funded=sharesSold*P; shares-=sharesSold;sold+=sharesSold;extra=feeNeed-funded;personal+=extra;if(extra>0.005)flags.add('Additional personal cash required; share sales restricted or insufficient');}
   if(shares*P+0.01<min)flags.add('Below minimum continuing holding assumption');
   cash+=personal;fees+=fee;interest+=interestPaid;shortfall+=extra;peak=Math.max(peak,debt/(shares*P||1)); if(m===1)month1=personal;
   monthly.push({month:m,price:P,fee,personal,interest:interestPaid,sharesSold,draw:leveraged?funded:0,shares,gross:shares*P,debt,net:shares*P-debt,shortfall:extra});
  }
  const gross=shares*price(term),net=gross-debt;
  return {name:`Privé ${leveraged?'50% LTV / '.replace('50%',Math.round(ltv*100)+'%'):''}${mode==='full'?'full fee':mode==='matched'?'matched costs':'zero target'}`,initial:E,month1,cash,fees,interest,shares,gross,debt,net,wealth:startWealth-E-cash+net,shortfall,sold,drawn,peak,flags:[...flags],monthly};
 }
 const memberRows=['full','matched','zero'].map(m=>member(m,false));const leveragedRows=['full','matched','zero'].map(m=>member(m,true));
 const own={initial:V,monthlyCost:traditionalMonthly,traditionalNet:propertyEnd-ownCash,gpaNet:V*price(term)/entry,shares:V/entry,assumption:'Debt-free owner; no occupancy after closing; agreed costs transfer. Taxes and transaction costs excluded.'};
 return {startWealth,traditionalMonthly,pmt,priceEnd:price(term),initialFee:V*f/12,owner:own,rows:[...trad,...memberRows,...leveragedRows]};
}
if(typeof module!=='undefined')module.exports={calculate};else root.PriveCalc={calculate};
})(typeof globalThis!=='undefined'?globalThis:this);
