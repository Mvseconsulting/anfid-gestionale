"use strict";
/* ---------- costanti ---------- */
const ESITI={VAL:["Valutazione compagnie","info"],ATT:["Attesa documenti / coobbligati","warn"],ACC:["Accettazione","bad"],OK:["Approvata / emessa","ok"],"OK-AN":["OK poi annullata",""],RIN:["Rinnovo","ok"],NON:["Non fattibile","bad"],REB:["Respinta dal beneficiario","bad"],ANA:["Annullata da agenzia",""],ANC:["Annullata dal cliente",""]};
const APPROVATE=new Set(["OK","OK-AN","RIN"]),CORSO=new Set(["VAL","ATT","ACC","LAV","ATC",""]);
const TIPI={AFP:"Affitto privati",GEN:"Generica",CARAP:"Car Appalti",DECAP:"Decennale appalti",CAR:"Car Privati",DEC:"Decennale Privati",ANTA:"Anticipazione appalto",BUON:"Buona esecuzione","CFA/C":"Attestazione Autotrasportatori",CFG:"Capacità finanziaria generica",CFA:"Capacità attività varie",CAT8:"Commercio rifiuti",CAVE:"Coltivazione cave",CONC:"Concessione demaniale",DEF:"Definitiva",ENTP:"Ente pubblico generico",GEST:"Albo Gestori Ambientali",IVA:"Rimborso IVA",L210:"Anticipi al costruttore",LOCC:"Locazione commerciale",ONEU:"Oneri urbanizzazione",PAG:"Garanzia pagamento",PNRR:"Anticipo PNRR",PRO:"Provvisoria",RAMA:"Cessione ramo azienda",RATEI:"Rateizzazione",RATS:"Rata di saldo",RIPR:"Ripristino aree",RITA:"Ritenute acconto",SISMA:"Sisma bonus",TRANF:"Trasfrontalieri rifiuti",TRIB:"Tribunali - contenziosi",FISCAL:"Rappresentanza fiscale",RCP:"RC professionale",SUB:"Subappalto",FOR:"Forniture commerciali",FRACH:"Franchising",AGRI:"Ismea, Agea, Artea",FNC:"Ministero Lavoro - formazione",FRC:"Fondo Regionale per la Crescita Campania",INV:"Invitalia",LI:"Fondo Lazio Innova",MIMIT:"Ministero delle imprese e Made in Italy",MUR:"Università e ricerca",PO:"PSR - FESR - FEASR",BOND:"Garanzie appalti estero"};
const CATEG=["Richieste dal web","Lead ANFID","Assicuratori","Consulenti","Commercialisti","Avvocati","Ingegneri","Architetti","Geometri","Non Regolamentati","Azienda","Impresa edile","Fotovoltaico","Rifiuti/Cave","Meccanica, Impianti Comp.","Aziende agricole","Autotrasportatori","Agenzie immobiliari","Amministratori condominio","Fornitori","Privati","CAF","Altro"];
const MESI=["Gen","Feb","Mar","Apr","Mag","Giu","Lug","Ago","Set","Ott","Nov","Dic"];
const GIORNI_COPIA=7;
/* campi: chiave, etichetta, tipo (t testo, n importo, d data, a note, e email, c spunta, s scelta, l elenco), larghezza */
const SC={
 contatti:{uno:"Contatto",campi:[["azienda","Società / studio","t",6],["nome","Nome","t",3],["cognome","Cognome","t",3],["ruolo","Mansione / ruolo","t",3],["categoria","Categoria","s",3],["email","Email","e",3],["email2","Email 2","e",3],["pec","PEC","e",3],["telefono","Telefono","t",3],["cellulare","Cellulare","t",3],["piva","P. IVA / C.F.","t",3],["indirizzo","Indirizzo","t",3],["citta","Città","t",3],["tag","Etichette","t",6],["cliente","Cliente","c"],["partner","Partner","c"],["consenso","Consenso comunicazioni","c"],["arrivo","Arrivata il (richieste web)","d",3],["richiesta","Richiesta","a",6],["note","Note","a",6]]},
 pratiche:{uno:"Pratica",campi:[["data","Data","d"],["esito","Stato lavorazione","s"],["tipo","Tipo di garanzia","s"],["contraente","Contraente","l",6],["beneficiario","Beneficiario","t",6],["segnalatore","Segnalatore","l"],["capitale","Importo garantito €","n"],["premio","Premio €","n"],["intermediari","Intermediari (separati da virgola)","t",3],["compagnia","Compagnia","l",3],["intermediario_def","Intermediario definitivo","l"],["compagnia_emittente","Compagnia emittente","l"],["premio_netto","Premio netto €","n"],["num_polizza","Numero polizza","t"],["scadenza","Scadenza","d"],["cartella","Cartella documenti (https://…)","t",6],["note","Note","a",6],["diritti","Diritti di emissione €","n"],["accessori","Accessori €","n"],["imposte","Imposte €","n"],["spese","Spese €","n"],["incasso","Incasso","t"],["appalto","Scheda appalto","j"],["documenti","Documenti ricevuti","j"],["collegamenti","Collegamenti","a",6]]},
 quote:{uno:"Quote",campi:[["provv","Provvigione €","n"],["consul","Consulenza €","n"],["agente","Agente €","n"]]},
 incassi:{uno:"Incasso",campi:[["data","Data","d"],["soc","Società","l"],["atto","Atto","t"],["cliente","Cliente","t",6],["segnalatore","Segnalatore","l"],["premio_netto","Premio netto €","n"],["diritti","Diritti €","n"],["perc","% provvigione","n"],["data_incasso","Data incasso","d"],["fatt","Fattura","t"],["note","Note","a",6]]},
 movimenti:{uno:"Movimento",campi:[["data","Data operazione","d"],["valuta","Data valuta","d"],["conto","Conto","l"],["causale","Causale","l",3],["descrizione","Descrizione","t",6],["entrate","Entrate €","n",3],["uscite","Uscite €","n",3],["collegato","Collegato a","t",6],["note","Note","a",6]]},
 codici:{uno:"Codice",campi:[["cat","Elenco","s",3],["sigla","Sigla o nome","t",3],["descr","Descrizione","t",6],["gruppo","Settore (solo per i tipi di garanzia)","s",6]]},
 lead:{uno:"Lead",campi:[["azienda","Impresa","t",6],["stato","Stato","s"],["segmento","Segmento","s"],["priorita","Priorità","s"],["email","Email","e",3],["telefono","Telefono","t",3],["citta","Città","t",3],["provincia","Provincia","t",3],["garanzia","Garanzia stimata €","n"],["data_evento","Data evento","d"],["giro","Giro di ricerca","t"],["oggetto","Oggetto","a",6],["ente","Ente o regione","t",6],["gancio","Perché contattarli","a",6],["pec","PEC (non per invii commerciali)","e",3],["piva","P. IVA","t",3],["sito","Sito","t",3],["fonte_link","Fonte","t",3],["cig","CIG","t",3],["regime","Regime","t",3],["note","Note","a",6]]}
};
const RISERV=["quote","incassi","movimenti"];
const CAT_COD={tipo:"Tipi di garanzia",segnalatore:"Segnalatori",intermediario:"Intermediari",compagnia:"Compagnie",categoria:"Categorie rubrica"};
/* ---------- utilità ---------- */
const $=i=>document.getElementById(i);
const el=(t,a,...k)=>{const e=document.createElement(t);for(const x in a||{}){const v=a[x];if(v==null||v===false)continue;if(x.startsWith("on"))e[x]=v;else if(x==="class")e.className=v;else e.setAttribute(x,v===true?"":v)}for(const c of k.flat())if(c!=null&&c!==false)e.append(c);return e};
const r2=v=>Math.round((v+Number.EPSILON)*100)/100;
const eur=v=>v==null||v===""||isNaN(v)?"":Number(v).toLocaleString("it-IT",{minimumFractionDigits:2,maximumFractionDigits:2,useGrouping:"always"});
const num=s=>{s=String(s??"").replace(/[€\s]/g,"");if(!s)return null;if(s.includes(","))s=s.replace(/\./g,"").replace(",",".");else if(/^-?\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,"");return /^-?\d*\.?\d+$/.test(s)?r2(+s):NaN};
const fd=s=>/^\d{4}-\d\d-\d\d/.test(s||"")?s.slice(8,10)+"/"+s.slice(5,7)+"/"+s.slice(0,4):"";
const oggi=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const quando=s=>s?new Date(s).toLocaleString("it-IT",{dateStyle:"short",timeStyle:"short"}):"";
const nz=s=>String(s??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const chiave=s=>nz(s).replace(/[^a-z0-9]/g,"");
/* l’archivio riordina le chiavi dei dati composti: si confrontano in ordine */
const ordinato=v=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,ordinato(v[k])])):Array.isArray(v)?v.map(ordinato):v??null;
const uguali=(a,b)=>JSON.stringify(ordinato(a))===JSON.stringify(ordinato(b));
const nome=c=>c.azienda||[c.nome,c.cognome].filter(Boolean).join(" ")||c.email||"(senza nome)";
const ls={get(k){try{return localStorage.getItem("anfid-"+k)}catch{return null}},set(k,v){try{localStorage.setItem("anfid-"+k,v)}catch{}}};
const toast=m=>{const t=$("toast");t.textContent=m;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>t.hidden=true,3500)};
const nuovoId=()=>crypto.randomUUID();
const somma=(L,f)=>r2(L.reduce((t,r)=>t+(f(r)||0),0));
/* ---------- stato ---------- */
let db=null,io=null,owner=false,scrive=false,pronto=false,errore="",copiaDel="";
const D={contatti:new Map(),pratiche:new Map(),quote:new Map(),incassi:new Map(),movimenti:new Map(),codici:new Map(),lead:new Map()};
let vista="rubrica",mostra=100,ord={k:"",d:1},F={q:""},ed=null,nomi={};
const all=c=>[...D[c].values()];
const valori=(k,cat)=>[...new Set([...all("pratiche").map(r=>r[k]),...all("codici").filter(c=>c.cat===cat).map(c=>c.sigla)].filter(Boolean))].sort((a,b)=>a.localeCompare(b,"it"));
const tipi=()=>{const o={...TIPI};for(const c of all("codici"))if(c.cat==="tipo")o[c.sigla]=c.descr||c.sigla;return o};
const interm=r=>Array.isArray(r.intermediari)?r.intermediari:String(r.intermediari||"").split(/[,;]/).map(s=>s.trim()).filter(Boolean);
const defin=r=>r.intermediario_def||interm(r)[0]||"";
const quota=r=>{const q=D.quote.get(r.id)||{},anfid=r2((q.provv||0)+(q.consul||0)),m=r2((anfid-(q.agente||0))/2);return{...q,anfid,pl:m,md:m}};
const cassa=r=>{const p=r2((r.premio_netto||0)*(r.perc||0)/100);return{provv:p,versare:r2((r.premio_netto||0)+(r.diritti||0)-p)}};
/* ---------- navigazione ---------- */
const MENU=[["rubrica","Rubrica"],["lead","Lead"],["pratiche","Pratiche"],["contabilita","Contabilità"],["statistiche","Statistiche"],["codici","Codici"]];
const SUB=[["quote","Quote"],["incassi","Incassi"],["fornitori","Fornitori"],["movimenti","Movimenti bancari"]];
const isCont=v=>SUB.some(s=>s[0]===v);
const SUBP=[["nuova","Nuova pratica"],["corso","Pratiche in corso"],["concluse","Pratiche concluse"],["negative","Pratiche negative"]],isPrat=v=>SUBP.some(s=>s[0]===v);
function vai(v){location.hash===("#"+v)?rotta():location.hash=v}
function rotta(){let v=location.hash.slice(1);if(v==="contabilita")v=owner?"quote":"fornitori";if(v==="pratiche")v="nuova";if(v!=="importa"&&![...MENU,...SUB,...SUBP].some(m=>m[0]===v)||v==="importa"&&pronto&&!owner)v="rubrica";if(!owner&&RISERV.includes(v)&&pronto)v="fornitori";if(v!==vista){vista=v;mostra=100;ord={k:"",d:1};F={q:""}}disegna(true)}
addEventListener("hashchange",rotta);
function menu(){
 $("nav").replaceChildren(...MENU.map(([k,l])=>el("button",{type:"button",id:"n-"+k,"aria-current":(k===vista||k==="contabilita"&&isCont(vista)||k==="pratiche"&&isPrat(vista))?"page":null,onclick:()=>vai(k)},l)));
 $("sub").hidden=!pronto||!isCont(vista)&&!isPrat(vista);$("sub").setAttribute("aria-label",isPrat(vista)?"Pratiche":"Contabilità");
 $("sub").replaceChildren(...(isPrat(vista)?SUBP:SUB).filter(s=>owner||!RISERV.includes(s[0])).map(([k,l])=>el("button",{type:"button","aria-current":k===vista?"page":null,onclick:()=>vai(k)},l)));
}
/* ---------- viste ---------- */
const kpi=L=>el("div",{class:"kp"},L.map(([l,v,s])=>el("div",null,el("span",null,l),el("b",null,String(v)),s?el("small",null,s):null)));
const scelta=(k,ph,vals)=>{const s=el("select",{id:"f-"+k,"aria-label":ph,onchange:e=>{F[k]=e.target.value;mostra=100;corpo()}},el("option",{value:""},ph),vals.map(v=>Array.isArray(v)?el("option",{value:v[0]},v[1]):el("option",{value:v},v)));s.value=F[k]||"";return s};
const cerca=ph=>el("input",{type:"search",id:"f-q",placeholder:ph,"aria-label":ph,value:F.q||null,oninput:e=>{F.q=e.target.value;mostra=100;clearTimeout(cerca.t);cerca.t=setTimeout(corpo,120)}});
const piu=(c,l)=>scrive&&pronto?el("button",{class:"b p",type:"button",onclick:()=>apri(c,null)},l):null;
const trova=(r,...v)=>{const q=nz(F.q).split(/\s+/).filter(Boolean);if(!q.length)return true;const h=nz(v.join(" "));return q.every(t=>h.includes(t))};
const pill=e=>el("span",{class:"pill "+(ESITI[e]?.[1]||""),title:ESITI[e]?.[0]||""},e||"—");
const visto=r=>{if(!r.updated_at||!io||!r.updated_by||r.updated_by===io)return true;return (ls.get("v-"+r.id)||ls.get("inizio")||"")>=r.updated_at};
const segno=r=>visto(r)?null:el("span",{class:"pill warn",title:"Modificata il "+quando(r.updated_at)},"Modificata");
const mesi=c=>[...new Set(all(c).map(r=>(r.data||"").slice(0,7)).filter(Boolean))].sort().reverse().map(m=>[m,MESI[+m.slice(5)-1]+" "+m.slice(0,4)]);
/* colonne: chiave, titolo, cella, valore per ordinare/esportare, numerica */
const V={
 rubrica:{coll:"contatti",filtri:()=>[cerca("Cerca nome, società, email, telefono, città…"),scelta("categoria","Tutte le categorie",categorie()),scelta("tipo","Tutti i contatti",[["cliente","Clienti"],["partner","Partner"]]),piu("contatti","Nuovo contatto")],
  righe:()=>all("contatti").filter(c=>(!F.categoria||c.categoria===F.categoria)&&(!F.tipo||c[F.tipo])&&trova(c,...SC.contatti.campi.map(f=>typeof c[f[0]]==="string"?c[f[0]]:""))),base:c=>nz(nome(c)),
  kpi:()=>{const L=all("contatti"),n=k=>L.filter(c=>c.categoria===k).length;return[["Contatti",L.length-n("Richieste dal web")-n("Lead ANFID")-n("Fornitori")],["Richieste dal web",n("Richieste dal web")],["Lead",n("Lead ANFID")],["Fornitori",n("Fornitori")],["Clienti",L.filter(c=>c.cliente).length]]},
  col:[["nome","Contatto",c=>[el("b",null,nome(c))," ",segno(c),c.azienda&&(c.nome||c.cognome)?el("small",null,[c.nome,c.cognome].filter(Boolean).join(" ")+(c.ruolo?" · "+c.ruolo:"")):null],nome],["categoria","Categoria",c=>[c.categoria||"",c.cliente?el("small",null,"Cliente"):null,c.partner?el("small",null,"Partner"):null],c=>c.categoria],["email","Email",c=>c.email||"",c=>c.email],["tel","Telefono",c=>[c.telefono||"",c.cellulare?el("small",null,c.cellulare):null],c=>c.telefono||c.cellulare],["citta","Città",c=>c.citta||"",c=>c.citta]],vuoto:"La rubrica è vuota"},
 quote:{coll:"quote",filtri:()=>[cerca("Cerca contraente o numero…"),scelta("mese","Tutti i mesi",mesi("pratiche"))],
  righe:()=>all("pratiche").filter(r=>r.esito==="OK"&&(!F.mese||(r.data||"").startsWith(F.mese))&&trova(r,r.n,r.contraente,r.segnalatore)).map(r=>({...r,Q:quota(r)})),base:r=>r.data+String(r.n??0).padStart(6,"0"),giu:true,
  kpi:L=>[["Concluse",L.length],["Totale ANFID €",eur(somma(L,r=>r.Q.anfid))],["Agenti €",eur(somma(L,r=>r.Q.agente))],["Quota PL €",eur(somma(L,r=>r.Q.pl))],["Quota MD €",eur(somma(L,r=>r.Q.md))],["Provvigioni da inserire",L.filter(r=>r.Q.provv==null).length]],
  col:[["n","N°",r=>r.n??"",r=>r.n,1],["data","Data",r=>fd(r.data),r=>r.data],["contraente","Contraente",r=>el("b",null,r.contraente||""),r=>r.contraente],["pn","Premio netto €",r=>eur(r.premio_netto),r=>r.premio_netto,1,1],["provv","Provvigione €",r=>r.Q.provv==null?el("span",{class:"pill warn"},"da inserire"):eur(r.Q.provv),r=>r.Q.provv,1,1],["consul","Consulenza €",r=>eur(r.Q.consul),r=>r.Q.consul,1,1],["anfid","Totale ANFID €",r=>eur(r.Q.anfid),r=>r.Q.anfid,1,1],["agente","Agente €",r=>eur(r.Q.agente),r=>r.Q.agente,1,1],["pl","PL €",r=>eur(r.Q.pl),r=>r.Q.pl,1,1],["md","MD €",r=>eur(r.Q.md),r=>r.Q.md,1,1]],vuoto:"Nessuna pratica con esito OK",nota:"Compaiono da sole le pratiche con esito OK. Totale ANFID = provvigione + consulenza; PL e MD = (totale ANFID − agente) ÷ 2."},
 incassi:{coll:"incassi",filtri:()=>[cerca("Cerca cliente, atto, segnalatore…"),scelta("mese","Tutti i mesi",mesi("incassi")),piu("incassi","Nuovo incasso")],righe:()=>all("incassi").filter(r=>(!F.mese||(r.data||"").startsWith(F.mese))&&trova(r,r.cliente,r.atto,r.soc,r.segnalatore,r.note)).map(r=>({...r,C:cassa(r)})),base:r=>r.data,giu:true,
  kpi:L=>[["Atti",L.length],["Premi netti €",eur(somma(L,r=>r.premio_netto))],["Nostre provvigioni €",eur(somma(L,r=>r.C.provv))],["Da versare €",eur(somma(L,r=>r.C.versare))]],
  col:[["data","Data",r=>fd(r.data),r=>r.data],["soc","Società",r=>r.soc||"",r=>r.soc],["atto","Atto",r=>r.atto||"",r=>r.atto],["cliente","Cliente",r=>el("b",null,r.cliente||""),r=>r.cliente],["pn","Premio netto €",r=>eur(r.premio_netto),r=>r.premio_netto,1,1],["diritti","Diritti €",r=>eur(r.diritti),r=>r.diritti,1,1],["provv","Ns. provvigione €",r=>eur(r.C.provv),r=>r.C.provv,1,1],["versare","Da versare €",r=>eur(r.C.versare),r=>r.C.versare,1,1],["segnalatore","Segnalatore",r=>r.segnalatore||"",r=>r.segnalatore]],vuoto:"Nessun incasso",nota:"Nostra provvigione = premio netto × %. Da versare = premio netto + diritti − nostra provvigione."},
 movimenti:{coll:"movimenti",filtri:()=>[cerca("Cerca descrizione, causale, collegamento…"),scelta("mese","Tutti i mesi",mesi("movimenti")),scelta("conto","Tutti i conti",[...new Set(all("movimenti").map(r=>r.conto).filter(Boolean))].sort()),piu("movimenti","Nuovo movimento")],righe:()=>all("movimenti").filter(r=>(!F.mese||(r.data||"").startsWith(F.mese))&&(!F.conto||r.conto===F.conto)&&trova(r,r.descrizione,r.causale,r.collegato,r.note)),base:r=>r.data,giu:true,
  kpi:L=>[["Movimenti",L.length],["Entrate €",eur(somma(L,r=>r.entrate))],["Uscite €",eur(somma(L,r=>r.uscite))],["Netto €",eur(r2(somma(L,r=>r.entrate)-somma(L,r=>r.uscite)))]],
  col:[["data","Data",r=>fd(r.data),r=>r.data],["conto","Conto",r=>r.conto||"",r=>r.conto],["causale","Causale",r=>r.causale||"",r=>r.causale],["descrizione","Descrizione",r=>r.descrizione||"",r=>r.descrizione],["entrate","Entrate €",r=>eur(r.entrate),r=>r.entrate,1,1],["uscite","Uscite €",r=>eur(r.uscite),r=>r.uscite,1,1],["collegato","Collegato a",r=>r.collegato||"",r=>r.collegato]],vuoto:"Nessun movimento"},
 fornitori:{filtri:()=>[cerca("Cerca intermediario…")],righe:()=>{const m=new Map(),g=k=>{if(!m.has(k))m.set(k,{id:k,nome:k,tot:0,em:0,premi:0,provv:0});return m.get(k)};for(const r of all("pratiche")){for(const i of new Set(interm(r)))g(i).tot++;const d=defin(r);if(d&&APPROVATE.has(r.esito)){const x=g(d);if(!interm(r).includes(d))x.tot++;x.em++;x.premi=r2(x.premi+(r.premio||0));if(r.esito==="OK")x.provv=r2(x.provv+(quota(r).provv||0))}}return[...m.values()].filter(x=>trova(x,x.nome))},base:r=>r.tot,giu:true,
  kpi:L=>[["Intermediari",L.length],["Pratiche emesse",somma(L,r=>r.em)],["Premi €",eur(somma(L,r=>r.premi))],...(owner?[["Provvigioni €",eur(somma(L,r=>r.provv))]]:[])],
  get col(){return[["nome","Intermediario",r=>el("b",null,r.nome),r=>r.nome],["tot","Pratiche",r=>r.tot,r=>r.tot,1],["em","Emesse",r=>r.em,r=>r.em,1],["pc","% emesse",r=>r.tot?eur(r.em/r.tot*100):"",r=>r.em/r.tot,1],["premi","Premi €",r=>eur(r.premi),r=>r.premi,1,1],...(owner?[["provv","Provvigioni €",r=>eur(r.provv),r=>r.provv,1,1]]:[])]},vuoto:"Nessun intermediario nelle pratiche",nota:"Calcolato in diretta dalle pratiche. Una pratica conta per ogni intermediario che l’ha valutata; emesse = esito OK, OK-AN o RIN."},
 codici:{coll:"codici",filtri:()=>[cerca("Cerca sigla o descrizione…"),scelta("cat","Tutti gli elenchi",Object.entries(CAT_COD)),piu("codici","Nuovo codice")],righe:()=>[...all("codici"),...Object.entries(TIPI).filter(([k])=>!all("codici").some(c=>c.cat==="tipo"&&c.sigla===k)).map(([k,v])=>({fisso:true,cat:"tipo",sigla:k,descr:v}))].filter(c=>(!F.cat||c.cat===F.cat)&&trova(c,c.sigla,c.descr)),base:c=>c.cat+nz(c.sigla),kpi:null,
  col:[["cat","Elenco",c=>CAT_COD[c.cat]||c.cat,c=>c.cat],["sigla","Sigla o nome",c=>el("b",null,c.sigla),c=>c.sigla],["descr","Descrizione",c=>c.descr||"",c=>c.descr]],vuoto:"Nessun codice"}
};
function categorie(){return[...new Set([...CATEG,...all("contatti").map(c=>c.categoria),...all("codici").filter(c=>c.cat==="categoria").map(c=>c.sigla)].filter(Boolean))]}
function righe(){const v=V[vista],L=v.righe(),c=v.col.find(x=>x[0]===ord.k),g=c?c[3]:v.base,d=c?ord.d:(v.giu?-1:1);
 return L.sort((a,b)=>{const x=g(a),y=g(b);if(x==null||x==="")return y==null||y===""?0:1;if(y==null||y==="")return-1;return(typeof x==="number"&&typeof y==="number"?x-y:String(x).localeCompare(String(y),"it",{numeric:true}))*d})}
