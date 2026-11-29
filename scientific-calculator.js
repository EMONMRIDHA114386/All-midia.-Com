
/* =================================================
   CASIO fx-100MS SCIENTIFIC CALCULATOR
   Complete replacement for scientific calculator.js
================================================= */

(() => {
"use strict";

if (window.__fx100msNew) return;
window.__fx100msNew = true;

const $ = id => document.getElementById(id);

const css = `
#fx-app {
position:fixed; inset:0; z-index:999999;
background:#17161c; color:white; overflow:auto;
font-family:Arial,sans-serif; padding:10px;
}
#fx-body {max-width:650px;margin:auto;background:#292730;
border:1px solid #625e68;border-radius:20px;padding:12px}
#fx-head {display:flex;justify-content:space-between;
align-items:center;padding:0 3px 12px}
#fx-head b {font-size:23px;font-style:italic}
#fx-head span {font-size:12px;text-align:right}
#fx-close {background:#b83e57;color:white;border:0;
padding:9px 13px;border-radius:8px;font-size:17px}
#fx-screen {background:#dce5d4;color:#182019;
border:7px solid #111;border-radius:9px;
height:150px;padding:10px;margin-bottom:14px;
font-family:monospace;overflow:hidden}
#fx-status {height:18px;text-align:center;font-size:12px}
#fx-exp {height:43px;font-size:19px;overflow-x:auto;
white-space:nowrap}
#fx-result {font-size:29px;text-align:right;
white-space:nowrap;overflow-x:auto}
#fx-controls {display:grid;grid-template-columns:repeat(5,1fr);
gap:8px;margin-bottom:13px}
.fx-control {height:49px;border:0;border-radius:12px;
background:linear-gradient(#55535d,#25242a);
color:white;font-size:14px;font-weight:bold;
box-shadow:0 4px 0 #111}
.fx-replay {display:grid;grid-template-columns:repeat(3,1fr);
grid-template-rows:repeat(3,15px);gap:0;align-items:center;
justify-items:center}
.fx-replay button {background:transparent;color:#ddd;
border:0;font-size:15px;padding:0}
.fx-replay .center {font-size:10px}
#fx-science {display:grid;grid-template-columns:repeat(6,1fr);
gap:8px;margin-bottom:12px}
#fx-numbers {display:grid;grid-template-columns:repeat(5,1fr);
gap:8px}
.fx-key {
position:relative;height:59px;border:0;border-radius:12px;
background:linear-gradient(#45434b,#25242a);
color:white;font-size:17px;font-weight:bold;
box-shadow:0 4px 0 #111;touch-action:manipulation;
}
.fx-key.num {background:linear-gradient(#c4c4c6,#85858a);
color:#151515;font-size:21px}
.fx-key.red {background:linear-gradient(#f18b9f,#c94060);
color:white}
.fx-key .main {display:block;margin-top:9px}
.fx-key .shift-label {
position:absolute;top:3px;left:4px;
font-size:9px;color:#f5d44e;font-weight:bold
}
.fx-key .alpha-label {
position:absolute;top:3px;right:4px;
font-size:9px;color:#f16b9b;font-weight:bold
}
.fx-key:active,.fx-control:active {
transform:translateY(3px);box-shadow:0 1px 0 #111
}
#fx-bottom {display:grid;grid-template-columns:repeat(3,1fr);
gap:8px;margin-top:14px}
#fx-bottom button {
padding:13px 3px;background:#393640;color:white;
border:1px solid #666;border-radius:10px;font-size:14px
}
#fx-panel {display:none;background:#1d1c22;
padding:12px;border-radius:12px;margin:10px 0}
#fx-panel button,#fx-panel input,#fx-panel select {
padding:10px;margin:4px;border-radius:7px;
border:1px solid #777
}
#fx-panel input,#fx-panel select {
background:#111;color:white;width:95%
}
#fx-help {font-size:11px;color:#aaa;text-align:center;
padding:12px 2px}
@media(max-width:380px) {
#fx-body {padding:8px}
#fx-science,#fx-numbers,#fx-controls {gap:6px}
.fx-key {height:52px;font-size:14px}
.fx-control {height:44px;font-size:12px}
}
`;

const style=document.createElement("style");
style.textContent=css;
document.head.appendChild(style);

let expression="";
let answer=0;
let memory=0;
let mode="COMP";
let angle="DEG";
let shift=false;
let alpha=false;
let history=[];
let historyIndex=-1;
let stats=[];
let currentBase="DEC";

/* ---------- Main calculator screen ---------- */

const app=document.createElement("div");
app.id="fx-app";
app.style.display="none";

app.innerHTML=`
<div id="fx-body">

<div id="fx-head">
<div>
<b>CASIO</b>
<div style="font-size:9px;color:#45c7a9">S-V.P.A.M.</div>
</div>
<div>
<span>SCIENTIFIC CALCULATOR</span>
<div style="text-align:right;font-size:12px">fx-100MS</div>
</div>
<button id="fx-close">✕</button>
</div>

<div id="fx-screen">
<div id="fx-status">COMP DEG</div>
<div id="fx-exp">0</div>
<div id="fx-result">0</div>
</div>

<div id="fx-controls">

<button class="fx-control" data-special="SHIFT">
<span style="color:#f5d44e">SHIFT</span>
</button>

<button class="fx-control" data-special="ALPHA">
<span style="color:#ef719b">ALPHA</span>
</button>

<div class="fx-control fx-replay">
<button data-special="UP">▲</button>
<button></button>
<button></button>
<button data-special="LEFT">◀</button>
<button class="center">REPLAY</button>
<button data-special="RIGHT">▶</button>
<button></button>
<button data-special="DOWN">▼</button>
<button></button>
</div>

<button class="fx-control" data-special="MODE">MODE</button>
<button class="fx-control" data-special="ON">ON</button>
</div>

<div id="fx-panel"></div>

<div id="fx-science"></div>
<div id="fx-numbers"></div>

<div id="fx-bottom">
<button data-special="ANGLE">DEG / RAD</button>
<button data-special="REPLAY">REPLAY</button>
<button data-special="MRC">MRC</button>
</div>

<div id="fx-help">
Yellow = SHIFT function &nbsp; | &nbsp;
Red = ALPHA function
</div>

</div>
`;

document.body.appendChild(app);

/* ---------- Button definitions ---------- */

const scienceKeys=[
[
{t:"CALC",v:"CALC",s:"SOLVE"},
{t:"∫ dx",v:"INTEGRAL",s:"d/dx"},
{t:"x⁻¹",v:"INV",s:"x!"},
{t:"x³",v:"^3",s:""},
{t:"a b/c",v:"/",s:"d/c"},
{t:"√",v:"sqrt(",s:""}
],
[
{t:"x²",v:"^2",s:"DEC",a:"A"},
{t:"^",v:"^",s:"HEX",a:"B"},
{t:"log",v:"log10(",s:"10^x",a:"C"},
{t:"ln",v:"log(",s:"e^x",a:"D"},
{t:"(-)",v:"-",s:"r∠θ",a:"E"},
{t:"°′″",v:"DMS",s:"°′″",a:"F"}
],
[
{t:"hyp",v:"HYP",s:""},
{t:"sin",v:"sin(",s:"sin⁻¹(",a:"D"},
{t:"cos",v:"cos(",s:"cos⁻¹(",a:"E"},
{t:"tan",v:"tan(",s:"tan⁻¹(",a:"F"},
{t:"RCL",v:"RCL",s:"STO",a:"A"},
{t:"ENG",v:"ENG",s:"←",a:"B"}
],
[
{t:"(",v:"(",s:"arg"},
{t:")",v:")",s:"Abs"},
{t:",",v:",",s:"Pol"},
{t:"M+",v:"M+",s:"M-",a:"M"}
]
];

const numberKeys=[
[
{t:"7",v:"7",s:"M",a:""},
{t:"8",v:"8",s:"M",a:""},
{t:"9",v:"9",s:"M",a:""},
{t:"DEL",v:"DEL",red:true},
{t:"AC",v:"AC",red:true}
],
[
{t:"4",v:"4",s:"μ",a:""},
{t:"5",v:"5",s:"m",a:""},
{t:"6",v:"6",s:"k",a:""},
{t:"×",v:"*",s:"nPr"},
{t:"÷",v:"/",s:"nCr"}
],
[
{t:"1",v:"1",s:"Σ-SUM",a:""},
{t:"2",v:"2",s:"Σ-VAR",a:""},
{t:"3",v:"3",s:"DIST",a:""},
{t:"+",v:"+",s:"Pol"},
{t:"−",v:"-",s:"Rec"}
],
[
{t:"0",v:"0",s:"Rnd"},
{t:".",v:".",s:"Ran#"},
{t:"EXP",v:"*10^",s:"π"},
{t:"Ans",v:"Ans",s:""},
{t:"=",v:"=",s:"DRG"}
]
];

/* ---------- Create buttons ---------- */

function createKey(k,area){
const b=document.createElement("button");
b.type="button";
b.className="fx-key "+(k.red?"red":"")+
(/^\d$/.test(k.t)||[".","EXP","Ans","="].includes(k.t)?" num":"");

b.dataset.value=k.v;

b.innerHTML=`
${k.s?`<span class="shift-label">${k.s}</span>`:""}
${k.a?`<span class="alpha-label">${k.a}</span>`:""}
<span class="main">${k.t}</span>
`;

b.addEventListener("click",()=>pressKey(k));
area.appendChild(b);
}

scienceKeys.forEach(row=>{
row.forEach(k=>createKey(k,$("fx-science")));
});

numberKeys.forEach(row=>{
row.forEach(k=>createKey(k,$("fx-numbers")));
});

/* ---------- Display ---------- */

function display(message){
$("fx-status").textContent=
`${mode}  ${angle}  ${shift?"SHIFT":""}  ${alpha?"ALPHA":""}`;

$("fx-exp").textContent=expression||"0";
$("fx-result").textContent=message||"0";
}

let result="0";

function refresh(){
display(result);
}

/* ---------- Mathematics ---------- */

function evaluateExpression(input){
if(!window.math)
throw Error("Math.js not loaded");

const scope={
Ans:answer,
M:memory,

sin:x=>Math.sin(angle==="DEG"?x*Math.PI/180:x),
cos:x=>Math.cos(angle==="DEG"?x*Math.PI/180:x),
tan:x=>Math.tan(angle==="DEG"?x*Math.PI/180:x),

asin:x=>angle==="DEG"?Math.asin(x)*180/Math.PI:Math.asin(x),
acos:x=>angle==="DEG"?Math.acos(x)*180/Math.PI:Math.acos(x),
atan:x=>angle==="DEG"?Math.atan(x)*180/Math.PI:Math.atan(x),

sinh:x=>Math.sinh(x),
cosh:x=>Math.cosh(x),
tanh:x=>Math.tanh(x),

log10:x=>Math.log10(x),
log:x=>Math.log(x)
};

return math.evaluate(input,scope);
}

function format(value){
if(typeof value==="number"){
if(!Number.isFinite(value))return String(value);
if(Math.abs(value)<1e-12)value=0;
return Number(value.toPrecision(10)).toString();
}
return math.format(value,{precision:10});
}

function calculate(){
try{
let v=evaluateExpression(expression);
result=format(v);

if(typeof v==="number")answer=v;
else if(v&&typeof v.re==="number"&&v.im===0)
answer=v.re;

if(expression){
history.push(expression);
historyIndex=history.length;
}
}catch(e){
result="Math ERROR";
}
refresh();
}

/* ---------- Key operations ---------- */

function pressKey(k){

const v=k.v;

if(v==="DEL"){
expression=expression.slice(0,-1);
result="0";
refresh();
return;
}

if(v==="AC"){
expression="";
result="0";
refresh();
return;
}

if(v==="CALC"){
calculate();
return;
}

if(v==="INV"){
expression+="1/(";
refresh();
return;
}

if(v==="^2"||v==="^3"){
expression+=v;
refresh();
return;
}

if(v==="INTEGRAL"){
numericIntegral();
return;
}

if(v==="HYP"){
expression+="sinh(";
refresh();
return;
}

if(v==="DMS"){
expression+="*1";
refresh();
return;
}

if(v==="M+"){
try{
memory+=Number(evaluateExpression(expression));
result="M="+memory;
}catch(e){}
refresh();
return;
}

if(v==="RCL"){
expression+=String(memory);
refresh();
return;
}

if(v==="ENG"){
try{
result=Number(answer).toExponential(3);
}catch(e){}
refresh();
return;
}

if(v==="="){
calculate();
return;
}

if(v==="Ans"){
expression+="Ans";
}else{
expression+=v;
}

result="0";
refresh();
}

/* ---------- SHIFT and ALPHA ---------- */

function pressShift(k){
if(!shift)return false;

const v=k.v;
const s=k.s;

shift=false;

if(v==="sin(")expression+="asin(";
else if(v==="cos(")expression+="acos(";
else if(v==="tan(")expression+="atan(";
else if(v==="^2")expression+="^0.5";
else if(v==="^")expression+="sqrt(";
else if(v==="log10(")expression+="10^(";
else if(v==="log(")expression+="exp(";
else if(v==="INV")expression+="factorial(";
else if(v==="CALC"){solvePrompt();return true;}
else if(v==="INTEGRAL"){numericDerivative();return true;}
else if(v==="M+"){memory-=Number(answer);result="M="+memory;}
else if(v==="RCL"){expression="";}
else if(v==="ENG"){expression=expression.slice(0,-1);}
else if(v==="x"||s)expression+=s;

refresh();
return true;
}

function pressAlpha(k){
if(!alpha)return false;

alpha=false;
const a=k.a;

if(a){
expression+=a;
}else if(k.v==="M+"){
expression+="M";
}else{
expression+=k.v;
}

refresh();
return true;
}

/* ---------- Button dispatcher ---------- */

function special(name){

if(name==="SHIFT"){
shift=!shift;alpha=false;refresh();return;
}

if(name==="ALPHA"){
alpha=!alpha;shift=false;refresh();return;
}

if(name==="MODE"){modeMenu();return;}

if(name==="ON"){
expression="";result="0";mode="COMP";
$("fx-panel").style.display="none";
refresh();return;
}

if(name==="ANGLE"){
angle=angle==="DEG"?"RAD":"DEG";
refresh();return;
}

if(name==="MRC"){
result="M="+memory;refresh();return;
}

if(name==="REPLAY"||name==="UP"){
if(history.length){
historyIndex=Math.max(0,historyIndex-1);
expression=history[historyIndex];
refresh();
}
return;
}

if(name==="DOWN"){
if(history.length){
historyIndex=Math.min(history.length-1,historyIndex+1);
expression=history[historyIndex];
refresh();
}
return;
}

if(name==="LEFT"){
expression=expression.slice(0,-1);refresh();return;
}

if(name==="RIGHT"){
return;
}
}

app.addEventListener("click",e=>{
const sp=e.target.closest("[data-special]");
if(sp){special(sp.dataset.special);return;}

const b=e.target.closest(".fx-key");
if(!b)return;

const k=[...scienceKeys,...numberKeys]
.flat().find(x=>x.v===b.dataset.value &&
x.t===b.querySelector(".main").textContent);

if(!k)return;

if(shift&&pressShift(k))return;
if(alpha&&pressAlpha(k))return;

pressKey(k);
});

/* ---------- Mode selection ---------- */

function modeMenu(){
const p=$("fx-panel");
p.style.display="block";

p.innerHTML=`
<b>MODE SELECT</b>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-top:10px">
${["COMP","CMPLX","SD","REG","BASE","EQN"].map(m=>
`<button data-mode="${m}">${m}</button>`).join("")}
</div>`;

p.querySelectorAll("[data-mode]").forEach(b=>{
b.onclick=()=>{
mode=b.dataset.mode;
expression="";
result="0";
p.style.display="none";

if(mode==="SD"||mode==="REG")statsPanel();
if(mode==="BASE")basePanel();
if(mode==="EQN")equationPanel();

refresh();
};
});
}

/* ---------- Statistics ---------- */

function statsPanel(){
const p=$("fx-panel");
p.style.display="block";
p.innerHTML=`
<b>STATISTICS</b>
<input id="fx-stat-input" placeholder="Enter data">
<button id="fx-stat-add">ADD</button>
<button id="fx-stat-calc">CALCULATE</button>
<p id="fx-stat-out">${stats.join(", ")}</p>`;

$("fx-stat-add").onclick=()=>{
const x=Number($("fx-stat-input").value);
if($("fx-stat-input").value!==""&&Number.isFinite(x))
stats.push(x);
statsPanel();
};

$("fx-stat-calc").onclick=()=>{
if(!stats.length)return;

const n=stats.length;
const mean=stats.reduce((a,b)=>a+b,0)/n;
const sd=Math.sqrt(stats.reduce((a,b)=>a+(b-mean)**2,0)/n);

result=`n=${n}  x̄=${format(mean)}  σ=${format(sd)}`;
refresh();
};
}

/* ---------- Base conversion ---------- */

function basePanel(){
const p=$("fx-panel");
p.style.display="block";
p.innerHTML=`
<b>BASE-N</b>
<select id="fx-base">
<option>DEC</option><option>BIN</option>
<option>OCT</option><option>HEX</option>
</select>
<input id="fx-base-input" placeholder="Enter number">
<button id="fx-base-convert">CONVERT</button>
<p id="fx-base-result"></p>`;

$("fx-base-convert").onclick=()=>{
const base=$("fx-base").value;
const radix={BIN:2,OCT:8,DEC:10,HEX:16}[base];
const n=parseInt($("fx-base-input").value,radix);

if(Number.isNaN(n)){
$("fx-base-result").textContent="Input ERROR";
return;
}

$("fx-base-result").textContent=
`BIN: ${n.toString(2)}
OCT: ${n.toString(8)}
DEC: ${n}
HEX: ${n.toString(16).toUpperCase()}`;
};
}

/* ---------- Equation ---------- */

function equationPanel(){
const p=$("fx-panel");
p.style.display="block";
p.innerHTML=`
<b>LINEAR EQUATION</b>
<p>aX + b = 0</p>
<input id="fx-eqa" type="number" placeholder="a">
<input id="fx-eqb" type="number" placeholder="b">
<button id="fx-eqsolve">SOLVE</button>
<p id="fx-eqresult"></p>`;

$("fx-eqsolve").onclick=()=>{
const a=Number($("fx-eqa").value);
const b=Number($("fx-eqb").value);

$("fx-eqresult").textContent=
a===0?(b===0?"Infinite solutions":"No solution"):
"X = "+format(-b/a);
};
}

/* ---------- Numerical calculus ---------- */

function numericIntegral(){
const fn=prompt("Function of x (example: x^2)");
if(!fn)return;
const a=Number(prompt("Lower limit"));
const b=Number(prompt("Upper limit"));
if(!Number.isFinite(a)||!Number.isFinite(b))return;

try{
const n=1000,h=(b-a)/n;
let sum=0;
for(let i=0;i<=n;i++){
const x=a+i*h;
const y=math.evaluate(fn,{x});
sum+=(i===0||i===n?1:i%2===0?2:4)*y;
}
result=format(sum*h/3);
refresh();
}catch(e){result="Math ERROR";refresh();}
}

function numericDerivative(){
const fn=prompt("Function of x (example: x^2)");
if(!fn)return;
const x=Number(prompt("Value of x"));
if(!Number.isFinite(x))return;

try{
const h=0.000001;
const f=t=>math.evaluate(fn,{x:t});
result=format((f(x+h)-f(x-h))/(2*h));
refresh();
}catch(e){result="Math ERROR";refresh();}
}

function solvePrompt(){
const variable=prompt("Enter variable (example: x)","x");
if(!variable)return;
const val=Number(prompt("Enter value for "+variable));
if(!Number.isFinite(val))return;
try{
result=format(math.evaluate(expression,{[variable]:val}));
refresh();
}catch(e){result="Math ERROR";refresh();}
}

/* ---------- Open and close ---------- */

$("fx-close").onclick=()=>{
app.style.display="none";
};

const openButton=$("openCalculator");

if(openButton){
openButton.onclick=()=>{
app.style.display="block";
refresh();
};
}else{
const btn=document.createElement("button");
btn.textContent="🧮 Calculator";
btn.style.cssText="width:100%;padding:18px;font-size:20px";
btn.onclick=()=>{
app.style.display="block";
refresh();
};
document.body.insertBefore(btn,document.body.firstChild);
}

refresh();

})();
