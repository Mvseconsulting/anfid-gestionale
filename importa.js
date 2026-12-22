"use strict";
/* ---------- importa dai file scaricati dalle vecchie app ---------- */
/* I file si leggono qui nel browser. Una scheda già importata si riconosce da origine_id e non viene toccata. */
const IMP={sorgenti:[],esito:null,lavora:false,rifiutati:[]};
const SOTTO={A:"Agenti",E:"Sub agenti",B:"Broker",C:"Cauzioni",OAM:"OAM - Agenti",MC:"MC - Mediatori",FA:"Finanza agevolata",GEN:"Generici"};
const NOMI_IMP={contatti:"Contatti",pratiche:"Pratiche",quote:"Quote",incassi:"Incassi",movimenti:"Movimenti bancari",lead:"Lead"};
const testo=v=>{const s=String(v??"").trim();return s||null};
const importo=v=>typeof v==="number"?r2(v):num(v);
function giorno(v){if(v instanceof Date&&!isNaN(v)){v=new Date(v.getTime()+432e5);return v.toISOString().slice(0,10)}
 const s=String(v??"").trim(),a=/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(s),b=/^(\d{4})-(\d\d)-(\d\d)/.exec(s);
 const g=a?a[3]+"-"+a[2].padStart(2,"0")+"-"+a[1].padStart(2,"0"):b?b[0]:null;if(!g)return null;
 const d=new Date(g+"T00:00:00Z");return!isNaN(d)&&d.toISOString().slice(0,10)===g?g:null}
const TIPI_FILE=[
 ["lead",["Impresa","Garanzia stimata","Email"]],
 ["pratiche",["CONTRAENTE","NUMPOLIZZA","ESITO"]],
 ["contatti",["Ragione sociale","Categoria","Email"]],
 ["incassi",["Atto","Cliente","Ns. provv."]],
 ["movimenti",["Data op.","Descrizione","Collegato a"]],
 ["estratti",["Conto","Periodo","Saldo finale €"]]];
/* Un file Excel o CSV diventa una o più sorgenti: { tipo, file, righe } */
async function leggiFile(f){await libreria();const X=window.XLSX,buf=await f.arrayBuffer();let w;
 if(/\.csv$/i.test(f.name)){let t;try{t=new TextDecoder("utf-8",{fatal:true}).decode(buf)}catch{t=new TextDecoder("windows-1252").decode(buf)}
  const h=t.split(/\r?\n/,1)[0];w=X.read(t,{type:"string",raw:true,FS:h.split(";").length>h.split(",").length?";":","})}
 else w=X.read(buf,{type:"array",cellDates:true});
 const tutti=w.SheetNames.includes("Tutti"),out=[];let conto=null;
 for(const nomeF of w.SheetNames){/* la Rubrica completa ripete i contatti in un foglio per categoria: basta "Tutti" più i fogli a parte */
  if(tutti&&!["Tutti","Richieste dal web","Lead","Fornitori"].includes(nomeF))continue;
  const righe=X.utils.sheet_to_json(w.Sheets[nomeF],{defval:"",raw:true});if(!righe.length)continue;
  const tipo=TIPI_FILE.find(([,h])=>h.every(k=>k in righe[0]))?.[0];
  if(tipo==="estratti"){const c=new Set(righe.map(r=>testo(r.Conto)).filter(Boolean));if(c.size===1)conto=[...c][0]}
  else if(tipo)out.push({tipo,file:f.name,foglio:nomeF,righe})}
 for(const s of out)if(s.tipo==="movimenti")s.conto=conto;
 return out}
