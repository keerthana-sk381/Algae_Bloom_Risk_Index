const $=id=>document.getElementById(id);
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function model(N,P,T,DO){P=Math.max(P,0.001);const NP=N/P,Ns=Math.min(N/3,1),Ps=Math.min(P/0.2,1),Ts=clamp((T-15)/15,0,1),Os=clamp((8-DO)/6,0,1),Rs=clamp(1-Math.abs(NP-7.2)/7.2,0,1);
const prob=100*(0.25*Ns+0.30*Ps+0.15*Ts+0.10*Os+0.20*Rs),depl=0.5*prob/100*DO;
return{NP,Ns,Ps,Ts,Os,Rs,prob,depl,pred:DO-depl,risk:prob<30?"Low":prob<=60?"Moderate":"High"}}
const col=r=>r==="Low"?"var(--g)":r==="Moderate"?"var(--a)":"var(--r)";
const f=(x,d=1)=>x.toFixed(d);
const sites=[["S1","Reference pond",[0.4,0.02,27,7.2],[0.6,0.03,26,6.9]],["S2","Farm drainage channel",[1.8,0.12,29,5.2],[2.6,0.22,30,3.8]],["S3","Irrigation tank",[1.1,0.07,29,6.0],[1.9,0.15,28,4.7]],["S4","Lake inlet zone",[1.4,0.10,28,5.6],[2.2,0.18,28,4.2]],["S5","Lake centre",[0.7,0.04,28,6.8],[1.1,0.07,27,6.1]]];
const weeks=[[1.8,0.12,29,5.2,6],[2.1,0.15,30,4.6,11],[2.6,0.22,30,3.8,24],[2.4,0.19,31,3.2,38],[1.9,0.13,29,4.1,19],[1.5,0.09,28,5.0,9]];
const tests=[["A: Clean pond",[0.3,0.01,22,8],11.0,7.56],["B: Mild runoff",[1.2,0.08,26,6],36.3,4.91],["C: Heavy runoff",[2,0.15,29,4.5],62.0,3.11],["D: Extreme case",[10,2,38,1],93.9,0.53],["E: Very low nutrients",[0.05,0.005,20,8.5],18.4,7.72],["F: Nitrogen-limited",[0.3,0.15,28,6],46.9,4.59]];
const chl=c=>c<=1?"Ultra-oligotrophic":c<=2.5?"Oligotrophic":c<=8?"Mesotrophic":c<=25?"Eutrophic":"Hypereutrophic";

/* navigation */
const pages=[["home","Home"],["analyzer","Data Input"],["data","Analysis Report"],["about","About"]];
$("nav").innerHTML=pages.map(p=>`<button data-go="${p[0]}">${p[1]}</button>`).join("");
function show(){let h=location.hash.slice(1);if(!pages.some(p=>p[0]===h))h="home";
document.querySelectorAll("section").forEach(s=>s.classList.toggle("on",s.id===h));
document.querySelectorAll("#nav button").forEach(b=>b.classList.toggle("on",b.dataset.go===h));scrollTo(0,0)}
document.addEventListener("click",e=>{const g=e.target.closest("[data-go]");if(g)location.hash=g.dataset.go});
addEventListener("hashchange",show);