function disegna(tutto){menu();avvisi();if(vista==="importa"){if(pronto)importa();return}if(vista==="nuova"){nuova(tutto);return}if(vista==="statistiche"){stat();return}
 const v=V[vista],a=document.activeElement;if(tutto||!$("corpo")||$("corpo").dataset.v!==vista){$("view").replaceChildren(el("div",{id:"testa"}),el("div",{class:"f",id:"filtri"},v.filtri()),el("div",{id:"corpo","data-v":vista}))}
 else if(!(a&&$("filtri").contains(a)&&a.tagName==="SELECT")){const foc=a&&a.id==="f-q",p=foc?a.selectionStart:0;$("filtri").replaceChildren(...v.filtri().filter(Boolean));if(foc){$("f-q").focus();$("f-q").setSelectionRange(p,p)}}
 corpo()}
function corpo(){if(vista==="statistiche"||!$("corpo"))return;if(document.activeElement?.classList.contains("ci")){attesa=true;return}const v=V[vista],L=pronto?righe():[],C=v.col,out=[];
 $("testa").replaceChildren(...(pronto&&v.testa?v.testa():[]));if(pronto&&v.chips)out.push(v.chips(L)||"");
 if(pronto&&v.kpi)out.push(kpi(v.kpi(L)));
 if(!pronto)out.push(el("div",{class:"void"},el("b",null,errore||"Caricamento dei dati…")));
 else if(!L.length){const f=Object.values(F).some(Boolean);out.push(el("div",{class:"scroll void"},el("b",null,f?"Nessun risultato con questi filtri":v.vuoto),f?"Cambia la ricerca o i filtri.":v.coll&&v.coll!=="quote"&&scrive?"Inserisci la prima voce con il pulsante in alto.":""))}
 else{const t=el("table",{id:"tab"},el("thead",null,el("tr",null,C.map(c=>el("th",{class:c[4]?"num":null,"aria-sort":ord.k===c[0]?(ord.d>0?"ascending":"descending"):null},el("button",{type:"button",onclick:()=>{ord=ord.k===c[0]?{k:c[0],d:-ord.d}:{k:c[0],d:c[4]?-1:1};corpo()}},c[1]+(ord.k===c[0]?(ord.d>0?" ▲":" ▼"):"")))))),
   el("tbody",null,L.slice(0,mostra).map(r=>{const ap=v.coll&&!r.fisso;const go=()=>apri(v.coll,r.id);return el("tr",ap?{"data-id":r.id,tabindex:"0",onclick:go,onkeydown:e=>{if(e.key==="Enter")go()}}:null,C.map(c=>el("td",{class:c[4]?"num":null},c[2](r))))}),
   C.some(c=>c[5])?el("tr",{class:"tot"},C.map((c,i)=>el("td",{class:c[4]?"num":null},i===0?"Totale":c[5]?eur(somma(L,c[3])):""))):null));
  out.push(el("div",{class:"scroll"},t));if(L.length>mostra)out.push(el("div",{class:"more"},el("button",{class:"b",type:"button",onclick:()=>{mostra+=200;corpo()}},"Mostra altre ("+(L.length-mostra)+")")))}
 if(v.nota)out.push(el("p",{style:"color:var(--mute);font-size:14px"},v.nota));
 $("corpo").replaceChildren(...out)}
