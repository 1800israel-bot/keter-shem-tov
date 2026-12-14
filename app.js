/* כתר שם טוב עם ביאור – אתר עיון והגהה */
(() => {
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const API = (window.KST_CONFIG || {}).api;
function heb(n){const o=["","א","ב","ג","ד","ה","ו","ז","ח","ט"],t=["","י","כ","ל","מ","נ","ס","ע","פ","צ"],h=["","ק","ר","ש","ת"];
 let s="";while(n>=400){s+="ת";n-=400}s+=h[Math.floor(n/100)];n%=100;
 if(n===15)return s+"טו";if(n===16)return s+"טז";s+=t[Math.floor(n/10)]+o[n%10];return s}
const ks = l => esc(l.replace(/^\+/,"")).replace(/\^([א-ת])/g,"<sup>$1</sup>");
const fmt = ts => { try { const d=new Date(ts); return d.toLocaleDateString("he-IL")+" "+d.toLocaleTimeString("he-IL",{hour:"2-digit",minute:"2-digit"}); } catch(_) { return ""; } };

// ---- key: from ?k= or #k=, remembered on this device ----
let KEY = null;
try {
  const u = new URL(location.href), k = u.searchParams.get("k") || (location.hash.match(/k=([\w-]+)/)||[])[1];
  if (k) { localStorage.setItem("kst_k", k); u.searchParams.delete("k"); history.replaceState(null,"",u.pathname+u.search+(location.hash.startsWith("#k=")?"":location.hash)); }
  KEY = k || localStorage.getItem("kst_k");
} catch(_) {}

let K=null, KH={}, B={}, META={}, C=[], AP={}, PR={}, VIEW=false, USER="", q="", only=false, onlyc=false;
const PARTS=[["v0","פתיחה: אגרת הקודש","אגרת הבעש\"ט לגיסו רבי גרשון מקוטוב","img/cover.jpg",0],
 ["v1","חלק ראשון","מספור: כתר שם טוב השלם (קה\"ת) · נוסח: זאלקווא, תקנ\"ד","img/hall.jpg",1],
 ["v2","חלק שני","מספור: כתר שם טוב השלם (קה\"ת) · נוסח: זאלקווא, תקנ\"ה","img/shtender.jpg",2]];
const MEDS=["aron","lamp","pillar","shtender","bimah","window","books","plaque"];
const PH=["img/hall.jpg","img/shtender.jpg","img/cover.jpg"];

function toast(t){const e=$("#toast");e.textContent=t;e.style.display="block";clearTimeout(e._t);e._t=setTimeout(()=>e.style.display="none",2600)}

async function api(body){
  const r = await fetch(API, {method:"POST", headers:{"Content-Type":"text/plain;charset=utf-8"}, body:JSON.stringify(Object.assign({k:KEY},body))});
  const j = await r.json(); if(!j.ok) throw new Error(j.error||"שגיאה"); return j;
}
async function loadData(){
  const r = await fetch(API+(API.includes("?")?"&":"?")+"k="+encodeURIComponent(KEY)+"&t="+Date.now());
  const j = await r.json(); if(!j.ok) throw new Error(j.error||"שגיאה");
  USER=j.user; VIEW=j.role==="view"; PR=j.proof||{}; B=j.biurim||{}; META=j.meta||{}; C=j.comments||[]; AP=j.approvals||{};
}

function band(ref){const L=(KH[ref]||[]).filter(x=>!x.startsWith("+"));if(!L.length){const A=KH[ref]||[];return A.length?ks(A[0]):""}
 const a=L[0].split("–")[0],z=L[L.length-1].split("–").pop();return a===z?ks(a):ks(a)+"–"+ks(z)}
function fw(h){return h.replace(/^(\S+)/,'<b class="fw">$1</b>')}

function para(text, ref, where, idx, first, label){
  let h = esc(text); if(q) h = h.split(esc(q)).join("<mark>"+esc(q)+"</mark>");
  if(first) h = fw(h);
  const ed = where==="b" && !VIEW ? `<span class="pbtns"><button class="pe" data-act="pedit" data-ref="${ref}" data-i="${idx}" title="עריכת הפסקה" aria-label="עריכת הפסקה">✏️</button><button class="pe pi" data-act="pins" data-ref="${ref}" data-i="${idx}" title="הוספת פסקה אחרי זו" aria-label="הוספת פסקה אחרי זו">➕</button></span>` : "";
  return `<p data-ref="${ref}" data-w="${where}" data-i="${idx}">${ed}${label||""}${h}</p>`;
}
function notes(ref){
  const cs=C.filter(c=>c.ref===ref&&!c.parent);
  return `<div class="notes">${cs.map(c=>`<p class="nt"><b>${esc(c.user)}:</b> ${esc(c.text)}${c.user===USER?` <button class="lnk" data-act="del" data-id="${c.id}">מחיקה</button>`:""}</p>`).join("")}</div>`;
}
function tools(ref, b){
  if(VIEW) return "";
  const ap = AP[ref];
  return `<div class="rbar">
   ${b?`<button class="btn" data-act="padd" data-ref="${ref}">➕ הוספת פסקה</button>`:`<button class="btn pri" data-act="edit" data-ref="${ref}">➕ הוספת ביאור</button>`}
   ${b?`<button class="btn ok${ap?" on":""}" data-act="approve" data-ref="${ref}">${ap?"✔ מאושר":"סימון כמאושר"}</button>`:""}
   <button class="btn" data-act="gen" data-ref="${ref}">הערה</button>
  </div>${notes(ref)}`;
}
function sim(vk,vi,ci,paras){
 const ref=vi+":"+(ci+1),b=B[ref],id="s-"+vi+"-"+(ci+1),k=vi*300+ci, LB=KH[ref]||[];
 const src=paras.map((p,j)=>para(p,ref,"s",j,j===0,paras.length>1&&LB[j]&&!LB[j].startsWith("+")?`<b class="pl">${ks(LB[j])}.</b>`:"")).join("");
 const med=`<span class="med"><img src="img/b_${MEDS[k%MEDS.length]}.png" alt="" loading="lazy"></span>`;
 const pr=(PR[ref]||[]);
 const ap=(AP[ref]?`<span class="appr">✔ מאושר</span>`:"")+(pr.length?`<span class="proof">הוגה ע"י ${pr.map(esc).join(" · ")}</span>`:"");
 const candle=`<div class="divi"><svg viewBox="0 0 46 40" aria-hidden="true"><use href="#cnd"/></svg></div>`;
 if(!b) return `<article class="leaf siman plain" id="${id}"><div class="shead">${med}<div class="st"><span class="n">${band(ref)||heb(ci+1)}</span></div></div>
  <div class="sbody"><div class="src">${src}</div>${VIEW?"":`<p class="empty">עדיין אין ביאור לסימן זה</p>`}${tools(ref,null)}</div></article>`;
 let bi=0;
 const body=(b.biur||[]).map((x,i)=>{if(x.startsWith("## "))return `<h5 class="subh">${esc(x.slice(3))}</h5>`;const r=para(x,ref,"b",i,bi===0);bi++;return r}).join("");
 const m=!VIEW&&META[ref]&&META[ref].by&&META[ref].by!=="בסיס"?`<p class="edited">נערך לאחרונה ע"י ${esc(META[ref].by)} · ${fmt(META[ref].at)}</p>`:"";
 const te=VIEW?"":` <button class="pe te" data-act="tedit" data-ref="${ref}" title="עריכת הכותרת" aria-label="עריכת הכותרת">✏️</button>`;
 const hint=VIEW?"":`<p class="ehint">לעריכה: ✏️ ליד פסקה פותח אותה לתיקון · ➕ מוסיף פסקה חדשה אחריה</p>`;
 return `<article class="leaf siman" id="${id}">
  <div class="shead" style="--ph:url(${PH[k%PH.length]})">${med}<div class="st"><span class="n">${band(ref)||heb(ci+1)}</span><h4>${esc(b.title)}${te}</h4>${ap}</div></div>
  <div class="sbody"><div class="src"><span class="lab">לשון הבעש"ט</span>${src}</div>${candle}
  <div class="blabel">ביאור</div>${hint}${b.scope?`<p class="scope">${esc(b.scope).replace(/([א-ת])\^([א-ת])/g,"$1<sup>$2</sup>")}</p>`:""}${m}
  <div class="biur">${body}</div>
  ${b.missing?`<p class="miss">חלק מהסימן עדיין לא התבאר בשיעור</p>`:""}
  ${tools(ref,b)}</div></article>`;
}
function render(keep){
 const y=window.scrollY; let html="",shown=0;
 PARTS.forEach(([vk,name,sub,img,vi])=>{
  if(!K[vk])return;let part="";
  K[vk].forEach((paras,ci)=>{
   const ref=vi+":"+(ci+1),b=B[ref];if(!paras.length)return;
   if(only&&!b)return;
   
   if(q){const all=paras.join(" ")+(b?(b.biur||[]).join(" ")+(b.title||""):"");if(!all.includes(q))return}
   part+=sim(vk,vi,ci,paras);shown++});
  if(part)html+=`<div class="band" id="part-${vi}"><img src="${img}" alt="" loading="lazy"><h2>${name}<small>${sub}</small></h2></div><div class="frieze"></div>`+part});
 $("#parts").innerHTML=html||`<p class="loading">לא נמצאו סימנים</p>`;
 const done=Object.keys(B).length,apn=Object.values(AP).filter(Boolean).length;
 const prn=Object.keys(PR).filter(r=>B[r]&&PR[r].length).length;
 $("#prog").textContent=`${done} סימנים עם ביאור · ${prn} הוגהו`+(q||only?` · מוצגים ${shown}`:"");
 toc(); if(keep) window.scrollTo(0,y);
}
function toc(){
 let h="";PARTS.forEach(([vk,name,sub,img,vi])=>{if(!K[vk])return;h+=`<h4>${name}</h4>`;K[vk].forEach((p,ci)=>{if(!p.length)return;const r=vi+":"+(ci+1);
  h+=`<a href="#s-${vi}-${ci+1}" class="${B[r]?"has":""}${AP[r]?" ap":""}" title="${B[r]?esc(B[r].title):""}">${band(r)||heb(ci+1)}</a>`})});
 $("#tocg").innerHTML=h}
function go(id){const el=document.getElementById(id);if(el)el.scrollIntoView({block:"start"})}

// ---- dialogs ----
function dialog(html, onOk){
  const d=$("#dlg"), f=$("#dform"); f.innerHTML=html+`<div class="row"><button class="btn pri" value="ok">שמירה</button><button class="btn" value="cancel" formnovalidate>ביטול</button></div>`;
  d.returnValue=""; d.showModal(); const ta=f.querySelector("textarea,input"); if(ta) setTimeout(()=>ta.focus(),50);
  d.onclose=async()=>{ if(d.returnValue!=="ok") return; try{ await onOk(f); }catch(e){ alert("לא נשמר: "+e.message); } };
}
function commentDlg(ref, where, idx, quote, parent){
  dialog(`<h3>הערה</h3>${quote?`<p class="qq">${esc(quote)}</p>`:""}<textarea name="t" required placeholder="הערה לישראל על הסימן"></textarea>`,
   async f=>{ const text=f.t.value.trim(); if(!text) return;
     const r=await api({a:"comment",ref,where,idx,quote,text,parent});
     C.push({id:r.id,ts:new Date().toISOString(),user:USER,ref,where:where||"",idx:idx??"",quote:quote||"",text,status:"open",parent:parent||"",resolved_by:""});
     render(true); toast("ההערה נשמרה"); });
}
function editDlg(ref){
  const b=B[ref]; const txt=b?(b.biur||[]).join("\n\n"):"";
  dialog(`<h3>${b?"עריכת הביאור":"ביאור חדש"} · סימן ${band(ref)}</h3>
   <input type="text" name="title" placeholder="כותרת הסימן" value="${esc(b?b.title:"")}" required>
   <p class="hint">כל פסקה מופרדת בשורה ריקה. שורה שמתחילה ב־## היא כותרת משנה. הנוסח הקודם נשמר בהיסטוריה.</p>
   <textarea class="big" name="t" required>${esc(txt)}</textarea>`,
   async f=>{ const biur=f.t.value.split(/\n\s*\n/).map(x=>x.replace(/\s*\n\s*/g," ").trim()).filter(Boolean);
     const title=f.title.value.trim();
     const r=await api({a:"save",ref,title,biur,expect:META[ref]&&META[ref].at});
     B[ref]=Object.assign({},b||{status:"ready"},{title,biur}); META[ref]={by:USER,at:r.at}; markProof(ref); render(true); toast("הביאור נשמר"); });
}

const PROOFERS=["הרב איל","ישראל","מושון"];
function markProof(ref){if(!PROOFERS.includes(USER))return;const a=PR[ref]=PR[ref]||[];if(!a.includes(USER))a.push(USER)}
async function saveBiur(ref, biur){
  const b=B[ref]; const r=await api({a:"save",ref,title:b.title,biur,expect:META[ref]&&META[ref].at});
  b.biur=biur; META[ref]={by:USER,at:r.at}; markProof(ref);
}
function inlineEdit(ref, i, isNew, after){
  const anchor = document.querySelector(`p[data-ref="${ref}"][data-w="b"][data-i="${isNew?after:i}"]`);
  const p = isNew ? null : anchor;
  const box=document.createElement("div"); box.className="ied";
  const cur = isNew ? "" : B[ref].biur[i];
  box.innerHTML=`<textarea>${esc(cur)}</textarea><div class="row"><button class="btn pri" data-k="s">שמירה</button><button class="btn" data-k="c">ביטול</button>${isNew?"":`<button class="btn" data-k="d">מחיקת הפסקה</button>`}</div>`;
  if(p) p.replaceWith(box); else if(isNew && after!==undefined && anchor) anchor.after(box); else document.querySelector(`#s-${ref.replace(":","-")} .biur`).append(box);
  const ta=box.querySelector("textarea"); ta.style.height=Math.max(120,ta.scrollHeight+10)+"px"; ta.focus();
  box.addEventListener("click", async e=>{
    const k=e.target.dataset.k; if(!k) return;
    if(k==="c"){render(true);return}
    const arr=B[ref].biur.slice();
    if(k==="d"){ if(!confirm("למחוק את הפסקה?")) return; arr.splice(i,1); }
    else { const v=ta.value.replace(/\s*\n\s*/g," ").trim(); if(!v){render(true);return} if(isNew){ if(after!==undefined) arr.splice(after+1,0,v); else arr.push(v); } else arr[i]=v; }
    e.target.disabled=true; e.target.textContent="שומר…";
    try{ await saveBiur(ref,arr); render(true); toast("נשמר"); }catch(err){ alert("לא נשמר: "+err.message); e.target.disabled=false; e.target.textContent="שמירה"; }
  });
}
// ---- events ----
document.addEventListener("click", async e=>{
  const t=e.target.closest("[data-act]"); if(!t) return;
  const a=t.dataset.act, ref=t.dataset.ref, id=t.dataset.id;
  try{
    if(a==="gen") commentDlg(ref,"","","","");
    if(a==="pedit") inlineEdit(ref,+t.dataset.i,false);
    if(a==="padd") inlineEdit(ref,-1,true);
    if(a==="pins") inlineEdit(ref,-1,true,+t.dataset.i);
    if(a==="tedit") dialog(`<h3>כותרת הסימן</h3><input type="text" name="title" required value="${esc(B[ref].title)}">`, async f=>{ const title=f.title.value.trim(); if(!title) return;
      const r=await api({a:"save",ref,title,biur:B[ref].biur,expect:META[ref]&&META[ref].at}); B[ref].title=title; META[ref]={by:USER,at:r.at}; markProof(ref); render(true); toast("הכותרת נשמרה"); });
    if(a==="edit") editDlg(ref);
    if(a==="approve"){const on=!AP[ref]; await api({a:"approve",ref,on}); AP[ref]=on?{user:USER,ts:new Date().toISOString()}:null; if(on) markProof(ref); render(true); toast(on?"הסימן סומן כמאושר":"האישור הוסר");}
    if(a==="resolve"||a==="reopen"){await api({a,id}); const c=C.find(x=>x.id===id); c.status=a==="resolve"?"done":"open"; c.resolved_by=a==="resolve"?USER:""; render(true);}
    if(a==="del"){ if(!confirm("למחוק את ההערה?")) return; await api({a:"delcomment",id}); C=C.filter(x=>x.id!==id&&x.parent!==id); render(true);}
  }catch(err){alert("לא נשמר: "+err.message)}
});
let tm;$("#q").addEventListener("input",e=>{clearTimeout(tm);tm=setTimeout(()=>{q=e.target.value.trim();render()},250)});
$("#only").addEventListener("change",e=>{only=e.target.checked;render()});

// ---- start ----
(async()=>{
  if(!KEY||!API){$("#parts").innerHTML=`<div class="leaf gate"><h3 class="sec">נדרש קישור אישי</h3><p>האתר פתוח רק בקישור האישי שנשלח אליכם. אם קיבלתם קישור, פתחו אותו שוב.</p></div>`;return}
  try{
    const [k,kh]=await Promise.all([fetch("kst.json").then(r=>r.json()),fetch("kehot.json").then(r=>r.json())]); K=k;KH=kh;
    await loadData();
    if(VIEW){document.body.classList.add("view");only=true;$("#only").checked=true;$("#who").textContent="";}else $("#who").textContent="שלום, "+USER;
    render(); if(location.hash.startsWith("#s-")) setTimeout(()=>go(location.hash.slice(1)),300);
  }catch(e){$("#parts").innerHTML=`<div class="leaf gate"><h3 class="sec">לא הצלחנו לפתוח את הספר</h3><p>${esc(e.message)}</p><p>נסו לרענן את הדף.</p></div>`}
})();
})();
