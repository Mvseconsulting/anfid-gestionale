"use strict";
/* ---------- sezione Pratiche: nuova pratica, elenchi e scheda come nel vecchio Registro ---------- */
const GRUPPI={loc:["Locazioni",["AFP","LOCC","AFF","RAMA","CONC"]],app:["Appalti",["PRO","DEF","ANTA","BUON","RATS","BOND","CARAP","DECAP","PROVV","DEFINITIVA"]],edi:["Edilizia",["ONEU","L210","SISMA","RITA","SUB","CAR","DEC"]],con:["Contributi",["GEN","AGRI","FNC","FRC","INV","LI","MIMIT","MUR","PNRR","PO"]],amb:["Gestori Ambientali",["RIPR","CAT8","CAVE","GEST","TRANF"]],gar:["Varie",[]]};
const gruppoDi=t=>all("codici").find(c=>c.cat==="tipo"&&c.sigla===t)?.gruppo||Object.keys(GRUPPI).find(g=>GRUPPI[g][1].includes(t))||"gar";
const CON_APPALTO=new Set(["PRO","DEF"]);
const imp=k=>{const i=$("c-"+k),v=i?num(i.value):null;return Number.isNaN(v)?null:v};
const metto=(k,v)=>{const i=$("c-"+k);if(i&&i.value!==v){i.value=v;return true}return false};
/* ---------- pezzi del modulo: ogni dato sta in un campo "c-<chiave>", così salvataggio e conflitti restano quelli comuni ---------- */
const nascosto=(k,v,t)=>el("input",{type:"hidden",id:"c-"+k,name:k,value:aTesto(v,t)});
const riq=(l,cl,...k)=>el("label",{class:"y "+(cl||"")},el("span",null,l),...k);
function campo(val,k,l,t,cl,a={}){const i=t==="a"?el("textarea",{id:"c-"+k,name:k,rows:"3",...a}):el("input",{id:"c-"+k,name:k,type:t==="d"?"date":"text",class:t==="n"?"num":null,inputmode:t==="n"?"decimal":null,autocomplete:"off",...a});
 i.disabled=!scrive;i.value=aTesto(val[k],t);if(t==="n")i.addEventListener("blur",()=>{const v=num(i.value);if(v!=null&&!Number.isNaN(v))i.value=eur(v)});return riq(l,cl,i)}
/* tendina con "nuovo valore": avvisa con il testo scelto */
function tendina(nomeA,vuoto,valoriL,cur,muta){const L=[...new Set([...valoriL,...(cur?[cur]:[])])].sort((a,b)=>a.localeCompare(b,"it"));
 const nuovo=el("input",{type:"text",placeholder:"Scrivi il nuovo valore","aria-label":nomeA+": nuovo valore",hidden:true,maxlength:"60",oninput:()=>muta(nuovo.value.trim().toUpperCase())});
 const s=el("select",{"aria-label":nomeA,onchange:()=>{nuovo.hidden=s.value!=="__nuovo";if(nuovo.hidden)muta(s.value);else{muta(nuovo.value.trim().toUpperCase());nuovo.focus()}}},el("option",{value:""},"— "+vuoto+" —"),L.map(v=>el("option",{value:v},v)),el("option",{value:"__nuovo"},"+ Nuovo valore…"));
 s.value=cur||"";s.disabled=nuovo.disabled=!scrive;return el("div",{class:"tend"},s,nuovo)}
const tocca=h=>h.dispatchEvent(new Event("input",{bubbles:true}));
function provenienza(val){const h=nascosto("segnalatore",val.segnalatore,"t"),posto=el("div",{class:"segsel"}),nota=el("small",{class:"nota",hidden:true},"Se il contraente non è in Rubrica, viene aggiunto alle Richieste dal web.");let modo=val.segnalatore==="WEB"?"web":val.segnalatore?"seg":"";
 const b=(m,l)=>el("button",{type:"button",class:"tb","data-m":m,disabled:!scrive||null,onclick:()=>{if(modo===m)return;modo=m;h.value=m==="web"?"WEB":"";mostraP();tocca(h)}},l),B=[b("web","Web"),b("seg","Segnalatore")];
 const mostraP=()=>{B.forEach(x=>x.setAttribute("aria-pressed",x.dataset.m===modo));nota.hidden=modo!=="web";posto.replaceChildren(...(modo==="seg"?[tendina("Segnalatore","Seleziona segnalatore",valori("segnalatore","segnalatore").filter(v=>v!=="WEB"),h.value,v=>{h.value=v;tocca(h)})]:[]))};mostraP();
 return el("div",{class:"y prov",role:"group","aria-label":"Provenienza"},el("span",null,"Provenienza"),el("div",{class:"riga"},B,posto),nota,h)}
function sceltaTipo(val){const h=nascosto("tipo",val.tipo,"t"),testoT=el("p",{class:"nota",id:"tipo-t"}),menuT=el("div",{class:"tmenu",hidden:true});let aperto="";
 const chiudiM=()=>{menuT.hidden=true;aperto="";B.forEach(x=>x.setAttribute("aria-expanded","false"))};
 const segna=()=>{const g=h.value?gruppoDi(h.value):"";B.forEach(x=>x.setAttribute("aria-pressed",x.dataset.g===g));testoT.replaceChildren(...(h.value?["Tipo: ",el("b",null,h.value),tipi()[h.value]?" · "+tipi()[h.value]:""]:["Scegli il tipo da uno dei tasti"]))};
 const B=Object.entries(GRUPPI).map(([g,[l]])=>el("button",{type:"button",class:"tb","data-g":g,"aria-expanded":"false",disabled:!scrive||null,onclick:e=>{if(aperto===g){chiudiM();return}chiudiM();aperto=g;const b=e.currentTarget;b.setAttribute("aria-expanded","true");
  const L=Object.entries(tipi()).filter(([k])=>gruppoDi(k)===g).sort((a,c)=>a[0]==="GEN"?-1:c[0]==="GEN"?1:a[0].localeCompare(c[0]));
  menuT.replaceChildren(...L.map(([k,d])=>el("button",{type:"button","aria-current":k===h.value?"true":null,onclick:()=>{h.value=k;chiudiM();segna();b.focus();tocca(h);h.dispatchEvent(new Event("change",{bubbles:true}))}},el("b",null,k)," · "+d)));
  menuT.style.left=Math.max(0,Math.min(b.offsetLeft,b.parentNode.clientWidth-280))+"px";menuT.style.top=b.offsetTop+b.offsetHeight+4+"px";menuT.hidden=false;(menuT.querySelector("[aria-current]")||menuT.firstChild)?.focus()}},l+" ▾"));
 const w=el("div",{class:"y w6 tipi",onkeydown:e=>{if(e.key==="Escape"&&aperto){e.stopPropagation();const b=B.find(x=>x.dataset.g===aperto);chiudiM();b.focus()}},onfocusout:e=>{if(aperto&&e.relatedTarget&&!w.contains(e.relatedTarget))chiudiM()}},el("span",null,"Tipo"),el("div",{class:"riga rel"},B,menuT),testoT,h);
 segna();return w}
