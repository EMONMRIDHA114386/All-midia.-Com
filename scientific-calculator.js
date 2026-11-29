
/* ==========================================
   SCIENTIFIC CALCULATOR
   CASIO fx-100MS STYLE
========================================== */

(function () {
"use strict";

if (window.scientificCalculatorLoaded) return;
window.scientificCalculatorLoaded = true;

const css = `
#sc-launch {
width:100%;padding:15px;border:1px solid #8885;
border-radius:14px;background:#202b35;color:white;
font-size:18px;font-weight:bold;
}
#sc-overlay {
position:fixed;inset:0;z-index:999999;
background:#101216;color:white;display:none;
overflow:auto;padding:12px;font-family:Arial;
}
#sc-shell {max-width:520px;margin:auto}
#sc-top {
display:flex;justify-content:space-between;
align-items:center;margin-bottom:12px
}
#sc-close {
padding:10px;background:#444;color:white;
border:0;border-radius:8px
}
#sc-calc {
background:#25232b;border-radius:20px;
padding:13px;border:1px solid #555
}
#sc-brand {
display:flex;justify-content:space-between;
padding:8px;margin-bottom:10px
}
#sc-brand b {font-size:22px;font-style:italic}
#sc-screen {
background:#d9e2d1;color:#172018;
border:5px solid #111;border-radius:7px;
min-height:95px;padding:8px;
font-family:monospace;margin-bottom:12px;
overflow:hidden
}
#sc-indicators {font-size:11px;height:16px}
#sc-expression {
font-size:17px;min-height:27px;
overflow-x:auto;white-space:nowrap
}
#sc-result {
font-size:25px;text-align:right;
min-height:32px;overflow-x:auto;
white-space:nowrap
}
#sc-modebar {
display:grid;grid-template-columns:repeat(3,1fr);
gap:6px;margin-bottom:10px
}
#sc-modebar button {
padding:8px;background:#393640;color:white;
border:1px solid #777;border-radius:7px
}
#sc-keys {
display:grid;grid-template-columns:repeat(5,1fr);
gap:8px
}
.sc-key {
height:48px;border:0;border-radius:9px;
background:linear-gradient(#aaa,#777);
color:#111;font-size:16px;font-weight:bold;
box-shadow:0 3px 0 #333
}
.sc-key.fn {
background:linear-gradient(#444,#222);
color:white
}
.sc-key.red {
background:linear-gradient(#f28a9c,#cf526c);
color:white
}
#sc-tools {display:flex;gap:7px;margin-top:12px}
#sc-tools button {
flex:1;padding:10px;background:#393640;
color:white;border:1px solid #777;border-radius:8px
}
#sc-panel {
display:none;background:#292832;
padding:12px;border-radius:10px;margin:10px 0
}
#sc-panel input,#sc-panel select {
width:100%;padding:10px;margin:5px 0;
background:#111;color:white;border:1px solid #777
}
#sc-panel button {
padding:9px;margin:4px;border:0;border-radius:6px
}
`;

const style=document.createElement("style");
style.textContent=css;
document.head.appendChild(style);

const launch=document.createElement("button");
launch.id="sc-launch";
launch.textContent="🧮 Scientific Calculator";

const wrap=document.createElement("div");
wrap.style.margin="12px 0";
wrap.appendChild(launch);

(document.querySelector("#tools, #apps, main") ||
 document.body).appendChild(wrap);

const overlay=document.createElement("div");
overlay.id="sc-overlay";

overlay.innerHTML=`
<div id="sc-shell">
<div id="sc-top">
<strong>Scientific Calculator</strong>
<button id="sc-close">✕</button>
</div>

<div id="sc-calc">

<div id="sc-brand">
<b>CASIO</b>
<span>SCIENTIFIC CALCULATOR fx-100MS</span>
</div>

<div id="sc-screen">
<div id="sc-indicators">COMP DEG</div>
<div id="sc-expression">0</div>
<div id="sc-result">0</div>
</div>

<div id="sc-modebar">
<button data-mode="COMP">COMP</button>
<button data-mode="CMPLX">CMPLX</button>
<button data-mode="SD">SD</button>
<button data-mode="REG">REG</button>
<button data-mode="BASE">BASE</button>
<button data-mode="EQN">EQN</button>
</div>

<div id="sc-panel"></div>
<div id="sc-keys"></div>

<div id="sc-tools">
<button id="sc-angle">DEG / RAD</button>
<button id="sc-replay">REPLAY</button>
<button id="sc-memory">MRC</button>
</div>

</div>
</div>
`;

document.body.appendChild(overlay);

const $=id=>document.getElementById(id);

let expr="";
let result="0";
let ans=0;
let memory=0;
let mode="COMP";
let angle="DEG";
let shift=false;
let alpha=false;
let history=[];
let statData=[];

const keys=[
["SHIFT","SHIFT","fn"],
["ALPHA","ALPHA","fn"],
["MODE","MODE","fn"],
["ON","ON","fn"],
["AC","AC","red"],

["CALC","CALC","fn"],
["∫dx","∫dx","fn"],
["x⁻¹","1/","fn"],
["x³","^3","fn"],
["DEL","DEL","red"],

["a b/c","/","fn"],
["√","sqrt(","fn"],
["x²","^2","fn"],
["^","^","fn"],
["log","log10(","fn"],

["ln","log(","fn"],
["(-)","-","fn"],
["°′″","deg(","fn"],
["hyp","hyp","fn"],
["sin","sin(","fn"],

["cos","cos(","fn"],
["tan","tan(","fn"],
["RCL","RCL","fn"],
["ENG","ENG","fn"],
["(","(","fn"],

[")",")","fn"],
[",",",","fn"],
["M+","M+","fn"],
["7","7",""],
["8","8",""],
["9","9",""],
["÷","/",""],

["4","4",""],
["5","5",""],
["6","6",""],
["×","*",""],

["1","1",""],
["2","2",""],
["3","3",""],
["+","+",""],

["0","0",""],
["."," .",""],
["EXP","*10^",""],
["Ans","Ans",""],
["=","=",""]
];

function drawKeys(){
const area=$("sc-keys");
area.innerHTML="";

keys.forEach(([label,value,cls])=>{
const b=document.createElement("button");
b.className="sc-key "+cls;
b.textContent=label;
b.onclick=()=>press(value);
area.appendChild(b);
});
}

function show(){
$("sc-indicators").textContent=
mode+"   "+angle+
(shift?"   SHIFT":"")+
(alpha?"   ALPHA":"");

$("sc-expression").textContent=expr||"0";
$("sc-result").textContent=result;
}

function evaluate(s){
if(!window.math)
throw Error("Math.js not loaded");

let x=s.replace(/π/g,"pi")
.replace(/Ans/g,String(ans));

const unit=angle==="DEG"?"deg":
angle==="GRA"?"grad":"rad";

x=x.replace(/\bsin\(/g,`sin(${unit},`)
.replace(/\bcos\(/g,`cos(${unit},`)
.replace(/\btan\(/g,`tan(${unit},`)
.replace(/\basin\(/g,`asin(${unit},`)
.replace(/\bacos\(/g,`acos(${unit},`)
.replace(/\batan\(/g,`atan(${unit},`);

return math.evaluate(x,{M:memory});
}

function format(v){
if(typeof v==="number"){
if(!Number.isFinite(v))return String(v);
return Number(v.toPrecision(10)).toString();
}
return math.format(v,{precision:10});
}

function calculate(){
try{
const value=evaluate(expr);
result=format(value);

if(typeof value==="number")ans=value;
else if(value&&typeof value.re==="number"&&value.im===0)
ans=value.re;

history.push(expr);
if(history.length>30)history.shift();

}catch(e){
result="Math ERROR";
}
show();
}

function press(v){

if(v==="SHIFT"){
shift=!shift;alpha=false;show();return;
}

if(v==="ALPHA"){
alpha=!alpha;shift=false;show();return;
}

if(v==="MODE"){
showModeMenu();return;
}

if(v==="ON"){
expr="";result="0";mode="COMP";show();return;
}

if(v==="AC"){
expr="";result="0";show();return;
}

if(v==="DEL"){
expr=expr.slice(0,-1);show();return;
}

if(v==="="||v==="CALC"){
calculate();return;
}

if(v==="M+"){
try{
memory+=Number(evaluate(expr));
result="M="+memory;
}catch(e){}
show();return;
}

if(v==="RCL"){
expr+=String(memory);show();return;
}

if(v==="ENG"){
try{result=Number(ans).toExponential(3)}catch(e){}
show();return;
}

if(v==="1/"){
expr="1/("+expr+")";calculate();return;
}

if(v==="^3"||v==="^2"){
expr+=v;show();return;
}

if(v==="sin("&&shift){
expr+="asin(";shift=false;show();return;
}

if(v==="cos("&&shift){
expr+="acos(";shift=false;show();return;
}

if(v==="tan("&&shift){
expr+="atan(";shift=false;show();return;
}

if(v==="sin("&&alpha){
expr+="sinh(";alpha=false;show();return;
}

if(v==="cos("&&alpha){
expr+="cosh(";alpha=false;show();return;
}

if(v==="tan("&&alpha){
expr+="tanh(";alpha=false;show();return;
}

if(v==="hyp"){
expr+="asinh(";show();return;
}

if(v==="Ans")v=String(ans);
if(v===" .")v=".";

expr+=v;
shift=false;
alpha=false;
show();
}

function showModeMenu(){
const p=$("sc-panel");
p.style.display="block";

p.innerHTML=`
<b>Select Mode</b>
<p>Choose calculation mode</p>
${["COMP","CMPLX","SD","REG","BASE","EQN"]
.map(m=>`<button data-pick="${m}">${m}</button>`).join("")}
`;

p.querySelectorAll("[data-pick]").forEach(b=>{
b.onclick=()=>setMode(b.dataset.pick);
});
}

function setMode(m){
mode=m;
expr="";
result="0";
$("sc-panel").style.display="none";

if(m==="SD"||m==="REG")showStats();
if(m==="BASE")showBase();
if(m==="EQN")showEquation();

show();
}

function showStats(){
const p=$("sc-panel");
p.style.display="block";

p.innerHTML=`
<b>${mode} Statistics</b>
<input id="sc-stat-value" placeholder="Enter number">
<button id="sc-stat-add">ADD</button>
<button id="sc-stat-calc">CALCULATE</button>
<p id="sc-stat-out"></p>
`;

$("sc-stat-add").onclick=()=>{
const n=Number($("sc-stat-value").value);
if($("sc-stat-value").value!==""&&Number.isFinite(n))
statData.push(n);
$("sc-stat-out").textContent=statData.join(", ");
};

$("sc-stat-calc").onclick=()=>{
if(!statData.length)return;

const n=statData.length;
const mean=statData.reduce((a,b)=>a+b,0)/n;
const variance=statData.reduce((a,b)=>a+(b-mean)**2,0)/n;

result=`n=${n} Mean=${format(mean)} SD=${format(Math.sqrt(variance))}`;
show();
};
}

function showBase(){
const p=$("sc-panel");
p.style.display="block";

p.innerHTML=`
<b>BASE-N CONVERTER</b>
<select id="sc-base">
<option>DEC</option>
<option>BIN</option>
<option>OCT</option>
<option>HEX</option>
</select>
<input id="sc-base-value" placeholder="Enter number">
<button id="sc-base-go">CONVERT</button>
<p id="sc-base-out"></p>
`;

$("sc-base-go").onclick=()=>{
const b=$("sc-base").value;
const radix={BIN:2,OCT:8,DEC:10,HEX:16}[b];
const n=parseInt($("sc-base-value").value,radix);

if(Number.isNaN(n)){
$("sc-base-out").textContent="Input ERROR";
return;
}

$("sc-base-out").textContent=
`BIN: ${n.toString(2)}
OCT: ${n.toString(8)}
DEC: ${n}
HEX: ${n.toString(16).toUpperCase()}`;
};
}

function showEquation(){
const p=$("sc-panel");
p.style.display="block";

p.innerHTML=`
<b>EQN Linear Solver</b>
<p>aX + b = 0</p>
<input id="sc-eq-a" type="number" placeholder="a">
<input id="sc-eq-b" type="number" placeholder="b">
<button id="sc-eq-go">SOLVE</button>
<p id="sc-eq-out"></p>
`;

$("sc-eq-go").onclick=()=>{
const a=Number($("sc-eq-a").value);
const b=Number($("sc-eq-b").value);

$("sc-eq-out").textContent=
a===0?(b===0?"Infinite solutions":"No solution"):
"X = "+format(-b/a);
};
}

launch.onclick=()=>{
overlay.style.display="block";
show();
};

$("sc-close").onclick=()=>{
overlay.style.display="none";
};

$("sc-angle").onclick=()=>{
angle=angle==="DEG"?"RAD":
angle==="RAD"?"GRA":"DEG";
show();
};

$("sc-replay").onclick=()=>{
if(!history.length)return;
expr=history[history.length-1];
result="REPLAY";
show();
};

$("sc-memory").onclick=()=>{
result="M="+memory;
show();
};

drawKeys();
show();

})();