/* inputs */
const defs=[["N","Nitrogen (nitrate-N, ppm)",0,10,0.1,2],["P","Phosphorus (phosphate-P, ppm)",0.001,5,0.001,0.15],["T","Water temperature (°C)",0,45,0.5,29],["DO","Dissolved oxygen (ppm)",0,14,0.1,4.5]];
$("inputs").innerHTML=defs.map(d=>`<label>${d[1]}</label><div class="row"><input type="range" id="r${d[0]}" min="${d[2]}" max="${d[3]}" step="${d[4]}" value="${d[5]}"><input type="number" id="n${d[0]}" step="${d[4]}" value="${d[5]}"></div>`).join("");
defs.forEach(d=>{$("r"+d[0]).oninput=e=>{$("n"+d[0]).value=e.target.value;run(false)};$("n"+d[0]).oninput=e=>{$("r"+d[0]).value=e.target.value;run(false)}});
$("presets").innerHTML=sites.map((s,i)=>`<button class="btn alt" data-p="${i},2">${s[0]} dry</button><button class="btn alt" data-p="${i},3">${s[0]} rain</button>`).join("");
$("presets").onclick=e=>{const p=e.target.dataset.p;if(!p)return;const[i,k]=p.split(",");const v=sites[i][k];["N","P","T","DO"].forEach((n,j)=>{$("n"+n).value=v[j];$("r"+n).value=v[j]});run(true)};
$("go").onclick=()=>run(true);

/* gauge */
function gauge(svg,p,risk){const pt=(a,r)=>[100+r*Math.cos(a*Math.PI/180),100-r*Math.sin(a*Math.PI/180)];
const arc=(a,b)=>{const s=pt(180-a*1.8,80),e=pt(180-b*1.8,80);return `<path d="M${s[0]} ${s[1]}A80 80 0 0 1 ${e[0]} ${e[1]}" fill="none" stroke-width="16" style="stroke:${a<30?"var(--g)":a<60?"var(--a)":"var(--r)"}"/>`};
const n=pt(180-p*1.8,64);
svg.innerHTML=arc(0,30)+arc(30,60)+arc(60,100)+`<line x1="100" y1="100" x2="${n[0]}" y2="${n[1]}" stroke-width="3" stroke-linecap="round" style="stroke:var(--text)"/><circle cx="100" cy="100" r="6" style="fill:var(--text)"/><text x="100" y="118" text-anchor="middle" style="font-size:12px;font-weight:700">${f(p)}% · ${risk}</text>`}