addEventListener("click",e=>{if(!e.target.closest?.(".tipi"))document.querySelectorAll(".tmenu:not([hidden])").forEach(m=>{m.parentNode.querySelector("[aria-expanded=true]")?.click()})});
function quattro(val){const L=[...interm(val)],h=nascosto("intermediari",L,"t"),tutti=[...new Set([...all("pratiche").flatMap(interm),...valori("intermediario_def","intermediario")])];
 return el("div",{class:"y w6 inter"},el("h4",null,"Intermediari"),el("div",{class:"q4"},Array.from({length:Math.max(4,L.length)},(_,i)=>riq("Intermediario "+(i+1),"",tendina("Intermediario "+(i+1),"Seleziona",tutti,L[i],v=>{L[i]=v;h.value=[...new Set(L.filter(Boolean))].join(", ");tocca(h);h.dispatchEvent(new Event("change",{bubbles:true}))})))),h)}
/* ---------- scheda appalto ---------- */
const AP=[["tipo","Cauzione",[["PRO","Provvisoria"],["DEF","Definitiva"]]],["soglia","Importo gara",[["sopra","Sopra soglia UE"],["sotto","Sotto soglia UE"]]],["base","Importo base gara","n"],["perc","% richiesta dal bando","n"],["ribasso","Ribasso offerto %","n"],["pmi","Micro / PMI",[["","No"],["1","Sì (−50%)"]]],["iso","ISO 9001",[["","No"],["1","Sì (−30%)"]]],["certRid","Altre certificazioni −%","n"],["certificazioni","Certificazioni possedute","t","w6"],["stazione","Stazione appaltante","t","w6"],["oggetto","Oggetto della gara","t","w6"],["cig","CIG","t"],["cup","CUP","t"],["scadOfferta","Scadenza offerta","d"],["validita","Validità offerta (giorni)","g"]];
/* garanzia: 2% (1% sotto soglia) la provvisoria, 10% (5%) la definitiva con aumento per ribassi oltre il 10%; riduzioni solo sopra soglia */
function garanzia(a){if(!a.base)return null;const sotto=a.soglia==="sotto",d=[];let p=a.perc;
 if(p==null){if(a.tipo==="PRO")p=sotto?1:2;else{p=sotto?5:10;const r=a.ribasso||0;if(!sotto&&r>10){p+=Math.min(r,20)-10;if(r>20)p+=(r-20)*2}}}
 let v=a.base*p/100;d.push(eur(p)+"% di € "+eur(a.base));
 if(sotto)d.push("sotto soglia: senza riduzioni");else{if(a.pmi){v*=.5;d.push("−50% PMI")}else if(a.iso){v*=.7;d.push("−30% ISO 9001")}const c=Math.min(Math.max(a.certRid||0,0),20);if(c){v*=1-c/100;d.push("−"+eur(c)+"% certificazioni")}}
 return[r2(v),d.join(" · ")]}
function schedaAppalto(val){const a0=val.appalto||{},h=nascosto("appalto",val.appalto,"j"),esito=el("p",{class:"apres"}),I={};
 const leggo=()=>{const a={};for(const[k,,t]of AP){let v=I[k].value.trim();if(!v)continue;if(t==="n"||t==="g"){v=num(v);if(v==null||Number.isNaN(v))continue}else if(k==="cig"||k==="cup")v=v.toUpperCase();a[k]=v}return a};
 const mostraA=()=>{const g=garanzia(leggo());esito.replaceChildren("Importo da garantire ",el("b",null,g?"€ "+eur(g[0]):"—"),g?el("small",null,g[1]):"");I.ribasso.closest("label").hidden=I.tipo.value!=="DEF";I.perc.placeholder=I.tipo.value==="PRO"?(I.soglia.value==="sotto"?"1":"2"):(I.soglia.value==="sotto"?"5":"10");return g};
 const cambia=e=>{e?.stopPropagation();const a=leggo(),g=mostraA();if(g){a.importoGaranzia=g[0];metto("capitale",eur(g[0]))}h.value=Object.keys(a).length>2?JSON.stringify(a):"";tocca(h)};
 const F=el("fieldset",{class:"appalto",hidden:true},el("legend",null,"Scheda appalto"),el("div",{class:"g6"},AP.map(([k,l,t,cl])=>{const i=Array.isArray(t)?el("select",null,t.map(o=>el("option",{value:o[0]},o[1]))):el("input",{type:t==="d"?"date":"text",class:t==="n"||t==="g"?"num":null,inputmode:t==="n"?"decimal":null,autocomplete:"off"});
  i.id="ap-"+k;i.disabled=!scrive;const v=a0[k];i.value=v==null?(k==="tipo"?(CON_APPALTO.has(val.tipo)?val.tipo:"PRO"):k==="soglia"?"sopra":""):t==="n"?eur(v):String(v);I[k]=i;i.addEventListener("input",cambia);return riq(l,cl,i)})),esito);
 mostraA();
 F.secondoTipo=t=>{F.hidden=!CON_APPALTO.has(t);if(!F.hidden&&I.tipo.value!==t){I.tipo.value=t;if(I.base.value)cambia();else mostraA()}};F.precompila=a=>{for(const k of["pmi","iso","certificazioni"])if(a?.[k])I[k].value=String(a[k]);if(a?.certRid)I.certRid.value=eur(a.certRid);mostraA()};
 return[F,h]}