/* Dalle sorgenti prepara ciò che manca in archivio, con conteggi e avvisi. Non scrive nulla. */
function prepara(S){
 const dati={contatti:[],pratiche:[],quote:[],incassi:[],movimenti:[],lead:[]},conta={},scarti=[],diff=[],rinumera=[];
 for(const s of S)conta[s.tipo]||={lette:0,nuove:0,presenti:0};
 const gia=c=>new Set(all(c).map(r=>r.origine_id).filter(Boolean));
 const giro=(tipo,fa,unisci)=>{const vecchie=gia(tipo),nuove=new Map(),viste=new Set();
  for(const s of S.filter(x=>x.tipo===tipo)){const volte={};
   for(const r of s.righe){const z=fa(r,s);if(!z)continue;const k=conta[tipo];
    if(z.scarto){k.lette++;scarti.push(NOMI_IMP[tipo]+": "+z.scarto);continue}
    volte[z.chiave]=(volte[z.chiave]||0)+1;const o=z.chiave+(volte[z.chiave]>1?":"+volte[z.chiave]:"");
    if(viste.has(o)){if(nuove.has(o))unisci?.(nuove.get(o),z.rec);continue}
    viste.add(o);k.lette++;if(vecchie.has(o)){k.presenti++;continue}
    const rec={id:nuovoId(),...z.rec,origine_id:o};nuove.set(o,rec);dati[tipo].push(rec);k.nuove++;z.dopo?.(rec)}}};
 const leggi=(r,campi,dove)=>{const o={};for(const[k,h]of campi){o[k]=importo(r[h]);if(Number.isNaN(o[k])){o[k]=null;scarti.push(dove+": “"+r[h]+"” non è un importo, lasciato vuoto")}}return o};

 giro("contatti",r=>{const t=k=>testo(r[k]),si=k=>/^s[iì]$/i.test(t(k)||"")||null;
  const o={azienda:t("Ragione sociale"),nome:t("Nome"),cognome:t("Cognome"),ruolo:t("Mansione / ruolo"),categoria:t("Categoria")||"Altro",email:t("Email"),email2:t("Email 2"),email3:t("Email 3"),pec:t("PEC"),telefono:t("Telefono"),cellulare:t("Cellulare"),indirizzo:t("Indirizzo"),cap:t("CAP"),citta:t("Città"),provincia:t("Provincia"),piva:t("P.IVA / C.F."),sito:t("Sito web"),arrivo:giorno(r["Data di arrivo"]),richiesta:t("Richiesta"),partner:si("Partner"),cliente:si("Cliente"),estero:si("Estero"),appalti:si("Appalti"),consenso:si("Consenso")};
  if(!o.azienda&&!o.nome&&!o.cognome&&!o.email)return{scarto:"riga senza nome, società o email"+(o.telefono||o.cellulare?" (tel. "+(o.telefono||o.cellulare)+")":"")};
  if(o.categoria==="Lead")o.categoria="Lead ANFID";
  const sotto=(t("Sottocategoria")||"").split(",").map(x=>x.trim()).filter(Boolean),comp=[1,2,3,4].map(i=>t("Compagnia "+i)).filter(Boolean),alt={};
  if(sotto.length)alt.sottocat=sotto.join(",");if(comp.length)alt.compagnie=comp;if(t("Anno"))alt.anno=t("Anno");if(t("Altri referenti"))alt.referenti=t("Altri referenti");
  o.tag=[...new Set([...(t("Etichette")||"").split(/[,;]/).map(x=>x.trim()),...sotto.map(x=>SOTTO[x]||x)].filter(Boolean))].join(", ")||null;
  o.note=[t("Note"),alt.referenti&&"Altri referenti: "+alt.referenti,comp.length&&"Compagnie: "+comp.join(", ")].filter(Boolean).join("\n")||null;
  o.altro=Object.keys(alt).length?alt:null;
  return{rec:o,chiave:"rubrica:"+[o.categoria,o.azienda,o.nome,o.cognome,o.email,o.telefono,o.cellulare].map(chiave).join("|")}},
  /* lo stesso fornitore letto anche dal file Fornitori, che in più ha le compagnie */
  (a,b)=>{if(b.altro?.compagnie&&!a.altro?.compagnie){a.altro={...a.altro,compagnie:b.altro.compagnie};a.note=[a.note,"Compagnie: "+b.altro.compagnie.join(", ")].filter(Boolean).join("\n")}});

 giro("lead",(r,s)=>{const t=k=>testo(r[k]),azienda=t("Impresa"),email=t("Email")?.toLowerCase();if(!azienda)return{scarto:"riga senza impresa"};
  /* regola di Pier: entrano solo i lead con un'email ordinaria, la PEC non conta */
  if(!email)return{scarto:azienda+": senza email, non importato"};
  const m=/^(.*?)\s*\(([A-Z]{2})\)$/.exec(t("Sede")||""),fonte=t("Fonte con link"),p=t("Priorità");
  const {garanzia}=leggi(r,[["garanzia","Garanzia stimata"]],azienda),nota=[t("Referente")&&"Referente: "+t("Referente"),t("Esito contatto")&&"Esito contatto: "+t("Esito contatto")].filter(Boolean).join("\n");
  return{rec:{azienda,citta:m?m[1]:t("Sede"),provincia:m?m[2]:null,segmento:t("Segmento")||(["Gare","Contributi","Trasporti"].includes(s.foglio)?s.foglio:"Gare"),priorita:["A","B","C"].includes(p)?p:null,giro:t("Giro")||/\d{4}-W\d\d/.exec(s.file)?.[0]||null,oggetto:t("Oggetto/Attività"),ente:t("Ente o fonte"),data_evento:giorno(r["Data evento"]),garanzia,regime:t("Regime"),cig:t("CIG"),gancio:t("Gancio"),email,telefono:t("Telefono"),pec:t("PEC"),sito:t("Sito"),piva:t("P.IVA"),fonte_link:/^https?:\/\//i.test(fonte||"")?fonte:null,stato:t("Esito contatto")?"Contattato":"Da contattare",note:nota||null},chiave:"lead:"+[azienda,t("Oggetto/Attività"),t("Ente o fonte")].map(chiave).join("|")}});

 const indice=new Map();
 for(const c of[...all("contatti"),...dati.contatti])for(const k of new Set([c.azienda,(c.nome||"")+(c.cognome||""),(c.cognome||"")+(c.nome||"")].map(chiave)))if(k){if(!indice.has(k))indice.set(k,new Set());indice.get(k).add(c.id)}
 let anfidFile=0,anfidQui=0,collegate=0;
 giro("pratiche",r=>{const t=k=>testo(r[k]),M=k=>t(k)?.toUpperCase()||null,data=giorno(r.DATA),contraente=M("CONTRAENTE"),n=/^\d+$/.test(t("N")||"")?+t("N"):null,dove="N° "+(n??"?")+" "+(contraente||"");
  if(!data||!contraente)return{scarto:dove+": manca "+(data?"il contraente":"una data valida")};
  const imp=leggi(r,[["capitale","CAPITALE"],["premio","PREMIO"],["provv","PROVV"],["consul","CONSUL"],["agente","AGENTE"],["perc","PERCMAND"],["anfid","ANFID"]],dove);
  const cart=t("CARTELLA"),okC=/^https:\/\//i.test(cart||""),ids=indice.get(chiave(contraente)),int=[...new Set((M("INTERMEDIARIO")||"").split(/[,;]/).map(x=>x.trim()).filter(Boolean))];
  const rec={anno:+data.slice(0,4),n,data,contraente,contatto_id:ids?.size===1?[...ids][0]:null,beneficiario:t("BENEFICIARIO"),segnalatore:M("SEGNALATORE"),tipo:M("TIPO"),esito:M("ESITO"),capitale:imp.capitale,premio:imp.premio,intermediari:int.length?int:null,compagnia:M("COMPAGNIA"),num_polizza:t("NUMPOLIZZA"),scadenza:giorno(r.SCADENZA),cartella:okC?cart:null,note:[t("NOTE"),cart&&!okC&&"Cartella: "+cart].filter(Boolean).join("\n")||null,altro:imp.perc!=null?{perc_mand:imp.perc}:null};
  return{rec,chiave:"registro:"+rec.anno+":"+(n??data)+":"+chiave(contraente),dopo:p=>{if(p.contatto_id)collegate++;
   if(imp.provv!=null||imp.consul!=null||imp.agente!=null)dati.quote.push({id:p.id,provv:imp.provv,consul:imp.consul,agente:imp.agente});
   const qui=r2((imp.provv||0)+(imp.consul||0));if(imp.anfid!=null){anfidFile=r2(anfidFile+imp.anfid);anfidQui=r2(anfidQui+qui);if(Math.abs(imp.anfid-qui)>=.01)diff.push(dove+": totale ANFID "+eur(imp.anfid)+" nel file, "+eur(qui)+" ricalcolato")}}}});
 /* il primo che porta un numero lo tiene; doppi e senza numero passano in coda all'anno */
 const presi=new Map(),di=a=>presi.get(a)||presi.set(a,new Map()).get(a);for(const p of all("pratiche"))di(p.anno).set(p.n,p);
 const coda=[];for(const p of dati.pratiche){const m=di(p.anno);if(p.n==null||m.has(p.n))coda.push([p,p.n,m.get(p.n)]);else m.set(p.n,p)}
 for(const[p,vecchio,altra]of coda){const m=di(p.anno);p.n=Math.max(0,...m.keys())+1;m.set(p.n,p);if(vecchio!=null)p.note=[p.note,"Numero nel vecchio Registro: "+vecchio].filter(Boolean).join("\n");
  rinumera.push((vecchio==null?"Senza numero":"N° "+vecchio)+" "+p.contraente+": diventa N° "+p.n+(altra?" (il "+vecchio+" è di "+altra.contraente+(altra.origine_id?"":", inserita a mano in questa app")+")":""))}

 const totali={};
 const cfr=(t,voce,file)=>{const x=totali[t];if(!x||file==null||Number.isNaN(file))return;if(Math.abs(x[voce]-file)>=.01)diff.push(NOMI_IMP[t]+": "+voce+" "+eur(file)+" nel file, "+eur(x[voce])+" lette riga per riga")};
 const conTotale=(t,voci,fa)=>{/* la riga "Totale" chiude ogni file: serve solo da controllo */
  giro(t,(r,s)=>{const prima=testo(Object.values(r)[0])||"";if(/^totale/i.test(prima)){for(const[v,h]of voci)cfr(t,v,importo(r[h]));return null}
   if(s.righe[0]===r)totali[t]=Object.fromEntries(voci.map(v=>[v[0],0]));const z=fa(r,s);if(z.tot)for(const v in z.tot)totali[t][v]=r2(totali[t][v]+z.tot[v]);return z})};
 conTotale("incassi",[["premi netti","Premio netto"],["diritti","Diritti"],["nostre provvigioni","Ns. provv."]],r=>{const cliente=testo(r.Cliente),data=giorno(r.Data),dove=(cliente||"?")+" "+(testo(r.Atto)||"");
  if(!cliente||!data)return{scarto:dove+": manca "+(data?"il cliente":"una data valida")};
  const i=leggi(r,[["premio_netto","Premio netto"],["diritti","Diritti"],["provv","Ns. provv."]],dove),m=/([\d.,]+)\s*%\s*$/.exec(testo(r["%"])||"");
  let perc=m?+m[1].replace(",","."):null;if(perc==null&&i.provv&&i.premio_netto)perc=r2(i.provv/i.premio_netto*100);
  const classe=(testo(r["%"])||"").replace(/\s*·?\s*[\d.,]+\s*%\s*$/,"").trim();
  const rec={data,soc:testo(r.Soc),atto:testo(r.Atto),cliente,segnalatore:testo(r.Segnalatore)?.toUpperCase()||null,premio_netto:i.premio_netto,diritti:i.diritti,perc,altro:classe?{classe}:null};
  if(Math.abs(cassa(rec).provv-(i.provv||0))>=.01)diff.push("Incassi, "+dove+": provvigione "+eur(i.provv||0)+" nel file, "+eur(cassa(rec).provv)+" ricalcolata");
  return{rec,tot:{"premi netti":i.premio_netto||0,diritti:i.diritti||0,"nostre provvigioni":i.provv||0},chiave:"incassi:"+[data,rec.soc,rec.atto,cliente].map(chiave).join("|")+"|"+[i.premio_netto,i.diritti].join("|")}});
 conTotale("movimenti",[["entrate","Entrate €"],["uscite","Uscite €"]],(r,s)=>{const data=giorno(r["Data op."]),descrizione=testo(r.Descrizione),dove=descrizione?.slice(0,40)||"riga senza descrizione";
  if(!data)return{scarto:dove+": manca una data valida"};
  const i=leggi(r,[["entrate","Entrate €"],["uscite","Uscite €"],["saldo","Saldo parziale €"]],dove),valuta=giorno(r["Data val."]);
  return{rec:{data,valuta,conto:s.conto||null,causale:testo(r.Causale),descrizione,entrate:i.entrate,uscite:i.uscite,collegato:testo(r["Collegato a"]),note:testo(r.Note),altro:i.saldo!=null?{saldo:i.saldo}:null},tot:{entrate:i.entrate||0,uscite:i.uscite||0},
   chiave:"movimenti:"+[s.conto,data,valuta,r.Causale,descrizione].map(chiave).join("|")+"|"+[i.entrate,i.uscite].join("|")}});
 return{dati,conta,scarti,diff,rinumera,collegate,anfidFile,anfidQui}}
/* ---------- pagina ---------- */
function importa(){
 if($("imp-p")&&!IMP.cambia&&IMP.rete===scrive)return;IMP.cambia=false;IMP.rete=scrive;
 const elenco=(cl,titolo,L)=>L.length?el("div",{class:"msg "+cl},el("b",null,titolo),el("ul",null,L.slice(0,15).map(x=>el("li",null,x))),L.length>15?"E altre "+(L.length-15)+".":null):null;
 const rifai=()=>{IMP.cambia=true;importa()};
 const P=IMP.sorgenti.length?prepara(IMP.sorgenti):null,nuove=P?Object.values(P.dati).reduce((t,L)=>t+L.length,0):0;
 const scegli=el("input",{type:"file",id:"imp-f",accept:".xlsx,.xls,.csv",multiple:true,"aria-label":"File da importare",disabled:!scrive||IMP.lavora||null,onchange:async e=>{const F=[...e.target.files];if(!F.length)return;IMP.sorgenti=[];IMP.esito=null;IMP.rifiutati=[];
  for(const f of F){try{const s=await leggiFile(f);if(s.length)IMP.sorgenti.push(...s);else IMP.rifiutati.push(f.name+": non è uno dei file elencati sopra")}catch{IMP.rifiutati.push(f.name+": non riesco a leggerlo")}}rifai()}});
 const vai=el("button",{class:"b p",id:"imp-b",type:"button",disabled:!scrive||IMP.lavora||P?.rinumera.length>0||null,onclick:invia},IMP.lavora?"Importo…":"Importa "+nuove.toLocaleString("it-IT",{useGrouping:"always"})+" voci");
 $("view").replaceChildren(el("div",{id:"imp-p"},
  el("h2",null,"Importa da Excel"),
  el("p",null,"Scarica i file dalle vecchie app, senza filtri attivi, e sceglili qui tutti insieme:"),
  el("ul",null,el("li",null,el("b",null,"Rubrica: "),"Contatti, “Scarica tutto”. Per le compagnie dei fornitori anche Fornitori, “Scarica Excel”."),
   el("li",null,el("b",null,"Registro: "),"“Esporta CSV” da ognuna delle tre schede: Pratiche in corso, Pratiche concluse e Pratiche negative."),
   el("li",null,el("b",null,"Contabilità: "),"“Esporta Excel / CSV” dalle schede Gestione incassi e Movimenti bancari."),
   el("li",null,el("b",null,"Lead: "),"il file Excel dei lead. Entrano solo quelli con un’email. Puoi importarli anche prima del passaggio.")),
  el("div",{class:"msg warn"},el("b",null,"Importa quando sei pronto a passare a questa app. "),"Le schede già importate non vengono aggiornate: le modifiche fatte dopo nelle vecchie app non arrivano qui."),
  scrive?null:el("div",{class:"msg warn"},"Per importare serve internet."),
  el("p",null,scegli),
  elenco("bad","File non usati",IMP.rifiutati),
  IMP.esito?el("div",{class:"msg "+IMP.esito[0],role:"status"},IMP.esito[1]):null,
  P?[el("div",{class:"scroll"},el("table",{id:"imp-t"},el("thead",null,el("tr",null,["Dati","Lette nei file","Già in archivio","Da importare"].map((h,i)=>el("th",{class:i?"num":null},h)))),
    el("tbody",null,Object.entries(P.conta).map(([k,c])=>el("tr",null,el("td",null,NOMI_IMP[k]),el("td",{class:"num"},String(c.lette)),el("td",{class:"num"},String(c.presenti)),el("td",{class:"num"},String(c.nuove))))))),
   P.dati.pratiche.length?el("p",null,"Concluse: "+P.dati.pratiche.filter(r=>r.esito==="OK").length+", premi € "+eur(somma(P.dati.pratiche.filter(r=>r.esito==="OK"),r=>r.premio))+". Totale ANFID € "+eur(P.anfidQui)+". Collegate a un contatto della Rubrica: "+P.collegate+" su "+P.dati.pratiche.length+"."):null,
   elenco("bad","Totali che non coincidono con i file",P.diff),
   elenco("warn","Righe o valori da sistemare a mano",P.scarti),
   elenco("warn","Pratiche con numero doppio o mancante",P.rinumera),
   P.rinumera.length?el("label",{class:"f"},el("input",{type:"checkbox",id:"imp-ok",style:"width:22px;min-height:22px",onchange:e=>{vai.disabled=!e.target.checked||!scrive||IMP.lavora}}),"Va bene, assegna i numeri nuovi. Altrimenti correggi i numeri nel vecchio Registro, o elimina qui le pratiche di prova, e ricomincia."):null,
   nuove?el("p",null,vai):el("p",null,"Non c’è nulla di nuovo da importare.")]:null))}
async function invia(){if(IMP.lavora||!scrive)return;IMP.lavora=true;IMP.cambia=true;const visti=prepara(IMP.sorgenti).rinumera.join();importa();
 const rileggi=async()=>{await leggendo;intera=0;await aggiorna()};
 try{await rileggi();if(!scrive)throw{};const P=prepara(IMP.sorgenti);
  if(P.rinumera.join()!==visti)IMP.esito=["warn","Nel frattempo l’archivio è cambiato: ricontrolla i numeri e premi di nuovo Importa."];
  else{const{data,error}=await db.rpc("importa",{p:P.dati});if(error)throw error;
   IMP.esito=["ok","Importazione riuscita: "+Object.entries(data).filter(x=>x[1]).map(([k,n])=>NOMI_IMP[k].toLowerCase()+" "+n).join(", ")+"."];await rileggi()}}
 catch(x){IMP.esito=["bad",x?.code==="42501"?"Solo il proprietario può importare.":"Importazione non riuscita. Controlla la connessione: la tabella qui sotto mostra che cosa manca ancora. Poi riprova."];await rileggi()}
 IMP.lavora=false;IMP.cambia=true;if(vista==="importa")importa()}
$("imp").onclick=()=>vai("importa");