function stat(){const anni=[...new Set(all("pratiche").map(r=>(r.data||"").slice(0,4)).filter(Boolean))].sort().reverse();if(!F.anno)F.anno=anni[0]||oggi().slice(0,4);const L=all("pratiche").filter(r=>(r.data||"").startsWith(F.anno)),A=L.filter(r=>APPROVATE.has(r.esito));
 const barre=(t,sotto,G)=>{const mx=Math.max(1,...G.map(g=>g[1]));return el("section",{class:"pan"},el("h3",null,t),el("p",null,sotto),G.map(g=>el("div",{class:"bar"},el("span",null,g[0]),el("i",{style:"width:"+g[1]/mx*100+"%"},el("u",{style:"width:"+(g[1]?g[2]/g[1]*100:0)+"%"})),el("span",null,g[2]+" su "+g[1]))))};
 const gruppi=f=>{const m=new Map();for(const r of L){const k=f(r);if(!k)continue;const g=m.get(k)||[k,0,0];g[1]++;if(APPROVATE.has(r.esito))g[2]++;m.set(k,g)}return[...m.values()].sort((a,b)=>b[1]-a[1]).slice(0,12)};
 const s=el("select",{id:"f-anno","aria-label":"Anno",onchange:e=>{F.anno=e.target.value;stat()}},(anni.length?anni:[F.anno]).map(a=>el("option",{value:a},a)));s.value=F.anno;
 $("view").replaceChildren(el("div",{class:"f"},s),!pronto?el("div",{class:"void"},el("b",null,errore||"Caricamento dei dati…")):el("div",null,kpi([["Pratiche",L.length],["Approvate",A.length],["% approvate",L.length?eur(A.length/L.length*100):"—"],["Garantito approvato €",eur(somma(A,r=>r.capitale))],["Premi approvati €",eur(somma(A,r=>r.premio))]]),L.length?el("div",{class:"two"},barre("Per mese","Approvate sul totale delle pratiche",MESI.map((m,i)=>{const M=L.filter(r=>+r.data.slice(5,7)===i+1);return[m,M.length,M.filter(r=>APPROVATE.has(r.esito)).length]})),barre("Per tipo di garanzia","Prime 12",gruppi(r=>tipi()[r.tipo]||r.tipo)),barre("Per segnalatore","Primi 12",gruppi(r=>r.segnalatore)),barre("Aziende con più pratiche","Prime 12",gruppi(r=>r.contraente))):el("div",{class:"scroll void"},el("b",null,"Nessuna pratica nel "+F.anno))))}