/* ---------- allegati ---------- */
const DEPOSITO="allegati",FORMATI={pdf:"application/pdf",png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",webp:"image/webp",p7m:"application/pkcs7-mime"};
async function salvaAllegati(S,cambia){for(let g=0;g<5;g++){const{data:ora,error}=await db.from("pratiche").select("*").eq("id",S.id).maybeSingle();if(error)throw error;if(!ora)throw{code:"occupato"};
  const q=await db.from("pratiche").update({allegati:cambia(ora.allegati||[])}).eq("id",S.id).eq("versione",ora.versione).select();if(q.error)throw q.error;
  if(q.data.length){const r=q.data[0];metti("pratiche",r);S.base.allegati=r.allegati;if(uguali(S.base,{...ora,allegati:r.allegati}))S.base.versione=r.versione;return r.allegati}}throw{code:"occupato"}}
function allegati(S,tipoA,titolo){const lista=el("div",{class:"alls"}),b=el("button",{type:"button",class:"b",disabled:!scrive||null,onclick:()=>f.click()},"Carica "+titolo);
 const f=el("input",{type:"file",accept:".pdf,.png,.jpg,.jpeg,.webp,.p7m",multiple:true,hidden:true,"data-all":tipoA,onchange:()=>{const L=[...f.files];f.value="";carica(L)}});
 const apriA=async(a,scarica)=>{const w=scarica?null:window.open("","_blank");const{data,error}=await db.storage.from(DEPOSITO).createSignedUrl(a.file,300,scarica?{download:a.nome}:undefined);if(error){w?.close();toast("File non raggiungibile: controlla la connessione");return}
  if(w){w.opener=null;w.location=data.signedUrl}else el("a",{href:data.signedUrl,download:a.nome}).click()};
 const mostraL=()=>{const L=(S.base.allegati||[]).filter(a=>a.tipo===tipoA);lista.replaceChildren(...L.map(a=>{const p7=/\.p7m$/i.test(a.nome);
  const x=el("button",{type:"button",class:"b d",disabled:!scrive||null,"aria-label":"Togli "+a.nome,onclick:async()=>{if(!x.dataset.s){x.dataset.s=1;x.textContent="Conferma: togli";return}x.disabled=true;try{await salvaAllegati(S,T=>T.filter(z=>z.file!==a.file));await db.storage.from(DEPOSITO).remove([a.file]);toast("Allegato tolto")}catch(e){toast(messaggio(e))}mostraL()}},"Togli");
  return el("div",null,el("span",null,a.nome),p7?null:el("button",{type:"button",class:"b",disabled:!scrive||null,onclick:()=>apriA(a)},"Anteprima"),el("button",{type:"button",class:"b",disabled:!scrive||null,onclick:()=>apriA(a,true)},"Scarica"),x)}))};
 async function carica(L){b.disabled=true;for(const x of L){const mime=FORMATI[(x.name.split(".").pop()||"").toLowerCase()];if(!mime){toast("Formato non ammesso: "+x.name);continue}if(x.size>20971520){toast("Più di 20 MB: "+x.name);continue}
   b.textContent="Carico "+x.name.slice(0,30)+"…";const file=S.id+"/"+nuovoId()+"."+x.name.split(".").pop().toLowerCase();
   try{const u=await db.storage.from(DEPOSITO).upload(file,x,{contentType:mime});if(u.error)throw u.error;
    try{await salvaAllegati(S,T=>[...T,{tipo:tipoA,nome:x.name,file,peso:x.size,il:new Date().toISOString()}])}catch(e){db.storage.from(DEPOSITO).remove([file]);throw e}toast("Allegato: "+x.name)}
   catch(e){toast("Caricamento non riuscito: "+x.name)}}b.disabled=!scrive;b.textContent="Carica "+titolo;mostraL()}
 const w=el("div",{class:"y w6 deposito",ondragover:e=>{if(scrive&&[...e.dataTransfer.types].includes("Files")){e.preventDefault();w.classList.add("su")}},ondragleave:()=>w.classList.remove("su"),ondrop:e=>{e.preventDefault();w.classList.remove("su");if(scrive)carica([...e.dataTransfer.files])}},el("div",{class:"riga"},b,el("small",null,"oppure trascina qui il PDF, massimo 20 MB")),f,lista);
 mostraL();return w}
/* ---------- documenti ricevuti ---------- */
const DOCU={visura:"Visura camerale",bilanci:"Bilanci",ident:"Documento d’identità",cf:"Codice fiscale",bando:"Bando",disciplinare:"Disciplinare",contratto:"Contratto",schema:"Schema di garanzia",quest:"Questionario",adesione:"Adesione",polizza:"Polizza",privacy:"Privacy",altro:"Altro"};
function documenti(val,S){const h=nascosto("documenti",val.documenti,"j"),fatti=new Set(val.documenti||[]),conta=el("b"),K=Object.keys(DOCU),segni=el("div",{class:"segni","aria-hidden":"true"},K.map(()=>el("i")));
 const vedi=()=>{conta.textContent=fatti.size+" di "+K.length;K.forEach((k,i)=>segni.children[i].classList.toggle("si",fatti.has(k)))};vedi();
 return sez("Documenti","",el("div",{class:"y w6"},el("span",null,"Ricevuti: ",conta),segni,el("div",{class:"spunte"},K.map(k=>el("label",null,el("input",{type:"checkbox",checked:fatti.has(k)||null,disabled:!scrive||null,onchange:e=>{e.target.checked?fatti.add(k):fatti.delete(k);h.value=fatti.size?JSON.stringify(K.filter(x=>fatti.has(x))):"";vedi();tocca(h)}}),DOCU[k]))),h),allegati(S,"documento","documenti"))}
const collegati=val=>{const L=(val.collegamenti||"").split(/\s+/).concat(val.cartella||"").filter(u=>/^https:\/\//i.test(u));return L.length?el("div",{class:"y w6 riga"},L.map(u=>el("a",{href:u,target:"_blank",rel:"noopener noreferrer"},u===val.cartella?"Apri cartella documenti":u.replace(/^https:\/\//i,"").slice(0,50)))):null};
/* ---------- modulo ---------- */
const sez=(t,cl,...k)=>el("fieldset",{class:cl||null},el("legend",null,t),el("div",{class:"g6"},...k));
/* quote della pratica: le vede e le salva solo il proprietario */
const Q=[["provv","n"],["consul","n"],["consul_a","t"]];
function modulo(val,S){const nuova=S.nuovo,ap=schedaAppalto(val),R={};
 const contraente=campo(val,"contraente","Contraente","t","w6",{list:"dl-contraente"});contraente.append(el("datalist",{id:"dl-contraente"},[...new Set([...all("pratiche").map(r=>r.contraente),...all("contatti").map(nome)])].slice(0,4000).map(s=>el("option",{value:s}))));
 const prima=el("div",{class:"y w6 prima"},riq("N° pratica","",el("input",{type:"text",class:"num",readonly:true,tabindex:"-1",placeholder:"automatico",value:val.n??null})),campo(val,"data","Data","d"),provenienza(val),campo(val,"capitale","Importo garantito €","n","cap"));
 const esito=el("select",{id:"c-esito",name:"esito",disabled:!scrive||null},Object.entries(ESITI).map(([k,v])=>el("option",{value:k},k+" · "+v[0])),ESITI[val.esito]?null:el("option",{value:val.esito||""},val.esito||"—"));esito.value=val.esito||"";
 const stato=riq("Stato lavorazione","stato",esito),out=[];
 if(nuova)out.push(el("div",{class:"col"},sez("Pratica","",prima,contraente,campo(val,"beneficiario","Beneficiario","t","w6")),sez("Garanzia","",sceltaTipo(val),quattro(val)),ap[0],el("div",{class:"g6"},campo(val,"note","Note","a","w6")),el("div",{id:"extra"})));
 else{
  const comp=(k,l,v)=>{const h=nascosto(k,val[k],"t");return riq(l,"",tendina(l,"Seleziona compagnia",valori("compagnia","compagnia"),val[k],v=>{h.value=v;tocca(h);h.dispatchEvent(new Event("change",{bubbles:true}))}),h)};
  const inc=nascosto("incasso",val.incasso,"t"),opz3=(h,V)=>{const B=V.map(([v,l])=>el("button",{type:"button",class:"tb","aria-pressed":h.value===v,disabled:!scrive||null,onclick:()=>{h.value=h.value===v?"":v;B.forEach((b,i)=>b.setAttribute("aria-pressed",V[i][0]===h.value));tocca(h)}},l));return el("div",{class:"riga"},B)};
  const q=S.q||{},qi=(k,l,a={})=>{const i=el("input",{id:"q-"+k,type:"text",class:"num",inputmode:"decimal",autocomplete:"off",...a});i.disabled=!scrive;i.value=eur(q[k]);return riq(l,"",i)},qa=owner?el("input",{type:"hidden",id:"q-consul_a",value:q.consul_a||null}):null;
  R.def=el("select",{id:"c-intermediario_def",name:"intermediario_def",disabled:!scrive||null});
  R.proposta=el("div",{class:"g6"},el("h4",null,"Proposta"),allegati(S,"proposta","proposta"));
  R.emis=sez("Emissione","emis",riq("Intermediario definitivo","",R.def),comp("compagnia_emittente","Compagnia emittente"),campo(val,"num_polizza","Numero polizza","t"),campo(val,"scadenza","Data scadenza","d"),
   ...(owner?[qi("provv","Importo provvigione €"),riq("% effettiva","",el("input",{id:"x-perc",class:"num",readonly:true,tabindex:"-1"})),el("div",{class:"y w3"},el("span",null,"Consulenza incassata da"),opz3(qa,[["Intermediario","Intermediario"],["Mvse","Mvse"]]),qa)]:[]),allegati(S,"polizza","copia polizza"),el("p",{class:"nota w6"},"Gli altri intermediari restano nella pratica: l’hanno valutata ma non conclusa."));
  out.push(el("div",{class:"due"},
   el("div",{class:"col"},el("div",{class:"g6"},stato),sez("Pratica","",prima,contraente,campo(val,"beneficiario","Beneficiario","t","w6")),ap[0],el("div",{class:"g6"},campo(val,"note","Note","a","w6"),campo(val,"cartella","Cartella documenti (https://…)","t","w6"),campo(val,"collegamenti","Collegamenti (un indirizzo https:// per riga)","a","w6"),collegati(val)),documenti(val,S),el("div",{id:"extra"})),
   el("div",{class:"col"},sez("Garanzia","",sceltaTipo(val),quattro(val),comp("compagnia","Compagnia"),el("div",{class:"y w6 q5"},campo(val,"premio_netto","Premio netto €","n"),campo(val,"diritti","Diritti €","n"),campo(val,"accessori","Accessori €","n"),campo(val,"imposte","Imposte €","n"),campo(val,"spese","Spese €","n")),campo(val,"premio","Totale premio €","n","tot"),...(owner?[qi("consul","Consulenza €"),riq("Totale da pagare €","tot",el("input",{id:"x-tdp",class:"num",readonly:true,tabindex:"-1"}))]:[]),el("div",{class:"y w6"},el("span",null,"Incasso"),opz3(inc,[["MVSE","Mvse"],["INTERMEDIARIO","Intermediario"],["SEGNALATORE","Segnalatore"]]),inc)),R.proposta,R.emis)))}
 const g=el("div",{class:"mp"+(nuova?" nuova":"")},el("div",{class:"tt"},nuova?[el("h2",null,"Nuova pratica"),stato]:null),out,ap[1]);
 for(const[k,,t]of SC.pratiche.campi)if(!g.querySelector("#c-"+k))g.append(nascosto(k,val[k],t));
 /* automatismi, solo quando la persona cambia qualcosa */
 const di=k=>g.querySelector("#c-"+k),APRI=()=>APPROVATE.has(di("esito").value);
 const opzDef=()=>{const L=interm({intermediari:di("intermediari").value}),cur=R.def.value||val.intermediario_def;if(cur&&!L.includes(cur))L.push(cur);R.def.replaceChildren(el("option",{value:""},L.length?"— Scegli —":"— Inserisci prima gli intermediari —"),...L.map(v=>el("option",{value:v},v)));R.def.value=cur||""};
 const vedi=()=>{ap[0].secondoTipo(di("tipo").value);if(!R.emis)return;R.emis.hidden=!APRI();R.proposta.hidden=APRI()&&!(S.base.allegati||[]).some(a=>a.tipo==="proposta")};
 const conti=()=>{if(nuova)return;const P=["premio_netto","diritti","accessori","imposte","spese"].map(k=>num(di(k).value)).filter(v=>v!=null&&!Number.isNaN(v)),p=di("premio");p.readOnly=P.length>0;
  const x=g.querySelector("#x-tdp");if(x){const n=i=>num(g.querySelector(i).value)||0,tot=n("#c-premio")+n("#q-consul");x.value=tot?eur(tot):"";const pn=n("#c-premio_netto"),pv=n("#q-provv");g.querySelector("#x-perc").value=pn&&pv?eur(pv/pn*100):""}};
 g.addEventListener("input",e=>{if(["c-premio_netto","c-diritti","c-accessori","c-imposte","c-spese"].includes(e.target.id)){const P=["premio_netto","diritti","accessori","imposte","spese"].map(k=>num(di(k).value)).filter(v=>v!=null);if(!P.some(Number.isNaN))di("premio").value=P.length?eur(P.reduce((a,b)=>a+b,0)):""}conti()});
 g.addEventListener("change",e=>{if(e.target.id==="c-intermediari"&&R.def)opzDef();vedi();
  if(R.def&&e.target.id==="c-esito"&&APRI()){const L=interm({intermediari:di("intermediari").value});if(!R.def.value&&L.length)R.def.value=L[0];const c=di("compagnia").value,ce=di("compagnia_emittente");if(!ce.value&&c){ce.value=c;const s=ce.parentNode.querySelector("select");if(![...s.options].some(o=>o.value===c))s.append(el("option",{value:c},c));s.value=c}}});
 if(R.def)opzDef();vedi();conti();g.appalto=ap[0];return g}
const quoteGrezze=()=>Object.fromEntries(Q.map(([k])=>[k,$("q-"+k)?.value??null]));
const quoteSporche=S=>!!S.q0&&$("q-provv")&&!uguali(S.q0,quoteGrezze());
async function salvaQuote(S){if(!owner||!quoteSporche(S))return;const p={};for(const[k,t]of Q){const v=$("q-"+k).value.trim();const n=t==="n"?num(v):v||null;if(!uguali(n,S.q?.[k]))p[k]=n}
 if(!Object.keys(p).length)return;const c=D.quote.get(S.id);
 if(!S.q){metti("quote",await inserisci("quote",{id:S.id,...p}));return}
 const q=await db.from("quote").update(p).eq("id",S.id).eq("versione",S.q.versione).select();if(q.error)throw q.error;if(q.data.length){metti("quote",q.data[0]);S.q=q.data[0];return}
 const{data:ora}=await db.from("quote").select("*").eq("id",S.id).maybeSingle();if(ora)metti("quote",ora);throw{testo:"La pratica è salvata, ma provvigione e consulenza sono state cambiate nel frattempo da un altro PC. Chiudi e riapri la scheda per vedere i valori nuovi."}}
/* ---------- pagina "Nuova pratica" ---------- */
let PAG=null,INL=null,ultima="";
const conEd=f=>{const p=ed;ed=INL;try{return f()}finally{ed=p}};
const inlSporca=()=>!!INL&&INL.form.isConnected&&conEd(sporca);
const numeri=()=>{const L=all("pratiche"),A=L.filter(r=>APPROVATE.has(r.esito)).length,u=f=>new Set(L.map(f).filter(Boolean)).size;return kpi([["Pratiche",L.length,"in registro"],["Approvate",A,L.length?(A/L.length*100).toLocaleString("it-IT",{maximumFractionDigits:1})+"% di approvazione":""],["In corso",L.filter(r=>CORSO.has(r.esito||"")).length,"valutazione + attesa"],["Compagnie",u(r=>r.compagnia),"con almeno una proposta"],["Aziende",u(r=>chiave(r.contraente)),"anagrafiche inserite"],["Segnalatori",valori("segnalatore","segnalatore").filter(v=>v!=="WEB").length,"in elenco"]])};
function montaModulo(pre){const val={data:oggi(),esito:"VAL",...pre};INL={c:"pratiche",id:null,base:{},nuovo:true,ok:false};
 const g=modulo(val,INL),b=el("button",{class:"b p",id:"np-s",type:"submit"},"Salva pratica");
 INL.form=el("form",{id:"np-form",autocomplete:"off",novalidate:true,oninput:()=>{$("conf")?.replaceChildren();conEd(calcola)},onsubmit:async e=>{e.preventDefault();if(ed||!scrive)return;ed=INL;b.disabled=true;b.textContent="Salvo…";await salva();b.textContent="Salva pratica";b.disabled=!scrive;if(ed&&ed===INL)ed=null}},
  g,el("div",{id:"conf",role:"alert"}),el("div",{class:"fine"},el("small",{id:"np-u"},ultima),b,el("button",{class:"b",type:"button",onclick:()=>montaModulo()},"Svuota modulo")));
 $("np-host").replaceChildren(INL.form);if(pre?.appalto0)g.appalto.precompila(pre.appalto0);INL.ini=conEd(grezzi);if(pre)INL.ini={...INL.ini,contraente:""};conEd(calcola)}
function nuova(tutto){if(!pronto){$("view").replaceChildren(el("div",{class:"void"},el("b",null,errore||"Caricamento dei dati…")));return}
 if(!PAG||tutto&&!inlSporca()&&!PAG.isConnected){PAG=el("div",{id:"np"},el("div",{id:"np-k"}),el("div",{class:"pan cerche"},cercaContraente(),cercaPratica()),el("div",{class:"pan np"},nuovoContatto(),el("div",{id:"np-host"})));$("view").replaceChildren(PAG);montaModulo()}
 else if(!PAG.isConnected)$("view").replaceChildren(PAG);
 if(!INL.form.isConnected&&!ed)$("np-host").replaceChildren(INL.form);
 $("np-k").replaceChildren(numeri());for(const i of["np-s","nc-s"])if($(i))$(i).disabled=!scrive}
const riempi=pre=>{if(vista!=="nuova"){vista="nuova";history.replaceState(null,"","#nuova")}PAG=null;ed=null;disegna(true);montaModulo(pre);$("c-contraente").focus()};
function cercaContraente(){const R=el("div",{class:"ris"}),i=el("input",{type:"search",id:"np-c",autocomplete:"off",placeholder:"Scrivi il nome: clicca per compilare la nuova pratica…",oninput:()=>{const q=nz(i.value.trim());R.replaceChildren();if(q.length<2)return;
  const m=new Map();for(const r of all("pratiche")){if(!nz(r.contraente).includes(q))continue;const k=chiave(r.contraente),x=m.get(k)||{nome:r.contraente,n:0,u:null};x.n++;if(!x.u||(r.data||"")>(x.u.data||""))x.u=r;m.set(k,x)}
  for(const c of all("contatti")){const n=nome(c),k=chiave(n);if(nz(n).includes(q)&&!m.has(k))m.set(k,{nome:n.toUpperCase(),n:0,u:null,cat:c.categoria})}
  const L=[...m.values()].sort((a,b)=>b.n-a.n||a.nome.localeCompare(b.nome,"it")).slice(0,10);
  R.replaceChildren(...L.map(x=>el("button",{type:"button",onclick:()=>{i.value="";R.replaceChildren();const a=all("pratiche").filter(r=>r.appalto&&chiave(r.contraente)===chiave(x.nome)).sort((p,q)=>(q.data||"").localeCompare(p.data||""))[0]?.appalto;montaModulo({contraente:x.nome,segnalatore:x.u?.segnalatore||null,appalto0:a});toast("Dati di "+x.nome+" inseriti nella nuova pratica")}},el("b",null,x.nome),el("span",null,x.u?.segnalatore||x.cat||""),el("span",null,x.n?x.n+(x.n===1?" pratica":" pratiche"):"in Rubrica"))),L.length?"":el("p",{class:"nota"},"Nessun contraente trovato: scrivi il nome nel modulo."))}});
 return el("div",null,el("label",{for:"np-c"},"Cerca contraente"),i,R)}
function cercaPratica(){const R=el("div",{class:"ris"}),i=el("input",{type:"search",id:"np-q",autocomplete:"off",placeholder:"Nome o N° pratica per aprire una pratica esistente…",oninput:()=>{const t=i.value.trim(),q=nz(t);R.replaceChildren();if(!q||q.length<2&&!/^\d$/.test(q))return;
  const L=all("pratiche").filter(r=>/^\d+$/.test(q)?String(r.n)===q:nz(r.contraente).includes(q)).sort((a,b)=>(b.data||"").localeCompare(a.data||""));
  R.replaceChildren(...L.slice(0,12).map(r=>el("button",{type:"button",onclick:()=>apri("pratiche",r.id)},el("b",null,"N° "+r.n+" · "+r.contraente),el("span",null,fd(r.data)+" · "+(r.tipo||"")),pill(r.esito))),L.length>12?el("p",{class:"nota"},"E altre "+(L.length-12)+": cercale negli elenchi."):"",L.length?"":el("div",{class:"nota"},"Nessuna pratica trovata. ",scrive&&!/^\d+$/.test(q)?el("button",{type:"button",class:"b",onclick:()=>{i.value="";R.replaceChildren();montaModulo({contraente:t.toUpperCase()})}},"Inserisci “"+t.toUpperCase()+"” come nuova pratica"):null))}});
 return el("div",null,el("label",{for:"np-q"},"Cerca pratica"),el("div",{class:"riga"},i,el("button",{type:"button",class:"b d",onclick:()=>{for(const x of["np-c","np-q"]){$(x).value="";tocca($(x))}montaModulo()}},"Svuota dati")),R)}
function nuovoContatto(){const C=[["azienda","Società / ditta","w6"],["nome","Nome","w3"],["cognome","Cognome","w3"],["ruolo","Mansione / ruolo","w3"],["email","Email","w3"],["telefono","Telefono","w3"],["cellulare","Cellulare","w3"]],msg=el("p",{id:"nc-m",role:"status"}),refs=el("div",{class:"w6",id:"nc-refs"});let doppio="",auto="";
 const REF=[["nome","Nome"],["cognome","Cognome"],["ruolo","Mansione / ruolo"],["email","Email"],["cellulare","Telefono / cellulare"]];
 const piuR=el("button",{type:"button",class:"b",onclick:()=>{const x=el("div",{class:"ref g6"},el("div",{class:"y w6 riga"},el("b",null,"Altro referente"),el("button",{type:"button",class:"b",onclick:()=>{x.remove();piuR.hidden=false}},"Rimuovi")),REF.map(([k,l])=>riq(l,"w3",el("input",{type:"text","data-ref":k,autocomplete:"off"}))));refs.append(x);piuR.hidden=refs.children.length>=2;x.querySelector("input").focus()}},"+ Aggiungi un altro referente");
 const cat=el("select",{id:"nc-categoria"},el("option",{value:""},"— scegli la categoria —"),categorie().sort((a,b)=>a.localeCompare(b,"it")).map(c=>el("option",{value:c},c)));
 const dice=(t,k)=>{msg.textContent=t;msg.className=k||""};
 const F=el("form",{id:"nc",autocomplete:"off",novalidate:true,onreset:()=>{refs.replaceChildren();piuR.hidden=false;doppio="";dice("")},oninput:e=>{if(e.target.id==="nc-azienda"){const c=$("c-contraente"),v=e.target.value.trim().toUpperCase();if(c&&(!c.value.trim()||c.value===auto)){c.value=auto=v;conEd(calcola)}}},onsubmit:async e=>{e.preventDefault();if(!scrive)return;
  const r={};for(const[k]of[...C,["note"]])r[k]=$("nc-"+k).value.trim()||null;if(r.email)r.email=r.email.toLowerCase();r.categoria=cat.value;
  const L=[...refs.children].map(x=>Object.fromEntries([...x.querySelectorAll("[data-ref]")].map(i=>[i.dataset.ref,i.value.trim()]))).filter(o=>Object.values(o).some(Boolean)),mail=m=>/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(m);
  if(!r.azienda&&!r.nome&&!r.cognome)return dice("Inserisci almeno nome, cognome o società.","bad");if(!r.categoria)return dice("Scegli la categoria.","bad");if([r.email,...L.map(o=>o.email)].some(m=>m&&!mail(m)))return dice("Controlla l’indirizzo email: non sembra valido.","bad");
  const gia=all("contatti").find(c=>r.email&&[c.email,c.email2,c.email3].includes(r.email)||chiave(nome(c))===chiave(nome(r))),id=JSON.stringify(r);
  if(gia&&doppio!==id){doppio=id;return dice("In Rubrica c’è già "+nome(gia)+" ("+gia.categoria+"). Premi di nuovo Salva contatto per crearne un altro.","bad")}
  if(L.length){const t=L.map(o=>[[o.nome,o.cognome].filter(Boolean).join(" "),o.ruolo&&"("+o.ruolo+")",o.email,o.cellulare].filter(Boolean).join(" ")).join("; ");r.altro={referenti:t};r.note=[r.note,"Altri referenti: "+t].filter(Boolean).join("\n")}
  const b=$("nc-s");b.disabled=true;try{metti("contatti",await inserisci("contatti",{id:nuovoId(),...r}));F.reset();cat.value=r.categoria;dice(nome(r)+" salvato in "+r.categoria+".","ok");conEd(calcola)}catch(x){dice(messaggio(x),"bad")}b.disabled=!scrive}},
  el("fieldset",null,el("legend",null,"Nuovo contatto"),el("div",{class:"g6"},C.map(([k,l,w])=>riq(l,w,el("input",{id:"nc-"+k,type:k==="email"?"email":"text",placeholder:k==="ruolo"?"es. titolare":null}))),refs,el("div",{class:"y w6"},piuR),riq("Categoria","w6",cat),riq("Note","w6",el("textarea",{id:"nc-note",rows:"3"}))),msg,el("div",{class:"riga"},el("button",{class:"b p",id:"nc-s",type:"submit"},"Salva contatto"),el("button",{class:"b",type:"reset"},"Svuota"))));
 return F}
/* ---------- elenchi ---------- */
const campoRiga=(r,k,l)=>{const orig=k==="intermediari"?interm(r).join(", "):aTesto(r[k],k==="compagnia"?"t":"n");
 if(!scrive||k==="premio"&&["premio_netto","diritti","accessori","imposte","spese"].some(x=>r[x]!=null))return orig;
 const i=el("input",{type:"text",class:"ci"+(k==="capitale"||k==="premio"?" num":""),"aria-label":l+" di "+r.contraente,autocomplete:"off",onclick:e=>e.stopPropagation(),onkeydown:e=>{e.stopPropagation();if(e.key==="Enter")i.blur();if(e.key==="Escape"){i.value=orig;i.blur()}},
  onblur:()=>setTimeout(()=>{if(attesa&&!document.activeElement?.classList.contains("ci")){attesa=false;corpo()}},0),
  onchange:async()=>{let v=i.value.trim();if(k==="capitale"||k==="premio"){v=num(v);if(Number.isNaN(v)){toast("Numero non valido");i.value=orig;return}}else v=v.toUpperCase();if(k==="intermediari"){v=[...new Set(v.split(/[,;]/).map(s=>s.trim()).filter(Boolean))];if(!v.length)v=null}else if(v==="")v=null;
   try{for(let g=0;g<5;g++){const{data:ora,error}=await db.from("pratiche").select("*").eq("id",r.id).maybeSingle();if(error)throw error;if(!ora||!uguali(ora[k],r[k])&&!uguali(ora[k],v)){if(ora)metti("pratiche",ora);toast("L’altra persona ha appena cambiato questo dato: ricontrolla la riga");ridisegna();return}
     const q=await db.from("pratiche").update({[k]:v}).eq("id",r.id).eq("versione",ora.versione).select();if(q.error)throw q.error;if(q.data.length){metti("pratiche",q.data[0]);toast("Salvato: "+r.contraente);ridisegna();return}}throw{code:"occupato"}}
   catch(x){toast(messaggio(x));i.value=orig}}});i.value=orig;return i};
let attesa=false;
const PRAT={corso:["Pratiche in corso (lavorazione e attesa)",e=>CORSO.has(e)],concluse:["Pratiche concluse",e=>e==="OK"],negative:["Pratiche negative",e=>e!=="OK"&&!CORSO.has(e)]};
const nelFiltro=(r,v)=>PRAT[v][1](r.esito||"")&&(!F.segnalatore||r.segnalatore===F.segnalatore)&&(!F.tipo||r.tipo===F.tipo)&&(!F.int||(v==="concluse"?defin(r)===F.int:interm(r).includes(F.int)))&&(!F.comp||(v==="concluse"?r.compagnia_emittente||r.compagnia:r.compagnia)===F.comp)&&(!F.mese||(r.data||"").startsWith(F.mese))&&trova(r,r.n,r.contraente,r.beneficiario,r.num_polizza,r.segnalatore,r.tipo,r.compagnia,interm(r).join(" "),r.note);
function csv(){const C=[["N",r=>r.n],["DATA",r=>fd(r.data)],["CONTRAENTE",r=>r.contraente],["BENEFICIARIO",r=>r.beneficiario],["SEGNALATORE",r=>r.segnalatore],["TIPO",r=>r.tipo],["IMPORTO GARANTITO",r=>r.capitale],["PREMIO NETTO",r=>r.premio_netto],["PREMIO",r=>r.premio],["INTERMEDIARI",r=>interm(r).join(", ")],["INTERMEDIARIO DEFINITIVO",r=>r.intermediario_def],["COMPAGNIA",r=>r.compagnia_emittente||r.compagnia],["ESITO",r=>r.esito],["NUMERO POLIZZA",r=>r.num_polizza],["SCADENZA",r=>fd(r.scadenza)],["NOTE",r=>r.note],...(owner?[["PROVVIGIONE",r=>quota(r).provv],["CONSULENZA",r=>quota(r).consul],["TOTALE ANFID",r=>quota(r).anfid],["AGENTE",r=>quota(r).agente]]:[])];
 /* un testo che inizia con = + - @ non deve diventare una formula */
 const cella=v=>{if(v==null)return"";let s=typeof v==="number"?String(v).replace(".",","):String(v);if(typeof v!=="number"&&/^[=+\-@]/.test(s))s="'"+s;return/[;"\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
 const u=URL.createObjectURL(new Blob(["\ufeff"+[C.map(c=>c[0]),...righe().map(r=>C.map(c=>cella(c[1](r))))].map(r=>r.join(";")).join("\r\n")],{type:"text/csv"}));el("a",{href:u,download:"pratiche-"+vista+"-"+oggi()+".csv"}).click();setTimeout(()=>URL.revokeObjectURL(u),60000)}
const PB=[["n","N°",r=>r.n??"",r=>r.n,1],["data","Data",r=>fd(r.data),r=>r.data],["contraente","Contraente",r=>[el("b",null,r.contraente||"")," ",segno(r)],r=>r.contraente],["beneficiario","Beneficiario",r=>r.beneficiario||"",r=>r.beneficiario]],PS=["segnalatore","Segnalatore",r=>r.segnalatore||"",r=>r.segnalatore],PT=["tipo","Tipo",r=>el("span",{title:tipi()[r.tipo]||""},r.tipo||""),r=>r.tipo],AZ=["apri","",()=>el("span",{class:"b apri"},"Apri"),r=>r.n];
const imm=(k,l,e)=>[k,l,r=>e?campoRiga(r,k,l):eur(r[k]),r=>r[k],1];
for(const v of Object.keys(PRAT))V[v]={coll:"pratiche",base:r=>r.data+String(r.n??0).padStart(6,"0"),giu:true,vuoto:"Nessuna pratica",
 testa:()=>[numeri(),el("h2",{class:"tit"},PRAT[v][0])],
 filtri:()=>[cerca("Cerca contraente, N°, note…"),scelta("segnalatore","Tutti i segnalatori",valori("segnalatore","segnalatore")),scelta("tipo","Tutti i tipi",[...new Set(all("pratiche").map(r=>r.tipo).filter(Boolean))].sort()),scelta("int","Tutti gli intermediari",[...new Set(all("pratiche").flatMap(r=>[...interm(r),defin(r)]).filter(Boolean))].sort()),scelta("comp","Tutte le compagnie",[...new Set(all("pratiche").flatMap(r=>[r.compagnia,r.compagnia_emittente]).filter(Boolean))].sort()),scelta("mese","Tutti i mesi",mesi("pratiche")),
  el("button",{class:"b",type:"button",onclick:()=>{F={q:""};mostra=100;disegna(true)}},"Azzera filtri"),el("button",{class:"b",type:"button",onclick:csv},"Esporta CSV"),el("button",{class:"b",type:"button",onclick:()=>{mostra=1e6;corpo();print()}},"Stampa o PDF")],
 righe:()=>all("pratiche").filter(r=>nelFiltro(r,v)&&(!F.esito||(r.esito||"-")===F.esito)),
 chips:()=>{if(v==="concluse")return null;const L=all("pratiche").filter(r=>nelFiltro(r,v)),c={};for(const r of L)c[r.esito||"-"]=(c[r.esito||"-"]||0)+1;const T={ATT:"Attesa documenti",VAL:"Valutazione compagnia",ACC:"Accettazione parti"},K=v==="corso"?[...new Set(["ATT","VAL","ACC",...Object.keys(c)])]:[...new Set([...Object.keys(ESITI),...Object.keys(c)])].filter(k=>c[k]||F.esito===k);
  const b=(k,l,n)=>el("button",{type:"button",class:"chip","aria-pressed":(F.esito||"")===k,title:ESITI[k]?.[0]||null,onclick:()=>{F.esito=F.esito===k?"":k;mostra=100;corpo()}},l," ",el("b",null,String(n)));return el("div",{class:"riga chips"},b("","Tutte",L.length),K.map(k=>b(k,v==="corso"?T[k]||ESITI[k]?.[0]||"Senza esito":k==="-"?"Senza esito":k,c[k]||0)))},
 col:v==="concluse"?[...PB,PT,imm("capitale","Importo garantito €"),imm("premio","Premio €"),["interm","Intermediario",defin,defin],["compagnia","Compagnia",r=>r.compagnia_emittente||r.compagnia||"",r=>r.compagnia_emittente||r.compagnia],PS,AZ]
  :[...PB,PS,PT,imm("capitale","Importo garantito €",v==="corso"),imm("premio","Premio €",v==="corso"),["interm","Intermediari",r=>v==="corso"?campoRiga(r,"intermediari","Intermediari"):interm(r).join(", "),r=>interm(r).join(", ")],["compagnia","Compagnia",r=>v==="corso"?campoRiga(r,"compagnia","Compagnia"):r.compagnia||"",r=>r.compagnia],["esito","Esito",r=>pill(r.esito),r=>r.esito],AZ],
 nota:v==="corso"?"Importo garantito, premio, intermediari e compagnia si modificano nella riga: scrivi e premi Invio. Per gli altri dati premi Apri.":null};