/* analysis */
const hist=[];let last=null;
function run(save){let N=+$("nN").value,P=+$("nP").value,T=+$("nT").value,DO=+$("nDO").value;const w=[];
if(isNaN(N)||isNaN(P)||isNaN(T)||isNaN(DO)){$("warns").innerHTML='<div class="warn">Please enter numbers in all fields.</div>';return}
if(N>10){N=10;w.push("Nitrogen above 10 ppm was capped at 10.")}if(N<0)N=0;
if(P<0.001){P=0.001;w.push("Phosphorus below 0.001 ppm was set to 0.001 to avoid division by zero.")}if(P>5){P=5;w.push("Phosphorus above 5 ppm was capped at 5.")}
if(T<0||T>45){$("warns").innerHTML='<div class="warn">Temperature must be between 0 and 45 °C.</div>';return}
if(DO<0||DO>14){w.push("Dissolved oxygen should be 0–14 ppm; values above saturation need re-measurement.");DO=clamp(DO,0,14)}
$("warns").innerHTML=w.map(x=>`<div class="warn">${x}</div>`).join("");
const m=model(N,P,T,DO);last={N,P,T,DO,m};render(last);
if(save){hist.unshift({N,P,T,DO,m,t:new Date().toLocaleTimeString()});hist.length=Math.min(hist.length,10);renderHist()}}
function interp(np){return np<5.8?"N : P is well below 7.2, so the water is nitrogen-limited: control nitrogen sources (urea, nitrate).":np>8.6?"N : P is well above 7.2, so the water is phosphorus-limited: control phosphorus first (DAP, eroded soil).":"N : P is close to 7.2, so both nutrients are plentiful and conditions favour algae: control both."}
function advice(r){return r==="Low"?"Bloom unlikely now. Routine monthly monitoring.":r==="Moderate"?"Conditions can support a bloom. Monitor weekly and delay fertilizer before rain.":"Bloom likely; oxygen depletion and fish kill possible. Check DO daily, stop nutrient inflow, aerate and inform authorities."}
function render(s){const m=s.m;gauge($("g2"),m.prob,m.risk);gauge($("g1"),m.prob,m.risk);
$("riskpill").innerHTML=`<span class="pill ${m.risk}">${m.risk} risk</span>`;
$("kpi").innerHTML=[["Bloom probability",f(m.prob)+"%"],["N : P ratio",f(m.NP)+" : 1"],["Oxygen depletion",f(m.depl,2)+" ppm"],["Predicted DO",f(m.pred,2)+" ppm"]].map(k=>`<div><b>${k[1]}</b><span>${k[0]}</span></div>`).join("");
$("interp").textContent=interp(m.NP);
$("advice").innerHTML="<b>Advice:</b> "+advice(m.risk)+(m.pred<5?" Predicted DO is below the 5 ppm fish-stress level"+(m.pred<2?" and below the 2 ppm fish-kill level.":"."):"");
$("scores").innerHTML=[["Nitrogen Ns",m.Ns,"0.25"],["Phosphorus Ps",m.Ps,"0.30"],["Temperature Ts",m.Ts,"0.15"],["Oxygen Os",m.Os,"0.10"],["Ratio Rs",m.Rs,"0.20"]].map(x=>`<div style="margin:8px 0"><div style="display:flex;justify-content:space-between"><span>${x[0]} <span class="note">(weight ${x[2]})</span></span><b>${f(x[1],3)}</b></div><div class="bar"><i style="width:${x[1]*100}%"></i></div></div>`).join("");
const vals=[s.N/3*100,s.P/0.2*100],mx=Math.max(120,...vals);
$("nc").innerHTML=[["Nitrogen",vals[0]],["Phosphorus",vals[1]]].map((v,i)=>{const h=v[1]/mx*130;return `<rect x="${50+i*130}" y="${150-h}" width="70" height="${h}" rx="3" style="fill:${i?"var(--b1)":"var(--b2)"}"/><text x="${85+i*130}" y="${144-h}" text-anchor="middle">${f(v[1],0)}%</text><text x="${85+i*130}" y="164" text-anchor="middle">${v[0]}</text>`}).join("")+`<line x1="30" x2="310" y1="${150-100/mx*130}" y2="${150-100/mx*130}" stroke-dasharray="4" style="stroke:var(--r)"/><text x="312" y="${153-100/mx*130}" text-anchor="end" style="fill:var(--r)">100% high reference</text>`;
$("latest").innerHTML=`<b>CURRENT RISK: <span style="color:${col(m.risk)}">${m.risk.toUpperCase()}</span></b><br>Nitrogen: ${f(s.N)} ppm<br>Phosphorus: ${f(s.P,3)} ppm<br>Temp / DO: ${f(s.T)} °C / ${f(s.DO)} ppm<br>Predicted DO: ${f(m.pred,2)} ppm`}
function renderHist(){$("hist").innerHTML="<tr><th>Time</th><th>N</th><th>P</th><th>Temp</th><th>DO</th><th>N : P</th><th>Prob.</th><th>Risk</th><th>Pred. DO</th></tr>"+hist.map(h=>`<tr><td>${h.t}</td><td>${f(h.N)}</td><td>${f(h.P,3)}</td><td>${f(h.T)}</td><td>${f(h.DO)}</td><td>${f(h.m.NP)}</td><td>${f(h.m.prob)}%</td><td><span class="pill ${h.m.risk}">${h.m.risk}</span></td><td>${f(h.m.pred,2)}</td></tr>`).join("")}