function avvisi(){const A=[];if(errore)A.push(el("div",{class:"msg bad"},errore));
 if(pronto&&!scrive)A.push(el("div",{class:"msg warn"},el("b",null,"Senza collegamento: sola consultazione. "),"Vedi i dati salvati su questo PC il "+quando(copiaDel)+". Le modifiche tornano possibili quando torna internet."));
 const u=ls.get("copia"),n=D.contatti.size+D.pratiche.size;if(pronto&&scrive&&n){const g=u?Math.floor((Date.now()-Date.parse(u))/864e5):null;if(g==null||g>=GIORNI_COPIA)A.push(el("div",{class:"msg warn"},g==null?"Su questo PC non hai ancora scaricato una copia Excel di sicurezza.":"La copia Excel di questo PC ha "+g+" giorni: scaricane una nuova."))}
 $("avvisi").replaceChildren(...A);$("stato").textContent=pronto?(scrive?"Collegata":"Senza collegamento"):"";$("xls").hidden=$("esci").hidden=!pronto;$("imp").hidden=!(pronto&&scrive&&owner);$("nav").hidden=!pronto}
/* ---------- scheda ---------- */
const opz=(c,k)=>k==="esito"?Object.entries(ESITI).map(([a,b])=>[a,a+" · "+b[0]]):k==="tipo"?Object.entries(tipi()).sort((a,b)=>a[1].localeCompare(b[1],"it")).map(([a,b])=>[a,b+" ("+a+")"]):k==="cat"?Object.entries(CAT_COD):k==="stato"?Object.keys(STATI_LEAD).map(x=>[x,x]):k==="segmento"?Object.keys(SEGMENTI).map(x=>[x,x]):k==="priorita"?["A","B","C"].map(x=>[x,x]):k==="gruppo"?Object.entries(GRUPPI).map(([g,v])=>[g,v[0]]):categorie().map(x=>[x,x]);
const sugg=(c,k)=>k==="contraente"?all("contatti").map(nome):k==="segnalatore"?valori("segnalatore","segnalatore"):k==="intermediario_def"?[...new Set([...all("pratiche").flatMap(interm),...valori("intermediario_def","intermediario")])].sort():k==="compagnia"||k==="compagnia_emittente"||k==="soc"?valori("compagnia","compagnia"):[...new Set(all(c).map(r=>r[k]).filter(Boolean))].sort();
const aTesto=(v,t)=>v==null?"":t==="n"?eur(v):t==="j"?JSON.stringify(v):Array.isArray(v)?v.join(", "):String(v);
function apri(c,id,pre,boz){const r=id?D[c].get(id):null;if(id&&!r&&c!=="quote")return;if(RISERV.includes(c)&&!owner)return;if(c==="pratiche"&&!id){riempi(pre);return}
 if(INL?.form.isConnected)INL.form.remove();
 ed={c,id:id||null,base:boz?.base||{...(r||{})},nuovo:!r&&c!=="quote",ok:false};
 const val={...(ed.nuovo?{data:c==="codici"||c==="contatti"||c==="lead"?null:oggi(),esito:c==="pratiche"?"VAL":null,cat:c==="codici"?"segnalatore":null,stato:c==="lead"?"Da contattare":null}:{}),...ed.base,...pre};
 if(r&&id){ls.set("v-"+id,r.updated_at||"")}
 const P=c==="quote"?D.pratiche.get(id):null;
 $("dt").textContent=P?"Quote · N° "+(P.n??"")+" "+(P.contraente||""):ed.nuovo?SC[c].uno+": nuova scheda":c==="contatti"?nome(r):c==="pratiche"?"N° "+(r.n??"")+" · "+(r.contraente||""):SC[c].uno;
 if(c==="pratiche"&&owner)ed.q=D.quote.get(id)||null;$("dr").classList.toggle("largo",c==="pratiche");
 const g=c==="pratiche"?modulo(val,ed):el("div",{class:"g"},SC[c].campi.map(([k,l,t,w])=>{let i;const a={id:"c-"+k,name:k,disabled:!scrive||null};
  if(t==="a")i=el("textarea",a);else if(t==="s"){const O=opz(c,k);if(val[k]&&!O.some(o=>o[0]===val[k]))O.push([val[k],val[k]]);i=el("select",a,el("option",{value:""},"—"),O.map(o=>el("option",{value:o[0]},o[1])))}
  else i=el("input",{...a,type:t==="d"?"date":t==="e"?"email":t==="c"?"checkbox":"text",inputmode:t==="n"?"decimal":null,class:t==="n"?"num":null,autocomplete:"off",list:t==="l"?"dl-"+k:null});
  const x=boz?.val?.[k];if(t==="c")i.checked=x??!!val[k];else i.value=x??aTesto(val[k],t);
  return el("label",{class:"x w"+(w||2)},l,i,t==="l"?el("datalist",{id:"dl-"+k},[...new Set(sugg(c,k))].slice(0,3000).map(s=>el("option",{value:s}))):null)}));
 const extra=c==="pratiche"?"":el("div",{id:"extra"});
 $("fb").replaceChildren(el("div",{id:"conf",role:"alert"}),el("form",{id:"form",autocomplete:"off",novalidate:true,onsubmit:e=>{e.preventDefault();salva()},oninput:()=>{$("conf").replaceChildren();calcola()}},g),extra);

 $("dd").hidden=ed.nuovo||c==="quote"||!scrive;$("dd").textContent="Elimina";delete $("dd").dataset.s;$("ds").hidden=!scrive;$("ds").disabled=false;
 meta(r);calcola();$("scrim").hidden=$("dr").hidden=false;(g.querySelector("input,select")||$("dx")).focus()}

