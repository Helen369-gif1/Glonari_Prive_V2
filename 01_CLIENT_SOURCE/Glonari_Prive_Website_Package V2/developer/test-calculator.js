const {calculate}=require('./calculator.js');const assert=require('assert');
const x={value:20000000,personal:8000000,down:8000000,qualification:.4,fee:.085,escalation:0,ownership:.03,propertyGrowth:.05,gpaGrowth:.5,years:1,apr:.08,ltv:.5,mortgageRate:.0734,mortgageYears:30,entry:100,holdMonths:0,minHolding:0};
const z=calculate(x);const near=(a,b)=>assert(Math.abs(a-b)<.01,`${a} != ${b}`);
near(z.initialFee,1700000/12);near(z.traditionalMonthly,50000);near(z.owner.traditionalNet,20400000);near(z.owner.gpaNet,30000000);near(z.rows[2].net,12000000);near(z.rows[2].wealth,22300000);near(z.rows[2].cash,1700000);near(z.rows[3].cash,600000);near(z.rows[4].cash,0);
const flat=calculate({...x,gpaGrowth:0,years:3});assert(flat.rows[7].shortfall>0);assert(flat.rows[7].flags.length>0);near(flat.rows[7].net,8000000);
const neg=calculate({...x,gpaGrowth:-.25,years:3});assert(neg.rows[7].flags.some(f=>f.includes('Collateral limit exceeded')));
const hold=calculate({...x,holdMonths:12});near(hold.rows[4].cash,1700000);near(hold.rows[4].shortfall,1700000);
const escal=calculate({...x,years:3,escalation:.05});near(escal.rows[2].fees,1700000*(1+1.05+1.05**2));
near(calculate({...x,value:7100000,personal:2450000,down:2450000}).initialFee,603500/12);
for(const v of z.rows){near(v.net,v.gross-v.debt);near(v.wealth,z.startWealth-v.initial-v.cash+v.net);}
assert.throws(()=>calculate({...x,ltv:1}));assert.throws(()=>calculate({...x,ga:-2,gpaGrowth:-1}));
console.log('PASS: 8.5% reference, $20M owner/member, $7.1M example, 5% escalation, flat/adverse collateral, holding-period restrictions, common-wealth reconciliation, invalid inputs.');