/* report page */
const head="<tr><th>Site</th><th>N</th><th>P</th><th>Temp</th><th>DO</th><th>N : P</th><th>Prob. %</th><th>Risk</th><th>Pred. DO</th></tr>";
const rowS=(s,v)=>{const m=model(...v);return `<tr><td>${s}</td><td>${v[0]}</td><td>${v[1]}</td><td>${v[2]}</td><td>${v[3]}</td><td>${f(m.NP)}</td><td>${f(m.prob)}</td><td><span class="pill ${m.risk}">${m.risk}</span></td><td>${f(m.pred)}</td></tr>`};
$("t81").innerHTML=head+sites.map(s=>rowS(s[0],s[2])).join("");
$("t82").innerHTML=head+sites.map(s=>rowS(s[0],s[3])).join("");
$("t83").innerHTML="<tr><th>Week</th><th>N</th><th>P</th><th>Temp</th><th>DO</th><th>Chl-a µg/L</th><th>Prob. %</th><th>Risk</th><th>Chl-a class</th></tr>"+weeks.map((w,i)=>{const m=model(...w.slice(0,4));return `<tr><td>${i+1}</td><td>${w[0]}</td><td>${w[1]}</td><td>${w[2]}</td><td>${w[3]}</td><td>${w[4]}</td><td>${f(m.prob)}</td><td><span class="pill ${m.risk}">${m.risk}</span></td><td>${chl(w[4])}</td></tr>`}).join("");
$("t92").innerHTML="<tr><th>Case</th><th>N, P, T, DO</th><th>Expected prob.</th><th>Model prob.</th><th>Expected pred. DO</th><th>Model pred. DO</th><th>Check</th></tr>"+tests.map(t=>{const m=model(...t[1]),ok=Math.abs(m.prob-t[2])<0.06&&Math.abs(m.pred-t[3])<0.006;return `<tr><td>${t[0]}</td><td>${t[1].join(", ")}</td><td>${t[2]}</td><td>${f(m.prob)}</td><td>${t[3]}</td><td>${f(m.pred,2)}</td><td>${ok?"✓ matches":"✗ differs"}</td></tr>`}).join("");
(function(){const L=sites.map(s=>[s[0],model(...s[2]).prob,model(...s[3]).prob]);let h="";
[30,60].forEach((v,i)=>{const y=160-v*1.4;h+=`<line x1="40" x2="390" y1="${y}" y2="${y}" stroke-dasharray="4" style="stroke:${i?"var(--r)":"var(--a)"}"/><text x="38" y="${y+3}" text-anchor="end">${v}</text>`});
L.forEach((l,i)=>{const x=55+i*68;[[l[1],0,"var(--b1)"],[l[2],26,"var(--b2)"]].forEach(b=>{const hh=b[0]*1.4;h+=`<rect x="${x+b[1]}" y="${160-hh}" width="24" height="${hh}" rx="2" style="fill:${b[2]}"/><text x="${x+b[1]+12}" y="${156-hh}" text-anchor="middle">${f(b[0],0)}</text>`});h+=`<text x="${x+25}" y="176" text-anchor="middle">${l[0]}</text>`});
$("c82").innerHTML=h+'<line x1="40" x2="390" y1="160" y2="160" style="stroke:var(--line)"/>'})();
(function(){const X=i=>50+i*60,P=weeks.map((w,i)=>[X(i),160-model(...w.slice(0,4)).prob*1.4]),C=weeks.map((w,i)=>[X(i),160-w[4]*2.8]);
const pl=(a,c,d)=>`<polyline fill="none" stroke-width="2" ${d?'stroke-dasharray="5 3"':""} style="stroke:${c}" points="${a.map(p=>p.join(",")).join(" ")}"/>`+a.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3.5" style="fill:${c}"/>`).join("");
$("c83").innerHTML='<line x1="40" x2="390" y1="160" y2="160" style="stroke:var(--line)"/>'+pl(P,"var(--g)")+pl(C,"#8e44ad",1)+weeks.map((w,i)=>`<text x="${X(i)}" y="176" text-anchor="middle">Wk ${i+1}</text>`).join("")+'<text x="45" y="12" style="fill:var(--g)">— Model probability (%), 0–100</text><text x="215" y="12" style="fill:#8e44ad">- - Chlorophyll-a (µg/L), 0–50</text>'})();

addEventListener("load",()=>{show();run(true)});
