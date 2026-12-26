const $=id=>document.getElementById(id);
const ids=["actualHours","actualMinutes","previousHours","previousMinutes","q1","q2"];
const number=id=>{const v=String($(id).value).replace(",",".");return v.trim()===""?NaN:Number(v)};
const fmt=(n,d=8)=>Number.isFinite(n)?n.toFixed(d):"—";
function limitQuartInput(el){
  let value=el.value.replace(/\./g,",").replace(/[^0-9,]/g,"");
  const comma=value.indexOf(",");
  if(comma!==-1){
    value=value.slice(0,comma+1)+value.slice(comma+1).replace(/,/g,"").slice(0,1);
  }
  el.value=value;
}
function recalc(){
  const ah=number("actualHours"), am=number("actualMinutes"), ph=number("previousHours"), pm=number("previousMinutes");
  const actual=ah+am/60, previous=ph+pm/60, dtah=actual-previous;
  $("actualFraction").textContent=fmt(am/60); $("previousFraction").textContent=fmt(pm/60);
  $("tan").textContent=fmt(actual,2); $("tah").textContent=fmt(previous,2); $("dtah").textContent=fmt(dtah,2);
  [1,2].forEach(i=>{
    const q=number("q"+i), rate=q/dtah, valid=Number.isFinite(rate)&&dtah>0&&q>=0;
    $("rate"+i).textContent=valid?fmt(rate,3):"—";
    const good=valid&&rate<0.24;
    $("result"+i).className="result "+(good?"good":"bad");
    $("status"+i).textContent=valid?(good?"✓ НОРМА":"! ПРЕДЕЛ"):"ПРОВЕРЬ ВВОД";
  });
  const state={actualHours:$("actualHours").value,actualMinutes:$("actualMinutes").value,previousHours:$("previousHours").value,previousMinutes:$("previousMinutes").value,q1:$("q1").value,q2:$("q2").value};
  localStorage.setItem("oilCalcState",JSON.stringify(state));
}
ids.forEach(id=>$(id).addEventListener("input",()=>{
  if(id.startsWith("q")) limitQuartInput($(id));
  recalc();
}));
document.querySelectorAll("[data-step]").forEach(btn=>btn.addEventListener("click",()=>{
  const id=btn.dataset.step, el=$(id), delta=Number(btn.dataset.delta), old=number(id);
  const next=(Number.isFinite(old)?old:0)+delta;
  el.value=id.startsWith("q")?Math.max(0,Math.round(next*10)/10):id.endsWith("Minutes")?Math.min(59,Math.max(0,next)):next;
  el.dispatchEvent(new Event("input",{bubbles:true}));
}));
const saved=localStorage.getItem("oilCalcState");
if(saved){try{const s=JSON.parse(saved);ids.forEach(id=>{if(s[id]!==undefined)$(id).value=s[id]})}catch{}}
["q1","q2"].forEach(id=>limitQuartInput($(id)));
recalc();

// Удаляем данные старой функции истории расчётов.
localStorage.removeItem("oilCalcHistory");