function meta(r){$("dm").textContent=r?.updated_at?"Ultima modifica: "+quando(r.updated_at)+(nomi[r.updated_by]?" · "+nomi[r.updated_by]:""):""}
function calcola(){const x=$("extra");if(!ed||!x)return;const g=k=>$("c-"+k)?num($("c-"+k).value):null,riga=(a,b)=>el("div",null,el("span",null,a),el("b",null,b));
 if(ed.c==="quote"){const an=r2((g("provv")||0)+(g("consul")||0)),m=r2((an-(g("agente")||0))/2),P=D.pratiche.get(ed.id)||{};x.replaceChildren(el("h3",null,"Risultato"),el("div",{class:"kp"},riga("Premio netto €",eur(P.premio_netto)||"—"),riga("% effettiva",P.premio_netto&&g("provv")?eur(g("provv")/P.premio_netto*100):"—"),riga("Totale ANFID €",eur(an)),riga("Quota PL €",eur(m)),riga("Quota MD €",eur(m))))}
 else if(ed.c==="incassi"){const c=cassa({premio_netto:g("premio_netto"),diritti:g("diritti"),perc:g("perc")});x.replaceChildren(el("h3",null,"Risultato"),el("div",{class:"kp"},riga("Nostra provvigione €",eur(c.provv)),riga("Da versare €",eur(c.versare))))}
 else if(ed.c==="pratiche"){const t=$("c-contraente").value.trim(),L=clienti(t),c=L.length===1?L[0]:L.find(z=>z.id===ed.base.contatto_id);const N=[el("h3",null,"Cliente in Rubrica")];
  if(!t)N.push("Scrivi il contraente per collegarlo.");else if(c)N.push(el("p",null,"Collegato a ",el("b",null,nome(c)),c.email?" · "+c.email:"",c.telefono?" · "+c.telefono:""));else if(L.length>1)N.push(el("p",null,"In Rubrica ci sono "+L.length+" schede con questo nome: la pratica resta senza collegamento."));else N.push(el("p",null,"Questo nome non è in Rubrica."),scrive?el("label",{class:"x"},"Aggiungi alla Rubrica quando salvo",el("input",{type:"checkbox",id:"c-crea",checked:$("c-crea")?.checked||null})):null);
  const u=$("c-cartella").value.trim();if(/^https:\/\//i.test(u))N.push(el("p",null,el("a",{href:u,target:"_blank",rel:"noopener",style:"color:var(--acc)"},"Apri cartella documenti")));
  if(owner&&!ed.nuovo&&ed.base.esito==="OK")N.push(el("button",{class:"b",type:"button",onclick:()=>{const i=ed.id;if(chiudi())apri("quote",i)}},"Apri le quote"));x.replaceChildren(...N.filter(Boolean))}
 else if(ed.c==="lead"&&!ed.nuovo&&!x.childNodes.length)extraLead(x);
 else if(ed.c==="contatti"&&!ed.nuovo&&!x.childNodes.length){const me=ed.base,k=chiave(nome(me)),L=all("pratiche").filter(r=>r.contatto_id===ed.id||!r.contatto_id&&k&&chiave(r.contraente)===k).sort((a,b)=>(b.data||"").localeCompare(a.data||""));
  x.replaceChildren(el("h3",null,"Pratiche ("+L.length+")"),L.length?el("div",{class:"scroll"},el("table",null,el("tbody",null,L.map(r=>el("tr",{"data-id":r.id,tabindex:"0",onclick:()=>{if(chiudi())apri("pratiche",r.id)},onkeydown:e=>{if(e.key==="Enter"&&chiudi())apri("pratiche",r.id)}},el("td",{class:"num"},"N° "+(r.n??"")),el("td",null,fd(r.data)),el("td",null,r.tipo||""),el("td",{class:"num"},eur(r.premio)),el("td",null,pill(r.esito))))))):"Nessuna pratica con questo contatto.",
   scrive?el("p",null,el("button",{class:"b",type:"button",onclick:()=>{const n=nome(me),i=ed.id;if(chiudi())apri("pratiche",null,{contraente:n.toUpperCase(),contatto_id:i})}},"Nuova pratica per questo contatto")):null)}}
const clienti=t=>{const k=chiave(t);return k?all("contatti").filter(c=>[c.azienda,(c.nome||"")+(c.cognome||""),(c.cognome||"")+(c.nome||"")].some(n=>chiave(n)===k)):[]};
function grezzi(){const o={};for(const[k,,t]of SC[ed.c].campi){const i=$("c-"+k);o[k]=t==="c"?i.checked:i.value}return o}
function valida(){const o={},E=[];for(const[k,l,t]of SC[ed.c].campi){const i=$("c-"+k);let v=t==="c"?i.checked:i.value.trim();
  if(t==="n"){v=num(v);if(Number.isNaN(v))E.push(l+": numero non valido")}else if(t==="j")v=v?JSON.parse(v):null;else if(t==="c")v=v||null;else if(k==="intermediari")v=[...new Set(v.toUpperCase().split(/[,;]/).map(s=>s.trim()).filter(Boolean))];else if(!v)v=null;
  if(v&&t==="e"){v=v.toLowerCase();if(!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(v))E.push(l+": indirizzo non valido")}
  if(v&&["contraente","segnalatore","compagnia","compagnia_emittente","intermediario_def"].includes(k))v=v.toUpperCase();if(v&&k==="cartella"&&!/^https:\/\//i.test(v))E.push("La cartella deve iniziare con https://");
  if(Array.isArray(v)&&!v.length)v=null;o[k]=v}
 const c=ed.c;if(c==="lead"){if(!o.azienda)E.push("Scrivi l’impresa");if(!o.segmento)E.push("Scegli il segmento");o.stato||="Da contattare"}if(c==="contatti"&&!o.azienda&&!o.nome&&!o.cognome&&!o.email)E.push("Scrivi almeno società, nome o email");if(c==="contatti"&&!o.categoria)E.push("Scegli la categoria");if(c==="pratiche"&&!o.contraente)E.push("Scrivi il contraente");if(c==="pratiche"&&ed.nuovo&&!o.segnalatore)E.push("Scegli la provenienza: Web oppure Segnalatore");if(c==="pratiche"&&owner&&["provv","consul"].some(k=>$("q-"+k)&&Number.isNaN(num($("q-"+k).value))))E.push("Provvigione o consulenza: numero non valido");if(["pratiche","incassi","movimenti"].includes(c)&&!o.data)E.push("Scegli la data");if(c==="incassi"&&!o.cliente)E.push("Scrivi il cliente");if(c==="movimenti"&&!o.entrate&&!o.uscite)E.push("Scrivi un’entrata o un’uscita");if(c==="codici"&&(!o.cat||!o.sigla))E.push("Scegli l’elenco e scrivi la sigla");
 return[o,E]}
const box=(cl,...k)=>{$("conf").replaceChildren(el("div",{class:"msg "+cl},...k));$("fb").scrollTop=0};
/* Ogni scheda ha una versione: l'archivio accetta la modifica solo se è quella letta. */
async function salva(){if(!ed||!scrive)return;const S=ed,[o,E]=valida();if(E.length){box("bad",E.join(". ")+".");return}
 const crea=$("c-crea")?.checked;$("ds").disabled=true;$("ds").textContent="Salvo…";
 const contatto=async()=>{S.cid||=nuovoId();metti("contatti",await inserisci("contatti",{id:S.cid,azienda:o.contraente,...(crea?{categoria:"Altro",cliente:true}:{categoria:"Richieste dal web",arrivo:o.data})}));return S.cid};
 try{
  if(S.c==="pratiche"){const L=clienti(o.contraente);o.contatto_id=L.length===1?L[0].id:L.some(c=>c.id===S.base.contatto_id)?S.base.contatto_id:null;if(crea||S.nuovo&&!L.length&&o.segnalatore==="WEB")o.contatto_id=await contatto()}
  if(S.nuovo||S.c==="quote"&&!D.quote.has(S.id)){S.nid||=S.id||nuovoId();const rec=await inserisci(S.c,{id:S.nid,...o});metti(S.c,rec);if(S.c==="pratiche"){ultima="Ultima salvata: N° "+rec.n+" · "+rec.contraente;PAG=INL=null}toast(S.c==="pratiche"?"Pratica N° "+rec.n+" salvata":"Salvato")}
  else for(let giro=0;;giro++){if(giro>4)throw{code:"occupato"};
   const {data:ora,error}=await db.from(S.c).select("*").eq("id",S.id).maybeSingle();if(error)throw error;
   if(!ora){box("bad","Questa scheda è stata eliminata dall’altra persona.");return}
   const p={};for(const k in o)if(!uguali(o[k],S.base[k])&&!(o[k]===null&&S.base[k]===false))p[k]=o[k];
   const X=Object.keys(p).filter(k=>!uguali(ora[k],S.base[k])&&!uguali(ora[k],p[k])&&k!=="contatto_id");
   if(X.length&&S.ok!==ora.versione){conflitto(X,ora,p);return}
   if(!Object.keys(p).length){toast("Nessuna modifica da salvare");break}
   const q=await db.from(S.c).update(p).eq("id",S.id).eq("versione",ora.versione).select();if(q.error)throw q.error;
   if(q.data.length){metti(S.c,q.data[0]);toast("Salvato");break}}
  if(S.c==="pratiche"&&!S.nuovo)await salvaQuote(S);
  if(ed===S)chiudi(true)}
 catch(x){box("bad",messaggio(x))}
 finally{$("ds").disabled=false;$("ds").textContent="Salva"}}
async function inserisci(c,rec){const q=await db.from(c).insert(rec).select().single();if(!q.error)return q.data;
 if(q.error.code==="23505"){const g=await db.from(c).select("*").eq("id",rec.id).maybeSingle();if(g.data)return g.data}throw q.error}
const messaggio=x=>x?.testo?x.testo:x?.code==="23505"?"Esiste già una voce uguale.":x?.code==="42501"?"Non hai il permesso di modificare questi dati.":x?.code==="occupato"?"L’altro PC sta modificando la stessa scheda. Riprova tra qualche secondo.":"Salvataggio non riuscito. I dati scritti sono ancora qui: controlla la connessione e riprova.";
function conflitto(X,ora,p){const T=Object.fromEntries(SC[ed.c].campi.map(f=>[f[0],f])),S=ed,m=(k,v)=>T[k][2]==="j"?(v?"dati della scheda":"vuoto"):T[k][2]==="d"?fd(v)||"vuoto":T[k][2]==="c"?(v?"sì":"no"):aTesto(v,T[k][2])||"vuoto";
 box("warn",el("b",null,"L’altra persona ha cambiato gli stessi dati mentre li modificavi."),el("ul",null,X.map(k=>el("li",null,T[k][1]+": tu hai scritto “"+m(k,p[k])+"”, l’altra persona “"+m(k,ora[k])+"”."))),el("div",{class:"f"},el("button",{class:"b p",type:"button",onclick:()=>{S.ok=ora.versione;salva()}},"Salva i miei"),el("button",{class:"b",type:"button",onclick:()=>{for(const k of X){const i=$("c-"+k);if(T[k][2]==="c")i.checked=!!ora[k];else i.value=aTesto(ora[k],T[k][2]);S.base[k]=ora[k]}S.ok=ora.versione;salva()}},"Tieni quelli dell’altra persona")))}
const sporca=()=>{if(!ed||!scrive)return false;if(quoteSporche(ed))return true;return SC[ed.c].campi.some(([k,,t])=>{const i=$("c-"+k);return i&&(t==="c"?i.checked!==i.defaultChecked&&i.checked!==!!ed.base[k]:i.value!==(ed.ini?.[k]??i.value))})};
function chiudi(forza){if(!ed)return true;if(!forza&&sporca()&&!ed.esci){ed.esci=true;box("warn","Hai modifiche non salvate. Premi di nuovo Chiudi per abbandonarle.");return false}
 ed=null;$("scrim").hidden=$("dr").hidden=true;$("fb").replaceChildren();disegna();return true}
const apri0=apri;apri=function(...a){apri0(...a);if(ed&&!ed.ini){ed.ini=a[3]?.ini||grezzi();if($("q-provv"))ed.q0=quoteGrezze()}};
$("dx").onclick=()=>chiudi();$("scrim").onclick=()=>chiudi();
addEventListener("keydown",e=>{if($("dr").hidden)return;if(e.key==="Escape")chiudi();else if(e.key==="Tab"){const L=[...$("dr").querySelectorAll("button,input,select,textarea,a[href],[tabindex]")].filter(x=>!x.disabled&&x.offsetParent);const a=L[0],z=L.at(-1);if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
$("dd").onclick=async()=>{const b=$("dd");if(!b.dataset.s){b.dataset.s=1;b.textContent="Conferma eliminazione";return}
 const S=ed;
 const q=await db.from(S.c).delete().eq("id",S.id).select("id");if(q.error||!q.data.length){box("bad",q.error?.code==="23503"?"Questa pratica ha quote registrate in Contabilità: non si può eliminare. Cambia l’esito, per esempio in OK-AN.":"Eliminazione non riuscita. Riprova.");return}D[S.c].delete(S.id);conserva();if(S.base.allegati?.length)db.storage.from(DEPOSITO).remove(S.base.allegati.map(a=>a.file)).catch(()=>{});toast("Eliminato");chiudi(true)};
/* ---------- copia Excel ---------- */
const XURL="vendor/xlsx.full.min.js";
const libreria=()=>window.XLSX?Promise.resolve():new Promise((s,n)=>{const e=el("script",{src:XURL});e.onload=s;e.onerror=n;document.head.append(e)});
function fogli(){const F=(c,L,ex=[])=>L.map(r=>{const o={};for(const[k,l,f]of ex)if(f==="prima")o[l]=r[k]??"";for(const[k,l,t]of SC[c].campi)if(t!=="j")o[l]=t==="d"?fd(r[k]):t==="c"?(r[k]?"Sì":""):t==="n"?(r[k]??""):aTesto(r[k]);for(const[k,l,f]of ex)if(typeof f==="function")o[l]=f(r);return o});
 const P=all("pratiche").sort((a,b)=>(a.data||"").localeCompare(b.data||"")||(a.n||0)-(b.n||0)),perData=c=>all(c).sort((a,b)=>(a.data||"").localeCompare(b.data||""));
 const o={Rubrica:F("contatti",all("contatti").sort((a,b)=>nome(a).localeCompare(nome(b),"it"))),Pratiche:F("pratiche",P,[["n","N°","prima"]]),Lead:F("lead",all("lead").sort(ordineLead))};
 if(owner){o.Quote=P.filter(r=>r.esito==="OK").map(r=>{const q=quota(r);return{"N°":r.n??"",Data:fd(r.data),Contraente:r.contraente||"","Premio netto €":r.premio_netto??"","Provvigione €":q.provv??"","Consulenza €":q.consul??"","Totale ANFID €":q.anfid,"Agente €":q.agente??"","Quota PL €":q.pl,"Quota MD €":q.md}});
  o.Incassi=F("incassi",perData("incassi"),[["x","Nostra provvigione €",r=>cassa(r).provv],["y","Da versare €",r=>cassa(r).versare]]);o.Movimenti=F("movimenti",perData("movimenti"))}
 return o}
$("xls").onclick=async()=>{const b=$("xls");b.disabled=true;b.textContent="Preparo la copia…";try{await libreria();const X=window.XLSX,w=X.utils.book_new(),o=fogli(),t=new Date();
  X.utils.book_append_sheet(w,X.utils.aoa_to_sheet([["Copia di sicurezza ANFID gestionale"],["Scaricata il",t.toLocaleString("it-IT")],["Le modifiche fatte in questo file non tornano nell’app."],[],...Object.entries(o).map(([k,L])=>[k,L.length])]),"Leggimi");
  for(const[k,L]of Object.entries(o)){const s=L.length?X.utils.json_to_sheet(L):X.utils.aoa_to_sheet([["Nessun dato"]]);if(L.length){s["!autofilter"]={ref:s["!ref"]};s["!cols"]=Object.keys(L[0]).map(h=>({wch:Math.min(40,Math.max(h.length+2,...L.slice(0,200).map(r=>String(r[h]).length+1)))}))}X.utils.book_append_sheet(w,s,k)}
  const bin=X.write(w,{bookType:"xlsx",type:"array"});const u=URL.createObjectURL(new Blob([bin],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}));el("a",{href:u,download:"anfid-copia-"+oggi()+".xlsx"}).click();setTimeout(()=>URL.revokeObjectURL(u),60000);ls.set("copia",t.toISOString());toast("Copia Excel scaricata")}
 catch(e){toast("Copia non riuscita: controlla la connessione e riprova")}finally{b.textContent="Scarica copia Excel";avvisi()}};
/* ---------- copia sul PC per consultare senza internet ---------- */
const disco=(modo,f)=>new Promise((si,no)=>{const a=indexedDB.open("anfid",1);a.onupgradeneeded=()=>a.result.createObjectStore("copia");a.onerror=()=>no(a.error);
 a.onsuccess=()=>{const t=a.result.transaction("copia",modo),q=f(t.objectStore("copia"));t.oncomplete=()=>{a.result.close();si(q.result)};t.onerror=()=>{a.result.close();no(t.error)}}});
let ct;const conserva=()=>{clearTimeout(ct);ct=setTimeout(()=>{if(!pronto||!scrive)return;const dati={};for(const c in D)dati[c]=all(c);disco("readwrite",s=>s.put({del:new Date().toISOString(),io,owner,nomi,dati},"ultima")).catch(()=>toast("Copia per l’uso senza internet non salvata su questo PC"))},800)};
const svuota=()=>{clearTimeout(ct);PAG=INL=null;ultima="";for(const c in D)D[c].clear();pronto=scrive=owner=false;io=null};
/* ---------- collegamento ---------- */
const tocchi=new Set();
const metti=(c,r)=>{tocchi.add(c+r.id);D[c].set(r.id,r);conserva()};
const tabelle=()=>["contatti","pratiche","codici","lead",...(owner?RISERV:[])];
let rt;const ridisegna=()=>{clearTimeout(rt);rt=setTimeout(()=>{if(!ed)disegna();else{avvisi();const r=D[ed.c].get(ed.id);if(r&&!ed.avv&&r.versione!==ed.base.versione&&r.updated_by!==io){ed.avv=true;toast("L’altra persona ha appena modificato questa scheda")}}},60)};
async function leggi(c,da){const m=new Map();let ultimo=null;for(;;){let q=db.from(c).select("*").order("id").limit(1000);if(da)q=q.gte("updated_at",da);if(ultimo)q=q.gt("id",ultimo);const{data,error}=await q;if(error)throw error;for(const r of data)m.set(r.id,r);if(data.length<1000)return m;ultimo=data.at(-1).id}}
let canale=null,leggendo=null,intera=0;
/* Rilettura completa all'apertura, dopo un'interruzione e ogni 30 minuti; negli altri casi solo le schede cambiate, per restare nel traffico gratuito. */
const aggiorna=()=>leggendo||=(async()=>{try{tocchi.clear();const tutto=!pronto||!scrive||Date.now()-intera>18e5;
  const{data:M,error}=await db.from("membri").select("*");if(error)throw error;const me=M.find(m=>m.user_id===io);
  if(!me){await disco("readwrite",s=>s.delete("ultima")).catch(()=>{});svuota();await db.auth.signOut({scope:"local"}).catch(()=>{});ingresso("Questo account non è abilitato. Chiedi al proprietario di aggiungerlo.");return}
  nomi=Object.fromEntries(M.map(m=>[m.user_id,m.nome]));owner=me.proprietario;
  const da=c=>{let m="";for(const r of D[c].values())if(r.updated_at>m)m=r.updated_at;return m?new Date(Date.parse(m)-3e5).toISOString():null};
  const L=await Promise.all(tabelle().map(async c=>[c,await leggi(c,tutto?null:da(c))]));
  if(tutto){for(const c in D)if(!tabelle().includes(c))D[c].clear();intera=Date.now()}
  for(const[c,m]of L){if(tutto)for(const k of[...D[c].keys()])if(!m.has(k)&&!tocchi.has(c+k))D[c].delete(k);for(const[k,r]of m)if(!tocchi.has(c+k))D[c].set(k,r)}
  const primo=!pronto||!scrive;pronto=scrive=true;errore="";conserva();if(!canale)ascolta();if(primo&&!ed)rotta();else ridisegna()}
 catch(e){if(pronto){scrive=false;ridisegna()}else await daCopia()}finally{leggendo=null}})();
async function daCopia(){const x=await disco("readonly",s=>s.get("ultima")).catch(()=>null);if(!x||io&&x.io!==io){$("view").replaceChildren();errore="Archivio non raggiungibile e nessuna copia su questo PC. Controlla la connessione.";avvisi();return}
 io=x.io;owner=x.owner;nomi=x.nomi;copiaDel=x.del;for(const c in D){D[c].clear();for(const r of x.dati[c]||[])D[c].set(r.id,r)}pronto=true;scrive=false;errore="";rotta()}
function ascolta(){canale=db.channel("anfid");for(const c of tabelle())canale.on("postgres_changes",{event:"*",schema:"public",table:c},p=>{tocchi.add(c+(p.new.id||p.old.id));if(p.eventType==="DELETE")D[c].delete(p.old.id);else{const g=D[c].get(p.new.id);if(!g||g.versione<p.new.versione)D[c].set(p.new.id,p.new)}conserva();ridisegna()});canale.subscribe()}
function ingresso(msg){ed=null;$("dr").hidden=$("scrim").hidden=$("sub").hidden=true;avvisi();$("view").replaceChildren(el("form",{class:"login",onsubmit:async e=>{e.preventDefault();const b=$("l-b");b.disabled=true;const{data,error}=await db.auth.signInWithPassword({email:$("l-e").value.trim(),password:$("l-p").value});b.disabled=false;
  if(error){$("l-m").textContent=error.status===400?"Email o password non corretti.":"Accesso non riuscito: controlla la connessione.";return}
  io=data.user.id;$("view").replaceChildren(el("div",{class:"void"},el("b",null,"Caricamento dei dati…")));aggiorna()}},
  el("h2",null,"Entra"),el("p",{id:"l-m",role:"alert",style:"color:var(--bad)"},msg||""),el("label",null,"Email",el("input",{id:"l-e",type:"email",autocomplete:"username",required:true})),el("label",null,"Password",el("input",{id:"l-p",type:"password",autocomplete:"current-password",required:true})),el("button",{class:"b p",id:"l-b"},"Entra")));$("l-e").focus()}
$("esci").onclick=async()=>{const b=$("esci");if(!b.dataset.s){b.dataset.s=1;b.textContent="Conferma: esci e cancella la copia";setTimeout(()=>{delete b.dataset.s;b.textContent="Esci"},5000);return}
 if(canale){db.removeChannel(canale);canale=null}await db.auth.signOut({scope:"local"}).catch(()=>{});await disco("readwrite",s=>s.delete("ultima")).catch(()=>{});svuota();ingresso()};
addEventListener("beforeunload",e=>{if(sporca()||inlSporca())e.preventDefault()});
if(!ls.get("inizio"))ls.set("inizio",new Date().toISOString());
(async()=>{if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
 const K=window.ANFID_CONFIG||{};if(!K.url||!K.chiave){errore="App da configurare: manca il collegamento all’archivio in config.js.";avvisi();return}
 db=supabase.createClient(K.url,K.chiave);
 const{data}=navigator.onLine?await db.auth.getSession().catch(()=>({data:{}})):{data:{}};
 if(data?.session){io=data.session.user.id;await aggiorna()}
 else{const copia=await disco("readonly",s=>s.get("ultima")).catch(()=>null);const rete=navigator.onLine&&await fetch(K.url+"/auth/v1/health",{headers:{apikey:K.chiave}}).then(r=>r.ok,()=>false);if(rete||!copia)ingresso();else await daCopia()}
 const riprova=async()=>{if(document.hidden||!navigator.onLine||!pronto)return;const{data:s}=await db.auth.getSession().catch(()=>({data:{}}));if(s?.session){io=s.session.user.id;aggiorna()}};
 addEventListener("online",riprova);addEventListener("offline",()=>{if(pronto){copiaDel=new Date().toISOString();scrive=false;ridisegna()}});document.addEventListener("visibilitychange",riprova);setInterval(riprova,60000)})();
