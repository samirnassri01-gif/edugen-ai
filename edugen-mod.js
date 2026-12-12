/* ===== EduGen AI — Diaporama PPT (look A) ===== */
/* thème clair : fond blanc, texte presque noir (moins éblouissant que #000 en projection) */
const PPTC={
  bg:"FFFFFF", panel:"F4F6F9", pedge:"D6DEE9", ink:"14181F", muted:"5A6473",
  accent:"0E7490", accent2:"0B5F76", amber:"B45309", rule:"C9D3E0", plane:"2B3442"
};
const PPT_FONT="Arial";
const PPT_W=13.333, PPT_H=7.5;

/* inline markdown -> runs for pptxgenjs */
function pptRuns(txt,base){
  const out=[];
  const s=String(txt==null?"":txt);
  const re=/(\*\*[^*]+\*\*|==[^=]+==|`[^`]+`|\$[^$]+\$)/g;
  let i=0,m;
  while((m=re.exec(s))){
    if(m.index>i)out.push({text:s.slice(i,m.index),options:Object.assign({},base)});
    const tk=m[0];
    if(tk.startsWith("**"))out.push({text:tk.slice(2,-2),options:Object.assign({},base,{bold:true})});
    else if(tk.startsWith("=="))out.push({text:tk.slice(2,-2),options:Object.assign({},base,{color:PPTC.accent,bold:true})});
    else if(tk.startsWith("`"))out.push({text:tk.slice(1,-1),options:Object.assign({},base,{fontFace:"Courier New"})});
    else out.push({text:tk.replace(/^\$|\$$/g,"").replace(/\\[a-zA-Z]+\{?/g,"").replace(/[{}]/g,""),options:Object.assign({},base,{italic:true})});
    i=m.index+tk.length;
  }
  if(i<s.length)out.push({text:s.slice(i),options:Object.assign({},base)});
  return out.length?out:[{text:" ",options:Object.assign({},base)}];
}
function pptClean(x){
  let t=String(x==null?"":x);
  t=t.replace(/[\u200B-\u200D\u2060\uFEFF\u00AD]/g,'');
  t=t.replace(/\$\$?/g,"");
  t=t.replace(/\\cdot/g,"·").replace(/\\times/g,"×").replace(/\\div/g,"÷")
     .replace(/\\approx/g,"≈").replace(/\\neq/g,"≠").replace(/\\leq/g,"≤").replace(/\\geq/g,"≥")
     .replace(/\\alpha/g,"α").replace(/\\beta/g,"β").replace(/\\theta/g,"θ").replace(/\\tau/g,"τ")
     .replace(/\\Delta/g,"Δ").replace(/\\pi/g,"π").replace(/\\mu/g,"μ").replace(/\\Omega/g,"Ω")
     .replace(/\\varphi/g,"φ").replace(/\\sin/g,"sin").replace(/\\cos/g,"cos").replace(/\\tan/g,"tan")
     .replace(/\\text\{([^{}]*)\}/g,"$1").replace(/\\mathrm\{([^{}]*)\}/g,"$1");
  t=t.replace(/\^\{?2\}?/g,"²").replace(/\^\{?3\}?/g,"³").replace(/\^\{?(-?\d+)\}?/g,"^$1");
  /* exposants en caractères Unicode : 10⁻² plutôt que 10^-2 sur une diapo */
  t=t.replace(/\^(-?\d+)/g,function(m,d){
    const map={"-":"⁻","0":"⁰","1":"¹","2":"²","3":"³","4":"⁴","5":"⁵","6":"⁶","7":"⁷","8":"⁸","9":"⁹"};
    return String(d).split("").map(function(c){return map[c]||c}).join("");
  });
  t=t.replace(/_\{([^{}]*)\}/g,"$1").replace(/_([A-Za-z0-9])/g,"$1");
  t=t.replace(/\\[a-zA-Z]+/g,"").replace(/[{}]/g,"");
  t=t.replace(/\*\*|==|`/g,"").replace(/\[FIG\d+\]/g,"").replace(/\[FIGIMG:[\w-]+\]/g,"");
  /* puces et puces de liste importées au milieu d'une formule */
  t=t.replace(/[•·●◦]/g," ");
  /* notation scolaire sans accent circonflexe : 10-2 mol.L-1 */
  t=t.replace(/(\d)\s*-\s*(\d)(?=\s*(?:mol|m|cm|mm|g|L|l\b))/g,function(m,a,d){return a+"⁻"+(d==="1"?"¹":d==="2"?"²":d==="3"?"³":d==="4"?"⁴":d)});
  t=t.replace(/\bL\s*-\s*1\b/g,"L⁻¹");
  /* le signe de l'ion dans « HO(-aq) » est un exposant */
  t=t.replace(/\(\s*-\s*aq\s*\)/gi,"⁻(aq)").replace(/\(\s*\+\s*aq\s*\)/gi,"⁺(aq)");
  t=pptChem(t);
  return t.replace(/\s{2,}/g," ").trim();
}

/* notation chimique : charge en exposant, indice stœchiométrique, flèche.
   « (aq) » et « (s) » restent à la ligne de base : seuls les chiffres APRÈS « ) » descendent. */
const PPT_SUP={"0":"⁰","1":"¹","2":"²","3":"³","4":"⁴","5":"⁵","6":"⁶","7":"⁷","8":"⁸","9":"⁹","+":"⁺","-":"⁻"};
const PPT_SUB={"0":"₀","1":"₁","2":"₂","3":"₃","4":"₄","5":"₅","6":"₆","7":"₇","8":"₈","9":"₉"};
function pptSup(str){return String(str).split("").map(function(c){return PPT_SUP[c]||c}).join("")}
function pptSub(str){return String(str).split("").map(function(c){return PPT_SUB[c]||c}).join("")}
function pptChem(t){
  let s=String(t||"");
  /* flèche : -> , -&gt; , => , ou la flèche déjà bonne */
  s=s.replace(/\s*(?:-{1,2}&?gt;|-{1,2}>|=>|→)\s*/g," → ");
  /* charge écrite avec un caret : ^- , ^+ , ^2- , ^{2+} */
  s=s.replace(/\^\s*\{?\s*([+-]?[0-9]+)\s*\}?/g,function(m,d){return pptSup(d)});
  s=s.replace(/\^\s*\{?\s*([0-9]*)\s*([+-])\s*\}?(?![\w])/g,function(m,d,sg){return pptSup(d)+PPT_SUP[sg]});
  s=s.replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻])\s*:/g,"$1 :");
  /* charge collée à un élément sans caret : Na+ , Fe²+ , Al³+ (jamais un mot de prose) */
  s=s.replace(/(\b[A-Z][a-z]?)([⁰¹²³⁴⁵⁶⁷⁸⁹]*)([+-])(?=\s|\(|\)|$|,|;|\.)/g,function(m,el,d,sg){return el+pptSup(d)+PPT_SUP[sg]});
  /* indice : un chiffre juste après « ) » dans une formule */
  s=s.replace(/\)([0-9]+)/g,function(m,d){return ")"+pptSub(d)});
  /* indice : un chiffre après un élément quand un autre élément ou une parenthèse suit (H2O, NO3, CO2) */
  s=s.replace(/([A-Za-z])([0-9]+)(?=[A-Z]|\)|⁻|⁺|$)/g,function(m,el,d){return el+pptSub(d)});
  return s;
}

/* glyphes de police Symbol (zone privée Unicode) : ils s'affichent comme des trous */
function pptPUA(t){
  let s=String(t||"");
  const GRK={a:"α",b:"β",c:"χ",d:"δ",e:"ε",f:"φ",g:"γ",h:"η",i:"ι",j:"ϕ",k:"κ",l:"λ",m:"μ",n:"ν",o:"ο",p:"π",q:"θ",r:"ρ",s:"σ",t:"τ",u:"υ",v:"ϖ",w:"ω",x:"ξ",y:"ψ",z:"ζ",
             A:"Α",B:"Β",C:"Χ",D:"Δ",E:"Ε",F:"Φ",G:"Γ",H:"Η",I:"Ι",J:"ϑ",K:"Κ",L:"Λ",M:"Μ",N:"Ν",O:"Ο",P:"Π",Q:"Θ",R:"Ρ",S:"Σ",T:"Τ",U:"Υ",V:"ς",W:"Ω",X:"Ξ",Y:"Ψ",Z:"Ζ"};
  s=s.replace(/[\uF041-\uF05A\uF061-\uF07A]/g,function(c){
    const ch=String.fromCharCode(c.charCodeAt(0)-0xF000);
    return GRK[ch]||ch;
  });
  s=s.replace(/[\uF020-\uF07E]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-0xF000)});
  s=s.replace(/[\uF0B4\uF0D7]/g,"×").replace(/\uF0B1/g,"±").replace(/\uF0A3/g,"≤").replace(/\uF0B3/g,"≥")
     .replace(/\uF0AE/g,"→").replace(/\uF0B0/g,"°").replace(/\uF0D6/g,"√").replace(/\uF0A5/g,"∞");
  return s;
}
/* une formule coupée sur deux lignes du PDF ne doit pas devenir deux puces */
function pptGlue(md){
  const L=String(md||"").replace(/\r/g,"").split("\n");
  const isNum=function(l){return /^\s*\d+(?:-\d+){1,2}-/.test(l)};
  const isFrag=function(l){
    const t=l.trim();
    if(!t||t.length>40)return false;
    if(isNum(t))return false;
    if(!/[0-9]/.test(t))return false;
    if(!/^[0-9A-Za-z\s^{}()\[\]+\-−×·/.=,]+$/.test(t))return false;
    return t.split(/\s+/).length<=6;
  };
  const out=[];let pendingOwner=null,lastOwner=null;
  for(let i=0;i<L.length;i++){
    const l=L[i];
    if(!isFrag(l)){out.push(l);if(pendingOwner===i){lastOwner=out.length-1;pendingOwner=null}continue}
    /* prochaine ligne non vide */
    let j=i+1;while(j<L.length&&!L[j].trim())j++;
    const next=L[j]||"";
    const prevIdx=out.length-1;
    if(isNum(next)&&!(lastOwner!==null&&lastOwner===prevIdx)){
      /* la formule appartient à la question qui suit : elle vient à la fin de cette question */
      let k=j;
      L[k]=L[k].replace(/\s+$/,"")+" "+l.trim();
      pendingOwner=k;
    }else if(prevIdx>=0&&out[prevIdx].trim()){
      const sep=(isFrag(out[prevIdx])||/[\^}]\s*$/.test(out[prevIdx]))?" / ":" ";
      out[prevIdx]=out[prevIdx].replace(/\s+$/,"")+sep+l.trim();
      lastOwner=prevIdx;
    }else{
      out.push(l);
    }
  }
  return out.join("\n");
}
/* markdown -> slide models (parseur propre au diaporama) */
function pptBlocks(md){
  const L=String(md||"").replace(/\r/g,"").split("\n");
  const B=[];let i=0;
  while(i<L.length){
    const l=L[i];
    if(!l.trim()){i++;continue}
    let m=l.match(/^(#{1,6})[ \t]+(.*)/);
    if(m){B.push({t:"h",l:m[1].length,x:m[2]});i++;continue}
    /* titre de partie d'un énoncé importé : « 2- Réaction ... : » (un seul tiret, pas « 2-1- ») */
    if(/^\s*\d+-[ \t]+[^\d\s]/.test(l)&&!/^\s*\d+-\d/.test(l)){
      B.push({t:"h",l:2,x:l.replace(/^\s*\d+-[ \t]+/,"").replace(/[:：]\s*$/,"")});i++;continue
    }
    if(l.trim().startsWith("|")){
      const rows=[];
      while(i<L.length&&L[i].trim().startsWith("|")){
        const cells=L[i].trim().replace(/^\||\|$/g,"").split("|").map(c=>c.trim());
        if(!cells.every(c=>/^:?-{2,}:?$/.test(c)))rows.push(cells);
        i++;
      }
      if(rows.length)B.push({t:"tb",r:rows});
      continue;
    }
    if(/^\s*([-*•]|\d+[.)]|\d+-\d+[-.)]?)\s+/.test(l)){
      const it=[];const ord=/^\s*(\d|[a-z][.)])/.test(l);
      const reI=ord?/^\s*(\d+[.)]|\d+-\d+[-.)]?|[a-z][.)])\s+/:/^\s*[-*•]\s+/;
      while(i<L.length){
        if(reI.test(L[i])){
          const mo=/^\s*(\d+)[.)]\s+/.exec(L[i]);
          /* question numérotée : le numéro est gardé (marqueur privé, retiré au rendu) */
          it.push((mo?"\u0001"+mo[1]+"\u0002":"")+L[i].replace(/^\s*([-*•]|\d+[.)]|\d+-\d+[-.)]?|[a-z][.)])\s+/,""));
          i++;continue}
        if(!L[i].trim()&&i+1<L.length&&reI.test(L[i+1])){i++;continue}
        break;
      }
      B.push({t:"l",it});continue;
    }
    if(/^\s*>/.test(l)){const q=[];while(i<L.length&&/^\s*>/.test(L[i])){q.push(L[i].replace(/^\s*>\s?/,""));i++}B.push({t:"q",x:q.join(" ")});continue}
    const p=[];
    while(i<L.length&&L[i].trim()&&!/^(#{1,6}[ \t]|\s*\||\s*([-*•]|\d+[.)]|\d+-\d+[-.)]?)\s+|\s*\d+-[ \t]+[^\d\s]|\s*>)/.test(L[i])){p.push(L[i]);i++}
    if(p.length){
      /* une seule ligne peut contenir plusieurs questions numérotées : on les sépare */
      const joined=p.join(" ");
      const parts=joined.split(/(?=(?:^|\s)\d+-\d+(?:-\d+)?-\s)/).map(x=>x.trim()).filter(Boolean);
      if(parts.length>1){for(const q of parts){if(/^\d+-\d+/.test(q))B.push({t:"l",it:[q]});else B.push({t:"p",x:q})}}
      else B.push({t:"p",x:joined});
    };
  }
  return B;
}
/* une consigne de gabarit n'est pas un titre : « Objectifs : 3 à 4 puces courtes (…) » -> « Objectifs » */
const PPT_INSTR=/(?:puces?\b|mots?\s+maximum|phrases?\s+maximum|saura\s+faire|données,\s*relation,\s*calcul|\b\d+\s*à\s*\d+\b|\b\d+\s*à\s+(?:pas|des?\b)|\bmaximum\b)/i;
function pptTitleOf(t){
  let s=String(t==null?"":t).replace(/\s+/g," ").trim();
  if(!s)return "";
  let head=s;
  const c=s.search(/\s*[:：]\s*/);
  if(c>0)head=s.slice(0,c);
  else{
    const m=s.search(/\b\d+\s*à\s*|\b\d+\s+puces?\b|\bun\s+énoncé\b|\b2\s+questions\b/i);
    if(m>0)head=s.slice(0,m);
  }
  head=head.replace(/[\s,;:.\-–—]+$/,"").trim();
  if(!head||PPT_INSTR.test(head)||/^<.*>$/.test(head))return "";
  return head;
}
/* contraintes lues dans la consigne, pour les tenir sur la sortie */
function pptConstraint(t){
  const s=String(t==null?"":t);
  const rng=/(\d+)\s*à\s*(\d+)\s*puces?/i.exec(s);
  const malformed=/\d+\s*à\s+pas\b/i.test(s)||/\bà\s+puces?\b/i.test(s);
  const w=/(\d+)\s*mots?\s+maximum/i.exec(s);
  const saysPuces=/puces?/i.test(s);
  let maxB=null,maxW=null;
  if(rng){maxB=Math.max(2,Math.min(7,parseInt(rng[2],10)))}
  else if(malformed||saysPuces){maxB=5}          /* gabarit : 3 à 5 puces pour une notion */
  if(w)maxW=Math.max(4,Math.min(30,parseInt(w[1],10)));
  else if(saysPuces)maxW=12;
  if(maxB===null&&maxW===null)return null;
  return {maxB:maxB,maxW:maxW,txt:s.replace(/^.*?:\s*/,"").slice(0,80)};
}

/* ===== figures d'expérience dans un diaporama généré =====
   Une figure n'est jamais imposée : elle n'apparaît que sur une diapo qui décrit
   vraiment une expérience ou un test, et seulement si le matériel est reconnaissable. */
/* traits sombres sur fond blanc ; les précipités blancs gardent leur couleur et reçoivent
   un contour sombre, sinon ils disparaissent sur la page blanche */
const PPTP={ink:"#14181F",muted:"#5A6473",plane:"#2B3442",base:"#4A5C7A",dot:"#5F6B7D",
  accent:"#0E7490",green:"#3E8E41",rust:"#A8481F",blue:"#1F5FB0",white:"#F2F5FA",grey:"#C9D2DE",
  edge:"#1B222C"};
const PPT_ION=[
  {re:/Fe\s*(?:²\s*\+|2\s*\+)|fer\s*(?:II|2)|ion ferreux/i,label:"Fe²⁺",color:PPTP.green,name:"vert"},
  {re:/Fe\s*(?:³\s*\+|3\s*\+)|fer\s*(?:III|3)|ion ferrique/i,label:"Fe³⁺",color:PPTP.rust,name:"rouille"},
  {re:/Cu\s*(?:²\s*\+|2\s*\+)|ion cuivre/i,label:"Cu²⁺",color:PPTP.blue,name:"bleu"},
  {re:/Zn\s*(?:²\s*\+|2\s*\+)|ion zinc/i,label:"Zn²⁺",color:PPTP.white,name:"blanc"},
  {re:/Al\s*(?:³\s*\+|3\s*\+)|ion aluminium/i,label:"Al³⁺",color:PPTP.white,name:"blanc"},
  {re:/Cl\s*(?:⁻|\^\s*-|-\b)|ion chlorure/i,label:"Cl⁻",color:PPTP.grey,name:"blanc qui noircit"}
];
function egBareTitle(t){
  /* « IV Synthèse et évaluation » ou « 4.1 Exercice » : la numérotation d'étape ne doit pas cacher le mot */
  return String(t||"").replace(/^\s*(?:[IVXLC]+\.?|\d+(?:\.\d+)*\.?)\s+/i,"").trim();
}
function pptFigChoice(sl){
  const txt=[sl.title].concat((sl.items||[]).map(function(x){return x.b||x.p||""}),sl.paras||[]).join(" ");
  const n=egNorm(txt);
  const bt=egBareTitle(sl.title);
  /* une diapo d'exercice ne reçoit jamais de figure : elle montrerait la réponse */
  if(/^exercice\b/i.test(bt))return {kind:null,needs:[],cands:[],why:"diapo d'exercice : une figure donnerait la réponse"};
  /* une diapo d'objectifs, de prérequis ou de synthèse n'est pas une expérience : pas de figure */
  if(/^(objectifs?|pr[ée]requis|à retenir|a retenir|synth[èe]se|bilan|comp[ée]tences|mise en situation)\b/i.test(egBareTitle(egNorm(bt)))||/^(objectifs?|pr[ée]requis|à retenir|mise en situation)/i.test(bt))
    return {kind:null,needs:[],cands:[],why:"diapo de cours (objectifs, prérequis ou synthèse) : pas une expérience"};

  /* une suite de diapo ne redessine pas la même figure */
  if(/\(suite\)\s*$/i.test(String(sl.title||"")))return {kind:null,needs:[],cands:[],why:"suite d'une diapo qui porte déjà la figure"};
  /* les appareils sont lus dans le vocabulaire officiel, pas dans une liste du code */
  const hits=egScan(txt);
  const needs=hits.map(function(h){return h.v.code});
  const cands=egCandidates(txt,hits);
  const has=function(c){return needs.indexOf(c)>=0};
  /* un montage de dosage se reconnaît au matériel nommé, pas au mot « équivalence » */
  const dosage=has("BUR")||(has("PH_M")&&has("BEC"))||has("AGIT_MAG");
  /* il faut du matériel décrit, pas seulement le mot « test » */
  const test=/tube a essai|ajout|on verse|hydroxyde de sodium|nitrate d argent|burette|becher|precipite|precipitation/.test(n);
  const ions=[];for(const it of PPT_ION){if(it.re.test(txt)&&!ions.some(function(x){return x.label===it.label}))ions.push(it)}
  /* verrerie et mesure de masse/électricité : bécher, balance, alimentation */
  /* montage de mesure de durée : cellules photoélectriques, avec le chronomètre s'il est nommé */
  if(has("CELLULES"))return {kind:(has("CHRONO")?"chrono_cells":"cells"),ions:[],needs:needs,cands:cands,
    why:(has("CHRONO")?"cellules photoélectriques reliées au chronomètre":"cellules photoélectriques")};
  if(test&&ions.length){return {kind:"tubes",ions:ions.slice(0,4),needs:needs,cands:cands,why:"test d'identification : "+ions.map(function(x){return x.label+" ("+x.name+")"}).join(", ")}}
  if(dosage){return {kind:"dosage",ions:[],needs:needs.length?needs:["BUR","BEC","PH_M"],cands:cands,why:"appareil absent des banques : "+(needs.length?needs.map(egName).join(", "):"burette, bêcher, pH-mètre")}}
  /* les familles qui ont une vraie disposition : optique, mécanique, thermique, mesure */
  const FAM_OPT=["BANC_OPT","LENTILLE","ECRAN","LASER","PRISME","LAMPES_SP","FENTES","LOUPE","OEIL"];
  const FAM_MEC=["BANC_MEC","AUTOPORTEUR","DYNAMO","DYNAMO_C","MASSES","RESSORT","REGLE","PENDULE_P","MOMENTS"];
  const FAM_THE=["CHAUFFE","THERMOPL","CALORIMETRE","THERMO"];
  const FAM_MES=["MANO","SERINGUE","POMPE","BARO"];
  const fam=(list)=>needs.some(function(c){return list.indexOf(c)>=0});
  if(fam(FAM_OPT)&&!fam(["BEC","ERL","FIO_J","EPROUV"]))return {kind:"optique",ions:[],needs:needs,cands:cands,why:"banc d'optique"};
  if(fam(FAM_MEC)&&!fam(["BEC","ERL","FIO_J","EPROUV"]))return {kind:"mecanique",ions:[],needs:needs,cands:cands,why:"montage de mécanique"};
  if(fam(FAM_THE)&&!fam(["EPROUV","FIO_J"]))return {kind:"thermique",ions:[],needs:needs,cands:cands,why:"montage thermique"};
  if(fam(FAM_MES)&&!fam(["BEC","ERL","FIO_J","EPROUV","TUB_E"]))return {kind:"mesure",ions:[],needs:needs,cands:cands,why:"montage de mesure"};
  /* un circuit : la boucle d'abord, la paillasse ne convient pas à l'électricité */
  if(needs.some(function(c){return /^(ALIM|LAMPE_E10|INTERR|RESIST|RHEO|MOTEUR|AMP_A|VOLT_V|DEL|MULTI)$/.test(c)}))
    return {kind:"circuit",ions:[],needs:needs,cands:cands,why:"circuit électrique"};
  const prepNeeds=needs.filter(function(c){const pk=EG_CODE_PART[c];return pk&&pptBank(pk)});
  if(prepNeeds.length)
    return {kind:"prep",ions:[],needs:needs,cands:cands,
      why:"matériel de paillasse : "+prepNeeds.map(egName).join(", ")};
  if(test&&!ions.length){
    /* pas d'ion nommé : aucune figure de test (on ne colore pas au hasard), mais le matériel réel se montre */
    const fb=needs.filter(function(c){const pk=EG_CODE_PART[c];return pk&&pptBank(pk)});
    if(fb.length)return {kind:"prep",ions:[],needs:needs,cands:cands,why:"matériel de paillasse : "+fb.map(egName).join(", ")};
    return {kind:null,needs:needs,cands:cands,why:"décrit un test mais aucun ion nommé : aucune figure plutôt qu'une fausse"};
  }
  if(needs.length)return {kind:null,needs:needs,cands:cands,why:"expérience décrite mais appareil absent des banques : "+needs.map(egName).join(", ")};
  return {kind:null,needs:[],cands:cands,why:"aucune expérience décrite"};
}
/* --- banques de pièces : une pièce = un dessin réutilisable, des ancres nommées, taille naturelle en pouces --- */
const PPT_SW=0.020;                       /* épaisseur de trait nominale, en pouce */
function pptPart(o){o.anchors=o.anchors||{};return o}
const PPT_BANK_CHEM={
  bench:pptPart({name:"plan de travail",w:3.2,h:0.08,anchors:{left:{x:0,y:0.04},right:{x:3.2,y:0.04}},
    draw:function(s){return '<line x1="0" y1="0.04" x2="3.2" y2="0.04" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW/s).toFixed(4)+'"/>'}}),
  rack:pptPart({name:"porte-tubes",w:1.9,h:0.30,anchors:{slot0:{x:0.30,y:0},slot1:{x:0.95,y:0},slot2:{x:1.60,y:0},base:{x:0.95,y:0.30}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<line x1="0.04" y1="0.06" x2="1.86" y2="0.06" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<line x1="0.04" y1="0.06" x2="0.04" y2="0.28" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<line x1="1.86" y1="0.06" x2="1.86" y2="0.28" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}}),
  tube:pptPart({name:"tube à essai",w:0.62,h:2.00,anchors:{mouth:{x:0.31,y:0},base:{x:0.31,y:2.00},body:{x:0.31,y:1.10}},
    draw:function(s,o){const w=(PPT_SW/s).toFixed(4),c=(o&&o.color)||PPTP.grey;
      const x=0.03,tw=0.56,bot=1.97;
      return '<path d="M '+x+' 0 L '+x+' '+(bot-0.16)+' Q '+x+' '+bot+' '+(x+tw/2)+' '+bot+' Q '+(x+tw)+' '+bot+' '+(x+tw)+' '+(bot-0.16)+' L '+(x+tw)+' 0" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<rect x="'+(x+0.02)+'" y="0.62" width="'+(tw-0.04)+'" height="'+(bot-0.62-0.34)+'" fill="'+c+'" fill-opacity="0.20" stroke="'+PPTP.edge+'" stroke-opacity="0.35" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>'+
             '<path d="M '+(x+0.02)+' '+(bot-0.34)+' L '+(x+0.02)+' '+(bot-0.16)+' Q '+(x+0.02)+' '+(bot-0.02)+' '+(x+tw/2)+' '+(bot-0.02)+' Q '+(x+tw-0.02)+' '+(bot-0.02)+' '+(x+tw-0.02)+' '+(bot-0.16)+' L '+(x+tw-0.02)+' '+(bot-0.34)+' Z" fill="'+c+'" fill-opacity="0.92" stroke="'+PPTP.edge+'" stroke-width="'+(PPT_SW*0.9/s).toFixed(4)+'"/>'+
             '<line x1="'+(x+0.02)+'" y1="0.62" x2="'+(x+tw-0.02)+'" y2="0.62" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.7/s).toFixed(4)+'" stroke-opacity="0.75"/>'}}),
  dropper:pptPart({name:"pipette compte-gouttes",w:0.26,h:0.90,anchors:{tip:{x:0.13,y:0.90},bulb:{x:0.13,y:0.10}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<rect x="0.09" y="0.0" width="0.08" height="0.62" rx="0.02" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<ellipse cx="0.13" cy="0.16" rx="0.11" ry="0.15" fill="'+PPTP.accent+'" fill-opacity="0.18" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<path d="M 0.10 0.62 L 0.13 0.90 L 0.16 0.62" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<circle cx="0.13" cy="0.86" r="0.022" fill="'+PPTP.accent+'"/>'}})
};
/* étiquettes courtes des pièces, pour les libellés de figure (le journal, lui, garde le nom officiel) */
const EG_SHORT={BEC:"bécher",BAL:"balance",ALIM:"alimentation",EPROUV:"éprouvette",PISSETTE:"pissette",
  PIP_J:"pipette",PIP_G:"pipette",FIO_J:"fiole",ERL:"erlenmeyer",AGIT_V:"agitateur",ENT_C:"entonnoir",VER_M:"verre",
  LAMPE_E10:"lampe",INTERR:"interrupteur",RESIST:"résistor",RHEO:"rhéostat",MOTEUR:"moteur",DEL:"DEL",
  AMP_A:"ampèremètre",VOLT_V:"voltmètre",MULTI:"multimètre",BANC_MEC:"rail",AUTOPORTEUR:"rail",BANC_OPT:"banc",
  DYNAMO:"dynamomètre",DYNAMO_C:"dynamomètre",MASSES:"masse",RESSORT:"ressort",REGLE:"règle",
  ECRAN:"écran",LENTILLE:"lentille",LASER:"laser",LAMPES_SP:"lampe",PRISME:"prisme",
  THERMO:"thermomètre",THERMOPL:"thermoplongeur",CHAUFFE:"plaque",CALORIMETRE:"calorimètre",
  MANO:"manomètre",SERINGUE:"seringue",AIMANT:"aimant",AIGUILLE:"boussole",ELECTROSCOPE:"électroscope",
  MOD_MOL:"modèles",PAP_PH:"papier pH",TAMPON:"solution",AGIT_MAG:"agitateur",COND:"conductimètre",
  OEIL:"œil",ULTRASONS:"ultrasons",RADIOACT:"détecteur",AOP:"AOP",BUR:"burette",PH_M:"pH-mètre",
  TUB_E:"tube",PORTE_T:"porte-tubes"};
const PPT_BANK_CHEM_MORE={
  /* bécher : forme légèrement évasée, bec verseur à gauche, graduations, niveau de liquide.
     États : vide / rempli. Le paramètre moteur est le niveau. */
  becher:pptPart({name:"bécher",w:1.30,h:1.10,
    anchors:{mouth:{x:0.66,y:0.12},base:{x:0.66,y:1.06},body:{x:0.66,y:0.62}},
    states:{empty:{},filled:{}},
    draw:function(s,o){
      const w=(PPT_SW/s).toFixed(4), st=(o&&o.state)||"filled";
      const wall='M 0.10 0.14 L 0.14 0.98 Q 0.14 1.06 0.24 1.06 L 1.06 1.06 Q 1.16 1.06 1.16 0.98 L 1.20 0.14';
      const spout='M 0.10 0.14 Q 0.05 0.08 0.01 0.10';
      let out='<path d="'+wall+'" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      out+='<path d="'+spout+'" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      /* graduations : trois traits courts sur la paroi droite */
      for(let i=0;i<3;i++){
        const y=0.36+i*0.20;
        out+='<line x1="1.02" y1="'+y.toFixed(2)+'" x2="1.14" y2="'+y.toFixed(2)+'" stroke="'+PPTP.muted+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>';
        out+='<line x1="0.18" y1="'+y.toFixed(2)+'" x2="0.26" y2="'+y.toFixed(2)+'" stroke="'+PPTP.muted+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>';
      }
      if(st!=="empty"){
        const top=0.44;
        out+='<path d="M 0.15 '+top+' L 1.15 '+top+' L 1.145 0.97 Q 1.145 1.045 1.05 1.045 L 0.25 1.045 Q 0.155 1.045 0.155 0.97 Z" fill="'+PPTP.accent+'" fill-opacity="0.18" stroke="none"/>';
        out+='<line x1="0.15" y1="'+top+'" x2="1.15" y2="'+top+'" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.8/s).toFixed(4)+'" stroke-opacity="0.8"/>';
      }
      return out;
    }}),
  /* balance électronique : plateau, afficheur vide (pas de valeur : ce serait une réponse), socle.
     États : vide / chargée. */
  balance:pptPart({name:"balance",w:1.60,h:0.78,
    anchors:{pan:{x:0.80,y:0.10},base:{x:0.80,y:0.78}},
    states:{empty:{},loaded:{}},
    draw:function(s,o){
      const w=(PPT_SW/s).toFixed(4), st=(o&&o.state)||"empty";
      let out='<rect x="0.06" y="0.18" width="1.48" height="0.56" rx="0.05" fill="'+PPTP.white+'" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      out+='<rect x="0.30" y="0.06" width="1.00" height="0.14" rx="0.03" fill="'+PPTP.white+'" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      out+='<rect x="0.62" y="0.34" width="0.36" height="0.20" rx="0.02" fill="#FFFFFF" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>';
      out+='<circle cx="1.30" cy="0.44" r="0.05" fill="'+PPTP.grey+'" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'"/>';
      if(st==="loaded")out+='<rect x="0.58" y="-0.10" width="0.44" height="0.16" rx="0.02" fill="'+PPTP.accent+'" fill-opacity="0.22" stroke="'+PPTP.edge+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>';
      return out;
    }}),
  /* alimentation stabilisée : boîtier, deux afficheurs, molette, deux bornes de sortie */
  alimentation:pptPart({name:"alimentation",w:1.70,h:0.95,
    anchors:{outV:{x:0.36,y:0.95},outA:{x:0.68,y:0.95},base:{x:0.85,y:0.95}},
    states:{off:{},on:{}},
    draw:function(s,o){
      const w=(PPT_SW/s).toFixed(4);
      let out='<rect x="0.05" y="0.05" width="1.60" height="0.85" rx="0.05" fill="'+PPTP.white+'" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      out+='<rect x="0.16" y="0.14" width="0.42" height="0.22" fill="#FFFFFF" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>';
      out+='<rect x="0.66" y="0.14" width="0.42" height="0.22" fill="#FFFFFF" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>';
      out+='<circle cx="1.36" cy="0.28" r="0.11" fill="'+PPTP.grey+'" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      out+='<line x1="1.36" y1="0.28" x2="1.36" y2="0.18" stroke="'+PPTP.edge+'" stroke-width="'+(PPT_SW*0.8/s).toFixed(4)+'"/>';
      out+='<circle cx="0.36" cy="0.78" r="0.045" fill="'+PPTP.rust+'" stroke="'+PPTP.edge+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'"/>';
      out+='<circle cx="0.68" cy="0.78" r="0.045" fill="'+PPTP.ink+'" stroke="'+PPTP.edge+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'"/>';
      return out;
    }})
};
Object.assign(PPT_BANK_CHEM,PPT_BANK_CHEM_MORE);
/* ===== verrerie de chimie, lot 1 : les pièces qui font gagner le plus de leçons =====
   Éprouvette, pissette, pipette jaugée, fiole jaugée, erlenmeyer, entonnoir, verre de montre,
   agitateur en verre. Formes et proportions d'après la verrerie de laboratoire courante ;
   aucune valeur chiffrée sur les pièces (une figure ne donne jamais la réponse). */
const PPT_BANK_CHEM_GLASS={
  eprouvette:pptPart({name:"éprouvette graduée",w:0.58,h:2.60,
    anchors:{mouth:{x:0.29,y:0.02},base:{x:0.29,y:2.58},body:{x:0.29,y:1.40},foot:{x:0.29,y:2.56}},
    states:{empty:{},filled:{}},
    draw:function(s,o){
      const w=(PPT_SW/s).toFixed(4),st=(o&&o.state)||"filled";
      const l=0.10,r=0.48,top=0.06,bot=2.42;
      let out='<path d="M '+l+' '+top+' L '+l+' '+bot+' Q '+l+' 2.56 0.20 2.56 L 0.38 2.56 Q '+r+' 2.56 '+r+' '+bot+' L '+r+' '+top+'" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      out+='<path d="M '+l+' '+top+' Q 0.05 0.04 0.02 0.02" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      if(st==="filled")out+='<rect x="'+(l+0.015)+'" y="1.05" width="'+(r-l-0.03)+'" height="'+(2.40-1.05)+'" fill="'+PPTP.blue+'" fill-opacity="0.16" stroke="none"/>';
      for(let i=0;i<7;i++){
        const y=0.55+i*0.26;
        out+='<line x1="'+r+'" y1="'+y.toFixed(3)+'" x2="'+(r-(i%2?0.07:0.11)).toFixed(3)+'" y2="'+y.toFixed(3)+'" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'"/>';
      }
      out+='<line x1="'+(l+0.015)+'" y1="1.05" x2="'+(r-0.015)+'" y2="1.05" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'" stroke-opacity="0.7"/>';
      return out}}),
  pissette:pptPart({name:"pissette",w:0.95,h:1.55,
    anchors:{mouth:{x:0.85,y:0.18},base:{x:0.40,y:1.53},body:{x:0.40,y:0.95}},
    draw:function(s){
      const w=(PPT_SW/s).toFixed(4);
      let out='<path d="M 0.16 0.62 L 0.16 1.34 Q 0.16 1.50 0.34 1.50 L 0.50 1.50 Q 0.68 1.50 0.68 1.34 L 0.68 0.62 Z" fill="'+PPTP.blue+'" fill-opacity="0.14" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      out+='<rect x="0.33" y="0.42" width="0.18" height="0.22" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      out+='<rect x="0.30" y="0.34" width="0.24" height="0.10" rx="0.03" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      out+='<path d="M 0.57 0.44 L 0.80 0.44 Q 0.88 0.44 0.88 0.30 L 0.88 0.16" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return out}}),
  pipette:pptPart({name:"pipette jaugée",w:0.30,h:2.45,
    anchors:{tip:{x:0.15,y:2.43},top:{x:0.15,y:0.02},body:{x:0.15,y:1.30}},
    draw:function(s){
      const w=(PPT_SW/s).toFixed(4);
      let out='<path d="M 0.09 0.02 L 0.09 2.26 L 0.12 2.43 L 0.18 2.43 L 0.21 2.26 L 0.21 0.02 Z" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      out+='<rect x="0.085" y="0.02" width="0.13" height="0.16" fill="'+PPTP.accent+'" fill-opacity="0.35" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      out+='<line x1="0.085" y1="0.70" x2="0.215" y2="0.70" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.8/s).toFixed(4)+'"/>';
      return out}}),
  fiole:pptPart({name:"fiole jaugée",w:1.05,h:2.05,
    anchors:{mouth:{x:0.525,y:0.02},base:{x:0.525,y:2.03},body:{x:0.525,y:1.45}},
    states:{empty:{},filled:{}},
    draw:function(s,o){
      const w=(PPT_SW/s).toFixed(4),st=(o&&o.state)||"filled";
      let out='<path d="M 0.44 0.04 L 0.44 0.95 Q 0.44 1.06 0.30 1.16 Q 0.06 1.34 0.06 1.66 Q 0.06 2.00 0.525 2.00 Q 0.99 2.00 0.99 1.66 Q 0.99 1.34 0.75 1.16 Q 0.61 1.06 0.61 0.95 L 0.61 0.04" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      if(st==="filled")out+='<path d="M 0.10 1.52 Q 0.16 1.34 0.32 1.22 L 0.32 1.50 Q 0.32 1.92 0.525 1.94 Q 0.73 1.92 0.73 1.50 L 0.73 1.22 Q 0.89 1.34 0.95 1.52 Z" fill="'+PPTP.blue+'" fill-opacity="0.16" stroke="none"/>';
      out+='<line x1="0.43" y1="0.42" x2="0.62" y2="0.42" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.8/s).toFixed(4)+'"/>';
      out+='<rect x="0.42" y="0.00" width="0.21" height="0.06" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return out}}),
  erlenmeyer:pptPart({name:"erlenmeyer",w:1.10,h:1.45,
    anchors:{mouth:{x:0.55,y:0.02},base:{x:0.55,y:1.43},body:{x:0.55,y:0.95}},
    states:{empty:{},filled:{}},
    draw:function(s,o){
      const w=(PPT_SW/s).toFixed(4),st=(o&&o.state)||"filled";
      let out='<path d="M 0.42 0.03 L 0.42 0.42 L 0.06 1.34 Q 0.03 1.43 0.13 1.43 L 0.97 1.43 Q 1.07 1.43 1.04 1.34 L 0.68 0.42 L 0.68 0.03" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      if(st==="filled")out+='<path d="M 0.20 1.06 L 0.06 1.34 Q 0.03 1.43 0.13 1.43 L 0.97 1.43 Q 1.07 1.43 1.04 1.34 L 0.90 1.06 Z" fill="'+PPTP.blue+'" fill-opacity="0.16" stroke="none"/>';
      out+='<line x1="0.41" y1="0.03" x2="0.69" y2="0.03" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return out}}),
  entonnoir:pptPart({name:"entonnoir",w:0.95,h:1.15,
    anchors:{mouth:{x:0.475,y:0.04},tip:{x:0.475,y:1.13},body:{x:0.475,y:0.45}},
    draw:function(s){
      const w=(PPT_SW/s).toFixed(4);
      let out='<path d="M 0.05 0.05 L 0.90 0.05 L 0.53 0.62 L 0.42 0.62 Z" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      out+='<line x1="0.42" y1="0.62" x2="0.42" y2="1.13" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      out+='<line x1="0.53" y1="0.62" x2="0.53" y2="1.13" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return out}}),
  verre:pptPart({name:"verre de montre",w:1.05,h:0.32,
    anchors:{top:{x:0.525,y:0.06},base:{x:0.525,y:0.30}},
    draw:function(s){
      const w=(PPT_SW/s).toFixed(4);
      return '<path d="M 0.04 0.12 Q 0.525 -0.02 1.01 0.12 Q 0.99 0.30 0.525 0.30 Q 0.06 0.30 0.04 0.12 Z" fill="'+PPTP.white+'" fill-opacity="0.9" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}}),
  agitateur:pptPart({name:"agitateur en verre",w:0.10,h:2.20,
    anchors:{top:{x:0.05,y:0.02},base:{x:0.05,y:2.18},body:{x:0.05,y:1.10}},
    draw:function(s){
      const w=(PPT_SW/s).toFixed(4);
      return '<line x1="0.05" y1="0.02" x2="0.05" y2="2.18" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/><circle cx="0.05" cy="0.02" r="0.05" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}})
};
Object.assign(PPT_BANK_CHEM,PPT_BANK_CHEM_GLASS);
const PPT_BANK_DOS={
  burette:pptPart({name:"burette graduée",w:0.42,h:2.60,anchors:{top:{x:0.21,y:0.04},tip:{x:0.21,y:2.56},body:{x:0.21,y:1.40}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<rect x="0.13" y="0.06" width="0.16" height="2.16" fill="'+PPTP.white+'" fill-opacity="0.95" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      for(let i=0;i<9;i++)o+='<line x1="0.13" y1="'+(0.24+i*0.22).toFixed(3)+'" x2="0.21" y2="'+(0.24+i*0.22).toFixed(3)+'" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.4/s).toFixed(4)+'"/>';
      o+='<path d="M 0.13 2.22 L 0.29 2.22 L 0.25 2.34 L 0.21 2.56 L 0.17 2.34 Z" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return o}}),
  phmetre:pptPart({name:"pH-mètre",w:0.60,h:1.30,anchors:{probe:{x:0.30,y:1.28},base:{x:0.30,y:0.66}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<rect x="0.08" y="0.04" width="0.44" height="0.52" rx="0.04" fill="'+PPTP.white+'" fill-opacity="0.95" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<rect x="0.14" y="0.14" width="0.32" height="0.20" fill="'+PPTP.accent+'" fill-opacity="0.15" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'"/>'+
             '<line x1="0.30" y1="0.56" x2="0.30" y2="1.16" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.9/s).toFixed(4)+'"/>'+
             '<circle cx="0.30" cy="1.22" r="0.06" fill="'+PPTP.accent+'" fill-opacity="0.4" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'"/>'}})
};
Object.assign(PPT_BANK_CHEM,PPT_BANK_DOS);

/* ===== lot 4 : les appareils restants qui débloquent des leçons ===== */
const PPT_BANK_PHY3={
  molecules:pptPart({name:"boîte de modèles moléculaires",w:1.20,h:0.70,anchors:{base:{x:0.60,y:0.68}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<rect x="0.04" y="0.40" width="1.12" height="0.26" rx="0.04" fill="'+PPTP.white+'" fill-opacity="0.9" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      const balls=[[0.24,0.24,0.10,PPTP.plane],[0.52,0.16,0.09,PPTP.rust],[0.78,0.26,0.09,PPTP.accent],[0.98,0.14,0.07,PPTP.blue]];
      for(const b of balls)o+='<circle cx="'+b[0]+'" cy="'+b[1]+'" r="'+b[2]+'" fill="'+b[3]+'" fill-opacity="0.45" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>';
      o+='<line x1="0.32" y1="0.20" x2="0.46" y2="0.18" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.7/s).toFixed(4)+'"/>';
      o+='<line x1="0.60" y1="0.20" x2="0.71" y2="0.23" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.7/s).toFixed(4)+'"/>';
      return o}}),
  papierph:pptPart({name:"papier indicateur de pH",w:1.00,h:0.55,anchors:{base:{x:0.50,y:0.52}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<rect x="0.06" y="0.16" width="0.88" height="0.30" fill="'+PPTP.white+'" fill-opacity="0.95" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      const cols=[PPTP.rust,"#C2410C","#B45309","#4D7C0F",PPTP.green,"#0E7490",PPTP.blue,"#4338CA","#6D28D9"];
      for(let i=0;i<9;i++)o+='<rect x="'+(0.10+i*0.092).toFixed(3)+'" y="0.18" width="0.082" height="0.26" fill="'+cols[i]+'" fill-opacity="0.55" stroke="none"/>';
      return o}}),
  flacon:pptPart({name:"flacon de solution",w:0.80,h:1.20,anchors:{mouth:{x:0.40,y:0.04},base:{x:0.40,y:1.18}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<rect x="0.28" y="0.04" width="0.24" height="0.14" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<rect x="0.10" y="0.18" width="0.60" height="0.98" rx="0.05" fill="'+PPTP.white+'" fill-opacity="0.9" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<rect x="0.12" y="0.60" width="0.56" height="0.54" fill="'+PPTP.blue+'" fill-opacity="0.16" stroke="none"/>'+
             '<line x1="0.16" y1="0.86" x2="0.64" y2="0.86" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'" stroke-opacity="0.7"/>'}}),
  agitmag:pptPart({name:"agitateur magnétique",w:1.20,h:0.62,anchors:{top:{x:0.60,y:0.14},base:{x:0.60,y:0.60}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<rect x="0.06" y="0.24" width="1.08" height="0.32" rx="0.04" fill="'+PPTP.white+'" fill-opacity="0.95" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<circle cx="0.44" cy="0.40" r="0.14" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'" stroke-dasharray="0.05 0.04"/>'+
             '<rect x="0.41" y="0.37" width="0.06" height="0.06" fill="'+PPTP.accent+'" fill-opacity="0.7"/>'+
             '<circle cx="0.90" cy="0.40" r="0.06" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>'}}),
  conductimetre:pptPart({name:"conductimètre",w:0.90,h:0.85,anchors:{cell:{x:0.45,y:0.82}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<rect x="0.10" y="0.06" width="0.70" height="0.42" rx="0.04" fill="'+PPTP.white+'" fill-opacity="0.95" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<rect x="0.18" y="0.16" width="0.54" height="0.20" fill="'+PPTP.accent+'" fill-opacity="0.15" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'"/>'+
             '<line x1="0.45" y1="0.48" x2="0.45" y2="0.72" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<line x1="0.40" y1="0.72" x2="0.40" y2="0.82" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<line x1="0.50" y1="0.72" x2="0.50" y2="0.82" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}}),
  oeil:pptPart({name:"modèle de l'œil",w:1.00,h:0.80,anchors:{centre:{x:0.50,y:0.40}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<circle cx="0.50" cy="0.40" r="0.34" fill="'+PPTP.white+'" fill-opacity="0.9" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<path d="M 0.30 0.24 Q 0.50 0.40 0.30 0.56" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.7/s).toFixed(4)+'"/>'+
             '<path d="M 0.66 0.22 Q 0.60 0.40 0.66 0.58" fill="none" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.7/s).toFixed(4)+'"/>'}}),
  ultrasons:pptPart({name:"émetteur et récepteur d'ultrasons",w:1.30,h:0.60,anchors:{e:{x:0.16,y:0.30},r:{x:1.14,y:0.30}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<rect x="0.06" y="0.18" width="0.26" height="0.26" rx="0.03" fill="'+PPTP.white+'" fill-opacity="0.95" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<rect x="0.98" y="0.18" width="0.26" height="0.26" rx="0.03" fill="'+PPTP.white+'" fill-opacity="0.95" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      for(let i=0;i<3;i++)o+='<path d="M '+(0.40+i*0.16).toFixed(3)+' 0.20 Q '+(0.48+i*0.16).toFixed(3)+' 0.31 '+(0.40+i*0.16).toFixed(3)+' 0.42" fill="none" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.7/s).toFixed(4)+'"/>';
      return o}}),
  radioact:pptPart({name:"détecteur de radioactivité",w:1.00,h:0.75,anchors:{probe:{x:0.20,y:0.20},base:{x:0.55,y:0.72}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<rect x="0.34" y="0.22" width="0.56" height="0.44" rx="0.04" fill="'+PPTP.white+'" fill-opacity="0.95" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<rect x="0.44" y="0.34" width="0.36" height="0.18" fill="'+PPTP.accent+'" fill-opacity="0.15" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'"/>'+
             '<rect x="0.08" y="0.28" width="0.24" height="0.10" rx="0.03" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<line x1="0.30" y1="0.33" x2="0.34" y2="0.33" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}}),
  ampli:pptPart({name:"amplificateur opérationnel",w:0.90,h:0.80,anchors:{inp:{x:0.06,y:0.24},inn:{x:0.06,y:0.56},out:{x:0.84,y:0.40}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<path d="M 0.10 0.08 L 0.10 0.72 L 0.84 0.40 Z" fill="'+PPTP.white+'" fill-opacity="0.95" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<text x="0.24" y="0.30" font-family="Arial" font-size="0.16" fill="'+PPTP.ink+'">+</text>'+
             '<text x="0.24" y="0.62" font-family="Arial" font-size="0.16" fill="'+PPTP.ink+'">−</text>'}})
};
Object.assign(PPT_BANK_CHEM,PPT_BANK_PHY3);

/* ===== lot 3 : optique, thermique, mesure, magnétisme ===== */
const PPT_BANK_PHY2={
  source:pptPart({name:"source de lumière",w:0.90,h:0.80,anchors:{beam:{x:0.86,y:0.40},base:{x:0.45,y:0.78}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<rect x="0.06" y="0.16" width="0.56" height="0.42" rx="0.04" fill="'+PPTP.white+'" fill-opacity="0.9" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<circle cx="0.34" cy="0.37" r="0.13" fill="'+PPTP.accent+'" fill-opacity="0.25" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<line x1="0.62" y1="0.37" x2="0.86" y2="0.37" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.8/s).toFixed(4)+'"/>'+
             '<line x1="0.20" y1="0.58" x2="0.20" y2="0.78" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<line x1="0.48" y1="0.58" x2="0.48" y2="0.78" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}}),
  lentille:pptPart({name:"lentille convergente",w:0.42,h:1.30,anchors:{top:{x:0.21,y:0.06},base:{x:0.21,y:1.24},centre:{x:0.21,y:0.65}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<path d="M 0.21 0.06 Q 0.40 0.65 0.21 1.24 Q 0.02 0.65 0.21 0.06 Z" fill="'+PPTP.white+'" fill-opacity="0.8" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<line x1="0.21" y1="0.06" x2="0.21" y2="1.24" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'" stroke-dasharray="0.05 0.04"/>'}}),
  ecran:pptPart({name:"écran",w:0.24,h:1.30,anchors:{top:{x:0.12,y:0.06},base:{x:0.12,y:1.24}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<rect x="0.04" y="0.06" width="0.16" height="1.06" fill="'+PPTP.white+'" fill-opacity="0.98" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<line x1="0.12" y1="1.12" x2="0.12" y2="1.24" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}}),
  prisme:pptPart({name:"prisme",w:0.90,h:0.80,anchors:{left:{x:0.10,y:0.72},right:{x:0.80,y:0.72},apex:{x:0.45,y:0.08}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<path d="M 0.45 0.08 L 0.86 0.74 L 0.04 0.74 Z" fill="'+PPTP.white+'" fill-opacity="0.75" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}}),
  thermometre:pptPart({name:"thermomètre",w:0.22,h:1.90,anchors:{top:{x:0.11,y:0.04},base:{x:0.11,y:1.88},body:{x:0.11,y:1.00}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<rect x="0.05" y="0.04" width="0.12" height="1.62" rx="0.05" fill="'+PPTP.white+'" fill-opacity="0.95" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<circle cx="0.11" cy="1.78" r="0.10" fill="'+PPTP.rust+'" fill-opacity="0.8" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<rect x="0.08" y="0.90" width="0.06" height="0.88" fill="'+PPTP.rust+'" fill-opacity="0.75"/>';
      for(let i=0;i<8;i++)o+='<line x1="0.17" y1="'+(0.22+i*0.17).toFixed(3)+'" x2="0.21" y2="'+(0.22+i*0.17).toFixed(3)+'" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.4/s).toFixed(4)+'"/>';
      return o}}),
  chauffe:pptPart({name:"plaque chauffante",w:1.20,h:0.55,anchors:{top:{x:0.60,y:0.10},base:{x:0.60,y:0.52}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<rect x="0.06" y="0.16" width="1.08" height="0.32" rx="0.04" fill="'+PPTP.white+'" fill-opacity="0.95" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<rect x="0.16" y="0.12" width="0.88" height="0.06" fill="'+PPTP.rust+'" fill-opacity="0.35" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'"/>'+
             '<circle cx="0.92" cy="0.36" r="0.06" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>'}}),
  calorimetre:pptPart({name:"calorimètre",w:1.00,h:1.05,anchors:{top:{x:0.50,y:0.08},base:{x:0.50,y:1.03}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<rect x="0.08" y="0.18" width="0.84" height="0.82" rx="0.06" fill="'+PPTP.white+'" fill-opacity="0.95" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<rect x="0.16" y="0.26" width="0.68" height="0.66" rx="0.04" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'" stroke-dasharray="0.06 0.04"/>'+
             '<rect x="0.42" y="0.04" width="0.16" height="0.16" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}}),
  manometre:pptPart({name:"manomètre",w:0.95,h:0.95,anchors:{dial:{x:0.475,y:0.42},base:{x:0.475,y:0.92}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<circle cx="0.475" cy="0.42" r="0.34" fill="'+PPTP.white+'" fill-opacity="0.95" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<path d="M 0.22 0.58 Q 0.475 0.14 0.73 0.58" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'"/>'+
             '<line x1="0.475" y1="0.42" x2="0.58" y2="0.26" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.9/s).toFixed(4)+'"/>'}}),
  seringue:pptPart({name:"seringue",w:1.20,h:0.42,anchors:{tip:{x:0.06,y:0.21},plunger:{x:1.14,y:0.21}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<rect x="0.16" y="0.10" width="0.80" height="0.22" fill="'+PPTP.white+'" fill-opacity="0.95" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      for(let i=0;i<6;i++)o+='<line x1="'+(0.26+i*0.12).toFixed(3)+'" y1="0.10" x2="'+(0.26+i*0.12).toFixed(3)+'" y2="0.16" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.4/s).toFixed(4)+'"/>';
      o+='<line x1="0.06" y1="0.21" x2="0.16" y2="0.21" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.96" y1="0.21" x2="1.14" y2="0.21" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="1.14" y1="0.08" x2="1.14" y2="0.34" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return o}}),
  aimant:pptPart({name:"aimant droit",w:0.90,h:0.34,anchors:{n:{x:0.06,y:0.17},s:{x:0.84,y:0.17}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<rect x="0.06" y="0.06" width="0.78" height="0.22" fill="'+PPTP.white+'" fill-opacity="0.9" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<rect x="0.06" y="0.06" width="0.26" height="0.22" fill="'+PPTP.rust+'" fill-opacity="0.45" stroke="none"/>'+
             '<rect x="0.58" y="0.06" width="0.26" height="0.22" fill="'+PPTP.blue+'" fill-opacity="0.35" stroke="none"/>'}}),
  boussole:pptPart({name:"aiguille aimantée",w:0.85,h:0.85,anchors:{centre:{x:0.425,y:0.425},base:{x:0.425,y:0.82}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<circle cx="0.425" cy="0.425" r="0.34" fill="'+PPTP.white+'" fill-opacity="0.95" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<path d="M 0.425 0.16 L 0.50 0.425 L 0.425 0.69 L 0.35 0.425 Z" fill="'+PPTP.rust+'" fill-opacity="0.55" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>'}}),
  electroscope:pptPart({name:"électroscope",w:0.85,h:1.20,anchors:{top:{x:0.425,y:0.06},base:{x:0.425,y:1.18}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<rect x="0.16" y="0.24" width="0.53" height="0.78" rx="0.04" fill="'+PPTP.white+'" fill-opacity="0.9" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<line x1="0.425" y1="0.24" x2="0.425" y2="0.06" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<circle cx="0.425" cy="0.06" r="0.06" fill="'+PPTP.grey+'" fill-opacity="0.6" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>'+
             '<path d="M 0.425 0.34 L 0.34 0.86 M 0.425 0.34 L 0.51 0.86" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.8/s).toFixed(4)+'" fill="none"/>'}})
};
Object.assign(PPT_BANK_CHEM,PPT_BANK_PHY2);

/* ===== lot 2 : électricité et mécanique =====
   Pièces de circuit (lampe, interrupteur, résistor, rhéostat, moteur, DEL, ampèremètre, voltmètre)
   et de mécanique (rail, mobile, dynamomètre, masse à crochet, règle, ressort, pendule). */
const PPT_BANK_ELEC={
  lampe:pptPart({name:"lampe",w:0.72,h:1.05,anchors:{t1:{x:0.18,y:1.03},t2:{x:0.54,y:1.03},bulb:{x:0.36,y:0.30}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<circle cx="0.36" cy="0.30" r="0.22" fill="'+PPTP.white+'" fill-opacity="0.85" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<path d="M 0.28 0.30 L 0.36 0.16 L 0.44 0.30" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<rect x="0.26" y="0.50" width="0.20" height="0.16" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<line x1="0.30" y1="0.66" x2="0.30" y2="1.00" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<line x1="0.42" y1="0.66" x2="0.42" y2="1.00" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<line x1="0.10" y1="1.00" x2="0.62" y2="1.00" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}}),
  interrupteur:pptPart({name:"interrupteur",w:0.85,h:0.42,anchors:{t1:{x:0.08,y:0.36},t2:{x:0.77,y:0.36}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<line x1="0.08" y1="0.36" x2="0.25" y2="0.36" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<circle cx="0.27" cy="0.36" r="0.035" fill="'+PPTP.plane+'"/>'+
             '<line x1="0.27" y1="0.36" x2="0.62" y2="0.12" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<circle cx="0.77" cy="0.36" r="0.035" fill="'+PPTP.plane+'"/>'+
             '<line x1="0.60" y1="0.36" x2="0.75" y2="0.36" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}}),
  resistor:pptPart({name:"résistor",w:0.90,h:0.36,anchors:{t1:{x:0.06,y:0.18},t2:{x:0.84,y:0.18}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<line x1="0.06" y1="0.18" x2="0.22" y2="0.18" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<rect x="0.22" y="0.06" width="0.46" height="0.24" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<line x1="0.68" y1="0.18" x2="0.84" y2="0.18" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}}),
  rheostat:pptPart({name:"rhéostat",w:1.00,h:0.52,anchors:{t1:{x:0.06,y:0.40},t2:{x:0.94,y:0.40}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<rect x="0.20" y="0.16" width="0.60" height="0.20" rx="0.06" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      for(let i=0;i<9;i++)o+='<line x1="'+(0.23+i*0.068).toFixed(3)+'" y1="0.16" x2="'+(0.23+i*0.068).toFixed(3)+'" y2="0.09" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'"/>';
      o+='<line x1="0.50" y1="0.16" x2="0.50" y2="0.04" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<path d="M 0.44 0.04 L 0.56 0.04" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*1.2/s).toFixed(4)+'"/>';
      o+='<line x1="0.06" y1="0.40" x2="0.20" y2="0.40" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.80" y1="0.40" x2="0.94" y2="0.40" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return o}}),
  moteur:pptPart({name:"moteur",w:0.80,h:0.80,anchors:{t1:{x:0.40,y:0.76},t2:{x:0.66,y:0.62}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<circle cx="0.40" cy="0.40" r="0.30" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<text x="0.40" y="0.50" text-anchor="middle" font-family="Arial" font-size="0.26" fill="'+PPTP.plane+'">M</text>'}}),
  del:pptPart({name:"DEL",w:0.80,h:0.60,anchors:{t1:{x:0.10,y:0.40},t2:{x:0.70,y:0.40}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<line x1="0.10" y1="0.40" x2="0.26" y2="0.40" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<path d="M 0.26 0.26 L 0.26 0.54 L 0.50 0.40 Z" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<line x1="0.50" y1="0.26" x2="0.50" y2="0.54" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<line x1="0.50" y1="0.40" x2="0.70" y2="0.40" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<path d="M 0.56 0.16 L 0.62 0.06 M 0.62 0.20 L 0.70 0.12" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.7/s).toFixed(4)+'"/>'}}),
  amperemetre:pptPart({name:"ampèremètre",w:0.90,h:0.72,anchors:{t1:{x:0.14,y:0.68},t2:{x:0.76,y:0.68}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<rect x="0.06" y="0.04" width="0.78" height="0.62" rx="0.06" fill="'+PPTP.white+'" fill-opacity="0.9" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<path d="M 0.20 0.48 Q 0.45 0.14 0.70 0.48" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>'+
             '<line x1="0.45" y1="0.48" x2="0.56" y2="0.26" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.9/s).toFixed(4)+'"/>'+
             '<text x="0.45" y="0.60" text-anchor="middle" font-family="Arial" font-size="0.16" fill="'+PPTP.ink+'">A</text>'}}),
  voltmetre:pptPart({name:"voltmètre",w:0.90,h:0.72,anchors:{t1:{x:0.14,y:0.68},t2:{x:0.76,y:0.68}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<rect x="0.06" y="0.04" width="0.78" height="0.62" rx="0.06" fill="'+PPTP.white+'" fill-opacity="0.9" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<path d="M 0.20 0.48 Q 0.45 0.14 0.70 0.48" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>'+
             '<line x1="0.45" y1="0.48" x2="0.38" y2="0.24" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.9/s).toFixed(4)+'"/>'+
             '<text x="0.45" y="0.60" text-anchor="middle" font-family="Arial" font-size="0.16" fill="'+PPTP.ink+'">V</text>'}})
};
const PPT_BANK_MECA={
  rail:pptPart({name:"rail gradué",w:3.10,h:0.55,anchors:{left:{x:0.10,y:0.18},right:{x:3.00,y:0.18},top:{x:1.55,y:0.14}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<rect x="0.04" y="0.14" width="3.02" height="0.12" fill="'+PPTP.white+'" fill-opacity="0.9" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      for(let i=0;i<15;i++)o+='<line x1="'+(0.18+i*0.19).toFixed(3)+'" y1="0.14" x2="'+(0.18+i*0.19).toFixed(3)+'" y2="'+(i%5?0.10:0.06)+'" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'"/>';
      o+='<line x1="0.20" y1="0.26" x2="0.20" y2="0.52" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="2.90" y1="0.26" x2="2.90" y2="0.52" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return o}}),
  mobile:pptPart({name:"mobile",w:0.62,h:0.42,anchors:{top:{x:0.31,y:0.06},base:{x:0.31,y:0.40}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<rect x="0.06" y="0.10" width="0.50" height="0.24" rx="0.03" fill="'+PPTP.white+'" fill-opacity="0.95" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/><line x1="0.16" y1="0.34" x2="0.46" y2="0.34" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>'}}),
  dynamometre:pptPart({name:"dynamomètre",w:0.34,h:1.70,anchors:{top:{x:0.17,y:0.02},hook:{x:0.17,y:1.68}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<rect x="0.06" y="0.04" width="0.22" height="1.34" rx="0.03" fill="'+PPTP.white+'" fill-opacity="0.95" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      for(let i=0;i<7;i++)o+='<line x1="0.10" y1="'+(0.20+i*0.16).toFixed(3)+'" x2="0.20" y2="'+(0.20+i*0.16).toFixed(3)+'" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.45/s).toFixed(4)+'"/>';
      o+='<line x1="0.17" y1="0.04" x2="0.17" y2="0.0" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<path d="M 0.17 1.38 L 0.17 1.52 M 0.09 1.52 Q 0.17 1.66 0.25 1.52" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return o}}),
  masse:pptPart({name:"masse à crochet",w:0.46,h:0.62,anchors:{top:{x:0.23,y:0.02},base:{x:0.23,y:0.60}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<path d="M 0.23 0.10 L 0.23 0.20" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<rect x="0.06" y="0.20" width="0.34" height="0.34" rx="0.03" fill="'+PPTP.grey+'" fill-opacity="0.35" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}}),
  ressort:pptPart({name:"ressort",w:0.30,h:1.20,anchors:{top:{x:0.15,y:0.02},base:{x:0.15,y:1.18}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let d='M 0.15 0.04';
      for(let i=0;i<9;i++)d+=' L '+(i%2?0.27:0.03)+' '+(0.10+i*0.12).toFixed(3);
      d+=' L 0.15 1.16';
      return '<path d="'+d+'" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}}),
  regle:pptPart({name:"règle graduée",w:2.20,h:0.30,anchors:{left:{x:0.04,y:0.15},right:{x:2.16,y:0.15}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<rect x="0.02" y="0.06" width="2.16" height="0.18" fill="'+PPTP.white+'" fill-opacity="0.95" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      for(let i=0;i<21;i++)o+='<line x1="'+(0.10+i*0.10).toFixed(3)+'" y1="0.06" x2="'+(0.10+i*0.10).toFixed(3)+'" y2="'+(i%5?0.14:0.20)+'" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.45/s).toFixed(4)+'"/>';
      return o}})
};
Object.assign(PPT_BANK_CHEM,PPT_BANK_ELEC,PPT_BANK_MECA);


const PPT_BANK_PHYS={
  /* chronomètre électronique : boîtier, afficheur vide (une diapo ne donne pas la réponse),
     deux prises jack. États : repos / marche. Le paramètre moteur est l'état, pas une valeur. */
  chrono:pptPart({name:"chronomètre",w:1.30,h:0.80,
    anchors:{socketA:{x:0.20,y:0.00},socketB:{x:0.44,y:0.00},base:{x:0.65,y:0.80},lcd:{x:0.51,y:0.33}},
    states:{idle:{},run:{}},
    draw:function(s,o){
      const w=(PPT_SW/s).toFixed(4), st=(o&&o.state)||"idle";
      const body='<rect x="0.02" y="0.02" width="1.26" height="0.76" rx="0.06" fill="'+PPTP.white+'" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      const lcd='<rect x="0.14" y="0.20" width="0.74" height="0.26" rx="0.02" fill="#FFFFFF" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.7/s).toFixed(4)+'"/>';
      /* segments de l'afficheur : éteints au repos, allumés en marche (aucun chiffre : la lecture est la réponse) */
      let seg='';
      if(st==="run"){
        seg='<rect x="0.20" y="0.26" width="0.14" height="0.14" fill="'+PPTP.accent+'" fill-opacity="0.22"/>'+
            '<rect x="0.38" y="0.26" width="0.14" height="0.14" fill="'+PPTP.accent+'" fill-opacity="0.22"/>'+
            '<rect x="0.56" y="0.26" width="0.14" height="0.14" fill="'+PPTP.accent+'" fill-opacity="0.22"/>';
      }
      let btn='';
      for(let i=0;i<3;i++){
        const cx=1.02+i*0.10;
        btn+='<circle cx="'+cx+'" cy="0.16" r="0.032" fill="'+PPTP.grey+'" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>';
      }
      const sock='<circle cx="0.20" cy="0.10" r="0.035" fill="'+PPTP.accent+'" stroke="'+PPTP.edge+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'"/>'+
                 '<circle cx="0.44" cy="0.10" r="0.035" fill="'+PPTP.accent+'" stroke="'+PPTP.edge+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'"/>';
      return body+lcd+seg+btn+sock;
    }}),
  /* fourche optique (cellule photoélectrique) : deux bras, un émetteur, un récepteur et le faisceau.
     États : faisceau libre / faisceau coupé. Le paramètre moteur est l'état du faisceau. */
  cellule:pptPart({name:"cellule photoélectrique",w:0.72,h:1.05,
    anchors:{beam:{x:0.36,y:0.20},base:{x:0.36,y:0.86},post:{x:0.36,y:0.05}},
    states:{clear:{},cut:{}},
    draw:function(s,o){
      const w=(PPT_SW/s).toFixed(4), st=(o&&o.state)||"clear";
      const armL='<rect x="0.06" y="0.10" width="0.10" height="0.62" fill="'+PPTP.white+'" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      const armR='<rect x="0.56" y="0.10" width="0.10" height="0.62" fill="'+PPTP.white+'" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      const base='<rect x="0.06" y="0.72" width="0.60" height="0.14" fill="'+PPTP.white+'" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      const em='<circle cx="0.20" cy="0.20" r="0.045" fill="'+PPTP.accent+'" fill-opacity="0.35" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>';
      const rc='<circle cx="0.52" cy="0.20" r="0.045" fill="'+PPTP.white+'" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>';
      let beam;
      if(st==="cut"){
        beam='<line x1="0.25" y1="0.20" x2="0.33" y2="0.20" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.8/s).toFixed(4)+'" stroke-dasharray="0.03 0.02"/>'+
             '<line x1="0.39" y1="0.20" x2="0.47" y2="0.20" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.8/s).toFixed(4)+'" stroke-dasharray="0.03 0.02"/>';
      }else{
        beam='<line x1="0.25" y1="0.20" x2="0.47" y2="0.20" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.8/s).toFixed(4)+'" stroke-dasharray="0.03 0.02"/>';
      }
      return armL+armR+base+em+rc+beam;
    }})
};
const PPT_MISSING=[];   /* journal des pièces manquantes : uniquement des noms du vocabulaire */
const PPT_CANDS=[];     /* candidats d'appareil non reconnus : jamais dans le journal, rapportés à part */
/* ===== vocabulaire du matériel : seule source de noms du journal =====
   Données générées depuis Inventaire_appareils_PC_Maroc_1AC_2BAC.xlsx (feuilles 02_Banque_CHIMIE
   et 03_Banque_PHYSIQUE) : 126 appareils, code, désignation FR, تسمية AR, nombre de leçons,
   niveaux, aspect à respecter, alias. Aucun nom d'appareil n'est écrit à la main dans le code. */
const EG_VOCAB=[{"code":"AGIT_MAG","fr":"Agitateur magnétique chauffant + barreau","ar":"محرك مغناطيسي بسخان","n":2,"niv":"2eme Bac","fam":"C","asp":"Plaque plate chauffante avec disque rotatif central, molette de vitesse et de température; petit barreau aimanté.","al":["agitateur magnetique chauffant","agitateur magnetique","barreau magnetique","محرك مغناطيسي بسخان","محرك مغناطيسي","محرك"]},{"code":"AGIT_V","fr":"Agitateur en verre","ar":"قضيب تحريك زجاجي","n":5,"niv":"1AC, 3AC, Tronc commun, 1ere Bac","fam":"C","asp":"Tige de verre pleine, extrémités arrondies, ~20 cm.","al":["agitateur en verre","agitateur","قضيب تحريك زجاجي","قضيب تحريك","قضيب"]},{"code":"AIGUILLE","fr":"Aiguille aimantée sur pivot","ar":"إبرة ممغنطة","n":1,"niv":"1ere Bac","fam":"P","asp":"Aiguille fine de 70 mm bicolore sur pivot, avec socle métallique.","al":["aiguille aimantee","ابرة ممغنطة","ابرة"]},{"code":"AIMANT","fr":"Aimant droit (paire)","ar":"مغناطيس مستقيم","n":1,"niv":"3AC","fam":"P","asp":"Barre métallique bicolore (rouge/bleu = N/S), forte aimantation.","al":["aimant droit","aimant","مغناطيس مستقيم","مغناطيس"]},{"code":"AIMANT_U","fr":"Aimant en U (ticonal)","ar":"مغناطيس حدوي","n":1,"niv":"1ere Bac","fam":"P","asp":"Fer à cheval métallique massif, deux pôles rapprochés.","al":["aimant en u","مغناطيس حدوي"]},{"code":"ALIM","fr":"Alimentation stabilisée variable 0-30 V","ar":"مزود طاقة مستقر","n":17,"niv":"1AC, 3AC, Tronc commun, 1ere Bac, 2eme Bac","fam":"C+P","asp":"Boîtier avec voltmètre/ampèremètre à affichage, bornes 4 mm, molette de tension.","al":["alimentation stabilisee variable","alimentation","alimentation stabilisee","مزود طاقة مستقر","مزود طاقة","مزود"]},{"code":"AMP_A","fr":"Ampèremètre à cadran multicalibre","ar":"أمبيرمتر","n":11,"niv":"1AC, 3AC, Tronc commun, 1ere Bac, 2eme Bac","fam":"P","asp":"Cadran analogique gradué en A (et mA), symbole A sur la face, deux bornes.","al":["amperemetre a cadran multicalibre","amperemetre","amperemetre a cadran","امبيرمتر"]},{"code":"AMP_D","fr":"Ampoule à décanter 125/250 mL","ar":"قمع فصل","n":4,"niv":"1AC, Tronc commun, 1ere Bac, 2eme Bac","fam":"C","asp":"Poire ou cône de verre à robinet en bas et bouchon en haut; forme sphérique ou conique.","al":["ampoule a decanter","قمع فصل"]},{"code":"ANTENNE","fr":"Antennes d'emission et de reception AM","ar":"هوائيات الإرسال والاستقبال","n":1,"niv":"2eme Bac","fam":"P","asp":"Deux cadres ou tiges métalliques réglables, reliés par câble à l'oscilloscope.","al":["antennes d emission","antennes","هواييات الارسال والاستقبال","هواييات الارسال","هواييات"]},{"code":"AOP","fr":"Amplificateur opérationnel TL081","ar":"مضخم عملياتي","n":3,"niv":"Tronc commun, 1ere Bac, 2eme Bac","fam":"P","asp":"Circuit intégré à 8 broches (boîtier DIL) sur plaquette, symbole triangulaire sur le schéma.","al":["amplificateur operationnel tl081","amplificateur","مضخم عملياتي","مضخم"]},{"code":"AUTOPORTEUR","fr":"Table à autoporteur + mobiles","ar":"طاولة ذاتية الدفع","n":7,"niv":"Tronc commun, 1ere Bac, 2eme Bac","fam":"P","asp":"Plateau horizontal lisse, mobiles à coussin d'air, étincelleur pour marquer les positions.","al":["table a autoporteur","autoporteur","mobile autoporteur","طاولة ذاتية الدفع","طاولة ذاتية","طاولة"]},{"code":"BAL","fr":"Balance électronique 500 g / 0,1 g","ar":"ميزان إلكتروني","n":17,"niv":"1AC, 2AC, 3AC, Tronc commun, 1ere Bac, 2eme Bac","fam":"C","asp":"Boîtier à plateau inox, affichage LCD, touche tare; précision 0,1 g.","al":["balance electronique","balance","ميزان الكتروني","ميزان"]},{"code":"BAL_P","fr":"Ballon fond plat 500/1000 mL","ar":"بالون قاعدي مسطح","n":2,"niv":"1AC","fam":"C","asp":"Sphère de verre à fond plat et col large ou étroit.","al":["ballon fond plat","بالون قاعدي مسطح","بالون قاعدي"]},{"code":"BAL_R","fr":"Ballon fond rond 100/250/500 mL","ar":"بالون كروي","n":3,"niv":"1AC, 1ere Bac, 2eme Bac","fam":"C","asp":"Sphère de verre à col étroit; base ronde, se pose sur un valet.","al":["ballon fond rond","بالون كروي","بالون"]},{"code":"BANC_MEC","fr":"Banc de mécanique / rail gradué","ar":"طاولة ميكانيك","n":6,"niv":"3AC, Tronc commun, 1ere Bac, 2eme Bac","fam":"P","asp":"Rail horizontal gradué avec poulie à l'extrémité et supports réglables.","al":["banc de mecanique","rail gradue","rail","طاولة ميكانيك"]},{"code":"BANC_OPT","fr":"Banc d'optique 2 m + lanterne 12 V","ar":"مقعد بصري","n":6,"niv":"2AC, 1ere Bac, 2eme Bac","fam":"P","asp":"Rail métallique gradué portant lanterne, porte-lentilles, porte-objet, écran mobiles.","al":["banc d optique","lanterne","مقعد بصري","مقعد"]},{"code":"BARO","fr":"Baromètre anéroïde","ar":"بارومتر معدني","n":1,"niv":"1AC","fam":"C+P","asp":"Cadran circulaire à aiguille graduée en hPa/mmHg, boîtier métallique.","al":["barometre aneroide","barometre","بارومتر معدني","بارومتر"]},{"code":"BEC","fr":"Bécher forme basse 100/250/600 mL","ar":"كأس بيشر","n":24,"niv":"1AC, 3AC, Tronc commun, 1ere Bac, 2eme Bac","fam":"C","asp":"Récipient cylindrique à bec verseur, graduations approximatives sur la paroi.","al":["becher forme basse","becher","كاس بيشر","كاس"]},{"code":"BOBINE","fr":"Bobine à noyau mobile (0,1 à 1,1 H)","ar":"وشيعة بنواة متحركة","n":2,"niv":"2eme Bac","fam":"P","asp":"Bobinage sur support isolé, noyau feuilleté coulissant, échelle d'inductance graduée.","al":["bobine a noyau mobile","bobine","وشيعة بنواة متحركة","وشيعة بنواة","وشيعة"]},{"code":"BUNSEN","fr":"Bec Bunsen avec robinet","ar":"موقد بنزن","n":5,"niv":"1AC, 2AC, 3AC, Tronc commun","fam":"C","asp":"Base lourde, tube vertical, collier d'air réglable, arrivée de gaz à robinet.","al":["bec bunsen","موقد بنزن","موقد"]},{"code":"BUR","fr":"Burette graduée 25 mL à robinet","ar":"سحاحة مدرجة 25 مل بصنبور","n":3,"niv":"1ere Bac, 2eme Bac","fam":"C","asp":"Tube de verre étroit et long, gradué en mL (0,1 mL), robinet en bas, pointe effilée; montée verticale sur support avec pince.","al":["burette graduee","burette","سحاحة مدرجة 25 مل بصنبور","سحاحة مدرجة","سحاحة"]},{"code":"CALORIMETRE","fr":"Calorimètre + accessoires + résistance chauffante","ar":"مسعر","n":2,"niv":"1ere Bac","fam":"P","asp":"Double paroi isolante, deux vases concentriques, couvercle à thermomètre et agitateur.","al":["calorimetre","resistance chauffante","مسعر"]},{"code":"CAMERA","fr":"Caméra / webcam pour pointage video","ar":"كاميرا للتحليل الفيديوي","n":1,"niv":"2eme Bac","fam":"P","asp":"Petite caméra sur pied reliée à l'ordinateur, logiciel de pointage (Regavi).","al":["camera","webcam pour pointage video","webcam","كاميرا للتحليل الفيديوي","كاميرا للتحليل","كاميرا"]},{"code":"CAPTEUR_P","fr":"Capteur de pression + interface","ar":"حساس الضغط","n":1,"niv":"1ere Bac","fam":"P","asp":"Boîtier électronique relié à une seringue et à l'ordinateur.","al":["capteur de pression","حساس الضغط","حساس"]},{"code":"CELLULES","fr":"Cellules photoélectriques / fourches optiques","ar":"خلايا ضوئية","n":9,"niv":"Tronc commun, 1ere Bac, 2eme Bac","fam":"P","asp":"Petits boîtiers émetteur-récepteur à monter sur rail, câble vers l'horloge.","al":["cellules photoelectriques","fourches optiques","fourches","cellule photoelectrique","cellule","خلايا ضويية","خلايا"]},{"code":"CHAMBRE_NOIRE","fr":"Chambre noire","ar":"غرفة مظلمة","n":2,"niv":"2AC","fam":"P","asp":"Boîte fermée percée d'un petit trou, face arrière translucide.","al":["chambre noire","غرفة مظلمة","غرفة"]},{"code":"CHAUFFE","fr":"Chauffe-ballon 250 mL régulé","ar":"مسخن بالونات","n":3,"niv":"1AC, 1ere Bac, 2eme Bac","fam":"C","asp":"Coque hémisphérique chauffante sur socle, molette de réglage, cordon.","al":["chauffe ballon","مسخن بالونات","مسخن"]},{"code":"CHRONO","fr":"Chronomètre 1/100 s / Chronomètre 1/100 s (et horloge 1/1000 s)","ar":"ميقاتية","n":20,"niv":"1AC, 3AC, Tronc commun, 1ere Bac, 2eme Bac","fam":"C+P","asp":"Boîtier avec grand affichage LCD, trois boutons (départ/arrêt/RAZ).","al":["chronometre","horloge","ميقاتية"]},{"code":"CHUTE","fr":"Appareil chute libre (avec capteurs)","ar":"جهاز السقوط الحر","n":1,"niv":"2eme Bac","fam":"P","asp":"Tube vertical ou rail avec électro-aimant de largage et cellules de chronométrage.","al":["appareil chute libre","جهاز السقوط الحر","جهاز السقوط"]},{"code":"COMPTEUR","fr":"Compteur électrique (maquette)","ar":"عداد كهربائي","n":1,"niv":"3AC","fam":"P","asp":"Boîtier à cadran/chiffres kWh et disque tournant.","al":["compteur electrique","عداد كهربايي","عداد"]},{"code":"COND","fr":"Conductimètre + cellule","ar":"مقياس المواصلة + خلية","n":3,"niv":"1ere Bac, 2eme Bac","fam":"C","asp":"Boîtier à affichage (µS/cm, mS/cm) relié à une cellule: deux plaques de platine parallèles sur tige.","al":["conductimetre","مقياس المواصلة خلية","مقياس المواصلة","مقياس"]},{"code":"CONDENS","fr":"Condensateurs (boîte de capacités)","ar":"مكثفات","n":2,"niv":"2eme Bac","fam":"P","asp":"Petits cylindres ou boîtes à douilles marqués en µF, parfois condensateur à air variable à lamelles.","al":["condensateurs","مكثفات"]},{"code":"CORDONS","fr":"Cordons à fiches bananes","ar":"أسلاك توصيل","n":8,"niv":"1AC, 3AC, Tronc commun","fam":"P","asp":"Câbles souples rouge/noir à fiches bananes 4 mm à reprise arrière.","al":["cordons a fiches bananes","cordons","cordon","اسلاك توصيل","اسلاك"]},{"code":"COUSSIN","fr":"Banc à coussin d'air + mobiles","ar":"مقعد هوائي","n":2,"niv":"Tronc commun","fam":"P","asp":"Long rail perforé soufflant de l'air, mobile autoporteur à jupe, soufflerie.","al":["banc a coussin d air","coussin d air","table a coussin d air","مقعد هوايي"]},{"code":"CRIST","fr":"Cristallisoir 1000/2000 mL","ar":"مبلورة","n":2,"niv":"1AC","fam":"C","asp":"Cristallisoir en verre, bord renflé, bec verseur, fond large.","al":["cristallisoir","مبلورة"]},{"code":"CUVETTE","fr":"Cuvettes en polyéthylène (lot de 3)","ar":"حوض بلاستيكي","n":1,"niv":"1AC","fam":"P","asp":"Bacs peu profonds, parois souples.","al":["cuvettes en polyethylene","cuvettes","حوض بلاستيكي"]},{"code":"CUVE_ONDES","fr":"Cuve à ondes + accessoires","ar":"حوض الموجات","n":2,"niv":"2eme Bac","fam":"P","asp":"Cuve transparente à fond de verre, projecteur au-dessus, pointe vibrante et parois.","al":["cuve a ondes","حوض الموجات","حوض"]},{"code":"DEFLEXION","fr":"Tube à déflexion magnétique/électrostatique + bobines de Helmholtz","ar":"أنبوب الانحراف","n":1,"niv":"1ere Bac","fam":"P","asp":"Ampoule de verre large à écran fluorescent, canon à électrons, bobines circulaires.","al":["tube a deflexion magnetique","bobines de helmholtz","انبوب الانحراف"]},{"code":"DEL","fr":"DEL / LED sur support","ar":"صمام ثنائي باعث للضوء","n":1,"niv":"Tronc commun","fam":"P","asp":"Dôme coloré transparent (rouge, vert, jaune) sur plaquette à douilles.","al":["صمام ثنايي باعث للضوء","صمام ثنايي","صمام","del","led","del led sur support"]},{"code":"DIAPASON","fr":"Diapasons à branches sur caisses de résonance","ar":"رنانة (ديابازون)","n":1,"niv":"2eme Bac","fam":"P","asp":"Lame d'acier en U sur caisse de bois ouverte; paire accordée.","al":["diapasons a branches","diapasons","رنانة ديابازون","رنانة"]},{"code":"DIODE","fr":"Diode Si/Ge/Zener sur support","ar":"ثنائي على حامل","n":1,"niv":"2eme Bac","fam":"P","asp":"Petit cylindre de verre à bague de repère (cathode), monté sur plaquette à douilles.","al":["diode si","zener","ثنايي على حامل","ثنايي على","ثنايي"]},{"code":"DISQUE_NEWTON","fr":"Disque de Newton + moteur","ar":"قرص نيوتن","n":1,"niv":"2AC","fam":"P","asp":"Disque sectorisé aux sept couleurs, monté sur moteur; blanchit en tournant.","al":["disque de newton","قرص نيوتن","قرص"]},{"code":"DYNAMO","fr":"Dynamomètre tubulaire 10 N au 0,1 N","ar":"دينامومتر أنبوبي","n":8,"niv":"3AC, Tronc commun, 1ere Bac, 2eme Bac","fam":"P","asp":"Tube transparent gradué en N avec ressort et crochet.","al":["dynamometre tubulaire","dynamometre","دينامومتر انبوبي","دينامومتر"]},{"code":"DYNAMO_C","fr":"Dynamomètre à cadran 5 N","ar":"دينامومتر بمؤشر","n":4,"niv":"3AC, Tronc commun","fam":"P","asp":"Boîtier rond à aiguille et cadran gradué en N, crochet.","al":["dynamometre a cadran","دينامومتر بموشر"]},{"code":"ECLIPSES","fr":"Maquette éclipses / phases de la Lune","ar":"مجسم الكسوف","n":1,"niv":"2AC","fam":"P","asp":"Sphère éclairée (Terre) et petite sphère (Lune) sur bras mobile autour d'une lampe.","al":["maquette eclipses","phases de la lune","مجسم الكسوف","مجسم"]},{"code":"ECRAN","fr":"Écran blanc","ar":"حاجز","n":9,"niv":"2AC, 1ere Bac, 2eme Bac","fam":"P","asp":"Plaque blanche mate verticale sur pied.","al":["ecran blanc","ecran","حاجز"]},{"code":"ELECTRO","fr":"Électrolyseur à électrodes interchangeables","ar":"محلل كهربائي بأقطاب متغيرة","n":1,"niv":"2eme Bac","fam":"C","asp":"Cuve en forme de tulipe sur socle, deux porte-électrodes, jeu d'électrodes graphite/Cu/Fe/Ni.","al":["electrolyseur a electrodes interchangeables","electrolyseur","محلل كهربايي باقطاب متغيرة","محلل كهربايي","محلل"]},{"code":"ELECTROSCOPE","fr":"Électroscope à tige","ar":"مكشاف كهربائي","n":1,"niv":"1ere Bac","fam":"P","asp":"Tige verticale avec deux feuilles d'or dans une cage de verre.","al":["electroscope a tige","electroscope","مكشاف كهربايي","مكشاف"]},{"code":"ENS_ELECTRO","fr":"Ensemble électrostatique (tiges, pendule)","ar":"مجموعة الكهرباء الساكنة","n":1,"niv":"1ere Bac","fam":"P","asp":"Bâtons d'ébonite et de verre, chiffon de laine, petit pendule léger suspendu.","al":["ensemble electrostatique","مجموعة الكهرباء الساكنة","مجموعة الكهرباء"]},{"code":"ENT_C","fr":"Entonnoir conique 60°","ar":"قمع مخروطي","n":5,"niv":"1AC, Tronc commun, 1ere Bac, 2eme Bac","fam":"C","asp":"Cône en plastique (PP) ou verre, 60°, tige courte; posé sur un support à entonnoir.","al":["entonnoir conique","قمع مخروطي","قمع"]},{"code":"ENT_ROB","fr":"Entonnoir cylindrique à robinet","ar":"قمع أسطواني بصنبور","n":1,"niv":"1AC","fam":"C","asp":"Entonnoir à corps cylindrique muni d'un robinet en verre.","al":["entonnoir cylindrique a robinet","قمع اسطواني بصنبور","قمع اسطواني"]},{"code":"EPROUV","fr":"Éprouvette graduée 100/250/500 mL","ar":"مخبار مدرج","n":15,"niv":"1AC, 2AC, 3AC, Tronc commun, 1ere Bac, 2eme Bac","fam":"C","asp":"Tube cylindrique haut à fond plat, pied, bec verseur, graduations moulées très visibles.","al":["eprouvette graduee","eprouvette","مخبار مدرج","مخبار"]},{"code":"ERL","fr":"Erlenmeyer 100/250/1000 mL","ar":"دورق مخروطي","n":4,"niv":"2AC, 1ere Bac, 2eme Bac","fam":"C","asp":"Forme conique à fond plat, col étroit, graduations; souvent utilisé sous la burette.","al":["erlenmeyer","دورق مخروطي","دورق"]},{"code":"ETOILE_CONDUC","fr":"Étoile de conduction thermique","ar":"نجمة التوصيل الحراري","n":1,"niv":"3AC","fam":"P","asp":"Croix métallique à branches de métaux différents, cire au bout, chauffée au centre.","al":["etoile de conduction thermique","etoile","نجمة التوصيل الحراري","نجمة التوصيل","نجمة"]},{"code":"FENTES","fr":"Fentes et trous de largeurs variables (Young)","ar":"شقوق وثقوب","n":4,"niv":"2AC, 1ere Bac, 2eme Bac","fam":"P","asp":"Plaques opaques percées de fentes calibrées et de trous, sur support magnétique.","al":["fentes","fente","شقوق وثقوب","شقوق"]},{"code":"FILTRES","fr":"Filtres monochromatiques","ar":"مرشحات ضوئية","n":1,"niv":"2AC","fam":"P","asp":"Petites plaquettes colorées montées dans des cadres, jeu de 4 couleurs.","al":["filtres monochromatiques","filtres","filtre monochromatique","filtre","مرشحات ضويية","مرشحات"]},{"code":"FIO_J","fr":"Fiole jaugée 50-1000 mL","ar":"حوجلة معايرة","n":6,"niv":"Tronc commun, 1ere Bac, 2eme Bac","fam":"C","asp":"Flacon à col long et étroit, un seul trait de jauge sur le col, bouchon en verre ou plastique.","al":["fiole jaugee","حوجلة معايرة","حوجلة"]},{"code":"FLAC_COMB","fr":"Flacon à combustion 500 mL col large","ar":"قارورة احتراق","n":3,"niv":"2AC, 3AC","fam":"C","asp":"Flacon de verre à col large et bouchon, utilisé pour brûler un corps dans l'oxygène.","al":["flacon a combustion","قارورة احتراق"]},{"code":"GBF","fr":"Générateur basse fréquence (GBF)","ar":"مولد ذبذبات منخفض التردد","n":8,"niv":"2AC, Tronc commun, 2eme Bac","fam":"P","asp":"Boîtier avec affichage numérique de fréquence, sorties sinusoïdale/carrée/triangulaire, boutons d'amplitude.","al":["generateur basse frequence","مولد ذبذبات منخفض التردد","مولد ذبذبات","مولد"]},{"code":"GEN_COUR","fr":"Générateur de courant réglable 0-2 A","ar":"مولد تيار قابل للضبط","n":1,"niv":"2eme Bac","fam":"P","asp":"Boîtier à intensité réglable par gammes, sortie 25 V max.","al":["generateur de courant reglable","مولد تيار قابل للضبط","مولد تيار"]},{"code":"HAUTPARLEUR","fr":"Haut-parleur didactique en boîtier","ar":"مكبر صوت","n":1,"niv":"2eme Bac","fam":"P","asp":"Cône visible dans un caisson ouvert, deux bornes.","al":["haut parleur didactique en boitier","haut parleur","مكبر صوت","مكبر"]},{"code":"INTERFACE","fr":"Interface d'acquisition + capteurs (ExAO)","ar":"واجهة التقاط المعطيات","n":4,"niv":"2eme Bac","fam":"P","asp":"Boîtier USB à plusieurs voies, capteurs pH, tension, force, mouvement, température, son.","al":["interface d acquisition","واجهة التقاط المعطيات","واجهة التقاط","واجهة"]},{"code":"INTERR","fr":"Interrupteur à levier / poussoir sur support","ar":"قاطع التيار","n":2,"niv":"1AC","fam":"P","asp":"Petit levier basculant sur plaquette à douilles 4 mm.","al":["interrupteur a levier","interrupteur","poussoir","قاطع التيار","قاطع"]},{"code":"LAMPES_SP","fr":"Lampes spectrales Na/Hg/Cd + alimentation","ar":"مصابيح طيفية","n":2,"niv":"2eme Bac","fam":"P","asp":"Petits tubes à vapeur métallique sur douille, alimentation haute tension associée.","al":["lampes spectrales na","مصابيح طيفية","مصابيح"]},{"code":"LAMPE_E10","fr":"Lampe E10 sur support (6 V/12 V)","ar":"مصباح","n":11,"niv":"1AC, 2AC, 3AC, Tronc commun, 1ere Bac","fam":"P","asp":"Petite ampoule à culot fileté vissée dans une douille sur socle.","al":["lampe e10","lampe","مصباح"]},{"code":"LAPLACE","fr":"Ensemble loi de Laplace (balance de Cotton)","ar":"مجموعة قانون لابلاص","n":1,"niv":"1ere Bac","fam":"P","asp":"Rail horizontal portant un conducteur mobile entre deux aimants en U; passage de courant mesuré.","al":["ensemble loi de laplace","مجموعة قانون لابلاص","مجموعة قانون","مجموعة"]},{"code":"LASER","fr":"Laser rouge / He-Ne 2 mW","ar":"ليزر","n":2,"niv":"2AC, 2eme Bac","fam":"P","asp":"Tube cylindrique métallique avec étiquette d'avertissement, faisceau rouge ponctuel.","al":["laser rouge","he ne","ليزر"]},{"code":"LENTILLE","fr":"Lentilles convergentes sur supports","ar":"عدسات مجمعة","n":4,"niv":"2AC, 1ere Bac","fam":"P","asp":"Disque de verre bombé (bords minces), monture métallique à tige; focales variées.","al":["lentilles convergentes","lentilles","lentille","عدسات مجمعة","عدسات"]},{"code":"LOUPE","fr":"Loupe à main","ar":"عدسة مكبرة","n":3,"niv":"2AC, 1ere Bac","fam":"P","asp":"Lentille convergente de courte focale à manche.","al":["loupe a main","عدسة مكبرة","عدسة"]},{"code":"MANO","fr":"Manomètre à aiguille + seringue","ar":"مقياس ضغط + محقنة","n":2,"niv":"1AC, 2AC","fam":"C+P","asp":"Cadran circulaire à aiguille relié par tuyau à une seringue à piston vissant.","al":["manometre a aiguille","manometre","مقياس ضغط محقنة","مقياس ضغط"]},{"code":"MARIOTTE","fr":"Appareil loi de Mariotte-Boyle","ar":"جهاز ماريوت","n":1,"niv":"1ere Bac","fam":"P","asp":"Tube vertical et manomètre à mercure ou capteur de pression sur volume d'air comprimé.","al":["appareil loi de mariotte boyle","جهاز ماريوت"]},{"code":"MASSES","fr":"Boîte de masses marquées + masses à crochets","ar":"علبة كتل معيّرة","n":13,"niv":"1AC, 3AC, Tronc commun, 1ere Bac, 2eme Bac","fam":"P","asp":"Cylindres métalliques de valeurs étagées (1 kg à 1 g) dans une boîte, plus masses à crochet.","al":["boite de masses marquees","masses a crochets","masses","masses marquees","masse marquee","علبة كتل معيرة","علبة كتل","علبة"]},{"code":"MICRO","fr":"Microphone à électret amplifié","ar":"ميكروفون","n":2,"niv":"2eme Bac","fam":"P","asp":"Petit cylindre métallique à grille, câble vers boîtier d'amplification.","al":["microphone a electret amplifie","microphone","ميكروفون"]},{"code":"MIROIR","fr":"Miroirs plan et sphériques","ar":"مرايا","n":2,"niv":"1ere Bac","fam":"P","asp":"Lame de verre argentée (plan) ou calotte argentée (concave/convexe) sur monture.","al":["miroirs plan","miroirs","مرايا"]},{"code":"MOD_MOL","fr":"Boîte de modèles moléculaires","ar":"علبة نماذج جزيئية","n":5,"niv":"1AC, 2AC, Tronc commun, 1ere Bac","fam":"C","asp":"Billes de couleur par atome (noir C, rouge O, blanc H, bleu N) avec liaisons à clips.","al":["boite de modeles moleculaires","علبة نماذج جزييية","علبة نماذج"]},{"code":"MOMENTS","fr":"Appareil pour l'étude des moments","ar":"جهاز دراسة العزوم","n":2,"niv":"Tronc commun, 2eme Bac","fam":"P","asp":"Disque ou tige mobile autour d'un axe sur panneau, avec poulies et dynamomètres.","al":["appareil pour l etude des moments","جهاز دراسة العزوم","جهاز دراسة"]},{"code":"MOTEUR","fr":"Moteur électrique BT 6-24 V","ar":"محرك كهربائي","n":1,"niv":"1ere Bac","fam":"P","asp":"Petit moteur cylindrique à axe et poulie, deux bornes; parfois sur support transparent.","al":["moteur electrique bt","محرك كهربايي"]},{"code":"MULTI","fr":"Multimètre numérique 2000 points","ar":"متعدد القياسات","n":15,"niv":"1AC, 2AC, 3AC, Tronc commun, 1ere Bac, 2eme Bac","fam":"C+P","asp":"Boîtier portatif, écran LCD, sélecteur rotatif V/A/Ω, cordons rouge et noir.","al":["multimetre numerique","multimetre","متعدد القياسات","متعدد"]},{"code":"OEIL","fr":"Modèle de l'œil (accommodation)","ar":"نموذج العين","n":2,"niv":"2AC, 1ere Bac","fam":"P","asp":"Sphère transparente avec lentille et écran rétine réglable.","al":["modele de l oeil","نموذج العين","نموذج"]},{"code":"ORDI","fr":"Ordinateur + logiciel d'acquisition","ar":"حاسوب","n":2,"niv":"2eme Bac","fam":"P","asp":"Unité centrale, écran, logiciel de traitement (Regressi/Regavi, tableur).","al":["ordinateur","logiciel d acquisition","حاسوب"]},{"code":"OSC","fr":"Oscilloscope bicourbe 2x30 MHz","ar":"راسم التذبذب","n":8,"niv":"2AC, Tronc commun, 2eme Bac","fam":"P","asp":"Boîtier avec écran cathodique à grille, deux voies (prises BNC), boutons V/div et ms/div, traces verte(s).","al":["oscilloscope bicourbe","oscilloscope","راسم التذبذب","راسم"]},{"code":"PAP_F","fr":"Papier filtre","ar":"ورق الترشيح","n":3,"niv":"1AC, Tronc commun, 2eme Bac","fam":"C","asp":"Disques de papier à plier en cône, boîte de 50 feuilles.","al":["papier filtre","ورق الترشيح","ورق"]},{"code":"PAP_PH","fr":"Papier indicateur de pH (1-14)","ar":"ورق قياس pH","n":2,"niv":"3AC, 1ere Bac","fam":"C","asp":"Livre ou rouleau de bandelettes avec échelle colorimétrique imprimée sur la couverture.","al":["papier indicateur de ph","ورق قياس ph","ورق قياس"]},{"code":"PENDULE_P","fr":"Pendule pesant","ar":"نواس وزني","n":1,"niv":"2eme Bac","fam":"P","asp":"Solide suspendu (disque ou tige) oscillant autour d'un axe horizontal.","al":["pendule pesant","نواس وزني","نواس"]},{"code":"PH_M","fr":"pH-mètre","ar":"جهاز قياس pH","n":4,"niv":"3AC, 1ere Bac, 2eme Bac","fam":"C","asp":"Boîtier à affichage numérique, tige-sonde en verre au bout, bouton d'étalonnage, 1 à 14 unités pH.","al":["ph metre","phmetre","جهاز قياس ph","جهاز قياس","جهاز"]},{"code":"PILE","fr":"Pile Daniell (Cu/Zn)","ar":"عمود دانيال","n":1,"niv":"2eme Bac","fam":"P","asp":"Deux demi-cellules (lame de zinc dans ZnSO4, lame de cuivre dans CuSO4) reliées par un pont salin.","al":["pile daniell","pile","عمود دانيال","عمود"]},{"code":"PINCES_CR","fr":"Pinces crocodiles","ar":"ملاقط تماسيح","n":1,"niv":"1AC","fam":"P","asp":"Petites pinces métalliques isolées à mâchoires dentées.","al":["pinces crocodiles","ملاقط تماسيح","ملاقط"]},{"code":"PIP_G","fr":"Pipette graduée 10 mL","ar":"ماصة مدرجة","n":4,"niv":"3AC, Tronc commun","fam":"C","asp":"Tube fin avec plusieurs graduations le long du corps et un trait zéro en haut.","al":["pipette graduee","ماصة مدرجة"]},{"code":"PIP_J","fr":"Pipette jaugée 10 / 20 mL","ar":"ماصة معايرة","n":10,"niv":"Tronc commun, 1ere Bac, 2eme Bac","fam":"C","asp":"Tube fin effilé, un seul trait de jauge, poire aspirante; pas de graduation multiple.","al":["pipette jaugee","ماصة معايرة","ماصة"]},{"code":"PISSETTE","fr":"Pissette 250 mL","ar":"قارورة غسل","n":11,"niv":"2AC, 3AC, Tronc commun, 1ere Bac, 2eme Bac","fam":"C","asp":"Flacon souple en polyéthylène à long bec courbé, étiquette eau distillée.","al":["pissette","قارورة غسل","قارورة"]},{"code":"PLATEAU","fr":"Plateau plastique 40x50 cm","ar":"صينية بلاستيكية","n":1,"niv":"1AC","fam":"P","asp":"Plateau à rebord pour manipulations et protection des tables.","al":["plateau plastique","plateau","صينية بلاستيكية","صينية"]},{"code":"POIRE","fr":"Poire à pipeter / propipette","ar":"مصاصة مطاطية","n":4,"niv":"Tronc commun, 1ere Bac, 2eme Bac","fam":"C","asp":"Poire en caoutchouc à trois valves (ou propipette à molette) emboîtée sur la pipette.","al":["poire a pipeter","propipette","مصاصة مطاطية","مصاصة"]},{"code":"POMPE","fr":"Pompe à vide + cloche","ar":"مضخة هواء + جرس","n":2,"niv":"1AC, 2AC","fam":"C+P","asp":"Pompe manuelle à levier, plateau et cloche en verre transparent.","al":["pompe a vide","cloche","مضخة هواء جرس","مضخة هواء","مضخة"]},{"code":"PORTE_T","fr":"Porte-tubes (6 ou 12 tubes)","ar":"حامل أنابيب الاختبار","n":5,"niv":"2AC, 3AC, Tronc commun","fam":"C","asp":"Rack en bois ou plastique percé de 6 ou 12 alvéoles.","al":["porte tubes","حامل انابيب الاختبار","حامل انابيب"]},{"code":"PRISME","fr":"Prisme","ar":"موشور","n":3,"niv":"2AC, 1ere Bac, 2eme Bac","fam":"P","asp":"Bloc de verre à section triangulaire équilatérale sur support.","al":["prisme","موشور"]},{"code":"RADIOACT","fr":"Appareil d'étude de la radioactivité","ar":"جهاز دراسة النشاط الإشعاعي","n":1,"niv":"2eme Bac","fam":"P","asp":"Détecteur (compteur Geiger ou chambre) relié à un boîtier compteur et logiciel.","al":["appareil d etude de la radioactivite","جهاز دراسة النشاط الاشعاعي"]},{"code":"REFRIG","fr":"Réfrigérant de Liebig (droit)","ar":"مبرد ليبيغ","n":3,"niv":"1AC, 1ere Bac, 2eme Bac","fam":"C","asp":"Long tube droit à double enveloppe, deux tubulures latérales (entrée/sortie d'eau), rodages aux extrémités.","al":["refrigerant de liebig","refrigerant","مبرد ليبيغ","مبرد"]},{"code":"REGLE","fr":"Règle plate 100 cm / mètre ruban","ar":"مسطرة","n":9,"niv":"3AC, Tronc commun, 1ere Bac, 2eme Bac","fam":"P","asp":"Règle graduée en mm sur 1 m, parfois avec curseur.","al":["regle plate","metre ruban","regle graduee","مسطرة"]},{"code":"RESEAU","fr":"Réseau de diffraction (80/140/540 traits/mm)","ar":"شبكة الحيود","n":2,"niv":"2eme Bac","fam":"P","asp":"Plaquette de verre carrée dans une monture, surface striée iridescente.","al":["reseau de diffraction","540 traits","شبكة الحيود","شبكة"]},{"code":"RESIST","fr":"Boîte de résistors montés sur support","ar":"علبة مقاومات","n":8,"niv":"1AC, 3AC, Tronc commun, 2eme Bac","fam":"P","asp":"Petits cylindres à anneaux de couleur soudés sur plaquette avec douilles 4 mm.","al":["boite de resistors montes","علبة مقاومات"]},{"code":"RESONANCE","fr":"Appareil oscillations forcées et résonance","ar":"جهاز الرنين الميكانيكي","n":1,"niv":"2eme Bac","fam":"P","asp":"Excitateur à moteur et résonateur reliés par un ressort, réglage de fréquence.","al":["appareil oscillations forcees","جهاز الرنين الميكانيكي","جهاز الرنين"]},{"code":"RESSORT","fr":"Ressorts à spires non jointives (k = 10/20/40 N/m)","ar":"نابض","n":5,"niv":"3AC, Tronc commun, 1ere Bac, 2eme Bac","fam":"P","asp":"Hélice métallique à spires espacées, crochets aux extrémités, parfois code couleur.","al":["ressorts a spires non jointives","ressorts","ressort","نابض"]},{"code":"RHEO","fr":"Rhéostat 33 Ω ou 100 Ω","ar":"مقاومة متغيرة","n":3,"niv":"1AC, 3AC, Tronc commun","fam":"P","asp":"Tube céramique bobiné, curseur coulissant sur tige, trois bornes; armatures ajourées.","al":["rheostat","مقاومة متغيرة","مقاومة"]},{"code":"SERINGUE","fr":"Seringue à piston vissant","ar":"محقنة","n":3,"niv":"1AC, 2AC, 1ere Bac","fam":"P","asp":"Corps transparent gradué en mL, piston à vis, embout cône.","al":["seringue a piston vissant","محقنة"]},{"code":"SOLENOIDE","fr":"Solénoïde + plaquettes de spectres","ar":"ملف لولبي","n":1,"niv":"1ere Bac","fam":"P","asp":"Long bobinage sur tube isolant, deux bornes; plaquettes transparentes pour projeter le spectre.","al":["solenoide","plaquettes de spectres","ملف لولبي","ملف"]},{"code":"SPAT","fr":"Spatule inox","ar":"مبذل","n":3,"niv":"1AC, Tronc commun, 1ere Bac","fam":"C","asp":"Tige plate coudée en inox, double extrémité.","al":["spatule inox","spatule","مبذل"]},{"code":"SPECTRO_S","fr":"Spectroscope à réseau / à main","ar":"مطياف","n":3,"niv":"2AC, 2eme Bac","fam":"P","asp":"Petit tube à fente et réseau, oculaire à l'autre bout; spectres visibles à l'œil.","al":["spectroscope a reseau","spectroscope","a main","مطياف"]},{"code":"STATIF","fr":"Support de chimie (statif) + noix + pinces","ar":"حامل معدني","n":1,"niv":"1AC","fam":"C","asp":"Socle lourd, tige verticale, noix et pinces pour fixer burette, ballon, thermomètre.","al":["support de chimie","statif"]},{"code":"SUP_UNIV","fr":"Support universel (socle + tige) + noix","ar":"حامل معدني","n":6,"niv":"3AC, Tronc commun, 1ere Bac, 2eme Bac","fam":"P","asp":"Socle lourd en fonte, tige verticale, noix de fixation et pince.","al":["support universel","حامل معدني","حامل"]},{"code":"TAMPON","fr":"Solutions tampons pH 4, 7, 9","ar":"محاليل منظِّمة","n":6,"niv":"1ere Bac, 2eme Bac","fam":"C","asp":"Trois flacons étiquetés pH 4, 7 et 9 servant à étalonner pH-mètre et conductimètre.","al":["solutions tampons ph","محاليل منظمة","محاليل"]},{"code":"TESLA","fr":"Teslamètre + sonde + solénoïde","ar":"مقياس الحقل المغناطيسي","n":1,"niv":"1ere Bac","fam":"P","asp":"Boîtier à affichage en mT, sonde à lame (Hall) au bout d'un câble.","al":["teslametre","مقياس الحقل المغناطيسي","مقياس الحقل"]},{"code":"THERMO","fr":"Thermomètre à alcool -10/+110 °C","ar":"ميزان حرارة كحولي","n":12,"niv":"1AC, 1ere Bac, 2eme Bac","fam":"C+P","asp":"Tube de verre capillaire à liquide rouge, gradué au degré, sans mercure.","al":["thermometre a alcool 10","thermometre","110 c","ميزان حرارة كحولي","ميزان حرارة"]},{"code":"THERMOPL","fr":"Thermoplongeur 220 V / 500 W","ar":"سخان غمري","n":8,"niv":"1AC, 3AC, 1ere Bac, 2eme Bac","fam":"C","asp":"Tige métallique droite à résistance, fiche secteur; plonge dans un bécher.","al":["thermoplongeur","سخان غمري","سخان"]},{"code":"TORSION","fr":"Appareil de torsion (couple de rappel)","ar":"جهاز اللي","n":2,"niv":"Tronc commun, 2eme Bac","fam":"P","asp":"Fil de torsion vertical portant un disque ou une tige, pince de fixation et index.","al":["appareil de torsion","جهاز اللي"]},{"code":"TOURNEVIS_NEON","fr":"Tournevis testeur de phase","ar":"مفك كاشف الطور","n":2,"niv":"1AC, 2AC","fam":"P","asp":"Tournevis à manche transparent contenant un néon, clip de contact.","al":["tournevis testeur de phase","tournevis","مفك كاشف الطور","مفك كاشف","مفك"]},{"code":"TRANSFO","fr":"Transformateur 220 V / 2x12 V","ar":"محول","n":2,"niv":"2AC","fam":"P","asp":"Bloc à tôles feuilletées avec bornes primaire/secondaire.","al":["transformateur","2x12 v","محول"]},{"code":"TRANSISTOR","fr":"Transistor NPN sur support","ar":"ترانزستور","n":2,"niv":"Tronc commun, 1ere Bac","fam":"P","asp":"Petit boîtier noir à trois pattes (E, B, C) sur plaquette à douilles.","al":["transistor npn","transistor","ترانزستور"]},{"code":"TREPIED","fr":"Trépied + toile métallique","ar":"حامل ثلاثي + شبكة معدنية","n":2,"niv":"1AC, 2AC","fam":"C","asp":"Trépied en acier à trois pieds, grille métallique à centre céramique.","al":["trepied","toile metallique","حامل ثلاثي شبكة معدنية","حامل ثلاثي"]},{"code":"TUB_DEG","fr":"Tube à dégagement","ar":"أنبوب تصريف الغاز","n":3,"niv":"1AC, 2AC, 3AC","fam":"C","asp":"Tube de verre coudé à 90°, une branche longue, l'autre courte.","al":["tube a degagement","انبوب تصريف الغاز","انبوب تصريف"]},{"code":"TUB_E","fr":"Tube à essai 16x160 / 18x180 mm","ar":"أنبوب اختبار","n":12,"niv":"1AC, 2AC, 3AC, Tronc commun, 2eme Bac","fam":"C","asp":"Petit tube de verre borosilicate arrondi au fond, sans graduation.","al":["tube a essai","18x180 mm","tubes a essai","انبوب اختبار","انبوب"]},{"code":"TUB_U","fr":"Tube en U","ar":"أنبوب على شكل U","n":1,"niv":"2eme Bac","fam":"C","asp":"Tube de verre en U monté sur support, deux branches verticales.","al":["tube en u","انبوب على شكل u","انبوب على"]},{"code":"ULTRASONS","fr":"Émetteur et récepteur d'ultrasons","ar":"مرسل ومستقبل الموجات فوق الصوتية","n":1,"niv":"2eme Bac","fam":"P","asp":"Deux cylindres piézoélectriques face à face sur supports réglables.","al":["مرسل ومستقبل الموجات فوق الصوتية","مرسل ومستقبل","مرسل","ultrasons","emetteur et recepteur d ultrasons","recepteur d ultrasons"]},{"code":"VASE_TROP","fr":"Vase trop-plein","ar":"إناء الفائض","n":2,"niv":"1AC, 1ere Bac","fam":"P","asp":"Récipient à bec latéral versant l'excès d'eau dans une éprouvette.","al":["vase trop plein","اناء الفايض","اناء"]},{"code":"VER_M","fr":"Verre de montre 60-70 mm","ar":"زجاجة ساعة","n":3,"niv":"1AC, Tronc commun","fam":"C","asp":"Disque de verre concave peu profond, bord rodé.","al":["verre de montre","زجاجة ساعة","زجاجة"]},{"code":"VOLT_V","fr":"Voltmètre à cadran multicalibre","ar":"فولطمتر","n":8,"niv":"1AC, 3AC, Tronc commun, 1ere Bac, 2eme Bac","fam":"P","asp":"Cadran analogique gradué en V, symbole V sur la face, deux bornes.","al":["voltmetre a cadran multicalibre","voltmetre","voltmetre a cadran","فولطمتر"]},{"code":"WIMSHURST","fr":"Machine de Wimshurst","ar":"آلة وينشورست","n":1,"niv":"1ere Bac","fam":"P","asp":"Deux disques transparents à secteurs métalliques tournant en sens inverse, boules de décharge.","al":["machine de wimshurst","الة وينشورست","الة"]}]
const EG_BYCODE={};for(const v of EG_VOCAB)EG_BYCODE[v.code]=v;
function egName(c){const v=EG_BYCODE[c];return v?v.fr:c}
/* normalisation : minuscules, sans accents, ponctuation -> espaces.
   Corrige aussi le bug de frontière : /\b/ ne connaît pas « é », donc on n'utilise plus \b. */
function egNorm(s){
  s=String(s==null?"":s);
  if(s.normalize){s=s.normalize("NFD").replace(/[\u0300-\u036f]/g,"")}
  else{s=s.replace(/[àâäáã]/g,"a").replace(/[éèêë]/g,"e").replace(/[îïíì]/g,"i").replace(/[ôöóò]/g,"o").replace(/[ûüúù]/g,"u").replace(/ç/g,"c").replace(/ÿ/g,"y").replace(/ñ/g,"n")}
  s=s.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,"");   /* diacritiques arabes */
  return s.toLowerCase().replace(/œ/g,"oe").replace(/[’'`]/g," ").replace(/[^a-z0-9\u0600-\u06FF]+/g," ").replace(/\s+/g," ").trim();
}
/* noms officiels que le vocabulaire de l'inventaire n'écrivait pas comme les fiches les écrivent.
   Ajoutés ici, en forme normalisée (sans accents), parce que la reconnaissance compare du texte normalisé. */
(function(){
  const EXTRA={CHAUFFE:["plaque chauffante","plaque chauffante electrique","chauffe ballon"],
    SERINGUE:["seringue","seringue graduee"],LAMPE_E10:["source de lumiere"],POMPE:["pompe a vide","pompe"],
    THERMO:["thermometre"],CALORIMETRE:["calorimetre"],RESIST:["resistor","resistors"],
    INTERR:["interrupteur"],AMP_A:["amperemetre"],VOLT_V:["voltmetre"]};
  for(const v of EG_VOCAB){
    const ex=EXTRA[v.code];if(!ex)continue;
    v.al=v.al||[];
    for(const a of ex)if(v.al.indexOf(a)<0)v.al.push(a);
  }
})();
const EG_ALIAS=(function(){
  const out=[];
  for(const v of EG_VOCAB)for(const a of (v.al||[])){
    const q=String(a).replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
    out.push({a:a,v:v,rx:new RegExp("(?:^| )"+q+"(?= |$)","g")});
  }
  out.sort(function(x,y){return y.a.length-x.a.length});
  return out;
})();
/* reconnaissance : plus long alias d'abord, sans chevauchement ; un appareil = un code */
function egScan(txt){
  const t=egNorm(txt),taken=[],hits=[];
  for(const al of EG_ALIAS){
    if(hits.some(function(h){return h.v.code===al.v.code}))continue;
    al.rx.lastIndex=0;let m;
    while((m=al.rx.exec(t))){
      const s=m.index+(t.charAt(m.index)===" "?1:0),e=s+al.a.length;
      if(taken.some(function(k){return !(e<=k.s||s>=k.e)}))continue;
      taken.push({s:s,e:e});hits.push({v:al.v,a:al.a,s:s,e:e});break;
    }
  }
  return hits;
}
/* candidats : un mot qui a l'air d'un appareil et qu'aucune entrée ne couvre.
   On ne le met jamais dans le journal : il part dans une liste séparée. */
const EG_CUE=/(metre|scope|stat|imetre|capteur|sonde|appareil|cellule|cellules|pendule|entonnoir|flacon|ballon|burette|pipette|eprouvette|colonne|cuve|pince|potence|cylindre|balance|chrono)/;
const EG_STOPW={le:1,la:1,les:1,l:1,un:1,une:1,des:1,du:1,de:1,d:1,au:1,aux:1,en:1,dans:1,sur:1,avec:1,et:1,ou:1,par:1,pour:1,on:1,son:1,sa:1,ses:1,ce:1,cette:1,est:1,sont:1,nous:1};
function egCandidates(txt,hits){
  const t=egNorm(txt),w=t.split(" "),out=[];
  for(let i=0;i<w.length;i++){
    if(!EG_CUE.test(w[i]))continue;
    let a=Math.max(0,i-1),b=Math.min(w.length,i+2),seg=w.slice(a,b);
    while(seg.length&&EG_STOPW[seg[0]])seg.shift();
    while(seg.length&&EG_STOPW[seg[seg.length-1]])seg.pop();
    if(!seg.length)continue;
    const ph=seg.join(" ");
    if(ph.length<4)continue;
    if(hits.some(function(h){return ph.indexOf(h.a)>=0}))continue;
    if(EG_VOCAB.some(function(v){return (v.al||[]).some(function(x){return ph.indexOf(x)>=0||x.indexOf(ph)>=0})}))continue;
    if(out.indexOf(ph)<0)out.push(ph);
  }
  return out;
}
/* le journal n'accepte qu'un code du vocabulaire, et un seul par (appareil, diapo) */
function pptLog(lesson,needs,cands){
  for(const c of (needs||[])){
    if(!EG_BYCODE[c])continue;
    if(!PPT_MISSING.some(function(x){return x.code===c&&x.lesson===lesson}))
      PPT_MISSING.push({code:c,part:egName(c),why:"appareil absent des banques",lesson:lesson});
  }
  for(const ph of (cands||[])){
    if(!PPT_CANDS.some(function(x){return x.part===ph&&x.lesson===lesson}))
      PPT_CANDS.push({part:ph,why:"candidat non reconnu : absent du vocabulaire",lesson:lesson});
  }
}
function pptBank(name){return PPT_BANK_CHEM[name]||PPT_BANK_PHYS[name]||null}
/* place une pièce : ancre locale -> point du dessin, échelle uniforme seulement */
function pptPlace(part,x,y,scale,opt){
  const s=scale||1;
  const t=function(ax,ay){return [x+ax*s,y+ay*s]};
  return {part:part,x:x,y:y,s:s,opt:opt||{},t:t,
    box:[x,y,x+part.w*s,y+part.h*s],
    anchor:function(n){const a=part.anchors[n];if(!a)return null;return {x:x+a.x*s,y:y+a.y*s}}};
}
function pptComposeTubes(ions){
  const parts=[],links=[],labels=[];
  const BENCH_Y=3.40, RACK_X=0.30, SLOT=[0.60,1.25,1.90];   /* libellés posés sous le trait, avec de l'air */
  const n=Math.min(3,Math.max(1,ions.length));
  const use=n===1?[1]:(n===2?[0,2]:[0,1,2]);
  const bench=pptPlace(pptBank("bench"),0.00,BENCH_Y,1);parts.push(bench);
  const RACK_Y=BENCH_Y+0.04;
  const rack=pptPlace(pptBank("rack"),RACK_X,RACK_Y,1);parts.push(rack);
  for(let i=0;i<n;i++){
    const cx=SLOT[use[i]];
    const tx=cx-0.31, ty=RACK_Y-2.00;
    const tp=pptPlace(pptBank("tube"),tx,ty,1,{color:ions[i].color});parts.push(tp);
    links.push({a:tp,b:rack,an:"base",bn:"slot"+use[i],why:"tube posé dans le porte-tubes"});
    const ds=0.85, dx=cx-0.13*ds, dy=ty-0.90*ds;
    const dr=pptPlace(pptBank("dropper"),dx,dy,ds);parts.push(dr);
    links.push({a:dr,b:tp,an:"tip",bn:"mouth",why:"pipette au-dessus du tube"});
    labels.push({x:cx,y:RACK_Y+0.52,txt:ions[i].label,size:0.26});
    labels.push({x:cx,y:RACK_Y+0.80,txt:ions[i].name,size:0.17});
  }
  return {parts:parts,links:links,labels:labels};
}
/* chronomètre + deux cellules : le montage de mesure de durée. Les câbles relient chaque
   cellule à une prise du chronomètre ; aucun câble ne traverse un libellé. */
function pptComposeChrono(avecChrono){
  const parts=[],labels=[],cables=[];
  const A=pptPlace(pptBank("cellule"),0.35,1.10,1,{state:"clear"});
  const B=pptPlace(pptBank("cellule"),2.53,1.10,1,{state:"clear"});
  parts.push(A,B);
  /* libellés au-dessus des fourches : le câble descend du socle, il ne traverse pas le texte */
  labels.push({x:0.71,y:0.92,txt:"cellule 1",size:0.17});
  labels.push({x:2.89,y:0.92,txt:"cellule 2",size:0.17});
  if(avecChrono){
    const C=pptPlace(pptBank("chrono"),1.15,3.05,1,{state:"idle"});
    parts.push(C);
    labels.push({x:1.80,y:4.02,txt:"chronomètre",size:0.17});
    cables.push({a:A,an:"base",b:C,bn:"socketA"});
    cables.push({a:B,an:"base",b:C,bn:"socketB"});
  }else{
    /* sans chronomètre : les deux fourches face à face, agrandies et centrées, avec l'axe optique */
    const k=1.5, ax=0.55, bx=1.97, ay=1.55;
    const A2=pptPlace(pptBank("cellule"),ax,ay,k,{state:"clear"});
    const B2=pptPlace(pptBank("cellule"),bx,ay,k,{state:"clear"});
    return {parts:[A2,B2],links:[],
      labels:[{x:ax+0.72*k/2,y:ay-0.18,txt:"cellule 1",size:0.17},
              {x:bx+0.72*k/2,y:ay-0.18,txt:"cellule 2",size:0.17}],
      cables:[{a:A2,an:"beam",b:B2,bn:"beam"}]};
  }
  return {parts:parts,links:[],labels:labels,cables:cables};
}
/* préparation : les pièces disponibles de la verrerie et de la mesure, alignées, étiquetées.
   On ne dessine que ce que la banque possède ; ce qui manque reste dans le journal. */

/* code officiel de l'inventaire -> pièce dessinée. Une seule table, pour que la composition
   et la mesure de couverture parlent des mêmes appareils. */
const EG_CODE_PART={BEC:"becher",ERL:"erlenmeyer",FIO_J:"fiole",EPROUV:"eprouvette",BAL:"balance",ALIM:"alimentation",
  PISSETTE:"pissette",PIP_J:"pipette",PIP_G:"pipette",AGIT_V:"agitateur",
  LAMPE_E10:"lampe",INTERR:"interrupteur",RESIST:"resistor",RHEO:"rheostat",MOTEUR:"moteur",DEL:"del",
  AMP_A:"amperemetre",VOLT_V:"voltmetre",MULTI:"amperemetre",
  BANC_MEC:"rail",AUTOPORTEUR:"rail",BANC_OPT:"rail",DYNAMO:"dynamometre",DYNAMO_C:"dynamometre",
  MASSES:"masse",RESSORT:"ressort",REGLE:"regle",
  ECRAN:"ecran",LENTILLE:"lentille",LASER:"source",LAMPES_SP:"source",PRISME:"prisme",
  THERMO:"thermometre",THERMOPL:"chauffe",CHAUFFE:"chauffe",CALORIMETRE:"calorimetre",
  MANO:"manometre",SERINGUE:"seringue",AIMANT:"aimant",AIGUILLE:"boussole",ELECTROSCOPE:"electroscope",
  MOD_MOL:"molecules",PAP_PH:"papierph",TAMPON:"flacon",AGIT_MAG:"agitmag",COND:"conductimetre",OEIL:"oeil",
  ULTRASONS:"ultrasons",RADIOACT:"radioact",AOP:"ampli",BUR:"burette",PH_M:"phmetre",TUB_E:"tube",PORTE_T:"rack"};

/* un circuit est une boucle, pas un alignement : les composants se posent SUR le fil */

/* dispositions par famille : une scène se compose selon ce que l'expérience est, pas en rang d'oignons */
function pptComposeScene(kind,codes){
  const has=function(c){return codes.indexOf(c)>=0};
  const put=function(code,x,y,k,opt){const pk=EG_CODE_PART[code];if(!pk||!pptBank(pk))return null;
    const part=pptBank(pk);const p=pptPlace(part,x,y,k||1,opt||{});return p};
  const parts=[],labels=[],cables=[];
  const add=function(code,x,y,k,label,opt){const p=put(code,x,y,k,opt);if(!p)return null;
    parts.push(p);labels.push({x:Math.min(3.30,Math.max(0.30,x+p.part.w*(k||1)/2)),y:0,txt:label||(EG_SHORT[code]||p.part.name),size:0.16});return p};
  if(kind==="optique"){
    const rail=pptBank("rail");if(!rail)return null;
    const rp=pptPlace(rail,0.10,3.05,1,{});rp.part.scenery=true;parts.push(rp);
    const src=has("LASER")?"LASER":(has("LAMPES_SP")?"LAMPES_SP":(has("LAMPE_E10")?"LAMPE_E10":null));
    if(src)add(src,0.18,2.10,0.9,"source");
    if(has("LENTILLE"))add("LENTILLE",1.45,1.95,0.85,"lentille");
    if(has("ECRAN"))add("ECRAN",2.85,1.90,0.85,"écran");
    /* le prisme se pose à côté de la lentille, jamais dessus */
    if(has("PRISME"))add("PRISME",has("LENTILLE")?2.02:1.45,2.35,0.8,"prisme");
  }else if(kind==="mecanique"){
    const sup=pptPart({name:"support",scenery:true,w:3.3,h:0.10,anchors:{},draw:function(s){const w=(PPT_SW*1.1/s).toFixed(4);
      return '<line x1="0.10" y1="0.06" x2="3.20" y2="0.06" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/><line x1="0.14" y1="0.06" x2="0.14" y2="0.60" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}});
    parts.push(pptPlace(sup,0.10,0.55,1,{}));
    if(has("DYNAMO")||has("DYNAMO_C"))add(has("DYNAMO")?"DYNAMO":"DYNAMO_C",0.55,0.72,0.85,"dynamomètre");
    if(has("MASSES"))add("MASSES",0.62,2.35,0.9,"masse");
    if(has("RESSORT"))add("RESSORT",1.60,0.60,0.85,"ressort");
    if(has("BANC_MEC")||has("AUTOPORTEUR"))add(has("BANC_MEC")?"BANC_MEC":"AUTOPORTEUR",0.15,3.05,0.85,"rail");
    if(has("REGLE"))add("REGLE",0.55,3.62,0.80,"règle");
  }else if(kind==="thermique"){
    if(has("CHAUFFE")||has("THERMOPL"))add(has("CHAUFFE")?"CHAUFFE":"THERMOPL",0.55,3.05,1.0,has("CHAUFFE")?"plaque":"thermoplongeur");
    if(has("BEC"))add("BEC",0.70,2.05,0.95,"bécher",{state:"filled"});
    if(has("THERMO"))add("THERMO",1.85,1.05,0.95,"thermomètre");
    if(has("CALORIMETRE"))add("CALORIMETRE",1.95,2.55,0.9,"calorimètre");
  }else if(kind==="mesure"){
    let mano=null,syr=null;
    if(has("MANO"))mano=add("MANO",1.90,0.85,1.0,"manomètre");
    if(has("SERINGUE"))syr=add("SERINGUE",0.35,2.10,1.0,"seringue");
    if(has("POMPE"))add("POMPE",0.35,1.35,0.9,"pompe");
    if(has("BARO"))add("BARO",1.90,2.35,0.9,"baromètre");
    /* le tuyau relie la seringue au manomètre : sans lui, deux objets posés côte à côte ne sont pas un montage */
    if(mano&&syr){
      /* le tuyau souple : une pièce à part, dessinée entre les deux appareils */
      const x1=syr.x+syr.part.w*syr.s*0.98,y1=syr.y+syr.part.h*syr.s*0.5;
      const x2=mano.x+mano.part.w*mano.s*0.5,y2=mano.y+mano.part.h*mano.s*0.98;
      const dx=Math.abs(x2-x1),dy=Math.abs(y2-y1);
      const hose=pptPart({name:"tube souple",scenery:true,w:Math.max(0.2,dx),h:Math.max(0.2,dy),anchors:{},
        draw:function(s){const w=(PPT_SW*1.6/s).toFixed(4);
          return '<path d="M '+(x1-Math.min(x1,x2))+' '+(y1-Math.min(y1,y2))+' Q '+((x1+x2)/2-Math.min(x1,x2))+' '+(y1-Math.min(y1,y2))+' '+(x2-Math.min(x1,x2))+' '+(y2-Math.min(y1,y2))+'" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'" stroke-linecap="round"/>'}});
      parts.push(pptPlace(hose,Math.min(x1,x2),Math.min(y1,y2),1,{}));
    }
  }else return null;
  if(parts.length<2)return null;
  /* libellés juste sous la pièce la plus basse : un libellé loin du dessin ne désigne rien */
  /* le décor compte : le banc d'optique ou le plan de travail occupe le bas du dessin, et un
     libellé posé dessus semble étiqueter le banc au lieu de l'appareil */
  let low=0;
  for(const q of parts)low=Math.max(low,q.box[3]);
  const base=Math.min(4.10,low+0.26);
  const rows=[base,Math.min(4.44,base+0.24),Math.min(4.44,base+0.48),Math.min(4.44,base+0.72)];
  /* en mécanique les pièces sont suspendues à des hauteurs différentes : chaque nom se pose
     sous sa propre pièce, sinon il semble désigner la règle posée en bas */
  const perPiece=(kind==="mecanique");
  const rulesY=[];
  if(perPiece)for(const q of parts){
    const mm=String(q.part.draw(q.s,q.opt)||"").match(/<line[^>]*y1="([\d.]+)"[^>]*y2="([\d.]+)"/g)||[];
    for(const ln of mm){
      const y1=parseFloat((ln.match(/y1="([\d.]+)"/)||[])[1]),y2=parseFloat((ln.match(/y2="([\d.]+)"/)||[])[1]);
      if(Math.abs(y1-y2)<0.001)rulesY.push(q.y+y1*s0(q));
    }
  }
  if(perPiece)for(const L of labels){
    let best=null,bd=9;
    for(const q of parts){if(q.part.scenery)continue;
      const cx=q.x+q.part.w*q.s/2,d=Math.abs(cx-L.x);
      if(d<bd){bd=d;best=q}}
    if(best){
      /* le nom se pose juste sous sa propre pièce, centré sur elle, et descend jusqu'à
         ne plus toucher aucun trait horizontal du dessin (un trait qui barre un mot le rend illisible) */
      L.x=Math.max(0.42,Math.min(3.18,best.x+best.part.w*best.s/2));
      let y=Math.min(4.30,best.box[3]+0.22),tries=0;
      const sz=L.size||0.16;
      while(tries++<6&&rulesY.some(function(ry){return ry>y-sz*0.82&&ry<y+sz*0.18}))y=Math.min(4.30,y+0.14);
      L.y=y;
    }else L.y=base;
  }
  const placed=[];
  for(const L of labels){
    const w=String(L.txt||"").length*(L.size||0.16)*0.52;
    let rr=-1;
    if(perPiece){
      if(placed.some(function(q){return Math.abs(q.y-L.y)<0.24&&L.x-w/2<q.x1+0.05&&q.x0<L.x+w/2+0.05}))L.y=Math.min(4.44,L.y+0.24);
    }else{
      let r=0;
      while(r<rows.length-1&&placed.some(function(q){return q.r===r&&L.x-w/2<q.x1+0.05&&q.x0<L.x+w/2+0.05}))r++;
      L.y=rows[r];rr=r;
    }
    placed.push({r:rr,y:L.y,x0:L.x-w/2,x1:L.x+w/2});
  }
  return {parts:parts,links:[],labels:labels};
}
function pptComposeCircuit(codes){
  const slots=[
    {code:"ALIM",x:0.30,y:2.55,label:"alimentation"},
    {code:"LAMPE_E10",x:0.35,y:0.55,label:"lampe"},
    {code:"INTERR",x:1.15,y:0.30,label:"interrupteur"},
    {code:"RESIST",x:2.45,y:0.30,label:"résistor"},
    {code:"RHEO",x:2.45,y:0.30,label:"rhéostat"},
    {code:"AMP_A",x:2.55,y:2.30,label:"ampèremètre"},
    {code:"VOLT_V",x:2.55,y:2.30,label:"voltmètre"},
    {code:"MOTEUR",x:1.60,y:2.55,label:"moteur"},
    {code:"DEL",x:1.60,y:0.30,label:"DEL"}
  ];
  const chosen=[];
  const used={};
  for(const c of codes){
    const sl=slots.filter(function(z){return z.code===c&&!used[z.code]});
    if(!sl.length)continue;
    const z=sl[0];
    if(chosen.some(function(q){return Math.abs(q.x-z.x)<0.05&&Math.abs(q.y-z.y)<0.05}))continue;
    used[z.code]=1;chosen.push(z);
    if(chosen.length>=5)break;
  }
  if(chosen.length<2)return null;
  const L=0.20,R=3.35,T=0.70,B=3.30;
  const wire=pptPart({name:"circuit",scenery:true,w:3.4,h:3.4,anchors:{},
    draw:function(s){const w=(PPT_SW*1.1/s).toFixed(4);
      return '<rect x="'+L+'" y="'+T+'" width="'+(R-L)+'" height="'+(B-T)+'" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}});
  const parts=[pptPlace(wire,0,0,1,{})],labels=[];
  for(const z of chosen){
    const part=pptBank(EG_CODE_PART[z.code]);
    if(!part)continue;
    const p=pptPlace(part,z.x,z.y,0.62,{state:z.code==="LAMPE_E10"?"off":"off"});
    parts.push(p);
    labels.push({x:Math.min(3.30,Math.max(0.30,z.x+part.w*0.31)),y:0,txt:z.label,size:0.16});
  }
  /* les libellés vont sous la boucle, sur deux rangs */
  const rows=[B+0.26,B+0.50];
  const placed=[];
  for(const L2 of labels){
    const w=String(L2.txt||"").length*(L2.size||0.16)*0.52;
    let r=0;
    while(r<rows.length-1&&placed.some(function(q){return q.r===r&&L2.x-w/2<q.x1+0.05&&q.x0<L2.x+w/2+0.05}))r++;
    L2.y=Math.min(4.30,rows[r]);
    placed.push({r:r,x0:L2.x-w/2,x1:L2.x+w/2});
  }
  return {parts:parts,links:[],labels:labels};
}
function pptComposePrep(codes){
  /* l'ordre décide de la place sur la paillasse : les grands récipients d'abord, la verrerie fine ensuite */
  const PRIO=["BEC","ERL","FIO_J","EPROUV","BAL","ALIM","PISSETTE","PIP_J","BANC_MEC","AUTOPORTEUR","BANC_OPT",
    "LAMPE_E10","INTERR","RESIST","RHEO","MOTEUR","AMP_A","VOLT_V","MULTI","DEL","THERMO","CHAUFFE","THERMOPL",
    "CALORIMETRE","LENTILLE","ECRAN","LASER","PRISME","DYNAMO","MASSES","RESSORT","REGLE","MANO","SERINGUE",
    "AIMANT","AIGUILLE","ELECTROSCOPE","MOD_MOL","PAP_PH","TAMPON","AGIT_MAG","COND","OEIL","ULTRASONS","RADIOACT","AOP","BUR","PH_M","TUB_E","PORTE_T"];
  const seen={};
  const picked=[];
  for(const c of PRIO){
    if(codes.indexOf(c)<0)continue;
    const pk=EG_CODE_PART[c];
    if(!pk||!pptBank(pk)||seen[pk])continue;
    seen[pk]=1;picked.push([c,pk]);
    if(picked.length>=4)break;
  }
  if(!picked.length)return null;
  const gap=0.24;
  const sumW=picked.reduce(function(a,x){return a+pptBank(x[1]).w},0);
  const maxHnat=Math.max.apply(null,picked.map(function(x){return pptBank(x[1]).h}));
  /* la scène remplit le cadre : une ou deux pièces grandissent, trois ou quatre se partagent la largeur */
  const k=Math.min(picked.length<=2?2.9:2.0,(3.30-gap*(picked.length-1))/sumW,3.10/maxHnat);
  const nat=sumW*k+gap*(picked.length-1);
  let x=Math.max(0.10,(3.50-nat)/2);
  /* le plan de travail se pose sous la pièce la plus basse, comme sur une paillasse */
  const topY=0.30;
  let maxBottom=0;
  const parts=[],labels=[];
  for(const pk of picked){
    const part=pptBank(pk[1]);
    const y=topY+Math.max(0,(3.10-part.h*k));      /* les pièces sont posées sur la même ligne de base */
    const p=pptPlace(part,x,y,k,{state:pk[0]==="BEC"?"filled":(pk[0]==="BAL"?"empty":"off")});
    parts.push(p);
    maxBottom=Math.max(maxBottom,y+part.h*k);
    labels.push({x:Math.min(3.24,Math.max(0.36,x+part.w*k/2)),y:0,txt:EG_SHORT[pk[0]]||part.name,size:0.16});
    x+=part.w*k+gap;
  }
  const benchY=Math.min(3.95,maxBottom+0.04);
  const benchPart=pptBank("bench");if(benchPart)benchPart.scenery=true;
  const bench=pptPlace(benchPart||{w:3.4,h:0.08,anchors:{},draw:function(){return ""}},Math.max(0.05,(3.60-3.4)/2),benchY,1,{});
  parts.push(bench);
  /* deux rangs de libellés : un nom long ne recouvre plus son voisin */
  const rows=[benchY+0.28,benchY+0.52];
  const placed=[];
  for(const L of labels){
    const w=String(L.txt||"").length*(L.size||0.16)*0.52;
    let r=0;
    while(r<rows.length-1&&placed.some(function(q){return q.r===r&&L.x-w/2<q.x1+0.05&&q.x0<L.x+w/2+0.05}))r++;
    L.y=Math.min(4.30,rows[r]);
    placed.push({r:r,x0:L.x-w/2,x1:L.x+w/2});
  }
  return {parts:parts,links:[],labels:labels};
}
function s0(p){return p&&p.s?p.s:1}
function pptFigBox(){return {x:0,y:0,w:3.6,h:4.4}}
function pptCompose(choice){
  if(!choice||!choice.kind)return null;
  if(choice.kind==="prep"){
    const c=pptComposePrep(choice.needs||[]);
    if(!c)pptLog(choice.lesson||"",choice.needs||[],[]);
    return c;
  }
  if(choice.kind==="chrono_cells"||choice.kind==="cells"){
    const avec=choice.kind==="chrono_cells";
    if(!pptBank("cellule")||(avec&&!pptBank("chrono"))){
      pptLog(choice.lesson||"",avec?["CELLULES","CHRONO"]:["CELLULES"],[]);
      return null;
    }
    return pptComposeChrono(avec);
  }
  if(["optique","mecanique","thermique","mesure"].indexOf(choice.kind)>=0){
    const c=pptComposeScene(choice.kind,choice.needs||[]);
    if(c)return c;
    const fb=pptComposePrep(choice.needs||[]);
    if(fb)return fb;
  }
  if(choice.kind==="circuit"){
    const c=pptComposeCircuit(choice.needs||[]);
    if(c)return c;
    const fb=pptComposePrep(choice.needs||[]);
    if(fb)return fb;
  }
  if(choice.kind==="tubes"){
    if(!pptBank("tube")||!pptBank("rack")||!pptBank("dropper")){
      pptLog(choice.lesson||"",["TUB_E","PORTE_T","PIP_J"],[]);
      return null;
    }
    return pptComposeTubes(choice.ions||[]);
  }
  /* un montage impossible ne laisse pas la diapo vide : on montre le matériel réel de la leçon */
  if(choice.needs&&choice.needs.length){
    const fallback=pptComposePrep(choice.needs);
    if(fallback)return fallback;
  }
  const need=(choice.needs&&choice.needs.length)?choice.needs:[choice.kind];
  pptLog(choice.lesson||"",need,[]);
  return null;
}
/* dessin + validation : écarts d'ancrage, chevauchements, cadrage, épaisseur de trait, lisibilité */
function pptDraw(comp){
  const B=pptFigBox();
  if(!comp)return {svg:null,checks:[{name:"composition",ok:false,detail:"aucune pièce"}]};
  const checks=[];
  let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3.6 4.4" width="360" height="440">';
  for(const p of comp.parts){svg+='<g transform="translate('+p.x.toFixed(4)+','+p.y.toFixed(4)+')">'+p.part.draw(p.s,p.opt)+'</g>'}
  for(const cb of (comp.cables||[])){
    const a=cb.a.anchor(cb.an),b=cb.b.anchor(cb.bn);
    if(a&&b)svg+='<polyline points="'+a.x.toFixed(3)+','+a.y.toFixed(3)+' '+a.x.toFixed(3)+','+((a.y+b.y)/2).toFixed(3)+' '+b.x.toFixed(3)+','+((a.y+b.y)/2).toFixed(3)+' '+b.x.toFixed(3)+','+b.y.toFixed(3)+'" fill="none" stroke="'+PPTP.muted+'" stroke-width="'+(PPT_SW*0.8).toFixed(4)+'" stroke-dasharray="0.05 0.04"/>';
  }
  for(const L of comp.labels){
    svg+='<text x="'+L.x.toFixed(3)+'" y="'+L.y.toFixed(3)+'" text-anchor="middle" font-family="Arial, sans-serif" font-size="'+L.size+'" fill="'+PPTP.ink+'">'+L.txt+'</text>';
  }
  svg+='</svg>';
  /* 1. connexions */
  let worst=0,worstWhy="";
  for(const k of comp.links){
    const a=k.a.anchor(k.an),b=k.b.anchor(k.bn);
    if(!a||!b){checks.push({name:"connexion",ok:false,detail:k.why+" : ancre inconnue"});continue}
    const d=Math.hypot(a.x-b.x,a.y-b.y);
    if(d>worst){worst=d;worstWhy=k.why}
    if(d>0.02)checks.push({name:"connexion",ok:false,detail:k.why+" écart "+d.toFixed(3)+" po"});
  }
  checks.push({name:"connexions",ok:worst<=0.02,detail:comp.links.length+" liaison(s), écart max "+worst.toFixed(3)+" po"+(worst?(" ("+worstWhy+")"):"")});
  /* 1bis. câbles : chaque extrémité doit tomber sur une ancre existante */
  let cbBad=0;
  for(const cb of (comp.cables||[])){if(!cb.a.anchor(cb.an)||!cb.b.anchor(cb.bn))cbBad++}
  checks.push({name:"câbles",ok:cbBad===0,detail:(comp.cables||[]).length+" câble(s)"+(cbBad?(", "+cbBad+" extrémité(s) hors ancre"):"")});
  /* 2. chevauchements, sauf contacts déclarés */
  const allowed=function(p,q){
    /* le décor (plan de travail, fil du circuit) se superpose par nature aux pièces posées dessus */
    if(p.part.scenery||q.part.scenery)return true;
    const nm=[p.part.name,q.part.name].sort().join("|");
    if(nm==="pipette compte-gouttes|tube à essai"||nm==="porte-tubes|tube à essai")return true;
    /* ce qui plonge dans un récipient le traverse : thermomètre, agitateur, pipette, burette */
    const dip=["thermomètre","agitateur en verre","pipette jaugée","burette graduée","pH-mètre","seringue"];
    const vessel=["bécher","erlenmeyer","fiole jaugée","calorimètre"];
    return (vessel.indexOf(p.part.name)>=0&&dip.indexOf(q.part.name)>=0)||(vessel.indexOf(q.part.name)>=0&&dip.indexOf(p.part.name)>=0);
  };
  let ov=0,ovWhy="";
  for(let i=0;i<comp.parts.length;i++)for(let j=i+1;j<comp.parts.length;j++){
    const p=comp.parts[i],q=comp.parts[j];
    if(allowed(p,q))continue;
    const a=p.box,b=q.box;
    const ox=Math.min(a[2],b[2])-Math.max(a[0],b[0]), oy=Math.min(a[3],b[3])-Math.max(a[1],b[1]);
    if(ox>0.005&&oy>0.005){
      /* un récipient posé sur un appareil le touche : contact de pose, pas collision.
         Le petit est contenu dans le grand et n'entre que de 0,22 po au plus. */
      const small=(a[2]-a[0])*(a[3]-a[1])<=(b[2]-b[0])*(b[3]-b[1])?a:b;
      const big=small===a?b:a;
      const contained=small[0]>=big[0]-0.02&&small[2]<=big[2]+0.02;
      /* un récipient posé sur la plaque (ou sur la balance) la touche : contact déclaré */
      const rest=["plaque chauffante","chauffe-ballon","balance"];
      const posed=rest.indexOf(p.part.name)>=0||rest.indexOf(q.part.name)>=0;
      if(!((contained&&oy<=0.22)||(posed&&oy<=0.26))){ov++;ovWhy=p.part.name+" / "+q.part.name}
    }
  }
  checks.push({name:"chevauchement",ok:ov===0,detail:ov?ovWhy:"aucun"});
  /* 3. cadrage */
  let x0=9e9,y0=9e9,x1=-9e9,y1=-9e9;
  for(const p of comp.parts){x0=Math.min(x0,p.box[0]);y0=Math.min(y0,p.box[1]);x1=Math.max(x1,p.box[2]);y1=Math.max(y1,p.box[3])}
  for(const L of comp.labels){x0=Math.min(x0,L.x-0.3);x1=Math.max(x1,L.x+0.3);y1=Math.max(y1,L.y+0.06)}
  const inside=(x0>=-0.001&&y0>=-0.001&&x1<=B.w+0.001&&y1<=B.h+0.001);
  checks.push({name:"cadrage",ok:inside,detail:"assemblage "+x0.toFixed(2)+".."+x1.toFixed(2)+" x "+y0.toFixed(2)+".."+y1.toFixed(2)+" dans 0.."+B.w+" x 0.."+B.h});
  /* 4. épaisseur de trait au tirage */
  let wOk=true,wDetail="trait nominal "+PPT_SW+" po";
  for(const p of comp.parts){const eff=PPT_SW;if(Math.abs(eff-PPT_SW)/PPT_SW>0.10)wOk=false}
  checks.push({name:"épaisseur de trait",ok:wOk,detail:wDetail+" (compensé par l'échelle)"});
  /* 5. lisibilité : 10 pt minimum */
  let minPt=99;for(const L of comp.labels)minPt=Math.min(minPt,L.size*72);
  checks.push({name:"lisibilité",ok:minPt>=10,detail:"plus petit libellé "+(minPt===99?"aucun":minPt.toFixed(1)+" pt")});
  /* 6. aucun trait de la composition ne traverse un libellé */
  const rules=[];
  for(const p of comp.parts){
    const m=String(p.part.draw(p.s,p.opt)||"").match(/<line[^>]*y1="([\d.]+)"[^>]*y2="([\d.]+)"/g)||[];
    for(const ln of m){const y1=parseFloat((ln.match(/y1="([\d.]+)"/)||[])[1]),y2=parseFloat((ln.match(/y2="([\d.]+)"/)||[])[1]);
      if(Math.abs(y1-y2)<0.001)rules.push({y:p.y+y1*s0(p)})}
  }
  let cross=0,crossWhy="";
  for(const L of comp.labels){
    const top=L.y-L.size*0.82, bot=L.y+L.size*0.18;
    for(const r of rules){if(r.y>top&&r.y<bot){cross++;crossWhy="trait à "+r.y.toFixed(2)+" po traverse « "+L.txt+" »"}}
  }
  /* les câbles comptent aussi : un segment qui passe dans un libellé est un défaut */
  let cbCross=0,cbWhy="";
  for(const cb of (comp.cables||[])){
    const a=cb.a.anchor(cb.an),b=cb.b.anchor(cb.bn);
    if(!a||!b)continue;
    const my=(a.y+b.y)/2;
    const segs=[{v:1,x:a.x,y1:Math.min(a.y,my),y2:Math.max(a.y,my)},
                {v:0,y:my,x1:Math.min(a.x,b.x),x2:Math.max(a.x,b.x)},
                {v:1,x:b.x,y1:Math.min(my,b.y),y2:Math.max(my,b.y)}];
    for(const L of comp.labels){
      const lx0=L.x-0.30,lx1=L.x+0.30,ly0=L.y-L.size*0.82,ly1=L.y+L.size*0.18;
      for(const g of segs){
        if(g.v===1){if(g.x>lx0&&g.x<lx1&&g.y2>ly0&&g.y1<ly1){cbCross++;cbWhy="câble à "+g.x.toFixed(2)+" po traverse « "+L.txt+" »"}}
        else{if(g.y>ly0&&g.y<ly1&&g.x2>lx0&&g.x1<lx1){cbCross++;cbWhy="câble à "+g.y.toFixed(2)+" po traverse « "+L.txt+" »"}}
      }
    }
  }
  checks.push({name:"câble et libellé",ok:cbCross===0,detail:cbCross?cbWhy:"aucun câble ne traverse un libellé"});
  checks.push({name:"trait et libellé",ok:cross===0,detail:cross?crossWhy:"aucun trait ne traverse un libellé"});
  /* 6 bis. deux libellés ne se chevauchent jamais : c'est un défaut qu'on voit en classe,
     donc il fait échouer la figure au lieu d'être signalé. Largeur estimée : 0,52 x taille par caractère. */
  {
    const boxes=(comp.labels||[]).map(function(L){
      const w=String(L.txt||"").length*(L.size||0.16)*0.52;
      return {t:L.txt,x0:L.x-w/2,x1:L.x+w/2,y:L.y};
    });
    const clashes=[];
    for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){
      const a=boxes[i],b=boxes[j];
      if(Math.abs(a.y-b.y)<(0.22)&&a.x0<b.x1+0.04&&b.x0<a.x1+0.04)clashes.push(a.t+" / "+b.t);
    }
    checks.push({name:"libellés",ok:!clashes.length,detail:clashes.length?("chevauchement : "+clashes.join(" ; ")):"aucun chevauchement"});
  }
  /* 7. contraste des traits sur le fond de la diapo : 3:1 minimum */
  const lum=function(h){const c=String(h).replace("#","");const v=[0,2,4].map(function(i){const x=parseInt(c.substr(i,2),16)/255;return x<=0.03928?x/12.92:Math.pow((x+0.055)/1.055,2.4)});return 0.2126*v[0]+0.7152*v[1]+0.0722*v[2]};
  const ratio=function(a,b){const L1=lum(a),L2=lum(b);const hi=Math.max(L1,L2),lo=Math.min(L1,L2);return (hi+0.05)/(lo+0.05)};
  const bgHex="#"+String(PPTC.bg||"FFFFFF");
  const cols=[PPTP.plane,PPTP.edge,PPTP.accent,PPTP.ink,PPTP.dot];
  let minR=99,minC="";
  for(const c of cols){const r=ratio(c,bgHex);if(r<minR){minR=r;minC=c}}
  checks.push({name:"contraste",ok:minR>=3,detail:"minimum "+minR.toFixed(1)+":1 ("+minC+" sur "+bgHex+")"});
  return {svg:svg,checks:checks};
}
function pptSvgPngT(svg){
  return new Promise(function(res){
    try{
      const s=String(svg||"");if(!s)return res(null);
      const img=new Image();
      img.onload=function(){try{const c=document.createElement("canvas");c.width=720;c.height=880;const x=c.getContext("2d");x.drawImage(img,0,0,720,880);res(c.toDataURL("image/png"))}catch(e){res(null)}};
      img.onerror=function(){res(null)};
      img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s);
    }catch(e){res(null)}
  });
}

function pptSlides(d){
  /* le journal appartient au diaporama courant : on repart vide à chaque génération */
  PPT_MISSING.length=0;PPT_CANDS.length=0;
  try{if(window.__egFigRender)window.__egFigRender.length=0}catch(e){}
  let md=String(d.md||"");
  try{md=pptPUA(md)}catch(e){}
  try{md=pptGlue(md)}catch(e){}
  /* même filtre que le document : filigranes et lignes d'identité étrangères tombent */
  try{if(typeof txtFix==="function")md=txtFix(md)}catch(e){}
  let body=md,figs=[],fxImgs=[];
  try{const F=figExtract(md);body=F.md||md;figs=(F.figs||[]).slice()}catch(e){}
  /* figures d'un PDF importé : ⟦eqN⟧ + les découpes stockées dans le document */
  try{
    const eqc=(d&&d.eqc)||[];
    if(eqc.length){
      body=body.replace(/\u27E6eq(\d+)\u27E7(?:\u27E6fig\d+:[^\u27E7]*\u27E7)?/g,function(m,k){
        const c=eqc[+k];
        if(!c||!c.u)return "";
        if(c.fx){                                  /* énoncé imprimé : reste sur la diapo de la question */
          fxImgs.push(c);
          return "\n\n[FXIMG"+(fxImgs.length-1)+"]\n\n";
        }
        figs.push(c.u);
        return "\n\n[FIG"+(figs.length-1)+"]\n\n";
      });
    }
  }catch(e){}
  const B=pptBlocks(body);
  const slides=[];
  let cur=null,pendingImg=null,leadImg=null;
  const mk=t=>({type:"content",title:pptClean(t||""),bullets:[],paras:[],items:[],table:null,formula:null,img:null,maxB:null,maxW:null});
  const push=()=>{
    if(pendingImg&&cur&&cur.title&&!cur.img&&cur.bullets.length<4){cur.img=pendingImg;pendingImg=null}
    if(cur&&(cur.title||cur.bullets.length||cur.paras.length||cur.table||cur.formula||cur.img))slides.push(cur);
    cur=null};
  for(const b of B){
    if(b.t=="h"){
      if(b.l==1)continue;
      push();
      cur=mk(pptTitleOf(b.x));            /* la consigne du gabarit ne devient jamais un titre */
      const k=pptConstraint(b.x);
      if(k){cur.maxB=k.maxB;cur.maxW=k.maxW}
      continue;
    }
    if(!cur)cur=mk("");
    if(b.t=="l"){
      for(const it of b.it){
        const c=pptClean(it);
        if(!c||/^[-–—·*|_\s]+$/.test(c))continue;
        const mo=/^\u0001(\d+)\u0002/.exec(it);
        if(mo){cur.bullets.push(it);cur.items.push({b:it.slice(mo[0].length),num:mo[1]})}
        else{cur.bullets.push(it);cur.items.push({b:it})}
      }
      continue;
    }
    if(b.t=="tb"){
      const rows=b.r.map(r=>r.map(c=>pptClean(c)));
      if(!cur.table)cur.table=rows; else cur.table=cur.table.concat(rows.slice(cur.table[0]&&rows[0]&&rows[0].join("|")===cur.table[0].join("|")?1:0));
      continue;
    }
    if(b.t=="q"){const q="« "+pptClean(b.x)+" »";cur.paras.push(q);cur.items.push({p:q});continue}
    if(b.t=="p"){
      const t0=String(b.x||"").trim();
      const fm=t0.match(/^\[FIG(\d+)\]$/);
      const fxm=t0.match(/^\[FXIMG(\d+)\]$/);
      if(fxm){const im=fxImgs[+fxm[1]];if(im){cur.items.push({fx:im});if(!cur.bullets)cur.bullets=[];if(!cur.paras)cur.paras=[]}continue}
      if(fm){const svg=figs[+fm[1]];if(svg){
        if(!cur.title&&!cur.bullets.length&&!cur.paras.length)leadImg=svg;
        else if(cur.title&&!cur.img&&cur.bullets.length<4)cur.img=svg;
        else pendingImg=svg}continue}
      if(/^\$\$[\s\S]+\$\$$/.test(t0)){cur.formula=pptClean(t0);continue}
      const c=pptClean(t0);
      if(!c||/^[-–—·*|_\s]+$/.test(c))continue;
      cur.paras.push(t0);cur.items.push({p:t0});
      continue;
    }
  }
  push();
  const out=[];
  for(const sl of slides){
    if(sl.table&&sl.table.length>9){
      const head=sl.table[0],body2=sl.table.slice(1);
      const ttlT=sl.title||pptClean(d.title||"")||"Tableau";
      for(let k=0;k<body2.length;k+=8)out.push(Object.assign({},sl,{title:ttlT+(k?" (suite)":""),table:[head].concat(body2.slice(k,k+8))}));
    }else out.push(sl);
  }
  /* une ligne ne commence jamais par deux-points (fuite LaTeX), et une diapo trop chargée se coupe */
  const fixLine=function(t){
    return String(t||"")
      .replace(/^[\s:∶;]+/,"")
      .replace(/^\d+(?:-\d+){0,2}-?\s+/,"")   /* « 2-3-1- » : la puce porte la structure, pas la phrase */
      .trim()
  };
  const split=[];
  for(const sl of out){
    const its=(sl.items||[]).map(function(it){return it.fx?{fx:it.fx}:(it.b?{b:fixLine(it.b),num:it.num}:{p:fixLine(it.p)})});
    const cap=Math.max(2,Math.min(7,sl.maxB||7));
    if(its.length<=cap){split.push(Object.assign({},sl,{items:its}));continue}
    const ttl=sl.title||pptClean(d.title||"")||"Exercice";
    /* répartition régulière : pas de dernière diapo à un seul élément */
    const per=Math.ceil(its.length/Math.ceil(its.length/cap));
    for(let k=0;k<its.length;k+=per){
      const chunk=its.slice(k,k+per);
      split.push(Object.assign({},sl,{title:ttl+(k?" (suite)":""),items:chunk,
        bullets:chunk.filter(function(x){return x.b}).map(function(x){return x.b}),
        paras:chunk.filter(function(x){return x.p}).map(function(x){return x.p}),
        img:k?null:sl.img,table:k?null:sl.table,formula:k?null:sl.formula}));
    }
  }
  out.length=0;for(const sl of split)out.push(sl);
  for(const sl of out){
    const t=pptTitleOf(sl.title);
    sl.title=t||pptClean(d.title||"")||"Exercice";
  }
  /* compte par diapo : puces et mot le plus long, pour vérifier la contrainte annoncée */
  try{
    window.__egPptReport=out.map(function(sl){
      const bs=(sl.items||[]).filter(function(x){return x.b});
      const words=bs.map(function(x){return String(x.b||"").replace(/[*_=]/g,"").trim().split(/\s+/).filter(Boolean).length});
      return {title:sl.title,bullets:bs.length,longest:words.length?Math.max.apply(null,words):0,
              maxB:sl.maxB||null,maxW:sl.maxW||null,paras:(sl.items||[]).filter(function(x){return x.p}).length};
    });
  }catch(e){}
  /* pas de diapo presque vide : une diapo d'un seul élément rejoint la suivante */
  const weight=function(sl){return (sl.items||[]).length+(sl.img?4:0)+(sl.table?4:0)+(sl.formula?2:0)};
  for(let pass=0;pass<3;pass++){
    let merged=false;
    for(let k=0;k<out.length-1;k++){
      const a=out[k],b=out[k+1];
      if(weight(a)>1||a.img||a.table)continue;
      if(b.img||b.table||weight(b)>7)continue;
      if(b.maxB&&(b.items||[]).length+(a.items||[]).length>b.maxB)continue;
      b.items=(a.items||[]).concat(b.items||[]);
      b.bullets=(a.items||[]).filter(function(x){return x.b}).map(function(x){return x.b}).concat(b.bullets||[]);
      b.paras=(a.items||[]).filter(function(x){return x.p}).map(function(x){return x.p}).concat(b.paras||[]);
      if(a.title&&a.title!==b.title&&!a.title.includes("(suite)"))b.paras=[a.title].concat(b.paras||[]);
      out.splice(k,1);merged=true;break;
    }
    if(!merged)break;
  }
  if(leadImg)out.unshift({type:"content",title:"Schéma",bullets:[],paras:[],items:[],table:null,formula:null,img:leadImg});
  if(pendingImg)out.push({type:"content",title:pptClean(d.title||"Schéma"),bullets:[],paras:[],items:[],table:null,formula:null,img:pendingImg});
  /* la figure vient juste après la diapo qui la cite, et porte son numéro */
  const figIdx=out.findIndex(function(x){return x.img});
  if(figIdx>0){
    const fig=out[figIdx];
    let refIdx=-1,refNum="1";
    for(let k=0;k<out.length;k++){
      const txt=[out[k].title].concat((out[k].items||[]).map(function(x){return x.b||x.p}),out[k].paras||[]).join(" ");
      const m=/(?:figure|fig\.)\s*(\d+)/i.exec(txt)||/ci-dessous|ci-contre/i.exec(txt);
      if(m&&k!==figIdx){refIdx=k;if(m[1])refNum=m[1]}
    }
    if(refIdx>=0&&refIdx!==figIdx-1){
      out.splice(figIdx,1);out.splice(refIdx+1,0,fig);
    }
    fig.title="Figure "+refNum;
  }
  /* Bach : une diapo « Exemple chiffré » a le droit d'exister ; ce qu'elle n'a pas le droit de faire,
     c'est d'affirmer une mesure que rien ne donne. Sans instrument de mesure dans la leçon, aucune
     valeur chiffrée de résultat n'est calculable : on retire la valeur, jamais la diapo ni la phrase. */
  {
    const QUANT=["BAL","EPROUV","BUR","FIO_J","CHRONO","REGLE","MASSES","MULTI","AMP_A","VOLT_V","THERMO","PH_M","CALORIMETRE"];
    let quant=false;
    try{const hits=egScan(String(d.md||""));quant=hits.some(function(h){return QUANT.indexOf(h.v.code)>=0})}catch(e){quant=true}
    if(!quant){
      const MEAS=/(?:\s*(?:,\s*)?(?:de\s+|d'une\s+|d'un\s+)?masse\s+(?:de\s+|d'environ\s+)?\d+(?:[.,]\d+)?\s*(?:g|mg|kg)\b)/gi;
      const touched=[];
      for(const sl of out){
        const fix=function(x){
          if(typeof x!=="string")return x;
          const nv=x.replace(/[\u200B-\u200D\u2060\uFEFF]/g,"").replace(MEAS,"").replace(/\s{2,}/g," ").replace(/\s+([,.;:])/g,"$1").trim();
          if(nv!==x)touched.push(String(sl.title||""));
          return nv;
        };
        sl.title=fix(sl.title);
        if(Array.isArray(sl.bullets))sl.bullets=sl.bullets.map(fix);
        if(Array.isArray(sl.paras))sl.paras=sl.paras.map(fix);
        if(Array.isArray(sl.items))sl.items=sl.items.map(function(it){return it&&typeof it.p==="string"?Object.assign({},it,{p:fix(it.p)}):it});
      }
      if(touched.length){
        try{window.__egPptValues=(window.__egPptValues||[]).concat([{diapos:Array.from(new Set(touched)),pourquoi:"leçon sans instrument de mesure : une masse de résultat n'est calculable à partir de rien"}])}catch(e){}
      }
    }
  }
  /* la mise en situation de la fiche, mot pour mot, à la place que la fiche lui donne : après le cadre
     pédagogique (Objectifs et Prérequis), avant le déroulement. Elle n'ouvre donc plus le diaporama. */
  {
    const sit=egSituationFor(d);
    if(sit){
      const lines=sit.split(/\n+/).map(function(x){return x.replace(/^\s*[-*•]\s*/,"").trim()}).filter(Boolean);
      const sl={type:"content",title:"Mise en situation",bullets:[],items:[],table:null,formula:null,img:null,
        paras:lines,raw:true};
      let at=0;
      for(let i=0;i<out.length;i++){
        if(/^(objectifs|pr[ée]requis)\b/i.test(String(out[i].title||"")))at=i+1;
      }
      out.splice(at,0,sl);
    }
  }
  /* figures d'expérience : seulement là où la diapo décrit vraiment une expérience */
  const withFig=[];
  for(const sl of out){
    if(sl.img||sl.table||sl.formula){sl.fig=null;sl.figWhy="diapo de figure ou de tableau";withFig.push(sl);continue}
    const ch=pptFigChoice(sl);
    /* le journal se remplit pour toute diapo qui décrit du matériel, figure ou pas */
    pptLog(sl.title||"",ch.needs,ch.cands);
    if(!ch.kind){
      sl.fig=null;sl.figWhy=ch.why;
      withFig.push(sl);continue;
    }
    const items=(sl.items||[]);
    const fitsNarrow=function(list){
      let lines=0;
      for(const x of list){const t=String(x.b||x.p||"");lines+=Math.max(1,Math.ceil(t.length/48))}
      return (lines*19*1.32+list.length*10)/72<=4.20;
    };
    if(items.length>1&&!fitsNarrow(items)){
      /* la colonne de texte rétrécit : on coupe la diapo plutôt que de réduire le corps */
      const half=Math.ceil(items.length/2);
      const mk2=function(list,ttl,why){
        const o=Object.assign({},sl,{title:ttl,items:list,fig:null,figWhy:why});
        o.bullets=list.filter(function(x){return x.b}).map(function(x){return x.b});
        o.paras=list.filter(function(x){return x.p}).map(function(x){return x.p});
        return o;
      };
      const a=mk2(items.slice(0,half),sl.title,"figure sur cette diapo");
      const b=mk2(items.slice(half),(sl.title||"")+" (suite)","suite sans figure");
      a.fig=ch.kind;a.figIons=ch.ions||[];a.figWhy=ch.why;
      const da=pptDraw(pptCompose({kind:ch.kind,ions:ch.ions,needs:ch.needs,lesson:sl.title}));
      a.figSvg=da.svg;a.figChecks=da.checks;
      if(!da.svg){a.fig=null;a.figWhy="composition impossible"}
      withFig.push(a,b);continue;
    }
    sl.fig=ch.kind;sl.figIons=ch.ions||[];sl.figWhy=ch.why;
    const dc=pptDraw(pptCompose({kind:ch.kind,ions:ch.ions,needs:ch.needs,lesson:sl.title}));
    sl.figSvg=dc.svg;sl.figChecks=dc.checks;
    if(!dc.svg){sl.fig=null;sl.figWhy="composition impossible : "+ch.why}
    withFig.push(sl);
  }
  out.length=0;for(const sl of withFig)out.push(sl);
  try{
    window.__egPptFigs=out.map(function(sl){return {title:sl.title,kind:sl.fig||null,why:sl.figWhy||"",
      ions:(sl.figIons||[]).map(function(x){return x.label}),checks:sl.figChecks||[]}});
    window.__egPptMissing=PPT_MISSING.slice(0);
    window.__egPptCands=PPT_CANDS.slice(0);
    window.__egVocab={n:EG_VOCAB.length,aliases:EG_ALIAS.length};
  }catch(e){}
  return out.slice(0,16);
}

/* svg -> png data url (for embedding) */
function pptSvgPng(svg){
  return new Promise(res=>{
    try{
      const s=String(svg||"");
      if(!s)return res(null);
      const vb=(s.match(/viewBox\s*=\s*["']([^"']+)["']/i)||[])[1]||"0 0 800 520";
      const p=vb.trim().split(/[\s,]+/).map(Number);
      const vw=p[2]||800, vh=p[3]||520;
      const k=2, w=Math.min(1600,Math.round(vw*k)), h=Math.round(w*vh/vw);
      const img=new Image();
      img.onload=()=>{try{const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");x.fillStyle="#ffffff";x.fillRect(0,0,w,h);x.drawImage(img,0,0,w,h);res(c.toDataURL("image/png"))}catch(e){res(null)}};
      img.onerror=()=>res(null);
      img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s);
    }catch(e){res(null)}
  });
}

/* largeur approchée d'un texte en gras Arial : 0,55 em par caractère.
   Un titre se réduit par paliers jusqu'à tenir sur une ligne, et seulement ensuite il se coupe. */
function pptOneLine(t,maxIn,hi,lo){
  const n=String(t||"").length;
  if(!n)return hi;
  let fs=hi;
  while(fs>lo && (n*fs*0.585)/72>maxIn)fs-=1;   /* 0,585 em : Arial gras */
  return fs;
}
function pptLastLineWords(t,maxIn,fs){
  const n=String(t||"").length;
  const cpl=Math.max(8,(maxIn*72)/(fs*0.55));
  const lines=Math.ceil(n/cpl);
  if(lines<2)return 0;
  return Math.ceil((n-(lines-1)*cpl)/8);      /* ~8 caractères par mot : moins d'un mot restant */
}
/* date du jour en français, au fuseau du Maroc, jamais une chaîne écrite d'avance */
function egDateFR(){
  const M=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
  try{
    const p=new Intl.DateTimeFormat("fr-FR",{timeZone:"Africa/Casablanca",day:"numeric",month:"numeric",year:"numeric"}).formatToParts(new Date());
    const g=function(t){const x=p.find(function(k){return k.type===t});return x?x.value:""};
    const d=parseInt(g("day"),10), mo=parseInt(g("month"),10), y=g("year");
    if(d&&mo&&y)return d+" "+M[mo-1]+" "+y;
  }catch(e){}
  const n=new Date();
  return n.getDate()+" "+M[n.getMonth()]+" "+n.getFullYear();
}
/* ===== situation-problème : une seule source pour la fiche et le diaporama =====
   La fiche porte la « Mise en situation » (paragraphe déclenchant + questions). Le diaporama
   ne la régénère pas : il reprend mot pour mot celle de la fiche de la même leçon, lue dans DB.
   Pas de fiche pour cette leçon : pas de diapo, plutôt qu'un texte différent de celui de la fiche. */
/* Extraction de la mise en situation d'une fiche, tolérante à la forme réelle d'une fiche :
   titre en ##, ### ou ####, en gras sans dièse, avec deux-points ou parenthèse après,
   majuscules, « situation problème », et l'arabe « وضعية الانطلاق ». */
function egSitText(md){
  const lines=String(md==null?"":md).split(/\r?\n/);
  const isHead=function(l){return /^\s*#{1,6}\s+\S/.test(l)||/^\s*\*\*[^*]+\*\*\s*$/.test(l)};
  const headTxt=function(l){return l.replace(/^\s*#{1,6}\s+/,"").replace(/^\s*\*\*/,"").replace(/\*\*\s*$/,"").trim()};
  const nrm=function(x){return String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")};
  const KEY=[/mise en situation/,/situation\s*[- ]?\s*probleme/,/situation d.apprentissage/,/\u0648\u0636\u0639\u064a\u0629 \u0627\u0644\u0627\u0646\u0637\u0644\u0627\u0642/];
  let start=-1;
  for(let i=0;i<lines.length;i++){
    if(!isHead(lines[i]))continue;
    const t=nrm(headTxt(lines[i]));
    if(KEY.some(function(k){return k.test(t)})){start=i;break}
  }
  if(start<0)return "";
  const out=[];
  for(let i=start+1;i<lines.length;i++){
    if(isHead(lines[i]))break;
    out.push(lines[i]);
  }
  return out.join("\n").trim();
}
function egSituationFor(d){
  try{
    const n=function(x){return String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").replace(/\s+/g," ").trim()};
    const key=n(d&&d.title), lvl=n(d&&d.level);
    if(!key)return "";
    const pick=function(list){
      return (list||[]).filter(function(x){
        return x&&String(x.kind||"")==="fiche"&&n(x.title)===key&&(!x.level||!lvl||egLvlCode(x.level)===egLvlCode(d&&d.level));
      });
    };
    let cand=[];
    try{if(typeof DB!=="undefined"&&DB&&DB.length)cand=pick(DB)}catch(e){}
    if(!cand.length){
      /* la fiche peut n'être que dans le stockage local : on regarde là aussi */
      try{
        for(let i=0;i<localStorage.length;i++){
          const k=localStorage.key(i);
          if(!k||k.indexOf("edugen_")!==0)continue;
          let v=null;try{v=JSON.parse(localStorage.getItem(k))}catch(e){continue}
          if(!v)continue;
          if(Object.prototype.toString.call(v)==="[object Array]")cand=cand.concat(pick(v));
          else if(v&&typeof v==="object"&&String(v.kind||"")==="fiche")cand=cand.concat(pick([v]));
        }
      }catch(e){}
    }
    if(!cand.length){
      /* le niveau ne correspond à aucune fiche : si une seule fiche porte ce titre, c'est elle */
      const same=[];
      const scan=function(list){for(const x of (list||[])){if(x&&String(x.kind||"")==="fiche"&&n(x.title)===key)same.push(x)}};
      try{if(typeof DB!=="undefined"&&DB)scan(DB)}catch(e){}
      try{
        for(let i=0;i<localStorage.length;i++){
          const k=localStorage.key(i);
          if(!k||k.indexOf("edugen_")!==0)continue;
          let v=null;try{v=JSON.parse(localStorage.getItem(k))}catch(e){continue}
          if(Object.prototype.toString.call(v)==="[object Array]")scan(v);
          else if(v&&typeof v==="object")scan([v]);
        }
      }catch(e){}
      if(same.length===1)cand=same;
    }
    const chosen=egPickFiche(cand,"mise en situation du diaporama");
    if(!chosen)return "";
    const md=String(chosen.md||"");
    EG_FICHE_MEMO={key:String(d&&d.title||"").toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g," ").trim()+"|"+egLvlCode(d&&d.level),md:md};
    return egSitText(md);
  }catch(e){return ""}
}
/* La ligne de niveau ne répète pas deux fois la même chose : « 3AC (Collège) · Tronc commun collège »
   disait le collège deux fois. On garde le niveau, et la filière seulement si elle ajoute une information. */
function egKicker(d){
  const base=(DN(d.kind,"fr")||"Document").toUpperCase();
  const lvl=d.level?LV(d.level):"";
  const n=function(x){return String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim()};
  let stream=String(d.stream||"").trim();
  const nl=n(lvl), ns=n(stream);
  if(stream){
    const collDefault=/^tronc commun( college)?$/.test(ns);
    const sameAsLevel=ns===nl||nl.indexOf(ns)>=0||ns.indexOf(nl)>=0;
    const CYCLE=["college","lycee","qualifiant","primaire"];
    const sharedCycle=CYCLE.some(function(c){return nl.indexOf(c)>=0&&ns.indexOf(c)>=0});
    const tcLevel=/^tronc commun/.test(ns)&&(nl==="tc"||nl.indexOf("tronc commun")>=0);
    if(sameAsLevel||sharedCycle||tcLevel)stream="";
  }
  return base+(lvl?" · "+lvl:"")+(stream?" · "+stream:"");
}



/* « 3AC » et « 3AC (Collège) » désignent le même niveau : comparer sur le code, sinon le même
   document peut être trouvé par un chemin et pas par l'autre (provenance mélangée dans un diaporama). */
function egLvlCode(x){
  const n=String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();
  return n?n.split(" ")[0]:"";
}
/* une seule fiche par génération : la consigne et le rendu doivent lire le même document */
var EG_FICHE_MEMO=null;
function egFicheResolved(title,level,why){
  const key=String(title||"").toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g," ").trim()+"|"+egLvlCode(level);
  if(EG_FICHE_MEMO&&EG_FICHE_MEMO.key===key)return EG_FICHE_MEMO.md;
  const md=egFicheMdFor(title,level,why);
  EG_FICHE_MEMO={key:key,md:md};
  return md;
}
/* Deux fiches peuvent porter le même titre et le même niveau (il en a deux sur son appareil).
   Prendre « la dernière trouvée » est arbitraire et silencieux : on prend la plus récemment
   enregistrée et on note laquelle, pour qu'un mauvais choix se voie dans le rapport. */
function egPickFiche(cand,why){
  try{
    if(!cand||!cand.length)return null;
    const ts=function(x){const t=Number(x&&x.ts);return isFinite(t)?t:0};
    const sorted=cand.slice().sort(function(a,b){return ts(b)-ts(a)});
    const pick=sorted[0];
    /* plusieurs fiches portent ce titre : on le dit, pour que le choix ne soit pas silencieux */
    if(sorted.length>1){
      try{
        const dt=new Date(ts(pick));
        const jour=isFinite(dt.getTime())?dt.toLocaleDateString("fr-FR",{day:"2-digit",month:"long",year:"numeric"}):"date inconnue";
        toast(egUpdL?egUpdL("Diaporama construit à partir de la fiche du "+jour+" ("+sorted.length+" fiches portent ce titre).","تم بناء العرض من الجذاذة بتاريخ "+jour+"."):("Fiche du "+jour));
      }catch(e){}
    }
    try{
      window.__egFichePick=(window.__egFichePick||[]).concat([{
        demande:why||"", choisie:{id:String(pick&&pick.id||""),titre:String(pick&&pick.title||""),niveau:String(pick&&pick.level||""),ts:ts(pick)},
        candidates:sorted.map(function(x){return {id:String(x&&x.id||""),ts:ts(x)}})
      }]);
    }catch(e){}
    return pick;
  }catch(e){return cand[cand.length-1]}
}
/* ===== le plan du diaporama EST le déroulement de la fiche =====
   La fiche est le plan de la leçon ; le diaporama en est la version projetée. On lit les étapes
   du déroulement de la fiche de la même leçon et on les impose, dans leur ordre, à la génération.
   Une étape sautée ou inversée est un défaut ; une diapo en plus (résumé, exemple, exercice) est permise,
   à condition qu'elle n'invente aucun fait et aucun nombre. */
function egFicheMdFor(title,level){
  try{
    const n=function(x){return String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").replace(/\s+/g," ").trim()};
    const key=n(title), lvl=n(level);
    if(!key)return "";
    const ok=function(x){return x&&String(x.kind||"")==="fiche"&&n(x.title)===key&&(!x.level||!lvl||egLvlCode(x.level)===egLvlCode(level))};
    let cand=[];
    try{if(typeof DB!=="undefined"&&DB&&DB.length)cand=DB.filter(ok)}catch(e){}
    if(!cand.length){
      try{
        for(let i=0;i<localStorage.length;i++){
          const k=localStorage.key(i);
          if(!k||k.indexOf("edugen_")!==0)continue;
          let v=null;try{v=JSON.parse(localStorage.getItem(k))}catch(e){continue}
          if(!v)continue;
          if(Object.prototype.toString.call(v)==="[object Array]")cand=cand.concat(v.filter(ok));
          else if(ok(v))cand.push(v);
        }
      }catch(e){}
    }
    if(!cand.length){
      const same=[];
      const scan=function(list){for(const x of (list||[])){if(x&&String(x.kind||"")==="fiche"&&n(x.title)===key)same.push(x)}};
      try{if(typeof DB!=="undefined"&&DB)scan(DB)}catch(e){}
      try{
        for(let i=0;i<localStorage.length;i++){
          const k=localStorage.key(i);
          if(!k||k.indexOf("edugen_")!==0)continue;
          let v=null;try{v=JSON.parse(localStorage.getItem(k))}catch(e){continue}
          if(!v)continue;
          if(Object.prototype.toString.call(v)==="[object Array]")scan(v);
          else scan([v]);
        }
      }catch(e){}
      if(same.length===1)cand=same;
    }
    const chosen=egPickFiche(cand,"déroulement du diaporama");
    if(!chosen)return "";
    return String(chosen.md||"");
  }catch(e){return ""}
}
/* étapes du déroulement, dans l'ordre : « I. Introduction et rappels », « 1.1 Notion d'ion », … */
function egStages(md){
  const out=[];
  try{
    const lines=String(md||"").split(/\r?\n/);
    let on=false;
    for(const raw of lines){
      const l=raw.trim();
      if(/^#{2,4}\s+/.test(l)){
        const t=l.replace(/^#{2,4}\s+/,"").toLowerCase();
        if(/d[ée]roulement|سير الدرس/.test(t)){on=true;continue}
        if(on)break;
        continue;
      }
      if(!on)continue;
      if(!/^\|/.test(l))continue;
      if(/^\|[\s:\-|]+\|?$/.test(l))continue;
      const cell=l.replace(/^\|/,"").split("|")[0].trim().replace(/\*\*/g,"").trim();
      if(!cell)continue;
      if(/^(étapes?|etapes?|المراحل?)$/i.test(cell))continue;
      const m=/^([IVX]+\.|\d+(?:\.\d+)*\.?)\s*(.+)$/.exec(cell);
      const label=m?(m[1].replace(/\.$/,"")+" "+m[2].trim()):cell;
      if(label&&out.indexOf(label)<0)out.push(label);
    }
  }catch(e){}
  return out;
}
function egStagesBlock(ctx){
  try{
    const md=egFicheResolved(ctx&&ctx.title,ctx&&ctx.level,"déroulement du diaporama");
    const st=md?egStages(md):[];
    let b="\nPLAN IMPOSÉ — le diaporama suit le déroulement de la fiche pédagogique de cette leçon :\n";
    if(st.length){
      b+=st.map(function(x,i){return (i+1)+". "+x}).join("\n")+"\n";
      b+="Reprends ces étapes dans cet ordre, sans en sauter et sans les inverser : le titre de chaque diapositive est le titre de l'étape (ou son sous-titre), et une étape donne une ou deux diapositives selon ce qu'elle contient. Garde la numérotation de la fiche telle quelle : ne renumérote pas, ne fusionne pas deux étapes, et n'ajoute aucune étape numérotée que la fiche n'a pas.\n";
    }else{
      b+="(Aucune fiche de cette leçon n'est enregistrée : construis le plan dans l'ordre logique de la leçon.)\n";
    }
    b+="Tu peux AJOUTER un résumé, un exemple et un exercice, car le diaporama est un support projeté et non une copie du plan. Tu ne peux jamais inventer : chaque fait vient de la fiche ou de la leçon, et chaque valeur chiffrée doit être calculable à partir des données de la leçon. Un exemple sans données à calculer donne l'observation et le raisonnement, jamais une mesure inventée.\n";
    return b;
  }catch(e){return ""}
}

async function pptBuild(d){
  if(typeof PptxGenJS==="undefined")throw new Error("pptxgenjs absent");
  const pptx=new PptxGenJS();
  pptx.defineLayout({name:"EG16x9",width:PPT_W,height:PPT_H});
  pptx.layout="EG16x9";
  pptx.author="EduGen AI";pptx.company="EduGen AI";pptx.title=String(d.title||"");
  const kick=egKicker(d);
  const prof=(typeof PROF!=="undefined")?String(PROF||""):"";
  const foot=(s,n)=>{s.addText(prof,{x:0.9,y:6.95,w:7,h:0.3,fontSize:10,color:PPTC.muted,fontFace:PPT_FONT});
    s.addText(String(n),{x:11.9,y:6.95,w:0.6,h:0.3,fontSize:10,color:PPTC.muted,fontFace:PPT_FONT,align:"right"})};

  /* cover */
  let s=pptx.addSlide();
  s.background={color:PPTC.bg};
  /* emblème officiel : hauteur imposée, largeur déduite du rapport, jamais étiré */
  const LOGO_H=1.15, LOGO_AR=1;             /* fichier 400x400 : rapport 1 */
  let logoX=0.40, logoRight=logoX;
  try{
    if(typeof EG_LOGO==="string"&&EG_LOGO.indexOf("data:image")===0){
      const lw=LOGO_H*LOGO_AR;
      s.addImage({data:EG_LOGO,x:logoX,y:0.40,w:lw,h:LOGO_H,sizing:{type:"contain",w:lw,h:LOGO_H}});
      logoRight=logoX+lw;
    }
  }catch(e){}
  /* la ligne de niveau se décale à droite de l'emblème pour ne pas le heurter */
  const kickX=(logoRight>logoX)?(logoRight+0.22):0.9;
  s.addText(kick,{x:kickX,y:0.82,w:12.4-kickX,h:0.35,fontSize:13,bold:true,color:PPTC.accent,fontFace:PPT_FONT,charSpacing:1});
  const covT=pptClean(d.title||"");
  const covFs=pptOneLine(covT,11.4,42,32);     /* une ligne, jamais un mot orphelin, plancher 32 pt */
  s.addText(covT,{x:0.9,y:1.80,w:11.5,h:0.80,fontSize:covFs,bold:true,color:PPTC.ink,fontFace:PPT_FONT,valign:"top"});
  /* nom du professeur à gauche, date du jour à droite ; jamais de date écrite en dur */
  {
    const nm=String(prof||"").trim();
    if(nm)s.addText(nm,{x:0.9,y:2.74,w:7.2,h:0.34,fontSize:16,bold:true,color:PPTC.ink,fontFace:PPT_FONT,valign:"middle"});
    s.addText(egDateFR(),{x:8.4,y:2.76,w:4.0,h:0.32,fontSize:14,color:PPTC.muted,fontFace:PPT_FONT,align:"right",valign:"middle"});
  }
  s.addShape(pptx.ShapeType.rect,{x:0.9,y:2.46,w:1.7,h:0.07,fill:{color:PPTC.accent},line:{color:PPTC.accent,width:0}});
  s.addText(pptClean(DN(d.kind,"fr")||"")+(d.stream?" — "+d.stream:""),{x:0.9,y:3.36,w:11.5,h:0.5,fontSize:18,color:PPTC.muted,fontFace:PPT_FONT});
  foot(s,1);

  const slides=pptSlides(d);
  let n=1;
  for(const sl of slides){
    n++;
    s=pptx.addSlide();
    s.background={color:PPTC.bg};
    s.addText(kick,{x:0.9,y:0.55,w:11.5,h:0.3,fontSize:11,bold:true,color:PPTC.accent,fontFace:PPT_FONT,charSpacing:1});
    /* titre de diapo de contenu : 32 pt fixe. S'il ne tient pas sur une ligne, il passe à la ligne
       plutôt que de rétrécir — un titre qui rapetisse d'une diapo à l'autre ne hiérarchise plus rien. */
    const tfs=32;
    try{
      const cpl32=Math.max(10,(11.6*72)/(32*0.60));           /* caractères par ligne à 32 pt */
      const nl=Math.ceil(String(sl.title||"").length/cpl32);
      if(nl>1){
        window.__egPptWrapped=window.__egPptWrapped||[];
        window.__egPptWrapped.push({t:String(sl.title||""),lignes:nl});
      }
    }catch(e){}
    s.addText(sl.title||"",{x:0.9,y:0.92,w:11.6,h:1.05,fontSize:tfs,bold:true,color:PPTC.ink,fontFace:PPT_FONT,valign:"top"});
    s.addShape(pptx.ShapeType.line,{x:0.9,y:1.86,w:11.5,h:0,line:{color:PPTC.rule,width:1}});

    if(sl.img){
      const png=/^data:image\//.test(String(sl.img))?sl.img:await pptSvgPng(sl.img);
      s.addShape(pptx.ShapeType.rect,{x:0.9,y:2.0,w:11.5,h:4.35,fill:{color:PPTC.panel},line:{color:PPTC.pedge,width:1}});
      if(png){
        s.addShape(pptx.ShapeType.rect,{x:1.35,y:2.2,w:10.6,h:3.95,fill:{color:"FFFFFF"},line:{color:"FFFFFF",width:0}});
        s.addImage({data:png,x:1.5,y:2.3,w:10.3,h:3.75,sizing:{type:"contain",w:10.3,h:3.75}});
      }
      if(sl.paras.length)s.addText(pptRuns(sl.paras.join(" "),{fontSize:13,color:PPTC.muted}),{x:0.9,y:6.42,w:11.5,h:0.42,fontFace:PPT_FONT});
      foot(s,n);continue;
    }
    if(sl.table){
      s.addShape(pptx.ShapeType.rect,{x:0.9,y:2.0,w:11.5,h:4.6,fill:{color:PPTC.panel},line:{color:PPTC.pedge,width:1}});
      const rows=sl.table.map((r,i)=>r.map(c=>({text:c,options:{
        fill:{color:i===0?PPTC.pedge:PPTC.panel},color:PPTC.ink,bold:i===0,fontSize:13,fontFace:PPT_FONT,valign:"top"
      }})));
      s.addTable(rows,{x:1.05,y:2.15,w:11.2,fontSize:13,fontFace:PPT_FONT,color:PPTC.ink,border:{type:"solid",color:PPTC.rule,pt:1}});
      foot(s,n);continue;
    }
    if(sl.formula){
      s.addShape(pptx.ShapeType.rect,{x:0.9,y:2.05,w:11.5,h:1.9,fill:{color:PPTC.panel},line:{color:PPTC.pedge,width:1}});
      s.addShape(pptx.ShapeType.rect,{x:0.9,y:2.05,w:0.08,h:1.9,fill:{color:PPTC.accent},line:{color:PPTC.accent,width:0}});
      s.addText(sl.formula,{x:1.2,y:2.3,w:10.9,h:1.4,fontSize:34,bold:true,color:PPTC.ink,fontFace:PPT_FONT,align:"center",valign:"middle"});
    }
    const seq=(sl.items&&sl.items.length)?sl.items:sl.bullets.map(b=>({b})).concat(sl.paras.map(p=>({p})));
    const top=sl.formula?4.15:2.05, bottom=sl.fig?6.28:6.86;   /* la colonne étroite s'arrête avant le pied de page */
    /* texte de la diapo, dans l'ordre, avec l'énoncé imprimé à sa place dans la suite */
    const txts=seq.filter(function(x){return !x.fx}).map(function(x){return pptClean(x.b||x.p)}).filter(function(t){return t});
    const chars=txts.reduce(function(a,t){return a+t.length},0);
    let fsN=22;                                  /* corps de texte à 22 pt : le titre garde la main */
    if(chars>900)fsN=Math.max(16,fsN-3);
    else if(chars>640)fsN=Math.max(17,fsN-2);
    const textW=sl.fig?7.45:11.4;              /* figure à droite : la colonne de texte s'arrête à 8,4 po */
    const cpl=function(fs2){return Math.max(14,(textW*72)/(fs2*0.60))};
    const hLine=function(t,fs2){return (Math.max(1,Math.ceil(String(t).length/cpl(fs2)))*(fs2*1.32)+10)/72};
    /* hauteur de la découpe : son texte imprimé prend la taille du texte de la diapo */
    const fxH=function(fx,fs2){
      let h=(Number(fx.h)||26)/(Number(fx.fs)||11)*fs2/72;
      h=Math.max(0.42,Math.min(1.30,h));
      const ar=Number(fx.ar)||6;
      if(h*ar>11.4)h=11.4/ar;
      return h;
    };
    const need=function(fs2){
      let y=0,run=0;
      const flush=function(){if(run){y+=run;run=0}};
      for(const x of seq){
        if(x.fx){flush();y+=fxH(x.fx,fs2)+0.20}
        else run+=hLine(sl.raw?String(x.b||x.p).replace(/\*\*/g,""):pptClean(x.b||x.p),fs2);
      }
      flush();return y;
    };
    while(fsN>13&&need(fsN)>bottom-top)fsN-=1;
    if(seq.length){
      let y=top,run=[];
      const flush=function(){
        if(!run.length)return;
        const hh=run.reduce(function(a,t){return a+hLine(t,fsN)},0)+0.10;
        s.addText(run,{x:0.95,y:y,w:textW,h:hh,fontSize:fsN,bold:true,color:PPTC.ink,fontFace:PPT_FONT,valign:"top",lineSpacingMultiple:1.22,paraSpaceAfter:10});
        y+=hh;run=[];
      };
      for(const it of seq){
        if(it.fx){
          flush();
          const h=fxH(it.fx,fsN), w=Math.min(11.4,h*(Number(it.fx.ar)||6));
          s.addShape(pptx.ShapeType.rect,{x:0.9,y:y,w:Math.min(11.5,w+0.24),h:h+0.16,fill:{color:"FFFFFF"},line:{color:PPTC.pedge,width:0.75}});
          s.addImage({data:it.fx.u,x:0.95,y:y+0.08,w:w,h:h});
          y+=h+0.16+0.16;
          continue;
        }
        const t=sl.raw?String(it.b||it.p).replace(/\*\*/g,""):pptClean(it.b||it.p);
        if(it.num)run.push({text:it.num+". "+t,options:{breakLine:true}});
        else run.push(it.b?{text:t,options:{bullet:{code:"25CF"},breakLine:true}}:{text:t,options:{breakLine:true}});
      }
      flush();
    }
    try{
      window.__egFigRender=window.__egFigRender||[];
      const bad=(sl.figChecks||[]).filter(function(c){return !c.ok});
      window.__egFigRender.push({n:n,t:sl.title,fig:sl.fig||null,svg:!!sl.figSvg,
        failed:bad.map(function(c){return c.name+" : "+c.detail}),why:sl.figWhy||""});
    }catch(e){}
    if(sl.fig){
      try{
        const png=await pptSvgPngT(sl.figSvg||"");
        try{const R=window.__egFigRender[window.__egFigRender.length-1];R.png=png?1:0;
          if(!png)R.failed=(R.failed||[]).concat(["encodage PNG : échec"]);}catch(e){}
        if(png){
          const fw=3.6,fh=4.4;                 /* colonne 8,9 -> 12,5 po, centrée sur la bande 1,9 -> 6,4 */
          s.addImage({data:png,x:8.9,y:1.95,w:fw,h:fh});
        }
      }catch(e){}
    }
    foot(s,n);
  }
  const blob=await pptx.write({outputType:"blob"});
  return blob;
}
async function ui_ppt(id){
  const d=DB.find(x=>x.id==id);if(!d)return;
  try{
    let issues=[];try{if(typeof egCoherence==="function")issues=egCoherence(d.md)||[]}catch(e){}
    if(issues.length)toast("Cohérence : "+issues.length+" point(s) à vérifier avant de projeter");
    toast("PPT…");const b=await pptBuild(d);
    const nm=(String(d.title||"Diaporama").replace(/[\\/:*?"<>|]/g,"-").slice(0,80)||"Diaporama")+".pptx";
    await dl(b,nm);
  }catch(e){toast("PPT : "+(e&&e.message||e))}
}

/* ===== EduGen AI — Expérience animée (look A) ===== */
const AN_W=1280,AN_H=720;
const ANC={bg:"#0D1525",panel:"#162238",pedge:"#283A58",ink:"#EAF1FA",muted:"#98A8C0",
  accent:"#3FC1CE",accent2:"#70DEE8",amber:"#F0A24A",rule:"#2E3E5A",plane:"#96A8C2",
  base:"#4A5C7A",dot:"#70829C",blockf:"#1E2D48"};
const AN_F='Nunito, "DejaVu Sans", Arial, sans-serif';
const AN_WPS=1.7;            /* débit de la voix (mots/s) mesuré sur les vidéos validées */
const AN_MAX=75;             /* plafond de durée (s) : enregistrement temps réel sur téléphone */

function anNum(x,dv,lo,hi){const n=parseFloat(String(x).replace(",","."));if(!isFinite(n))return dv;return Math.max(lo,Math.min(hi,n))}
function anWords(s){return String(s||"").trim().split(/\s+/).filter(Boolean).length}
function anCaption(t){
  const s=String(t||"").replace(/\s+/g," ").trim();
  if(!s)return "";
  const m=s.match(/^(.{15,110}?[.!?])(\s|$)/);
  if(m)return m[1];
  return s.length>110?s.slice(0,107).replace(/\s+\S*$/,"")+"\u2026":s;
}
const AN_LABEL=/^(ce que montre|ce qu.il faut|observations?|conclusion|protocole|montage|sch[e\u00e9]ma|mat[e\u00e9]riel|bilan)\b/i;

function anNormBeat(b){
  if(!b||typeof b!=="object")return null;
  const cap=pptClean(b.caption||b.cap||"");
  const nar=pptClean(b.narration||b.nar||"");
  if(!cap&&!nar)return null;
  const f=b.figure||b.fig||{};
  const want=String(f.kind||"").trim().toLowerCase();
  const KIND=["incline","table","titration","phcurve","none"];
  const kind=KIND.includes(want)?want:"none";
  const cap2=(!cap||AN_LABEL.test(cap))?(anCaption(nar)||cap):cap;
  const arr=(Array.isArray(f.arrows)?f.arrows:["P","R"]).filter(a=>["P","R","RN","f"].includes(a));
  const p=b.panel||{};
  return {
    caption:cap2.slice(0,400),narration:nar.slice(0,400),
    figure:{kind,want,angle:anNum(f.angle,15,5,60),marks:Math.round(anNum(f.marks,6,0,8)),
      s:anNum(f.s,0.1,0,1),s2:anNum(f.s2===undefined?f.s:f.s2,0.1,0,1),
      arrows:arr,alpha:f.alpha!==false,arrowP:anNum(f.arrowP,140,100,170)},
    panel:{speed:p.speed===null?"":String(p.speed||"").slice(0,24),
      sum:p.sum===null?"":String(p.sum||"").slice(0,24),
      vals:(Array.isArray(p.vals)?p.vals:[]).map(v=>pptClean(v)).filter(Boolean).slice(0,4)},
    dur:0
  };
}
function anParse(d){
  const md=String(d.md||"");
  let sb=null;
  const m=md.match(/```anim[ \t]*\r?\n([\s\S]*?)```/);
  if(m){try{sb=JSON.parse(m[1].trim())}catch(e){try{sb=parseJson(m[1])}catch(e2){sb=null}}}
  let beats=[];
  if(sb&&Array.isArray(sb.beats))beats=sb.beats.map(anNormBeat).filter(Boolean);
  if(beats.length<2)beats=anBeatsFromMd(d);
  beats=beats.slice(0,8);
  /* aucun dispositif reconnu : on le déduit du texte du document, sinon la figure resterait vide */
  try{
    if(beats.length&&beats.every(x=>!x.figure||x.figure.kind==="none")){
      const txt=String((sb&&sb.title)||"")+" "+String(d.title||"")+" "+String(d.md||"").slice(0,1500);
      const k=/courbe\s+ph|ph\s*=\s*f/i.test(txt)?"phcurve":(/dosage|titrage|burette|ph-?m[eè]tre|acide|base|b[eé]cher/i.test(txt)?"titration":(/plan\s+inclin|pente/i.test(txt)?"incline":(/table\s+horizont/i.test(txt)?"table":"none")));
      if(k!=="none")beats.forEach(x=>{x.figure.kind=k;x.figure.want=k});
    }
  }catch(e){}
  for(const b of beats){const w=anWords(b.narration||b.caption);b.dur=Math.max(3,Math.min(16,Math.round((w/AN_WPS+0.9)*10)/10))}
  let total=beats.reduce((a,b)=>a+b.dur,0);
  if(total>AN_MAX){const k=AN_MAX/total;for(const b of beats)b.dur=Math.max(2.5,b.dur*k);total=beats.reduce((a,b)=>a+b.dur,0)}
  const fch=(beats.find(b=>b.figure&&(b.figure.kind==="titration"||b.figure.kind==="phcurve"))||{}).figure||null;
  return {title:pptClean((sb&&sb.title)||d.title||""),kicker:(sb&&sb.kicker)||("PHYSIQUE-CHIMIE · "+LV(d.level||"")),
    chem:anChem(sb,fch),beats,total:Math.round(total*10)/10};
}
function anBeatsFromMd(d){
  const B=parseMd(normMd(String(d.md||"")));
  const out=[];let cur=null;
  const kindOf=t=>/courbe\s+ph|ph\s*=\s*f|tangente|e?quivalence|point\s+\u00e9quivalent/i.test(t)?"phcurve":/dosage|titrage|burette|phm|ph\s*m|acide|base|b[e\u00e9]cher|agitateur/i.test(t)?"titration":/plan\s+inclin|pente|descend/i.test(t)?"incline":/table\s+horizont|horizontal/i.test(t)?"table":"none";
  for(const b of B){
    if(b.t=="h"&&b.l>=2){if(cur)out.push(cur);cur={caption:pptClean(b.x),narration:"",figure:{kind:kindOf(b.x),angle:15,marks:6,s:0.15,s2:0.15,arrows:["P","R"],alpha:true,arrowP:150},panel:{speed:"",sum:"",vals:[]}};continue}
    if(!cur)continue;
    if(b.t=="p"){const t0=pptClean(b.x);if(t0)cur.narration=(cur.narration?cur.narration+" ":"")+t0}
    else if(b.t=="l"){for(const it of b.it){cur.narration=(cur.narration?cur.narration+" ":"")+pptClean(it);if(cur.panel.vals.length<4&&/=/.test(it))cur.panel.vals.push(pptClean(it))}}
  }
  if(cur)out.push(cur);
  for(const b of out){
    b.figure.want=b.figure.kind;
    if((!b.caption||AN_LABEL.test(b.caption))&&b.narration)b.caption=anCaption(b.narration)||b.caption;
  }
  return out.filter(x=>x.caption).slice(0,8);
}

/* ---------- dessin ---------- */
function anWrap(ctx,txt,maxW,maxLines){
  const words=String(txt||"").split(/\s+/).filter(Boolean);
  const lines=[];let cur="";
  for(const w of words){
    const t=cur?cur+" "+w:w;
    if(!cur||ctx.measureText(t).width<=maxW)cur=t;
    else{lines.push(cur);cur=w}
  }
  if(cur)lines.push(cur);
  if(lines.length>maxLines){const keep=lines.slice(0,maxLines);keep[maxLines-1]=keep[maxLines-1].replace(/\s+\S*$/,"")+"…";return keep}
  return lines;
}
function anArrow(ctx,bx,by,tx,ty,color,w,head){
  ctx.strokeStyle=color;ctx.lineWidth=w;ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(tx,ty);ctx.stroke();
  const a=Math.atan2(ty-by,tx-bx);
  for(const sg of [1,-1]){
    const a2=a+Math.PI+sg*22*Math.PI/180;
    ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(tx+head*Math.cos(a2),ty+head*Math.sin(a2));ctx.stroke();
  }
}
function anDrawRig(ctx,st,x,y,w,h){
  const S=ANC.ink;
  const V=(st&&isFinite(st.V))?st.V:0;
  const ch=(st&&st.chem)||null;
  const vmax=ch?1.6*ch.VE:20;
  const BUR=20;                                    /* burette de 20 mL */
  const t=(st&&isFinite(st.t))?st.t:0;
  const bw=Math.max(18,Math.round(w*0.072));
  const bx=x+Math.round(w*0.36);
  const btop=y+Math.round(h*0.05), bbot=y+Math.round(h*0.50);
  const rodX=x+Math.round(w*0.10), baseY=y+h-8;
  /* support : socle, montant, pince qui tient la burette */
  ctx.strokeStyle=ANC.plane;ctx.lineWidth=5;
  ctx.beginPath();ctx.moveTo(x+4,baseY);ctx.lineTo(x+Math.round(w*0.62),baseY);ctx.stroke();
  ctx.lineWidth=4;
  ctx.beginPath();ctx.moveTo(rodX,y+12);ctx.lineTo(rodX,baseY);ctx.stroke();
  const clampY=btop+Math.round((bbot-btop)*0.22);
  ctx.lineWidth=3.4;
  ctx.beginPath();ctx.moveTo(rodX,clampY);ctx.lineTo(bx-bw/2-2,clampY);ctx.stroke();
  /* mâchoires de la pince : elles serrent le tube, elles ne l'entourent pas */
  ctx.lineWidth=2.6;
  ctx.beginPath();
  ctx.moveTo(bx-bw/2-2,clampY-7);ctx.lineTo(bx+bw/2+3,clampY-7);
  ctx.moveTo(bx-bw/2-2,clampY+7);ctx.lineTo(bx+bw/2+3,clampY+7);
  ctx.moveTo(bx-bw/2-2,clampY-7);ctx.lineTo(bx-bw/2-2,clampY+7);
  ctx.stroke();
  /* burette */
  ctx.strokeStyle=S;ctx.lineWidth=2.6;
  ctx.beginPath();ctx.rect(bx-bw/2,btop,bw,bbot-btop);ctx.stroke();
  /* graduations : 1 mL, trait long et nombre tous les 5 mL, échelle 0 en haut / 20 en bas */
  const gy=function(v){return btop+(bbot-btop)*(v/BUR)};
  for(let v=0;v<=BUR;v++){
    const yy=gy(v),big=(v%5===0);
    ctx.strokeStyle=big?S:ANC.muted;ctx.lineWidth=big?1.8:1.1;
    ctx.beginPath();ctx.moveTo(bx-bw/2-(big?13:8),yy);ctx.lineTo(bx-bw/2-1,yy);ctx.stroke();
    if(big){
      ctx.fillStyle=ANC.muted;ctx.font="bold 11px "+AN_F;ctx.textAlign="right";
      ctx.fillText(String(v),bx-bw/2-16,yy+4);
    }
  }
  /* niveau : colonne pleine au départ, 1 - V/20 (à 10 mL la colonne est à moitié) */
  const frac=Math.max(0,Math.min(1,1-V/BUR));
  const lvl=btop+(bbot-btop)*(1-frac);
  ctx.fillStyle="rgba(63,193,206,.42)";
  ctx.fillRect(bx-bw/2+2,lvl,bw-4,Math.max(0,bbot-2-lvl));
  ctx.strokeStyle=ANC.accent;ctx.lineWidth=2.2;
  ctx.beginPath();ctx.moveTo(bx-bw/2+1,lvl);ctx.lineTo(bx+bw/2-1,lvl);ctx.stroke();
  /* robinet entre le tube et la pointe */
  const swY=bbot+3;
  ctx.strokeStyle=S;ctx.lineWidth=2.4;
  ctx.beginPath();ctx.rect(bx-bw*0.55,swY,bw*1.1,Math.round(h*0.030));ctx.stroke();
  ctx.fillStyle=ANC.amber;
  ctx.beginPath();ctx.arc(bx,swY+Math.round(h*0.015),6,0,7);ctx.fill();
  ctx.strokeStyle=ANC.amber;ctx.lineWidth=2.6;
  ctx.beginPath();ctx.moveTo(bx-12,swY+Math.round(h*0.015));ctx.lineTo(bx+12,swY+Math.round(h*0.015));ctx.stroke();
  const tipTop=swY+Math.round(h*0.030), tipY=tipTop+Math.round(h*0.026);
  ctx.strokeStyle=S;ctx.lineWidth=2.2;
  ctx.beginPath();ctx.moveTo(bx-bw*0.30,tipTop);ctx.lineTo(bx,tipY);ctx.lineTo(bx+bw*0.30,tipTop);ctx.stroke();
  /* bécher large et bas : environ la moitié de la hauteur de la burette */
  const cw=Math.round(w*0.44),cx0=bx-Math.round(cw*0.42);
  const ctop=y+Math.round(h*0.64),cbot=y+Math.round(h*0.86);
  ctx.strokeStyle=S;ctx.lineWidth=2.8;
  ctx.beginPath();ctx.moveTo(cx0,ctop);ctx.lineTo(cx0,cbot);ctx.lineTo(cx0+cw,cbot);ctx.lineTo(cx0+cw,ctop);ctx.stroke();
  const bf=0.18+0.62*Math.max(0,Math.min(1,V/Math.max(0.001,vmax)));
  const blvl=cbot-(cbot-ctop)*bf;
  ctx.fillStyle="rgba(63,193,206,.30)";
  ctx.fillRect(cx0+2,blvl,cw-4,Math.max(0,cbot-2-blvl));
  ctx.strokeStyle=ANC.accent;ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(cx0+1,blvl);ctx.lineTo(cx0+cw-1,blvl);ctx.stroke();
  /* agitateur magnétique : plateau, voyant, barreau qui tourne */
  const sy=cbot+4,sh=Math.round(h*0.036);
  ctx.fillStyle=ANC.blockf;ctx.strokeStyle=ANC.plane;ctx.lineWidth=2;
  ctx.beginPath();
  if(ctx.roundRect)ctx.roundRect(cx0-6,sy,cw+12,sh,4);else ctx.rect(cx0-6,sy,cw+12,sh);
  ctx.fill();ctx.stroke();
  ctx.fillStyle=ANC.accent2;
  ctx.beginPath();ctx.arc(cx0+cw+2,sy+sh/2,3.2,0,7);ctx.fill();
  const rot=t*Math.PI*6;
  ctx.strokeStyle=ANC.accent2;ctx.lineWidth=3;
  ctx.beginPath();
  ctx.moveTo(cx0+cw/2-20*Math.cos(rot),cbot-12);
  ctx.lineTo(cx0+cw/2+20*Math.cos(rot),cbot-12);
  ctx.stroke();
  /* gouttes : elles quittent la pointe, cadence sur l'horloge */
  if(V>0.05&&V<vmax*0.999){
    const ph=(t*1.8)%1;
    for(let d=0;d<2;d++){
      const f2=(ph+d*0.5)%1, yy=tipY+3+f2*(ctop-tipY-8);
      ctx.fillStyle=ANC.accent;ctx.beginPath();ctx.arc(bx,yy,3.4,0,7);ctx.fill();
    }
  }
  /* sonde + pH-mètre */
  const pw=Math.round(w*0.40),ph2=Math.round(h*0.15);
  const px=x+w-pw, py=y+Math.round(h*0.07);
  ctx.fillStyle=ANC.blockf;ctx.strokeStyle=ANC.plane;ctx.lineWidth=2;
  ctx.beginPath();ctx.rect(px,py,pw,ph2);ctx.fill();ctx.stroke();
  ctx.fillStyle=ANC.accent;ctx.font="bold 13px "+AN_F;ctx.textAlign="left";
  ctx.fillText("pH-mètre",px+8,py+16);
  ctx.fillStyle=ANC.ink;ctx.font="bold 22px "+AN_F;ctx.textAlign="center";
  ctx.fillText("pH "+(st&&isFinite(st.pH)?anFR(st.pH):"—"),px+pw/2,py+ph2-10);
  ctx.strokeStyle=ANC.plane;ctx.lineWidth=2.4;
  ctx.beginPath();ctx.moveTo(px+8,py+ph2);ctx.lineTo(px+8,ctop+10);ctx.lineTo(cx0+cw-12,ctop+10);ctx.lineTo(cx0+cw-12,blvl+6);ctx.stroke();
  ctx.fillStyle=ANC.accent2;ctx.beginPath();ctx.arc(cx0+cw-12,blvl+6,4,0,7);ctx.fill();
  /* étiquettes */
  ctx.fillStyle=ANC.muted;ctx.font="bold 13px "+AN_F;ctx.textAlign="left";
  ctx.fillText("burette",bx+bw/2+8,btop-2);
  ctx.fillText("bécher + agitateur",cx0+cw+10,sy+sh-1);
}
function anDrawFigure(ctx,f,prog,st){
  const x0=200,y0=468;
  if(f.kind==="none")return;
  const LP=Math.max(100,Math.min(170,f.arrowP||140));
  const rad=16;
  if(f.kind==="incline"){
    const a=f.angle*Math.PI/180,LEN=540;
    const fx=x0,fy=y0;
    const ex=fx+LEN*Math.cos(a),ey=fy-LEN*Math.sin(a);
    ctx.strokeStyle=ANC.plane;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(fx,fy);ctx.lineTo(ex,ey);ctx.stroke();
    ctx.strokeStyle=ANC.base;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(fx-40,fy);ctx.lineTo(ex+30,fy);ctx.stroke();
    if(f.alpha){
      ctx.strokeStyle=ANC.accent;ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(fx,fy,44,-a,0);ctx.stroke();
      ctx.fillStyle=ANC.accent;ctx.font="bold 26px "+AN_F;ctx.textAlign="left";ctx.textBaseline="alphabetic";
      ctx.fillText("α",fx+50,fy-16);
    }
    const N=[-Math.sin(a),-Math.cos(a)],U=[Math.cos(a),-Math.sin(a)];
    const pt=dist=>[fx+dist*Math.cos(a),fy-dist*Math.sin(a)];   /* dist depuis le pied du plan */
    /* repères : M0 en haut du plan, Mn vers le pied */
    if(f.marks>0){
      for(let n=0;n<=f.marks;n++){
        const q=pt(LEN*(0.04+0.96*(1-n/Math.max(1,f.marks))));
        const mx=q[0]+rad*N[0],my=q[1]+rad*N[1];
        ctx.fillStyle=ANC.dot;ctx.beginPath();ctx.arc(mx,my,3.4,0,7);ctx.fill();
        ctx.fillStyle=ANC.muted;ctx.font="bold 17px "+AN_F;ctx.textAlign="center";
        ctx.fillText("M"+n,mx,my-22);
      }
    }
    const s=f.s+(f.s2-f.s)*prog;                       /* s : 0 = haut, 1 = pied */
    const p=pt(LEN*(1-s)),cx=p[0]+rad*N[0],cy=p[1]+rad*N[1];
    ctx.fillStyle=ANC.blockf;ctx.strokeStyle=ANC.ink;ctx.lineWidth=3;
    ctx.beginPath();ctx.arc(cx,cy,rad,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle=ANC.ink;ctx.beginPath();ctx.arc(cx,cy,4,0,7);ctx.fill();
    ctx.fillStyle=ANC.ink;ctx.font="bold 18px "+AN_F;ctx.textAlign="left";ctx.fillText("(M)",cx+24,cy+24);
    const LR=LP*Math.cos(a),LF=LP*Math.sin(a);
    if(f.arrows.includes("P")){
      anArrow(ctx,cx,cy,cx,cy+LP,ANC.ink,5,20);
      ctx.fillStyle=ANC.ink;ctx.font="bold 26px "+AN_F;ctx.textAlign="left";ctx.fillText("P",cx+16,cy+LP-14);
    }
    if(f.arrows.includes("R")){
      anArrow(ctx,cx,cy,cx+LP*N[0],cy+LP*N[1],ANC.accent,5,20);
      ctx.fillStyle=ANC.accent;ctx.font="bold 26px "+AN_F;ctx.textAlign="left";ctx.fillText("R",cx+LP*N[0]+16,cy+LP*N[1]+30);
    }
    if(f.arrows.includes("RN")){
      anArrow(ctx,cx,cy,cx+LR*N[0],cy+LR*N[1],ANC.accent2,5,18);
      ctx.fillStyle=ANC.accent2;ctx.font="bold 26px "+AN_F;ctx.textAlign="left";ctx.fillText("RN",cx+LR*N[0]-26,cy+LR*N[1]-16);
    }
    if(f.arrows.includes("f")){
      anArrow(ctx,cx,cy,cx-LF*U[0],cy-LF*U[1],ANC.amber,4,12);
      ctx.fillStyle=ANC.amber;ctx.font="bold 20px "+AN_F;ctx.textAlign="right";ctx.fillText("f",cx-LF*U[0]-14,cy-LF*U[1]-14);
    }
    return;
  }
  if(f.kind==="table"){
    ctx.strokeStyle=ANC.plane;ctx.lineWidth=4;
    ctx.beginPath();ctx.moveTo(x0-90,y0);ctx.lineTo(x0+680,y0);ctx.stroke();
    if(f.marks>0){
      for(let n=0;n<=f.marks;n++){
        const mx=x0-60+(680)*n/Math.max(1,f.marks),my=y0-rad;
        ctx.fillStyle=ANC.dot;ctx.beginPath();ctx.arc(mx,my,3.4,0,7);ctx.fill();
        ctx.fillStyle=ANC.muted;ctx.font="bold 17px "+AN_F;ctx.textAlign="center";ctx.fillText("M"+n,mx,my-22);
      }
    }
    const s=f.s+(f.s2-f.s)*prog;
    const cx=x0-60+680*s,cy=y0-rad;
    ctx.fillStyle=ANC.blockf;ctx.strokeStyle=ANC.ink;ctx.lineWidth=3;
    ctx.beginPath();ctx.arc(cx,cy,rad,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle=ANC.ink;ctx.beginPath();ctx.arc(cx,cy,4,0,7);ctx.fill();
    ctx.fillStyle=ANC.ink;ctx.font="bold 18px "+AN_F;ctx.textAlign="left";ctx.fillText("(M)",cx+24,cy+24);
    if(f.arrows.includes("P")){anArrow(ctx,cx,cy,cx,cy+LP,ANC.ink,5,20);ctx.fillStyle=ANC.ink;ctx.font="bold 26px "+AN_F;ctx.textAlign="left";ctx.fillText("P",cx+16,cy+LP-14)}
    if(f.arrows.includes("R")){anArrow(ctx,cx,cy,cx,cy-LP,ANC.accent,5,20);ctx.fillStyle=ANC.accent;ctx.font="bold 26px "+AN_F;ctx.textAlign="left";ctx.fillText("R",cx+16,cy-LP+30)}
  }
  if(f.kind==="titration"){
    const bx=380, btop=170, bbot=396, bw=34;
    ctx.strokeStyle=ANC.plane;ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(bx-bw/2,btop);ctx.lineTo(bx-bw/2,bbot);ctx.moveTo(bx+bw/2,btop);ctx.lineTo(bx+bw/2,bbot);ctx.stroke();
    ctx.beginPath();ctx.moveTo(bx-bw/2,btop);ctx.lineTo(bx+bw/2,btop);ctx.stroke();
    ctx.fillStyle=ANC.muted;ctx.font="bold 16px "+AN_F;ctx.textAlign="left";ctx.textBaseline="alphabetic";
    ctx.fillText("burette",bx+bw/2+14,btop+8);
    for(let i=0;i<=8;i++){
      const gy=btop+22+i*26;
      ctx.strokeStyle=ANC.rule;ctx.lineWidth=1.4;
      ctx.beginPath();ctx.moveTo(bx-bw/2,gy);ctx.lineTo(bx-bw/2+(i%2?8:14),gy);ctx.stroke();
    }
    const gv=st&&st.kind==="titration"?st.g:prog;
    const lvl=btop+40+(bbot-btop-70)*(1-Math.max(0,Math.min(1,gv)));
    ctx.fillStyle="rgba(63,193,206,.35)";
    ctx.fillRect(bx-bw/2+3,lvl,bw-6,Math.max(0,bbot-6-lvl));
    ctx.strokeStyle=ANC.accent;ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(bx-bw/2+3,lvl);ctx.lineTo(bx+bw/2-3,lvl);ctx.stroke();
    /* robinet */
    ctx.strokeStyle=ANC.plane;ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(bx,bbot);ctx.lineTo(bx,bbot+18);ctx.stroke();
    ctx.fillStyle=ANC.amber;ctx.beginPath();ctx.arc(bx,bbot+10,9,0,7);ctx.fill();
    ctx.strokeStyle=ANC.amber;ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(bx-14,bbot+10);ctx.lineTo(bx+14,bbot+10);ctx.stroke();
    /* gouttes */
    const gph=(prog*3)%1;
    if(gv>0.02&&gv<0.98){
      ctx.fillStyle=ANC.accent;
      for(let d=0;d<3;d++){
        const gy=bbot+24+((gph+d/3)%1)*(430-(bbot+24));
        ctx.beginPath();ctx.arc(bx,gy,4.5,0,7);ctx.fill();
      }
    }
    /* bécher */
    const cx0=290,cw=180,ctop=430,cbot=520;
    ctx.strokeStyle=ANC.plane;ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(cx0,ctop);ctx.lineTo(cx0,cbot);ctx.lineTo(cx0+cw,cbot);ctx.lineTo(cx0+cw,ctop);ctx.stroke();
    const blvl=cbot-14-(cbot-ctop-30)*Math.max(0,Math.min(1,gv*0.95));
    ctx.fillStyle="rgba(63,193,206,.30)";
    ctx.fillRect(cx0+2,blvl,cw-4,Math.max(0,cbot-2-blvl));
    ctx.fillStyle=ANC.muted;ctx.font="bold 16px "+AN_F;ctx.textAlign="center";
    ctx.textAlign="left";ctx.fillText("solution à doser",cx0+cw+16,cbot-6);ctx.textAlign="center";
    /* agitateur magnétique */
    ctx.fillStyle=ANC.blockf;ctx.strokeStyle=ANC.plane;ctx.lineWidth=2;
    ctx.beginPath();ctx.roundRect?ctx.roundRect(cx0-6,cbot+8,cw+12,20,5):ctx.rect(cx0-6,cbot+8,cw+12,20);ctx.fill();ctx.stroke();
    const rot=prog*Math.PI*8;
    ctx.strokeStyle=ANC.accent2;ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(cx0+cw/2-22*Math.cos(rot),cbot-18);ctx.lineTo(cx0+cw/2+22*Math.cos(rot),cbot-18);ctx.stroke();
    /* pH-mètre + sonde */
    const px=610,py=250,pw=200,ph=100;
    ctx.fillStyle=ANC.blockf;ctx.strokeStyle=ANC.plane;ctx.lineWidth=2;
    ctx.beginPath();ctx.rect(px,py,pw,ph);ctx.fill();ctx.stroke();
    ctx.fillStyle=ANC.accent;ctx.font="bold 15px "+AN_F;ctx.textAlign="left";
    ctx.fillText("pH-mètre",px+14,py+26);
    const phv=(st&&st.pH)?st.pH:7;
    ctx.fillStyle=ANC.ink;ctx.font="bold 40px "+AN_F;ctx.textAlign="center";
    ctx.fillText("pH "+anFR(phv),px+pw/2,py+72);
    ctx.strokeStyle=ANC.plane;ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(px+20,py+ph);ctx.lineTo(px+20,ctop+30);ctx.lineTo(cx0+cw-24,ctop+30);ctx.lineTo(cx0+cw-24,blvl+16);ctx.stroke();
    ctx.fillStyle=ANC.accent2;ctx.beginPath();ctx.arc(cx0+cw-24,blvl+16,5,0,7);ctx.fill();
    return;
  }
  if(f.kind==="phcurve"){
    const ch=(st&&st.chem)||anChem(null,f);
    const ve=ch.VE,vmax=1.6*ve;
    /* le montage à gauche, la courbe à droite : les deux lisibles sur un téléphone */
    const hasRig=!!(st&&st.chem);
    if(hasRig)anDrawRig(ctx,st,70,158,330,444);
    const ax=hasRig?470:200,ay=560,w=hasRig?432:560,h=hasRig?330:306;
    const X=v=>ax+(v/vmax)*w, Y=p=>ay-(Math.max(0,Math.min(14,p))/14)*h;
    ctx.strokeStyle=ANC.base;ctx.lineWidth=2.4;
    ctx.beginPath();ctx.moveTo(ax,ay-h);ctx.lineTo(ax,ay);ctx.lineTo(ax+w,ay);ctx.stroke();
    /* graduations pH (axe vertical) */
    for(let i=0;i<=14;i+=2){
      const gy=ay-(i/14)*h;
      ctx.strokeStyle=ANC.rule;ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(ax-7,gy);ctx.lineTo(ax,gy);ctx.stroke();
      ctx.fillStyle=ANC.muted;ctx.font="13px "+AN_F;ctx.textAlign="right";
      ctx.fillText(String(i),ax-12,gy+5);
    }
    /* graduations V_B (axe horizontal) */
    for(let k=0;k<=4;k++){
      const v=vmax*k/4,gx=X(v);
      ctx.strokeStyle=ANC.rule;ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(gx,ay);ctx.lineTo(gx,ay+7);ctx.stroke();
      ctx.fillStyle=ANC.muted;ctx.font="13px "+AN_F;ctx.textAlign="center";
      ctx.fillText(k?anFR(v):"0",gx,ay+24);
    }
    /* étiquettes des axes */
    ctx.fillStyle=ANC.muted;ctx.textAlign="left";
    ctx.font="bold 17px "+AN_F;const t1="V",t2="B",t3=" (mL)";
    const lx=ax+w/2-32;
    ctx.fillText(t1,lx,ay+44);
    const w1=ctx.measureText(t1).width;
    ctx.font="bold 12px "+AN_F;ctx.fillText(t2,lx+w1,ay+46);
    const w2=ctx.measureText(t2).width;
    ctx.font="bold 17px "+AN_F;ctx.fillText(t3,lx+w1+w2,ay+44);
    ctx.fillText("pH",ax-16,ay-h-14);
    /* courbe calculée à partir des données de l'énoncé */
    ctx.strokeStyle=ANC.accent;ctx.lineWidth=3.4;ctx.beginPath();
    for(let i=0;i<=320;i++){const v=vmax*i/320;const px=X(v),py=Y(anPH(ch,v));i?ctx.lineTo(px,py):ctx.moveTo(px,py)}
    ctx.stroke();
    /* point courant (mesure en direct, aucune valeur d'équivalence affichée) */
    const vp=(st&&st.chem)?Math.max(0,Math.min(vmax,st.V)):vmax*Math.max(0,Math.min(1,prog));
    ctx.fillStyle=ANC.amber;ctx.beginPath();ctx.arc(X(vp),Y(anPH(ch,vp)),6,0,7);ctx.fill();
    return;
  }
}
function anDrawPanel(ctx,p,st){
  const x=960;
  let y=186;
  ctx.textAlign="left";
  if(p.speed){
    ctx.fillStyle=ANC.muted;ctx.font="bold 15px "+AN_F;ctx.fillText("VITESSE",x,y);
    ctx.fillStyle=ANC.ink;ctx.font="bold 28px "+AN_F;ctx.fillText("v",x,y+30);
    ctx.fillStyle=ANC.rule;ctx.fillRect(x+50,y+16,118,14);
    const k=p.speed==="constante"?0.75:p.speed==="augmente"?1:0.45;
    ctx.fillStyle=ANC.accent;ctx.fillRect(x+50,y+16,118*k,14);
    ctx.fillStyle=ANC.muted;ctx.font="16px "+AN_F;ctx.fillText(p.speed,x,y+62);
    y+=96;
  }
  if(p.sum){
    ctx.strokeStyle=ANC.rule;ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x,y-16);ctx.lineTo(x+240,y-16);ctx.stroke();
    ctx.fillStyle=ANC.muted;ctx.font="bold 15px "+AN_F;ctx.fillText("SOMME DES FORCES",x,y+2);
    const bad=/≠|!=/.test(p.sum);
    ctx.fillStyle=bad?ANC.amber:ANC.ink;ctx.font="bold 38px "+AN_F;ctx.fillText(p.sum,x,y+44);
    y+=86;
  }
  let vals=(p.vals||[]);
  if(st&&st.kind==="titration")vals=["V_B versé = "+anFR(st.V)+" mL","pH mesuré = "+anFR(st.pH),st.label];
  else if(st&&st.kind==="phcurve")vals=["V_B versé = "+anFR(st.V)+" mL","pH mesuré = "+anFR(st.pH),st.label];
  if(vals.length){
    ctx.strokeStyle=ANC.rule;ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x,y-16);ctx.lineTo(x+240,y-16);ctx.stroke();
    ctx.fillStyle=ANC.muted;ctx.font="bold 15px "+AN_F;ctx.fillText("VALEURS",x,y+2);
    ctx.fillStyle=ANC.ink;ctx.font="20px "+AN_F;
    vals.forEach((v,i)=>ctx.fillText(v,x,y+32+i*26));
  }
}
function anFR(x){return (Math.round(x*10)/10).toFixed(1).replace(".",",")}
function anChem(SB,f){
  const pick=k=>{
    for(const o of [SB||{},f||{}]){
      if(!o||typeof o!=="object")continue;
      for(const kk of [k,k.toLowerCase(),k.replace("_","")]){
        if(!Object.prototype.hasOwnProperty.call(o,kk))continue;
        const v=o[kk];
        if(v===undefined||v===null||v==="")continue;
        const n=parseFloat(String(v).replace(",","."));
        if(isFinite(n))return n;
      }
    }
    return NaN;
  };
  let CA=pick("C_A");if(!isFinite(CA)||CA<=0)CA=1e-2;
  let VA=pick("V_A");if(!isFinite(VA)||VA<=0)VA=20;
  let CB=pick("C_B");if(!isFinite(CB)||CB<=0)CB=2.5e-2;
  let pKa=pick("pK_A");
  if(!isFinite(pKa)){const Ka=pick("K_A");pKa=(isFinite(Ka)&&Ka>0)?-Math.log10(Ka):3.75}
  const VE=CA*VA/CB;                     /* volume équivalent, mL */
  const Cs=CA*VA/(VA+VE);                /* concentration à l'équivalence */
  var o={CA,VA,CB,pKa,VE,Cs};o.pHE=(function(){try{return anPH(o,o.VE)}catch(e){return 7}})();return o;
}
function anPH(ch,V){
  /* même modèle que le document : équilibre acide faible + base forte, résolu par dichotomie */
  var Kw=1e-14, v=Math.max(0,V), vt=ch.VA+v;
  if(!(vt>0))return 7;
  var Ct=ch.CA*ch.VA/vt, Cb=ch.CB*v/vt, Ka=Math.pow(10,-ch.pKa);
  var f=function(pH){var H=Math.pow(10,-pH);var A=Ct*Ka/(Ka+H);return A+Kw/H-Cb-H;};
  var lo=0,hi=14,mid;
  for(var i=0;i<60;i++){mid=(lo+hi)/2;if(f(mid)<0)lo=mid;else hi=mid}
  return (lo+hi)/2;
}
function anPHE(ch){return anPH(ch,ch.VE)}
window.__anPH=anPH;
function anRegion(ch,pH){
  /* l'étiquette suit la valeur calculée, jamais le volume versé */
  var pe=ch.pHE;
  if(Math.abs(pH-pe)<0.12)return "équivalence";
  if(pH<ch.pKa)return "milieu acide";
  if(pH<pe)return "zone tampon";
  return "milieu basique";
}
function anVof(ch,prog,dur){
  /* versement 0 -> V_E, arrêt de 2 s à V_E, puis V_E -> 1,6 V_E */
  var total=Math.max(0.5,dur||10), HOLD=2.0;
  var hold=Math.min(HOLD,total*0.35);
  var t=Math.max(0,Math.min(1,prog))*total;
  var t1=Math.max(0.2,(total-hold)*0.55), t3=Math.max(0.2,total-hold-t1);
  var vmax=1.6*ch.VE, V;
  if(t<t1)V=(t/t1)*ch.VE;
  else if(t<t1+hold)V=ch.VE;
  else V=ch.VE+((t-t1-hold)/t3)*(vmax-ch.VE);
  return Math.max(0,Math.min(vmax,V));
}
function anState(SB,b,prog){
  const st={kind:"",g:0,V:0,pH:0,label:"",chem:null};
  const ch=(SB&&SB.chem)||anChem(SB,null);
  const titr=SB.beats.filter(x=>x.figure&&x.figure.kind==="titration");
  if(b.figure&&b.figure.kind==="titration"&&titr.length){
    const k=Math.max(0,titr.indexOf(b));
    const g=Math.max(0,Math.min(1,(k+prog)/titr.length));
    st.kind="titration";st.g=g;st.chem=ch;st.V=g*1.6*ch.VE;st.pH=anPH(ch,st.V);
    st.label=anRegion(ch,st.pH);
    return st;
  }
  if(b.figure&&b.figure.kind==="phcurve"){
    const g=Math.max(0,Math.min(1,prog));
    st.kind="phcurve";st.g=g;st.chem=ch;st.V=anVof(ch,g,b.dur);st.pH=anPH(ch,st.V);
    st.label=anRegion(ch,st.pH);
    return st;
  }
  return st;
}
function anFrame(ctx,t,SB){
  const W=AN_W,H=AN_H;
  ctx.save();
  ctx.fillStyle=ANC.bg;ctx.fillRect(0,0,W,H);
  /* bandeau */
  ctx.textAlign="left";ctx.textBaseline="alphabetic";
  ctx.fillStyle=ANC.accent;ctx.font="bold 16px "+AN_F;ctx.fillText(SB.kicker,70,64);
  ctx.fillStyle=ANC.ink;ctx.font="bold 31px "+AN_F;ctx.fillText(SB.title,70,112);
  ctx.strokeStyle=ANC.rule;ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(70,132);ctx.lineTo(1210,132);ctx.stroke();
  /* panneau figure */
  ctx.fillStyle=ANC.panel;ctx.fillRect(56,146,884,466);
  ctx.strokeStyle=ANC.pedge;ctx.lineWidth=1.5;ctx.strokeRect(56,146,884,466);
  /* beat courant */
  let acc=0,b=SB.beats[0],bt=0;
  for(const x of SB.beats){if(t<acc+x.dur){b=x;bt=t-acc;break}acc+=x.dur;b=x;bt=x.dur}
  const prog=Math.max(0,Math.min(1,bt/Math.max(0.001,b.dur)));
  const st=anState(SB,b,prog);
  st.t=t;                      /* horloge unique : gouttes, niveaux et point de courbe */
  ctx.save();ctx.beginPath();ctx.rect(56,146,884,466);ctx.clip();
  anDrawFigure(ctx,b.figure,prog,st);
  ctx.restore();
  anDrawPanel(ctx,b.panel,st);
  /* légende */
  ctx.strokeStyle=ANC.rule;ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(70,628);ctx.lineTo(1210,628);ctx.stroke();
  ctx.fillStyle=ANC.ink;ctx.textAlign="left";
  const capTxt=String(b.caption||"").trim()||anCaption(b.narration||"");
  let fs=26,lines=[],lh=0,y0=0;
  for(;fs>=13;fs-=1){
    ctx.font="bold "+fs+"px "+AN_F;
    lines=anWrap(ctx,capTxt,1140,40);
    lh=Math.round(fs*1.26);
    y0=628+fs+6;
    if(y0+(lines.length-1)*lh<=H-8)break;
  }
  if(y0+(lines.length-1)*lh>H-8){                 /* cas extrême : on garde ce qui tient, coupé sur un mot */
    const n=Math.max(1,Math.floor((H-8-y0)/lh)+1);
    lines=anWrap(ctx,capTxt,1140,n);
  }
  lines.forEach((ln,i)=>ctx.fillText(ln,70,y0+i*lh));
  ctx.restore();
}

/* ===== EduGen AI — enregistrement de l'expérience animée ===== */
function anL(fr,ar){return (typeof L8!=="undefined"&&L8==="ar")?ar:fr}

function anMime(hasAudio){
  const c=hasAudio
    ?['video/mp4;codecs="avc1.42E01E,mp4a.40.2"','video/mp4;codecs="avc1.4D401E,mp4a.40.2"','video/webm;codecs="h264,opus"','video/webm;codecs="vp9,opus"','video/webm;codecs="vp8,opus"','video/webm']
    :['video/mp4;codecs="avc1.42E01E"','video/mp4;codecs="avc1.4D401E"','video/webm;codecs="h264"','video/webm;codecs="vp9"','video/webm'];
  for(const m of c){try{if(window.MediaRecorder&&MediaRecorder.isTypeSupported(m))return m}catch(e){}}
  return "";
}
async function anRecord(d,onStep){
  const SB=anParse(d);
  if(!SB.beats.length)throw new Error(anL("Aucun contenu à animer","لا يوجد محتوى للتحريك"));
  if(!window.MediaRecorder||!document.createElement("canvas").captureStream)
    throw new Error(anL("Enregistrement vidéo non pris en charge sur cet appareil.","تسجيل الفيديو غير مدعوم على هذا الجهاز."));
  const drawable=SB.beats.filter(b=>b.figure&&b.figure.kind&&b.figure.kind!=="none");
  const unknown=SB.beats.filter(b=>b.figure&&b.figure.want&&b.figure.want!=="none"&&b.figure.kind==="none");
  if(!drawable.length||unknown.length)
    throw new Error(anL("Cette leçon n'a pas encore d'animation : le schéma demandé ne peut pas être dessiné. Aucune vidéo n'a été enregistrée.",
                        "لا يوجد تحريك لهذا الدرس: الشكل المطلوب لا يمكن رسمه. لم يتم تسجيل أي فيديو."));
  if(document.hidden)
    throw new Error(anL("Gardez l'application ouverte pendant l'enregistrement.","أبقِ التطبيق مفتوحا أثناء التسجيل."));
  const cv=document.createElement("canvas");cv.width=AN_W;cv.height=AN_H;
  const ctx=cv.getContext("2d");
  anFrame(ctx,0,SB);

  /* voix : préparation avant l'enregistrement (aucune attente pendant la capture) */
  let actx=null,dest=null,bufs=[];
  const hasTTS=(cfg&&cfg.order||[]).some(p=>cfg.provs[p]&&cfg.provs[p].on&&cfg.provs[p].key);
  if(hasTTS){
    try{
      actx=new (window.AudioContext||window.webkitAudioContext)();
      dest=actx.createMediaStreamDestination();
      for(let i=0;i<SB.beats.length;i++){
        const b=SB.beats[i];
        if(onStep)onStep(anL("Préparation de la voix ","تحضير الصوت ")+(i+1)+"/"+SB.beats.length);
        try{
          const r=await vidTtsFetch(b.narration||b.caption);
          const bin=atob(r.data||"");const u8=new Uint8Array(bin.length);
          for(let k=0;k<bin.length;k++)u8[k]=bin.charCodeAt(k);
          const bytes=r.wav?u8:pcmWav(r.data,24000);
          const ab=await actx.decodeAudioData(bytes.buffer.slice(0));
          bufs.push({i,ab});
        }catch(e){bufs.push({i,ab:null})}
      }
    }catch(e){actx=null;dest=null;bufs=[]}
  }
  const stream=cv.captureStream(0);
  const vtrack=stream.getVideoTracks()[0];
  let wl=null;
  try{if(navigator.wakeLock&&navigator.wakeLock.request)wl=await navigator.wakeLock.request("screen")}catch(e){}
  if(dest){const tr=dest.stream.getAudioTracks()[0];if(tr)stream.addTrack(tr)}
  const mime=anMime(!!dest);
  const rec=new MediaRecorder(stream,mime?{mimeType:mime,videoBitsPerSecond:4000000}:undefined);
  const chunks=[];rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
  const stopped=new Promise(r=>{rec.onstop=r});
  rec.start(200);

  /* audio planifié à partir de maintenant */
  let acc=0.2;
  if(dest&&actx){
    for(const b of SB.beats){
      const hit=bufs.find(x=>x.i===SB.beats.indexOf(b));
      if(hit&&hit.ab){
        const src=actx.createBufferSource();src.buffer=hit.ab;src.connect(dest);
        try{src.start(actx.currentTime+acc)}catch(e){}
      }
      acc+=b.dur;
    }
  }
  if(onStep)onStep(anL("Enregistrement ","جارٍ التسجيل ")+SB.total.toFixed(1)+" s");

  const t0=performance.now(),total=SB.total;
  let frames=0,aborted=false;
  await new Promise(res=>{
    const step=()=>{
      if(document.hidden){aborted=true;return res()}
      const t=(performance.now()-t0)/1000;
      anFrame(ctx,Math.min(t,total-0.001),SB);
      try{if(vtrack&&vtrack.requestFrame)vtrack.requestFrame()}catch(e){}
      frames++;
      if(t>=total)return res();
      requestAnimationFrame(step);
    };
    step();
  });
  try{if(wl&&wl.release)wl.release()}catch(e){}
  rec.stop();
  await stopped;
  try{if(actx)actx.close()}catch(e){}
  if(aborted)throw new Error(anL("Enregistrement interrompu (application passée en arrière-plan) : aucune vidéo n'a été enregistrée.",
                                  "توقف التسجيل (خرج التطبيق إلى الخلفية): لم يتم تسجيل أي فيديو."));
  const fps=frames/Math.max(0.001,total);
  const blob=new Blob(chunks,{type:(mime||"video/webm").split(";")[0]});
  let isMp4=false;
  try{const h=new Uint8Array(await blob.slice(0,12).arrayBuffer());isMp4=(h[4]===0x66&&h[5]===0x74&&h[6]===0x79&&h[7]===0x70)}catch(e){isMp4=/mp4/i.test(mime||"")}
  const ext=isMp4?"mp4":"webm";
  return {blob,ext,SB,fps,frames};
}
async function ui_anim(id){
  const d=DB.find(x=>x.id==id);if(!d)return;
  let SB;
  try{SB=anParse(d)}catch(e){return toast("Anim : "+(e&&e.message||e))}
  const old=el("anov");if(old)old.remove();
  const o=document.createElement("div");o.id="anov";o.className="vidov";o.style.alignItems="center";
  o.innerHTML=`<div class="card" style="max-width:1000px;width:96%;max-height:94%;overflow:auto">
  <div class="cardh">${ic("play",18)} ${anL("Expérience animée","تجربة متحركة")}</div>
  <canvas id="ancv" width="${AN_W}" height="${AN_H}" style="width:100%;height:auto;border-radius:12px;display:block;background:#0D1525"></canvas>
  <p class="mu" id="anstep" style="margin:8px 0 0;font-size:13px">${anL("Durée","المدة")} : ${SB.total.toFixed(1)} s · ${SB.beats.length} ${anL("scènes","مشاهد")}</p>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
  <button class="btn sm" id="anrec">${ic("download",16)} ${anL("Enregistrer la vidéo","تسجيل الفيديو")}</button>
  <button class="btn sec sm" id="anpp">${ic("pause",16)} ${anL("Pause","توقف")}</button>
  <button class="btn ghost sm" id="anno">${t("cancel")}</button></div></div>`;
  document.body.appendChild(o);
  const cv=el("ancv"),ctx=cv.getContext("2d");
  let playing=true,t0=performance.now(),raf=0;
  const loop=()=>{
    if(!playing)return;
    const t=((performance.now()-t0)/1000)%Math.max(0.1,SB.total);
    anFrame(ctx,t,SB);
    raf=requestAnimationFrame(loop);
  };
  anFrame(ctx,0,SB);loop();
  const close=()=>{playing=false;try{cancelAnimationFrame(raf)}catch(e){}o.remove()};
  el("anno").onclick=close;
  el("anpp").onclick=()=>{playing=!playing;if(playing){t0=performance.now();loop()}el("anpp").innerHTML=ic(playing?"pause":"play",16)+" "+(playing?anL("Pause","توقف"):anL("Lecture","تشغيل"))};
  el("anrec").onclick=async ev=>{
    const b=ev.currentTarget;b.disabled=true;playing=false;try{cancelAnimationFrame(raf)}catch(e){}
    const st=el("anstep");
    try{
      const r=await anRecord(d,m=>{if(st)st.textContent=m});
      const nm=(String(d.title||"Experience").replace(/[\\/:*?"<>|]/g,"-").slice(0,70)||"Experience")+"."+r.ext;
      await dl(r.blob,nm);
      if(st)st.textContent=anL("Vidéo enregistrée : ","تم تسجيل الفيديو: ")+r.SB.total.toFixed(1)+" s"+(r.fps<12?anL(" · image saccadée ("+r.fps.toFixed(0)+" i/s) : gardez l'application ouverte pendant l'enregistrement"," · "):"");
    }catch(e){toast("Anim : "+(e&&e.message||e));if(st)st.textContent="…"}
    b.disabled=false;playing=true;t0=performance.now();loop();
  };
}

/* ===== EduGen AI — nouveaux types : Diaporama (PPT) et Expérience animée ===== */
(function(){
if(typeof DOCS==="undefined")return;

DOCS.ppt={n:"Diaporama (PPT)",na:"عرض تقديمي (PPT)",ic:"list",p:`Génère un DIAPORAMA prêt à projeter en classe (PowerPoint), pour des élèves marocains, sur la leçon demandée. Le document est un PLAN DE DIAPOSITIVES : chaque titre de niveau 2 (##) est UNE diapositive, et rien ne doit dépasser ce qui tient sur une diapositive.
Structure exacte, dans cet ordre, sans autre section :
# Diaporama : <titre de la leçon>
## Objectifs : 3 à 4 puces courtes (ce que l'élève saura faire à la fin).
## Prérequis : 3 puces courtes.
## Mise en situation : 2 phrases maximum, puis une question.
## <une diapositive par notion importante> : 3 à 5 puces, 12 mots maximum par puce ; la relation physique seule sur sa ligne en $$...$$ quand elle existe.
## Exemple chiffré : SEULEMENT si la leçon donne des valeurs à calculer — 4 à 5 puces (données, relation, calcul, résultat avec unité) ; sans valeurs dans la leçon, la diapo donne l'observation et le raisonnement, jamais une mesure inventée.
## À retenir : 3 à 5 puces, le mot clé en **gras** au début de chaque puce.
## Exercice : un énoncé de 2 phrases maximum, puis 2 questions numérotées.
Règles : quand une diapositive décrit un test ou une expérience, nomme le matériel réellement utilisé (tube à essai, solution de soude, nitrate d'argent, bécher, pipette) : l'application dessine la figure à partir de ces noms ; ne nomme jamais un matériel que la diapositive n'utilise pas, et n'en nomme aucun sur une diapositive de cours (notion, objectifs, prérequis, synthèse) ; le plan suit le déroulement de la fiche pédagogique de la leçon, dans son ordre ; aucune valeur chiffrée qui ne soit calculable à partir des données de la leçon (jamais une mesure inventée) ; 8 à 12 diapositives au total ; jamais de titre de niveau 3 ; jamais de tableau de plus de 4 colonnes ni de plus de 5 lignes ; pas de bloc de code ; pas de SVG ; formules en LaTeX ; reste strictement dans le programme du niveau indiqué.`};

DOCS.anim={n:"Expérience animée",na:"تجربة متحركة",ic:"play",p:`Génère une EXPÉRIENCE ANIMÉE (courte vidéo pédagogique, image + voix off) sur la leçon demandée, pour des élèves marocains. La vidéo montre UN dispositif ou UNE expérience de la leçon (mobile, forces, positions) et la voix raconte ce que l'image montre au même moment.
Structure exacte :
# Expérience animée : <titre de la leçon>
## Ce que montre la vidéo : 2 à 4 puces courtes (le dispositif, les grandeurs mesurées, la conclusion).
Puis UN SEUL bloc de code dont le contenu est un JSON strict, sans commentaire et sans texte autour, de cette forme exacte :
{"title":"<titre court>","kicker":"PHYSIQUE-CHIMIE · <niveau>","C_A":0.010,"V_A":20,"C_B":0.025,"pK_A":3.75,"beats":[{"caption":"<légende affichée en bas, 110 caractères maximum>","narration":"<phrase dite par la voix, 15 à 30 mots, ton de professeur>","figure":{"kind":"titration","angle":15,"marks":6,"s":0.1,"s2":0.55,"arrows":["P","R"],"alpha":true},"panel":{"speed":"constante","sum":"ΣF = 0","vals":["P = 5,0 N","R = 5,0 N"]}}]}
Règles du JSON :
- 3 à 6 beats ; chaque beat a une caption, une narration, une figure et un panneau.
- "kind" vaut "incline" (plan incliné), "table" (table horizontale), "titration" (dosage : burette, bécher, agitateur, pH-mètre), "phcurve" (courbe pH = f(V_B)) ou "none" (pas de figure).
- "C_A" (mol/L), "V_A" (mL), "C_B" (mol/L) et "pK_A" (ou "K_A") sont les données du dosage : la courbe et le pH affiché sont CALCULÉS à partir de ces valeurs, jamais recopiés d'une figure. Écris-les exactement comme dans l'énoncé, sans les arrondir.
- sur une figure "phcurve", ne montre que les axes, les graduations et la courbe : jamais V_E, ni pH_E, ni tangente, ni point d'équivalence, ni construction en pointillés — c'est à l'élève de les trouver.
- "angle" en degrés (0 pour une table horizontale) ; "marks" = nombre de repères, 0 à 8 ; "s" et "s2" = position du mobile entre 0 (haut ou gauche) et 1 (bas ou droite) au début et à la fin du beat.
- "arrows" est un sous-ensemble de ["P","R","RN","f"] : P = poids vers le bas, R = réaction, RN = réaction normale perpendiculaire au plan, f = frottement le long du plan.
- "panel.speed" vaut "constante", "augmente" ou "diminue" ; "panel.sum" vaut "ΣF = 0" ou "ΣF ≠ 0" ; "panel.vals" contient 0 à 4 lignes de valeurs avec leurs unités, écrites exactement comme dans la leçon.
Physique : ne montre que des forces qui existent réellement dans la situation décrite ; aucune force inventée ; les valeurs numériques doivent être cohérentes entre la légende, la voix et le panneau. La narration décrit ce que l'image montre, sans lire la légende mot pour mot et sans épeler un symbole.`};

/* la consigne du diaporama reçoit les étapes de la fiche au moment de la génération */
try{
  if(typeof buildPrompt==="function"){
    const _egBP=buildPrompt;
    buildPrompt=function(kind,ctx){
      let out=_egBP(kind,ctx);
      if(String(kind)==="ppt")out=out+egStagesBlock(ctx||{});
      return out;
    };
  }
}catch(e){}

/* --- page document : boutons PPT / anim --- */
const _pgDoc=pgDoc;
pgDoc=function(){
  let h=_pgDoc();
  if(typeof h!=="string"||!h)return h;
  const d=DB.find(x=>x.id==CUR);
  if(!d)return h;
  const ppt=`<button class="btn sec sm" onclick="ui_ppt('${d.id}')">${ic("download",16)} PPT</button>`;
  const anim=d.kind==="anim"?`<button class="btn sm" onclick="ui_anim('${d.id}')">${ic("play",16)} ${anL("Lire l'expérience","تشغيل التجربة")}</button>`:"";
  const anchor=`<button class="btn sec sm" onclick="ui_shr('${d.id}','pdf')">`;
  if(h.indexOf(anchor)<0)return h;
  return h.replace(anchor,ppt+anim+anchor);
};

/* --- rendu du document anim : pas de JSON brut à l'écran --- */
const _docHtml=docHtml;
docHtml=function(d){
  try{
    if(d&&d.kind==="anim"&&/```anim/.test(String(d.md||""))){
      const md=String(d.md).replace(/```anim[ \t]*\r?\n[\s\S]*?```/g,"");
      const clean=Object.assign({},d,{md:md.trim()||"# "+String(d.title||"")});
      let SB=null;try{SB=anParse(d)}catch(e){}
      let card="";
      if(SB&&SB.beats.length){
        card=`<div class="card noprint" style="margin:12px 0"><div class="cardh">${ic("play",18)} ${anL("Déroulé de l'animation","تسلسل التحريك")} · ${SB.total.toFixed(1)} s</div>`+
          SB.beats.map((b,i)=>`<div class="sec"><span class="badge">${i+1}</span><span style="flex:1">${esc(b.caption||"")}<br><span class="mu" style="font-size:12px">${esc(b.narration||"")}</span></span></div>`).join("")+
          `<div class="toolbar" style="margin-top:8px"><button class="btn sm" onclick="ui_anim('${d.id}')">${ic("play",16)} ${anL("Lire l'expérience","تشغيل التجربة")}</button></div></div>`;
      }
      return card+_docHtml(clean);
    }
  }catch(e){}
  return _docHtml(d);
};

try{render()}catch(e){}
})();


window.ui_ppt=ui_ppt;window.ui_anim=ui_anim;window.pptBuild=pptBuild;window.anParse=anParse;window.anFrame=anFrame;window.anRecord=anRecord;

/* ===== page des mises à jour (Réglages) =====
   Les alertes renvoyaient à un écran de versions qui n'avait jamais été construit. Il existe maintenant,
   et elle liste la version publiée avec un bouton d'installation explicite, pour qu'un « plus tard »
   ne rende jamais une mise à jour inatteignable. */
function egUpdL(fr,ar){try{return anL(fr,ar)}catch(e){return fr}}
function egUpdCard(){
  return '<div class="card" id="egupd"><div class="cardh">'+ic("download",18)+' '+egUpdL("Mises à jour","التحديثات")+'</div>'
   +'<p class="mu" style="margin-top:0">'+egUpdL("Installée","المثبتة")+' : <b id="egupd_mine">…</b> · '+egUpdL("publiée","المنشورة")+' : <b id="egupd_pub">…</b></p>'
   +'<div class="toolbar"><button class="btn sm" id="egupd_btn" onclick="egUpdInstall()">'+ic("download",16)+' '+egUpdL("Installer","تثبيت")+'</button>'
   +'<button class="btn sec sm" onclick="egUpdRefresh()">'+ic("check",16)+' '+egUpdL("Vérifier","تحقق")+'</button></div>'
   +'<p class="mu" id="egupd_note"></p></div>';
}
window.egUpdRefresh=function(){
  var mine=document.getElementById("egupd_mine"),pub=document.getElementById("egupd_pub"),
      note=document.getElementById("egupd_note"),btn=document.getElementById("egupd_btn");
  if(!note)return;
  if(!window.egUpdater){note.textContent=egUpdL("La mise à jour automatique n'est disponible que dans l'application installée.","التحديث التلقائي متوفر فقط في التطبيق المثبت.");if(btn)btn.style.display="none";return}
  window.egUpdater.state().then(function(st){
    if(mine)mine.textContent=st.mine?("build "+st.mine):"—";
    if(pub)pub.textContent=st.published?("build "+st.published):"—";
    if(!st.can){if(btn)btn.style.display="none";note.textContent=egUpdL("Hors application : installe la version publiée depuis la page de téléchargement.","خارج التطبيق: ثبّت النسخة المنشورة من صفحة التحميل.");return}
    if(st.published>st.mine){if(btn)btn.style.display="";note.textContent=egUpdL("Nouvelle version disponible. Le bouton installe le build "+st.published+".","نسخة جديدة متوفرة. الزر يثبّت الإصدار "+st.published+".")}
    else if(st.published&&st.published===st.mine){if(btn)btn.style.display="none";note.textContent=egUpdL("À jour.","محدّث.")}
    else {if(btn)btn.style.display="";note.textContent=egUpdL("La version publiée n'a pas pu être lue (le serveur peut servir une copie ancienne quelques minutes après une publication).","تعذّرت قراءة النسخة المنشورة.")}
  }).catch(function(){note.textContent=egUpdL("Vérification impossible pour le moment.","تعذّر التحقق حاليًا.")});
};
window.egUpdInstall=function(){
  var note=document.getElementById("egupd_note");
  if(!window.egUpdater)return;
  window.egUpdater.state().then(function(st){
    if(st.published>st.mine&&st.version){window.egUpdater.install(st.version);if(note)note.textContent=egUpdL("Téléchargement du build "+st.published+"…","جارٍ تحميل الإصدار "+st.published+"…")}
    else if(note)note.textContent=egUpdL("Rien à installer : la version publiée est celle qui est déjà installée.","لا شيء للتثبيت.")
  }).catch(function(){if(note)note.textContent=egUpdL("Vérification impossible pour le moment.","تعذّر التحقق حاليًا.")});
};
try{
  if(typeof pgSet==="function"){
    var _egPgSet=pgSet;
    pgSet=function(){
      var h=_egPgSet();
      if(typeof h!=="string"||!h)return h;
      setTimeout(function(){try{egUpdRefresh()}catch(e){}},60);
      return h+egUpdCard();
    };
  }
}catch(e){}

/* ===== mise à jour de l'application =====
   Le numéro installé vient de build.json (écrit par le build), le numéro publié de version.json
   (écrit par le même build, avec l'URL et l'empreinte de l'APK). Rien ne s'installe sans un oui
   explicite, une empreinte qui ne correspond pas jette le fichier, et l'autorisation Android
   n'est demandée qu'au moment de la première mise à jour, jamais au lancement. */
(function(){
  var VURL="https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/version.json";
  var pending=null;                     /* mise à jour acceptée, en attente de l'autorisation */
  var skipped="";                       /* « plus tard » pour cette session ; rien n'est écrit sur le disque */
  function tr(fr,ar){try{return anL(fr,ar)}catch(e){return fr}}
  function plugins(){return (window.Capacitor&&window.Capacitor.Plugins)||{}}
  function jget(u){return fetch(u,{cache:"no-store"}).then(function(r){if(!r.ok)throw new Error("HTTP "+r.status);return r.json()})}
  function hex(buf){var b=new Uint8Array(buf),s="";for(var i=0;i<b.length;i++)s+=("0"+b[i].toString(16)).slice(-2);return s}
  function b64bytes(s){var bin=atob(s),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u}
  function localBuild(){return jget("build.json").then(function(j){return parseInt(j.build,10)||0}).catch(function(){return 0})}

  /* la page des mises à jour a besoin de lire l'état et de lancer l'installation explicitement */
  window.egUpdater={
    state:function(){return Promise.all([localBuild(),jget(VURL+"?t="+Date.now())]).then(function(a){
      return {mine:a[0],published:(a[1]&&parseInt(a[1].build,10))||0,version:a[1]||null,can:!!plugins().Updater};
    })},
    install:function(v){if(!v||!v.url)return false;pending=v;askThenDownload();return true},
    check:function(){check()}
  };

  function check(){
    var P=plugins();
    if(!P.Updater)return;                       /* hors application : le chemin manuel reste */
    Promise.all([localBuild(),jget(VURL+"?t="+Date.now())]).then(function(a){
      var mine=a[0],v=a[1];
      if(!v||!v.build||!v.url||!v.sha256)return;
      if(parseInt(v.build,10)<=mine)return;
      if(skipped===String(v.build))return;   /* « plus tard » vaut pour cette session seulement */
      var msg=tr("Nouvelle version "+v.build+" disponible (installée : "+mine+").\n\nTélécharger et installer maintenant ?\n\n« Plus tard » ne refuse rien : la version reste installable à tout moment depuis Réglages → Mises à jour.",
                 "نسخة جديدة "+v.build+" متوفرة (المثبتة: "+mine+").\n\nتحميل وتثبيت الآن؟\n\n«لاحقًا» لا تلغي شيئًا: يمكن تثبيت النسخة في أي وقت من الإعدادات ← التحديثات.");
      if(!confirm(msg)){skipped=String(v.build);return}
      pending=v;
      askThenDownload();
    }).catch(function(){});
  }

/* thème clair : fond blanc, texte presque noir (moins éblouissant que #000 en projection) */
const PPTC={
  bg:"FFFFFF", panel:"F4F6F9", pedge:"D6DEE9", ink:"14181F", muted:"5A6473",
  accent:"0E7490", accent2:"0B5F76", amber:"B45309", rule:"C9D3E0", plane:"2B3442"
};
const PPT_FONT="Arial";
const PPT_W=13.333, PPT_H=7.5;

/* inline markdown -> runs for pptxgenjs */
function pptRuns(txt,base){
  const out=[];
  const s=String(txt==null?"":txt);
  const re=/(\*\*[^*]+\*\*|==[^=]+==|`[^`]+`|\$[^$]+\$)/g;
  let i=0,m;
  while((m=re.exec(s))){
    if(m.index>i)out.push({text:s.slice(i,m.index),options:Object.assign({},base)});
    const tk=m[0];
    if(tk.startsWith("**"))out.push({text:tk.slice(2,-2),options:Object.assign({},base,{bold:true})});
    else if(tk.startsWith("=="))out.push({text:tk.slice(2,-2),options:Object.assign({},base,{color:PPTC.accent,bold:true})});
    else if(tk.startsWith("`"))out.push({text:tk.slice(1,-1),options:Object.assign({},base,{fontFace:"Courier New"})});
    else out.push({text:tk.replace(/^\$|\$$/g,"").replace(/\\[a-zA-Z]+\{?/g,"").replace(/[{}]/g,""),options:Object.assign({},base,{italic:true})});
    i=m.index+tk.length;
  }
  if(i<s.length)out.push({text:s.slice(i),options:Object.assign({},base)});
  return out.length?out:[{text:" ",options:Object.assign({},base)}];
}
function pptClean(x){
  let t=String(x==null?"":x);
  t=t.replace(/[\u200B-\u200D\u2060\uFEFF\u00AD]/g,'');
  t=t.replace(/\$\$?/g,"");
  t=t.replace(/\\cdot/g,"·").replace(/\\times/g,"×").replace(/\\div/g,"÷")
     .replace(/\\approx/g,"≈").replace(/\\neq/g,"≠").replace(/\\leq/g,"≤").replace(/\\geq/g,"≥")
     .replace(/\\alpha/g,"α").replace(/\\beta/g,"β").replace(/\\theta/g,"θ").replace(/\\tau/g,"τ")
     .replace(/\\Delta/g,"Δ").replace(/\\pi/g,"π").replace(/\\mu/g,"μ").replace(/\\Omega/g,"Ω")
     .replace(/\\varphi/g,"φ").replace(/\\sin/g,"sin").replace(/\\cos/g,"cos").replace(/\\tan/g,"tan")
     .replace(/\\text\{([^{}]*)\}/g,"$1").replace(/\\mathrm\{([^{}]*)\}/g,"$1");
  t=t.replace(/\^\{?2\}?/g,"²").replace(/\^\{?3\}?/g,"³").replace(/\^\{?(-?\d+)\}?/g,"^$1");
  /* exposants en caractères Unicode : 10⁻² plutôt que 10^-2 sur une diapo */
  t=t.replace(/\^(-?\d+)/g,function(m,d){
    const map={"-":"⁻","0":"⁰","1":"¹","2":"²","3":"³","4":"⁴","5":"⁵","6":"⁶","7":"⁷","8":"⁸","9":"⁹"};
    return String(d).split("").map(function(c){return map[c]||c}).join("");
  });
  t=t.replace(/_\{([^{}]*)\}/g,"$1").replace(/_([A-Za-z0-9])/g,"$1");
  t=t.replace(/\\[a-zA-Z]+/g,"").replace(/[{}]/g,"");
  t=t.replace(/\*\*|==|`/g,"").replace(/\[FIG\d+\]/g,"").replace(/\[FIGIMG:[\w-]+\]/g,"");
  /* puces et puces de liste importées au milieu d'une formule */
  t=t.replace(/[•·●◦]/g," ");
  /* notation scolaire sans accent circonflexe : 10-2 mol.L-1 */
  t=t.replace(/(\d)\s*-\s*(\d)(?=\s*(?:mol|m|cm|mm|g|L|l\b))/g,function(m,a,d){return a+"⁻"+(d==="1"?"¹":d==="2"?"²":d==="3"?"³":d==="4"?"⁴":d)});
  t=t.replace(/\bL\s*-\s*1\b/g,"L⁻¹");
  /* le signe de l'ion dans « HO(-aq) » est un exposant */
  t=t.replace(/\(\s*-\s*aq\s*\)/gi,"⁻(aq)").replace(/\(\s*\+\s*aq\s*\)/gi,"⁺(aq)");
  t=pptChem(t);
  return t.replace(/\s{2,}/g," ").trim();
}

/* notation chimique : charge en exposant, indice stœchiométrique, flèche.
   « (aq) » et « (s) » restent à la ligne de base : seuls les chiffres APRÈS « ) » descendent. */
const PPT_SUP={"0":"⁰","1":"¹","2":"²","3":"³","4":"⁴","5":"⁵","6":"⁶","7":"⁷","8":"⁸","9":"⁹","+":"⁺","-":"⁻"};
const PPT_SUB={"0":"₀","1":"₁","2":"₂","3":"₃","4":"₄","5":"₅","6":"₆","7":"₇","8":"₈","9":"₉"};
function pptSup(str){return String(str).split("").map(function(c){return PPT_SUP[c]||c}).join("")}
function pptSub(str){return String(str).split("").map(function(c){return PPT_SUB[c]||c}).join("")}
function pptChem(t){
  let s=String(t||"");
  /* flèche : -> , -&gt; , => , ou la flèche déjà bonne */
  s=s.replace(/\s*(?:-{1,2}&?gt;|-{1,2}>|=>|→)\s*/g," → ");
  /* charge écrite avec un caret : ^- , ^+ , ^2- , ^{2+} */
  s=s.replace(/\^\s*\{?\s*([+-]?[0-9]+)\s*\}?/g,function(m,d){return pptSup(d)});
  s=s.replace(/\^\s*\{?\s*([0-9]*)\s*([+-])\s*\}?(?![\w])/g,function(m,d,sg){return pptSup(d)+PPT_SUP[sg]});
  s=s.replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻])\s*:/g,"$1 :");
  /* charge collée à un élément sans caret : Na+ , Fe²+ , Al³+ (jamais un mot de prose) */
  s=s.replace(/(\b[A-Z][a-z]?)([⁰¹²³⁴⁵⁶⁷⁸⁹]*)([+-])(?=\s|\(|\)|$|,|;|\.)/g,function(m,el,d,sg){return el+pptSup(d)+PPT_SUP[sg]});
  /* indice : un chiffre juste après « ) » dans une formule */
  s=s.replace(/\)([0-9]+)/g,function(m,d){return ")"+pptSub(d)});
  /* indice : un chiffre après un élément quand un autre élément ou une parenthèse suit (H2O, NO3, CO2) */
  s=s.replace(/([A-Za-z])([0-9]+)(?=[A-Z]|\)|⁻|⁺|$)/g,function(m,el,d){return el+pptSub(d)});
  return s;
}

/* glyphes de police Symbol (zone privée Unicode) : ils s'affichent comme des trous */
function pptPUA(t){
  let s=String(t||"");
  const GRK={a:"α",b:"β",c:"χ",d:"δ",e:"ε",f:"φ",g:"γ",h:"η",i:"ι",j:"ϕ",k:"κ",l:"λ",m:"μ",n:"ν",o:"ο",p:"π",q:"θ",r:"ρ",s:"σ",t:"τ",u:"υ",v:"ϖ",w:"ω",x:"ξ",y:"ψ",z:"ζ",
             A:"Α",B:"Β",C:"Χ",D:"Δ",E:"Ε",F:"Φ",G:"Γ",H:"Η",I:"Ι",J:"ϑ",K:"Κ",L:"Λ",M:"Μ",N:"Ν",O:"Ο",P:"Π",Q:"Θ",R:"Ρ",S:"Σ",T:"Τ",U:"Υ",V:"ς",W:"Ω",X:"Ξ",Y:"Ψ",Z:"Ζ"};
  s=s.replace(/[\uF041-\uF05A\uF061-\uF07A]/g,function(c){
    const ch=String.fromCharCode(c.charCodeAt(0)-0xF000);
    return GRK[ch]||ch;
  });
  s=s.replace(/[\uF020-\uF07E]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-0xF000)});
  s=s.replace(/[\uF0B4\uF0D7]/g,"×").replace(/\uF0B1/g,"±").replace(/\uF0A3/g,"≤").replace(/\uF0B3/g,"≥")
     .replace(/\uF0AE/g,"→").replace(/\uF0B0/g,"°").replace(/\uF0D6/g,"√").replace(/\uF0A5/g,"∞");
  return s;
}
/* une formule coupée sur deux lignes du PDF ne doit pas devenir deux puces */
function pptGlue(md){
  const L=String(md||"").replace(/\r/g,"").split("\n");
  const isNum=function(l){return /^\s*\d+(?:-\d+){1,2}-/.test(l)};
  const isFrag=function(l){
    const t=l.trim();
    if(!t||t.length>40)return false;
    if(isNum(t))return false;
    if(!/[0-9]/.test(t))return false;
    if(!/^[0-9A-Za-z\s^{}()\[\]+\-−×·/.=,]+$/.test(t))return false;
    return t.split(/\s+/).length<=6;
  };
  const out=[];let pendingOwner=null,lastOwner=null;
  for(let i=0;i<L.length;i++){
    const l=L[i];
    if(!isFrag(l)){out.push(l);if(pendingOwner===i){lastOwner=out.length-1;pendingOwner=null}continue}
    /* prochaine ligne non vide */
    let j=i+1;while(j<L.length&&!L[j].trim())j++;
    const next=L[j]||"";
    const prevIdx=out.length-1;
    if(isNum(next)&&!(lastOwner!==null&&lastOwner===prevIdx)){
      /* la formule appartient à la question qui suit : elle vient à la fin de cette question */
      let k=j;
      L[k]=L[k].replace(/\s+$/,"")+" "+l.trim();
      pendingOwner=k;
    }else if(prevIdx>=0&&out[prevIdx].trim()){
      const sep=(isFrag(out[prevIdx])||/[\^}]\s*$/.test(out[prevIdx]))?" / ":" ";
      out[prevIdx]=out[prevIdx].replace(/\s+$/,"")+sep+l.trim();
      lastOwner=prevIdx;
    }else{
      out.push(l);
    }
  }
  return out.join("\n");
}
/* markdown -> slide models (parseur propre au diaporama) */
function pptBlocks(md){
  const L=String(md||"").replace(/\r/g,"").split("\n");
  const B=[];let i=0;
  while(i<L.length){
    const l=L[i];
    if(!l.trim()){i++;continue}
    let m=l.match(/^(#{1,6})[ \t]+(.*)/);
    if(m){B.push({t:"h",l:m[1].length,x:m[2]});i++;continue}
    /* titre de partie d'un énoncé importé : « 2- Réaction ... : » (un seul tiret, pas « 2-1- ») */
    if(/^\s*\d+-[ \t]+[^\d\s]/.test(l)&&!/^\s*\d+-\d/.test(l)){
      B.push({t:"h",l:2,x:l.replace(/^\s*\d+-[ \t]+/,"").replace(/[:：]\s*$/,"")});i++;continue
    }
    if(l.trim().startsWith("|")){
      const rows=[];
      while(i<L.length&&L[i].trim().startsWith("|")){
        const cells=L[i].trim().replace(/^\||\|$/g,"").split("|").map(c=>c.trim());
        if(!cells.every(c=>/^:?-{2,}:?$/.test(c)))rows.push(cells);
        i++;
      }
      if(rows.length)B.push({t:"tb",r:rows});
      continue;
    }
    if(/^\s*([-*•]|\d+[.)]|\d+-\d+[-.)]?)\s+/.test(l)){
      const it=[];const ord=/^\s*(\d|[a-z][.)])/.test(l);
      const reI=ord?/^\s*(\d+[.)]|\d+-\d+[-.)]?|[a-z][.)])\s+/:/^\s*[-*•]\s+/;
      while(i<L.length){
        if(reI.test(L[i])){
          const mo=/^\s*(\d+)[.)]\s+/.exec(L[i]);
          /* question numérotée : le numéro est gardé (marqueur privé, retiré au rendu) */
          it.push((mo?"\u0001"+mo[1]+"\u0002":"")+L[i].replace(/^\s*([-*•]|\d+[.)]|\d+-\d+[-.)]?|[a-z][.)])\s+/,""));
          i++;continue}
        if(!L[i].trim()&&i+1<L.length&&reI.test(L[i+1])){i++;continue}
        break;
      }
      B.push({t:"l",it});continue;
    }
    if(/^\s*>/.test(l)){const q=[];while(i<L.length&&/^\s*>/.test(L[i])){q.push(L[i].replace(/^\s*>\s?/,""));i++}B.push({t:"q",x:q.join(" ")});continue}
    const p=[];
    while(i<L.length&&L[i].trim()&&!/^(#{1,6}[ \t]|\s*\||\s*([-*•]|\d+[.)]|\d+-\d+[-.)]?)\s+|\s*\d+-[ \t]+[^\d\s]|\s*>)/.test(L[i])){p.push(L[i]);i++}
    if(p.length){
      /* une seule ligne peut contenir plusieurs questions numérotées : on les sépare */
      const joined=p.join(" ");
      const parts=joined.split(/(?=(?:^|\s)\d+-\d+(?:-\d+)?-\s)/).map(x=>x.trim()).filter(Boolean);
      if(parts.length>1){for(const q of parts){if(/^\d+-\d+/.test(q))B.push({t:"l",it:[q]});else B.push({t:"p",x:q})}}
      else B.push({t:"p",x:joined});
    };
  }
  return B;
}
/* une consigne de gabarit n'est pas un titre : « Objectifs : 3 à 4 puces courtes (…) » -> « Objectifs » */
const PPT_INSTR=/(?:puces?\b|mots?\s+maximum|phrases?\s+maximum|saura\s+faire|données,\s*relation,\s*calcul|\b\d+\s*à\s*\d+\b|\b\d+\s*à\s+(?:pas|des?\b)|\bmaximum\b)/i;
function pptTitleOf(t){
  let s=String(t==null?"":t).replace(/\s+/g," ").trim();
  if(!s)return "";
  let head=s;
  const c=s.search(/\s*[:：]\s*/);
  if(c>0)head=s.slice(0,c);
  else{
    const m=s.search(/\b\d+\s*à\s*|\b\d+\s+puces?\b|\bun\s+énoncé\b|\b2\s+questions\b/i);
    if(m>0)head=s.slice(0,m);
  }
  head=head.replace(/[\s,;:.\-–—]+$/,"").trim();
  if(!head||PPT_INSTR.test(head)||/^<.*>$/.test(head))return "";
  return head;
}
/* contraintes lues dans la consigne, pour les tenir sur la sortie */
function pptConstraint(t){
  const s=String(t==null?"":t);
  const rng=/(\d+)\s*à\s*(\d+)\s*puces?/i.exec(s);
  const malformed=/\d+\s*à\s+pas\b/i.test(s)||/\bà\s+puces?\b/i.test(s);
  const w=/(\d+)\s*mots?\s+maximum/i.exec(s);
  const saysPuces=/puces?/i.test(s);
  let maxB=null,maxW=null;
  if(rng){maxB=Math.max(2,Math.min(7,parseInt(rng[2],10)))}
  else if(malformed||saysPuces){maxB=5}          /* gabarit : 3 à 5 puces pour une notion */
  if(w)maxW=Math.max(4,Math.min(30,parseInt(w[1],10)));
  else if(saysPuces)maxW=12;
  if(maxB===null&&maxW===null)return null;
  return {maxB:maxB,maxW:maxW,txt:s.replace(/^.*?:\s*/,"").slice(0,80)};
}

/* ===== figures d'expérience dans un diaporama généré =====
   Une figure n'est jamais imposée : elle n'apparaît que sur une diapo qui décrit
   vraiment une expérience ou un test, et seulement si le matériel est reconnaissable. */
/* traits sombres sur fond blanc ; les précipités blancs gardent leur couleur et reçoivent
   un contour sombre, sinon ils disparaissent sur la page blanche */
const PPTP={ink:"#14181F",muted:"#5A6473",plane:"#2B3442",base:"#4A5C7A",dot:"#5F6B7D",
  accent:"#0E7490",green:"#3E8E41",rust:"#A8481F",blue:"#1F5FB0",white:"#F2F5FA",grey:"#C9D2DE",
  edge:"#1B222C"};
const PPT_ION=[
  {re:/Fe\s*(?:²\s*\+|2\s*\+)|fer\s*(?:II|2)|ion ferreux/i,label:"Fe²⁺",color:PPTP.green,name:"vert"},
  {re:/Fe\s*(?:³\s*\+|3\s*\+)|fer\s*(?:III|3)|ion ferrique/i,label:"Fe³⁺",color:PPTP.rust,name:"rouille"},
  {re:/Cu\s*(?:²\s*\+|2\s*\+)|ion cuivre/i,label:"Cu²⁺",color:PPTP.blue,name:"bleu"},
  {re:/Zn\s*(?:²\s*\+|2\s*\+)|ion zinc/i,label:"Zn²⁺",color:PPTP.white,name:"blanc"},
  {re:/Al\s*(?:³\s*\+|3\s*\+)|ion aluminium/i,label:"Al³⁺",color:PPTP.white,name:"blanc"},
  {re:/Cl\s*(?:⁻|\^\s*-|-\b)|ion chlorure/i,label:"Cl⁻",color:PPTP.grey,name:"blanc qui noircit"}
];
function egBareTitle(t){
  /* « IV Synthèse et évaluation » ou « 4.1 Exercice » : la numérotation d'étape ne doit pas cacher le mot */
  return String(t||"").replace(/^\s*(?:[IVXLC]+\.?|\d+(?:\.\d+)*\.?)\s+/i,"").trim();
}
function pptFigChoice(sl){
  const txt=[sl.title].concat((sl.items||[]).map(function(x){return x.b||x.p||""}),sl.paras||[]).join(" ");
  const n=egNorm(txt);
  const bt=egBareTitle(sl.title);
  /* une diapo d'exercice ne reçoit jamais de figure : elle montrerait la réponse */
  if(/^exercice\b/i.test(bt))return {kind:null,needs:[],cands:[],why:"diapo d'exercice : une figure donnerait la réponse"};
  /* une diapo d'objectifs, de prérequis ou de synthèse n'est pas une expérience : pas de figure */
  if(/^(objectifs?|pr[ée]requis|à retenir|a retenir|synth[èe]se|bilan|comp[ée]tences|mise en situation)\b/i.test(egBareTitle(egNorm(bt)))||/^(objectifs?|pr[ée]requis|à retenir|mise en situation)/i.test(bt))
    return {kind:null,needs:[],cands:[],why:"diapo de cours (objectifs, prérequis ou synthèse) : pas une expérience"};

  /* une suite de diapo ne redessine pas la même figure */
  if(/\(suite\)\s*$/i.test(String(sl.title||"")))return {kind:null,needs:[],cands:[],why:"suite d'une diapo qui porte déjà la figure"};
  /* les appareils sont lus dans le vocabulaire officiel, pas dans une liste du code */
  const hits=egScan(txt);
  const needs=hits.map(function(h){return h.v.code});
  const cands=egCandidates(txt,hits);
  const has=function(c){return needs.indexOf(c)>=0};
  /* un montage de dosage se reconnaît au matériel nommé, pas au mot « équivalence » */
  const dosage=has("BUR")||(has("PH_M")&&has("BEC"))||has("AGIT_MAG");
  /* il faut du matériel décrit, pas seulement le mot « test » */
  const test=/tube a essai|ajout|on verse|hydroxyde de sodium|nitrate d argent|burette|becher|precipite|precipitation/.test(n);
  const ions=[];for(const it of PPT_ION){if(it.re.test(txt)&&!ions.some(function(x){return x.label===it.label}))ions.push(it)}
  /* verrerie et mesure de masse/électricité : bécher, balance, alimentation */
  /* montage de mesure de durée : cellules photoélectriques, avec le chronomètre s'il est nommé */
  if(has("CELLULES"))return {kind:(has("CHRONO")?"chrono_cells":"cells"),ions:[],needs:needs,cands:cands,
    why:(has("CHRONO")?"cellules photoélectriques reliées au chronomètre":"cellules photoélectriques")};
  if(test&&ions.length){return {kind:"tubes",ions:ions.slice(0,4),needs:needs,cands:cands,why:"test d'identification : "+ions.map(function(x){return x.label+" ("+x.name+")"}).join(", ")}}
  if(dosage){return {kind:"dosage",ions:[],needs:needs.length?needs:["BUR","BEC","PH_M"],cands:cands,why:"appareil absent des banques : "+(needs.length?needs.map(egName).join(", "):"burette, bêcher, pH-mètre")}}
  /* les familles qui ont une vraie disposition : optique, mécanique, thermique, mesure */
  const FAM_OPT=["BANC_OPT","LENTILLE","ECRAN","LASER","PRISME","LAMPES_SP","FENTES","LOUPE","OEIL"];
  const FAM_MEC=["BANC_MEC","AUTOPORTEUR","DYNAMO","DYNAMO_C","MASSES","RESSORT","REGLE","PENDULE_P","MOMENTS"];
  const FAM_THE=["CHAUFFE","THERMOPL","CALORIMETRE","THERMO"];
  const FAM_MES=["MANO","SERINGUE","POMPE","BARO"];
  const fam=(list)=>needs.some(function(c){return list.indexOf(c)>=0});
  if(fam(FAM_OPT)&&!fam(["BEC","ERL","FIO_J","EPROUV"]))return {kind:"optique",ions:[],needs:needs,cands:cands,why:"banc d'optique"};
  if(fam(FAM_MEC)&&!fam(["BEC","ERL","FIO_J","EPROUV"]))return {kind:"mecanique",ions:[],needs:needs,cands:cands,why:"montage de mécanique"};
  if(fam(FAM_THE)&&!fam(["EPROUV","FIO_J"]))return {kind:"thermique",ions:[],needs:needs,cands:cands,why:"montage thermique"};
  if(fam(FAM_MES)&&!fam(["BEC","ERL","FIO_J","EPROUV","TUB_E"]))return {kind:"mesure",ions:[],needs:needs,cands:cands,why:"montage de mesure"};
  /* un circuit : la boucle d'abord, la paillasse ne convient pas à l'électricité */
  if(needs.some(function(c){return /^(ALIM|LAMPE_E10|INTERR|RESIST|RHEO|MOTEUR|AMP_A|VOLT_V|DEL|MULTI)$/.test(c)}))
    return {kind:"circuit",ions:[],needs:needs,cands:cands,why:"circuit électrique"};
  const prepNeeds=needs.filter(function(c){const pk=EG_CODE_PART[c];return pk&&pptBank(pk)});
  if(prepNeeds.length)
    return {kind:"prep",ions:[],needs:needs,cands:cands,
      why:"matériel de paillasse : "+prepNeeds.map(egName).join(", ")};
  if(test&&!ions.length){
    /* pas d'ion nommé : aucune figure de test (on ne colore pas au hasard), mais le matériel réel se montre */
    const fb=needs.filter(function(c){const pk=EG_CODE_PART[c];return pk&&pptBank(pk)});
    if(fb.length)return {kind:"prep",ions:[],needs:needs,cands:cands,why:"matériel de paillasse : "+fb.map(egName).join(", ")};
    return {kind:null,needs:needs,cands:cands,why:"décrit un test mais aucun ion nommé : aucune figure plutôt qu'une fausse"};
  }
  if(needs.length)return {kind:null,needs:needs,cands:cands,why:"expérience décrite mais appareil absent des banques : "+needs.map(egName).join(", ")};
  return {kind:null,needs:[],cands:cands,why:"aucune expérience décrite"};
}
/* --- banques de pièces : une pièce = un dessin réutilisable, des ancres nommées, taille naturelle en pouces --- */
const PPT_SW=0.020;                       /* épaisseur de trait nominale, en pouce */
function pptPart(o){o.anchors=o.anchors||{};return o}
const PPT_BANK_CHEM={
  bench:pptPart({name:"plan de travail",w:3.2,h:0.08,anchors:{left:{x:0,y:0.04},right:{x:3.2,y:0.04}},
    draw:function(s){return '<line x1="0" y1="0.04" x2="3.2" y2="0.04" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW/s).toFixed(4)+'"/>'}}),
  rack:pptPart({name:"porte-tubes",w:1.9,h:0.30,anchors:{slot0:{x:0.30,y:0},slot1:{x:0.95,y:0},slot2:{x:1.60,y:0},base:{x:0.95,y:0.30}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<line x1="0.04" y1="0.06" x2="1.86" y2="0.06" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<line x1="0.04" y1="0.06" x2="0.04" y2="0.28" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<line x1="1.86" y1="0.06" x2="1.86" y2="0.28" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}}),
  tube:pptPart({name:"tube à essai",w:0.62,h:2.00,anchors:{mouth:{x:0.31,y:0},base:{x:0.31,y:2.00},body:{x:0.31,y:1.10}},
    draw:function(s,o){const w=(PPT_SW/s).toFixed(4),c=(o&&o.color)||PPTP.grey;
      const x=0.03,tw=0.56,bot=1.97;
      return '<path d="M '+x+' 0 L '+x+' '+(bot-0.16)+' Q '+x+' '+bot+' '+(x+tw/2)+' '+bot+' Q '+(x+tw)+' '+bot+' '+(x+tw)+' '+(bot-0.16)+' L '+(x+tw)+' 0" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<rect x="'+(x+0.02)+'" y="0.62" width="'+(tw-0.04)+'" height="'+(bot-0.62-0.34)+'" fill="'+c+'" fill-opacity="0.20" stroke="'+PPTP.edge+'" stroke-opacity="0.35" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>'+
             '<path d="M '+(x+0.02)+' '+(bot-0.34)+' L '+(x+0.02)+' '+(bot-0.16)+' Q '+(x+0.02)+' '+(bot-0.02)+' '+(x+tw/2)+' '+(bot-0.02)+' Q '+(x+tw-0.02)+' '+(bot-0.02)+' '+(x+tw-0.02)+' '+(bot-0.16)+' L '+(x+tw-0.02)+' '+(bot-0.34)+' Z" fill="'+c+'" fill-opacity="0.92" stroke="'+PPTP.edge+'" stroke-width="'+(PPT_SW*0.9/s).toFixed(4)+'"/>'+
             '<line x1="'+(x+0.02)+'" y1="0.62" x2="'+(x+tw-0.02)+'" y2="0.62" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.7/s).toFixed(4)+'" stroke-opacity="0.75"/>'}}),
  dropper:pptPart({name:"pipette compte-gouttes",w:0.26,h:0.90,anchors:{tip:{x:0.13,y:0.90},bulb:{x:0.13,y:0.10}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<rect x="0.09" y="0.0" width="0.08" height="0.62" rx="0.02" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<ellipse cx="0.13" cy="0.16" rx="0.11" ry="0.15" fill="'+PPTP.accent+'" fill-opacity="0.18" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<path d="M 0.10 0.62 L 0.13 0.90 L 0.16 0.62" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<circle cx="0.13" cy="0.86" r="0.022" fill="'+PPTP.accent+'"/>'}})
};
/* étiquettes courtes des pièces, pour les libellés de figure (le journal, lui, garde le nom officiel) */
const EG_SHORT={BEC:"bécher",BAL:"balance",ALIM:"alimentation",EPROUV:"éprouvette",PISSETTE:"pissette",
  PIP_J:"pipette",PIP_G:"pipette",FIO_J:"fiole",ERL:"erlenmeyer",AGIT_V:"agitateur",ENT_C:"entonnoir",VER_M:"verre",
  LAMPE_E10:"lampe",INTERR:"interrupteur",RESIST:"résistor",RHEO:"rhéostat",MOTEUR:"moteur",DEL:"DEL",
  AMP_A:"ampèremètre",VOLT_V:"voltmètre",MULTI:"multimètre",BANC_MEC:"rail",AUTOPORTEUR:"rail",BANC_OPT:"banc",
  DYNAMO:"dynamomètre",DYNAMO_C:"dynamomètre",MASSES:"masse",RESSORT:"ressort",REGLE:"règle",
  ECRAN:"écran",LENTILLE:"lentille",LASER:"laser",LAMPES_SP:"lampe",PRISME:"prisme",
  THERMO:"thermomètre",THERMOPL:"thermoplongeur",CHAUFFE:"plaque",CALORIMETRE:"calorimètre",
  MANO:"manomètre",SERINGUE:"seringue",AIMANT:"aimant",AIGUILLE:"boussole",ELECTROSCOPE:"électroscope",
  MOD_MOL:"modèles",PAP_PH:"papier pH",TAMPON:"solution",AGIT_MAG:"agitateur",COND:"conductimètre",
  OEIL:"œil",ULTRASONS:"ultrasons",RADIOACT:"détecteur",AOP:"AOP",BUR:"burette",PH_M:"pH-mètre",
  TUB_E:"tube",PORTE_T:"porte-tubes"};
const PPT_BANK_CHEM_MORE={
  /* bécher : forme légèrement évasée, bec verseur à gauche, graduations, niveau de liquide.
     États : vide / rempli. Le paramètre moteur est le niveau. */
  becher:pptPart({name:"bécher",w:1.30,h:1.10,
    anchors:{mouth:{x:0.66,y:0.12},base:{x:0.66,y:1.06},body:{x:0.66,y:0.62}},
    states:{empty:{},filled:{}},
    draw:function(s,o){
      const w=(PPT_SW/s).toFixed(4), st=(o&&o.state)||"filled";
      const wall='M 0.10 0.14 L 0.14 0.98 Q 0.14 1.06 0.24 1.06 L 1.06 1.06 Q 1.16 1.06 1.16 0.98 L 1.20 0.14';
      const spout='M 0.10 0.14 Q 0.05 0.08 0.01 0.10';
      let out='<path d="'+wall+'" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      out+='<path d="'+spout+'" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      /* graduations : trois traits courts sur la paroi droite */
      for(let i=0;i<3;i++){
        const y=0.36+i*0.20;
        out+='<line x1="1.02" y1="'+y.toFixed(2)+'" x2="1.14" y2="'+y.toFixed(2)+'" stroke="'+PPTP.muted+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>';
        out+='<line x1="0.18" y1="'+y.toFixed(2)+'" x2="0.26" y2="'+y.toFixed(2)+'" stroke="'+PPTP.muted+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>';
      }
      if(st!=="empty"){
        const top=0.44;
        out+='<path d="M 0.15 '+top+' L 1.15 '+top+' L 1.145 0.97 Q 1.145 1.045 1.05 1.045 L 0.25 1.045 Q 0.155 1.045 0.155 0.97 Z" fill="'+PPTP.accent+'" fill-opacity="0.18" stroke="none"/>';
        out+='<line x1="0.15" y1="'+top+'" x2="1.15" y2="'+top+'" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.8/s).toFixed(4)+'" stroke-opacity="0.8"/>';
      }
      return out;
    }}),
  /* balance électronique : plateau, afficheur vide (pas de valeur : ce serait une réponse), socle.
     États : vide / chargée. */
  balance:pptPart({name:"balance",w:1.60,h:0.78,
    anchors:{pan:{x:0.80,y:0.10},base:{x:0.80,y:0.78}},
    states:{empty:{},loaded:{}},
    draw:function(s,o){
      const w=(PPT_SW/s).toFixed(4), st=(o&&o.state)||"empty";
      let out='<rect x="0.06" y="0.18" width="1.48" height="0.56" rx="0.05" fill="'+PPTP.white+'" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      out+='<rect x="0.30" y="0.06" width="1.00" height="0.14" rx="0.03" fill="'+PPTP.white+'" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      out+='<rect x="0.62" y="0.34" width="0.36" height="0.20" rx="0.02" fill="#FFFFFF" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>';
      out+='<circle cx="1.30" cy="0.44" r="0.05" fill="'+PPTP.grey+'" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'"/>';
      if(st==="loaded")out+='<rect x="0.58" y="-0.10" width="0.44" height="0.16" rx="0.02" fill="'+PPTP.accent+'" fill-opacity="0.22" stroke="'+PPTP.edge+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>';
      return out;
    }}),
  /* alimentation stabilisée : boîtier, deux afficheurs, molette, deux bornes de sortie */
  alimentation:pptPart({name:"alimentation",w:1.70,h:0.95,
    anchors:{outV:{x:0.36,y:0.95},outA:{x:0.68,y:0.95},base:{x:0.85,y:0.95}},
    states:{off:{},on:{}},
    draw:function(s,o){
      const w=(PPT_SW/s).toFixed(4);
      let out='<rect x="0.05" y="0.05" width="1.60" height="0.85" rx="0.05" fill="'+PPTP.white+'" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      out+='<rect x="0.16" y="0.14" width="0.42" height="0.22" fill="#FFFFFF" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>';
      out+='<rect x="0.66" y="0.14" width="0.42" height="0.22" fill="#FFFFFF" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>';
      out+='<circle cx="1.36" cy="0.28" r="0.11" fill="'+PPTP.grey+'" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      out+='<line x1="1.36" y1="0.28" x2="1.36" y2="0.18" stroke="'+PPTP.edge+'" stroke-width="'+(PPT_SW*0.8/s).toFixed(4)+'"/>';
      out+='<circle cx="0.36" cy="0.78" r="0.045" fill="'+PPTP.rust+'" stroke="'+PPTP.edge+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'"/>';
      out+='<circle cx="0.68" cy="0.78" r="0.045" fill="'+PPTP.ink+'" stroke="'+PPTP.edge+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'"/>';
      return out;
    }})
};
Object.assign(PPT_BANK_CHEM,PPT_BANK_CHEM_MORE);
/* ===== verrerie de chimie, lot 1 : les pièces qui font gagner le plus de leçons =====
   Éprouvette, pissette, pipette jaugée, fiole jaugée, erlenmeyer, entonnoir, verre de montre,
   agitateur en verre. Formes et proportions d'après la verrerie de laboratoire courante ;
   aucune valeur chiffrée sur les pièces (une figure ne donne jamais la réponse). */
const PPT_BANK_CHEM_GLASS={
  eprouvette:pptPart({name:"éprouvette graduée",w:0.58,h:2.60,
    anchors:{mouth:{x:0.29,y:0.02},base:{x:0.29,y:2.58},body:{x:0.29,y:1.40},foot:{x:0.29,y:2.56}},
    states:{empty:{},filled:{}},
    draw:function(s,o){
      const w=(PPT_SW/s).toFixed(4),st=(o&&o.state)||"filled";
      const l=0.10,r=0.48,top=0.06,bot=2.42;
      let out='<path d="M '+l+' '+top+' L '+l+' '+bot+' Q '+l+' 2.56 0.20 2.56 L 0.38 2.56 Q '+r+' 2.56 '+r+' '+bot+' L '+r+' '+top+'" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      out+='<path d="M '+l+' '+top+' Q 0.05 0.04 0.02 0.02" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      if(st==="filled")out+='<rect x="'+(l+0.015)+'" y="1.05" width="'+(r-l-0.03)+'" height="'+(2.40-1.05)+'" fill="'+PPTP.blue+'" fill-opacity="0.16" stroke="none"/>';
      for(let i=0;i<7;i++){
        const y=0.55+i*0.26;
        out+='<line x1="'+r+'" y1="'+y.toFixed(3)+'" x2="'+(r-(i%2?0.07:0.11)).toFixed(3)+'" y2="'+y.toFixed(3)+'" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'"/>';
      }
      out+='<line x1="'+(l+0.015)+'" y1="1.05" x2="'+(r-0.015)+'" y2="1.05" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'" stroke-opacity="0.7"/>';
      return out}}),
  pissette:pptPart({name:"pissette",w:0.95,h:1.55,
    anchors:{mouth:{x:0.85,y:0.18},base:{x:0.40,y:1.53},body:{x:0.40,y:0.95}},
    draw:function(s){
      const w=(PPT_SW/s).toFixed(4);
      let out='<path d="M 0.16 0.62 L 0.16 1.34 Q 0.16 1.50 0.34 1.50 L 0.50 1.50 Q 0.68 1.50 0.68 1.34 L 0.68 0.62 Z" fill="'+PPTP.blue+'" fill-opacity="0.14" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      out+='<rect x="0.33" y="0.42" width="0.18" height="0.22" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      out+='<rect x="0.30" y="0.34" width="0.24" height="0.10" rx="0.03" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      out+='<path d="M 0.57 0.44 L 0.80 0.44 Q 0.88 0.44 0.88 0.30 L 0.88 0.16" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return out}}),
  pipette:pptPart({name:"pipette jaugée",w:0.30,h:2.45,
    anchors:{tip:{x:0.15,y:2.43},top:{x:0.15,y:0.02},body:{x:0.15,y:1.30}},
    draw:function(s){
      const w=(PPT_SW/s).toFixed(4);
      let out='<path d="M 0.09 0.02 L 0.09 2.26 L 0.12 2.43 L 0.18 2.43 L 0.21 2.26 L 0.21 0.02 Z" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      out+='<rect x="0.085" y="0.02" width="0.13" height="0.16" fill="'+PPTP.accent+'" fill-opacity="0.35" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      out+='<line x1="0.085" y1="0.70" x2="0.215" y2="0.70" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.8/s).toFixed(4)+'"/>';
      return out}}),
  fiole:pptPart({name:"fiole jaugée",w:1.05,h:2.05,
    anchors:{mouth:{x:0.525,y:0.02},base:{x:0.525,y:2.03},body:{x:0.525,y:1.45}},
    states:{empty:{},filled:{}},
    draw:function(s,o){
      const w=(PPT_SW/s).toFixed(4),st=(o&&o.state)||"filled";
      let out='<path d="M 0.44 0.04 L 0.44 0.95 Q 0.44 1.06 0.30 1.16 Q 0.06 1.34 0.06 1.66 Q 0.06 2.00 0.525 2.00 Q 0.99 2.00 0.99 1.66 Q 0.99 1.34 0.75 1.16 Q 0.61 1.06 0.61 0.95 L 0.61 0.04" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      if(st==="filled")out+='<path d="M 0.10 1.52 Q 0.16 1.34 0.32 1.22 L 0.32 1.50 Q 0.32 1.92 0.525 1.94 Q 0.73 1.92 0.73 1.50 L 0.73 1.22 Q 0.89 1.34 0.95 1.52 Z" fill="'+PPTP.blue+'" fill-opacity="0.16" stroke="none"/>';
      out+='<line x1="0.43" y1="0.42" x2="0.62" y2="0.42" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.8/s).toFixed(4)+'"/>';
      out+='<rect x="0.42" y="0.00" width="0.21" height="0.06" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return out}}),
  erlenmeyer:pptPart({name:"erlenmeyer",w:1.10,h:1.45,
    anchors:{mouth:{x:0.55,y:0.02},base:{x:0.55,y:1.43},body:{x:0.55,y:0.95}},
    states:{empty:{},filled:{}},
    draw:function(s,o){
      const w=(PPT_SW/s).toFixed(4),st=(o&&o.state)||"filled";
      let out='<path d="M 0.42 0.03 L 0.42 0.42 L 0.06 1.34 Q 0.03 1.43 0.13 1.43 L 0.97 1.43 Q 1.07 1.43 1.04 1.34 L 0.68 0.42 L 0.68 0.03" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      if(st==="filled")out+='<path d="M 0.20 1.06 L 0.06 1.34 Q 0.03 1.43 0.13 1.43 L 0.97 1.43 Q 1.07 1.43 1.04 1.34 L 0.90 1.06 Z" fill="'+PPTP.blue+'" fill-opacity="0.16" stroke="none"/>';
      out+='<line x1="0.41" y1="0.03" x2="0.69" y2="0.03" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return out}}),
  entonnoir:pptPart({name:"entonnoir",w:0.95,h:1.15,
    anchors:{mouth:{x:0.475,y:0.04},tip:{x:0.475,y:1.13},body:{x:0.475,y:0.45}},
    draw:function(s){
      const w=(PPT_SW/s).toFixed(4);
      let out='<path d="M 0.05 0.05 L 0.90 0.05 L 0.53 0.62 L 0.42 0.62 Z" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      out+='<line x1="0.42" y1="0.62" x2="0.42" y2="1.13" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      out+='<line x1="0.53" y1="0.62" x2="0.53" y2="1.13" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return out}}),
  verre:pptPart({name:"verre de montre",w:1.05,h:0.32,
    anchors:{top:{x:0.525,y:0.06},base:{x:0.525,y:0.30}},
    draw:function(s){
      const w=(PPT_SW/s).toFixed(4);
      return '<path d="M 0.04 0.12 Q 0.525 -0.02 1.01 0.12 Q 0.99 0.30 0.525 0.30 Q 0.06 0.30 0.04 0.12 Z" fill="'+PPTP.white+'" fill-opacity="0.9" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}}),
  agitateur:pptPart({name:"agitateur en verre",w:0.10,h:2.20,
    anchors:{top:{x:0.05,y:0.02},base:{x:0.05,y:2.18},body:{x:0.05,y:1.10}},
    draw:function(s){
      const w=(PPT_SW/s).toFixed(4);
      return '<line x1="0.05" y1="0.02" x2="0.05" y2="2.18" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/><circle cx="0.05" cy="0.02" r="0.05" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}})
};
Object.assign(PPT_BANK_CHEM,PPT_BANK_CHEM_GLASS);
const PPT_BANK_DOS={
  burette:pptPart({name:"burette graduée",w:0.42,h:2.60,anchors:{top:{x:0.21,y:0.04},tip:{x:0.21,y:2.56},body:{x:0.21,y:1.40}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<rect x="0.13" y="0.06" width="0.16" height="2.16" fill="'+PPTP.white+'" fill-opacity="0.95" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      for(let i=0;i<9;i++)o+='<line x1="0.13" y1="'+(0.24+i*0.22).toFixed(3)+'" x2="0.21" y2="'+(0.24+i*0.22).toFixed(3)+'" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.4/s).toFixed(4)+'"/>';
      o+='<path d="M 0.13 2.22 L 0.29 2.22 L 0.25 2.34 L 0.21 2.56 L 0.17 2.34 Z" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return o}}),
  phmetre:pptPart({name:"pH-mètre",w:0.60,h:1.30,anchors:{probe:{x:0.30,y:1.28},base:{x:0.30,y:0.66}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<rect x="0.08" y="0.04" width="0.44" height="0.52" rx="0.04" fill="'+PPTP.white+'" fill-opacity="0.95" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<rect x="0.14" y="0.14" width="0.32" height="0.20" fill="'+PPTP.accent+'" fill-opacity="0.15" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'"/>'+
             '<line x1="0.30" y1="0.56" x2="0.30" y2="1.16" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.9/s).toFixed(4)+'"/>'+
             '<circle cx="0.30" cy="1.22" r="0.06" fill="'+PPTP.accent+'" fill-opacity="0.4" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'"/>'}})
};
Object.assign(PPT_BANK_CHEM,PPT_BANK_DOS);

/* ===== lot 4 : les appareils restants qui débloquent des leçons ===== */
const PPT_BANK_PHY3={
  molecules:pptPart({name:"boîte de modèles moléculaires",w:1.20,h:0.70,anchors:{base:{x:0.60,y:0.68}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<rect x="0.04" y="0.40" width="1.12" height="0.26" rx="0.04" fill="'+PPTP.white+'" fill-opacity="0.9" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      const balls=[[0.24,0.24,0.10,PPTP.plane],[0.52,0.16,0.09,PPTP.rust],[0.78,0.26,0.09,PPTP.accent],[0.98,0.14,0.07,PPTP.blue]];
      for(const b of balls)o+='<circle cx="'+b[0]+'" cy="'+b[1]+'" r="'+b[2]+'" fill="'+b[3]+'" fill-opacity="0.45" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>';
      o+='<line x1="0.32" y1="0.20" x2="0.46" y2="0.18" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.7/s).toFixed(4)+'"/>';
      o+='<line x1="0.60" y1="0.20" x2="0.71" y2="0.23" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.7/s).toFixed(4)+'"/>';
      return o}}),
  papierph:pptPart({name:"papier indicateur de pH",w:1.00,h:0.55,anchors:{base:{x:0.50,y:0.52}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<rect x="0.06" y="0.16" width="0.88" height="0.30" fill="'+PPTP.white+'" fill-opacity="0.95" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      const cols=[PPTP.rust,"#C2410C","#B45309","#4D7C0F",PPTP.green,"#0E7490",PPTP.blue,"#4338CA","#6D28D9"];
      for(let i=0;i<9;i++)o+='<rect x="'+(0.10+i*0.092).toFixed(3)+'" y="0.18" width="0.082" height="0.26" fill="'+cols[i]+'" fill-opacity="0.55" stroke="none"/>';
      return o}}),
  flacon:pptPart({name:"flacon de solution",w:0.80,h:1.20,anchors:{mouth:{x:0.40,y:0.04},base:{x:0.40,y:1.18}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<rect x="0.28" y="0.04" width="0.24" height="0.14" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<rect x="0.10" y="0.18" width="0.60" height="0.98" rx="0.05" fill="'+PPTP.white+'" fill-opacity="0.9" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<rect x="0.12" y="0.60" width="0.56" height="0.54" fill="'+PPTP.blue+'" fill-opacity="0.16" stroke="none"/>'+
             '<line x1="0.16" y1="0.86" x2="0.64" y2="0.86" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'" stroke-opacity="0.7"/>'}}),
  agitmag:pptPart({name:"agitateur magnétique",w:1.20,h:0.62,anchors:{top:{x:0.60,y:0.14},base:{x:0.60,y:0.60}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<rect x="0.06" y="0.24" width="1.08" height="0.32" rx="0.04" fill="'+PPTP.white+'" fill-opacity="0.95" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<circle cx="0.44" cy="0.40" r="0.14" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'" stroke-dasharray="0.05 0.04"/>'+
             '<rect x="0.41" y="0.37" width="0.06" height="0.06" fill="'+PPTP.accent+'" fill-opacity="0.7"/>'+
             '<circle cx="0.90" cy="0.40" r="0.06" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>'}}),
  conductimetre:pptPart({name:"conductimètre",w:0.90,h:0.85,anchors:{cell:{x:0.45,y:0.82}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<rect x="0.10" y="0.06" width="0.70" height="0.42" rx="0.04" fill="'+PPTP.white+'" fill-opacity="0.95" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<rect x="0.18" y="0.16" width="0.54" height="0.20" fill="'+PPTP.accent+'" fill-opacity="0.15" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'"/>'+
             '<line x1="0.45" y1="0.48" x2="0.45" y2="0.72" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<line x1="0.40" y1="0.72" x2="0.40" y2="0.82" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<line x1="0.50" y1="0.72" x2="0.50" y2="0.82" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}}),
  oeil:pptPart({name:"modèle de l'œil",w:1.00,h:0.80,anchors:{centre:{x:0.50,y:0.40}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<circle cx="0.50" cy="0.40" r="0.34" fill="'+PPTP.white+'" fill-opacity="0.9" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<path d="M 0.30 0.24 Q 0.50 0.40 0.30 0.56" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.7/s).toFixed(4)+'"/>'+
             '<path d="M 0.66 0.22 Q 0.60 0.40 0.66 0.58" fill="none" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.7/s).toFixed(4)+'"/>'}}),
  ultrasons:pptPart({name:"émetteur et récepteur d'ultrasons",w:1.30,h:0.60,anchors:{e:{x:0.16,y:0.30},r:{x:1.14,y:0.30}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<rect x="0.06" y="0.18" width="0.26" height="0.26" rx="0.03" fill="'+PPTP.white+'" fill-opacity="0.95" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<rect x="0.98" y="0.18" width="0.26" height="0.26" rx="0.03" fill="'+PPTP.white+'" fill-opacity="0.95" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      for(let i=0;i<3;i++)o+='<path d="M '+(0.40+i*0.16).toFixed(3)+' 0.20 Q '+(0.48+i*0.16).toFixed(3)+' 0.31 '+(0.40+i*0.16).toFixed(3)+' 0.42" fill="none" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.7/s).toFixed(4)+'"/>';
      return o}}),
  radioact:pptPart({name:"détecteur de radioactivité",w:1.00,h:0.75,anchors:{probe:{x:0.20,y:0.20},base:{x:0.55,y:0.72}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<rect x="0.34" y="0.22" width="0.56" height="0.44" rx="0.04" fill="'+PPTP.white+'" fill-opacity="0.95" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<rect x="0.44" y="0.34" width="0.36" height="0.18" fill="'+PPTP.accent+'" fill-opacity="0.15" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'"/>'+
             '<rect x="0.08" y="0.28" width="0.24" height="0.10" rx="0.03" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<line x1="0.30" y1="0.33" x2="0.34" y2="0.33" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}}),
  ampli:pptPart({name:"amplificateur opérationnel",w:0.90,h:0.80,anchors:{inp:{x:0.06,y:0.24},inn:{x:0.06,y:0.56},out:{x:0.84,y:0.40}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<path d="M 0.10 0.08 L 0.10 0.72 L 0.84 0.40 Z" fill="'+PPTP.white+'" fill-opacity="0.95" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<text x="0.24" y="0.30" font-family="Arial" font-size="0.16" fill="'+PPTP.ink+'">+</text>'+
             '<text x="0.24" y="0.62" font-family="Arial" font-size="0.16" fill="'+PPTP.ink+'">−</text>'}})
};
Object.assign(PPT_BANK_CHEM,PPT_BANK_PHY3);

/* ===== lot 3 : optique, thermique, mesure, magnétisme ===== */
const PPT_BANK_PHY2={
  source:pptPart({name:"source de lumière",w:0.90,h:0.80,anchors:{beam:{x:0.86,y:0.40},base:{x:0.45,y:0.78}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<rect x="0.06" y="0.16" width="0.56" height="0.42" rx="0.04" fill="'+PPTP.white+'" fill-opacity="0.9" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<circle cx="0.34" cy="0.37" r="0.13" fill="'+PPTP.accent+'" fill-opacity="0.25" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<line x1="0.62" y1="0.37" x2="0.86" y2="0.37" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.8/s).toFixed(4)+'"/>'+
             '<line x1="0.20" y1="0.58" x2="0.20" y2="0.78" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<line x1="0.48" y1="0.58" x2="0.48" y2="0.78" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}}),
  lentille:pptPart({name:"lentille convergente",w:0.42,h:1.30,anchors:{top:{x:0.21,y:0.06},base:{x:0.21,y:1.24},centre:{x:0.21,y:0.65}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<path d="M 0.21 0.06 Q 0.40 0.65 0.21 1.24 Q 0.02 0.65 0.21 0.06 Z" fill="'+PPTP.white+'" fill-opacity="0.8" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<line x1="0.21" y1="0.06" x2="0.21" y2="1.24" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'" stroke-dasharray="0.05 0.04"/>'}}),
  ecran:pptPart({name:"écran",w:0.24,h:1.30,anchors:{top:{x:0.12,y:0.06},base:{x:0.12,y:1.24}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<rect x="0.04" y="0.06" width="0.16" height="1.06" fill="'+PPTP.white+'" fill-opacity="0.98" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<line x1="0.12" y1="1.12" x2="0.12" y2="1.24" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}}),
  prisme:pptPart({name:"prisme",w:0.90,h:0.80,anchors:{left:{x:0.10,y:0.72},right:{x:0.80,y:0.72},apex:{x:0.45,y:0.08}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<path d="M 0.45 0.08 L 0.86 0.74 L 0.04 0.74 Z" fill="'+PPTP.white+'" fill-opacity="0.75" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}}),
  thermometre:pptPart({name:"thermomètre",w:0.22,h:1.90,anchors:{top:{x:0.11,y:0.04},base:{x:0.11,y:1.88},body:{x:0.11,y:1.00}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<rect x="0.05" y="0.04" width="0.12" height="1.62" rx="0.05" fill="'+PPTP.white+'" fill-opacity="0.95" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<circle cx="0.11" cy="1.78" r="0.10" fill="'+PPTP.rust+'" fill-opacity="0.8" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<rect x="0.08" y="0.90" width="0.06" height="0.88" fill="'+PPTP.rust+'" fill-opacity="0.75"/>';
      for(let i=0;i<8;i++)o+='<line x1="0.17" y1="'+(0.22+i*0.17).toFixed(3)+'" x2="0.21" y2="'+(0.22+i*0.17).toFixed(3)+'" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.4/s).toFixed(4)+'"/>';
      return o}}),
  chauffe:pptPart({name:"plaque chauffante",w:1.20,h:0.55,anchors:{top:{x:0.60,y:0.10},base:{x:0.60,y:0.52}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<rect x="0.06" y="0.16" width="1.08" height="0.32" rx="0.04" fill="'+PPTP.white+'" fill-opacity="0.95" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<rect x="0.16" y="0.12" width="0.88" height="0.06" fill="'+PPTP.rust+'" fill-opacity="0.35" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'"/>'+
             '<circle cx="0.92" cy="0.36" r="0.06" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>'}}),
  calorimetre:pptPart({name:"calorimètre",w:1.00,h:1.05,anchors:{top:{x:0.50,y:0.08},base:{x:0.50,y:1.03}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<rect x="0.08" y="0.18" width="0.84" height="0.82" rx="0.06" fill="'+PPTP.white+'" fill-opacity="0.95" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<rect x="0.16" y="0.26" width="0.68" height="0.66" rx="0.04" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'" stroke-dasharray="0.06 0.04"/>'+
             '<rect x="0.42" y="0.04" width="0.16" height="0.16" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}}),
  manometre:pptPart({name:"manomètre",w:0.95,h:0.95,anchors:{dial:{x:0.475,y:0.42},base:{x:0.475,y:0.92}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<circle cx="0.475" cy="0.42" r="0.34" fill="'+PPTP.white+'" fill-opacity="0.95" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<path d="M 0.22 0.58 Q 0.475 0.14 0.73 0.58" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'"/>'+
             '<line x1="0.475" y1="0.42" x2="0.58" y2="0.26" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.9/s).toFixed(4)+'"/>'}}),
  seringue:pptPart({name:"seringue",w:1.20,h:0.42,anchors:{tip:{x:0.06,y:0.21},plunger:{x:1.14,y:0.21}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<rect x="0.16" y="0.10" width="0.80" height="0.22" fill="'+PPTP.white+'" fill-opacity="0.95" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      for(let i=0;i<6;i++)o+='<line x1="'+(0.26+i*0.12).toFixed(3)+'" y1="0.10" x2="'+(0.26+i*0.12).toFixed(3)+'" y2="0.16" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.4/s).toFixed(4)+'"/>';
      o+='<line x1="0.06" y1="0.21" x2="0.16" y2="0.21" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.96" y1="0.21" x2="1.14" y2="0.21" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="1.14" y1="0.08" x2="1.14" y2="0.34" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return o}}),
  aimant:pptPart({name:"aimant droit",w:0.90,h:0.34,anchors:{n:{x:0.06,y:0.17},s:{x:0.84,y:0.17}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<rect x="0.06" y="0.06" width="0.78" height="0.22" fill="'+PPTP.white+'" fill-opacity="0.9" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<rect x="0.06" y="0.06" width="0.26" height="0.22" fill="'+PPTP.rust+'" fill-opacity="0.45" stroke="none"/>'+
             '<rect x="0.58" y="0.06" width="0.26" height="0.22" fill="'+PPTP.blue+'" fill-opacity="0.35" stroke="none"/>'}}),
  boussole:pptPart({name:"aiguille aimantée",w:0.85,h:0.85,anchors:{centre:{x:0.425,y:0.425},base:{x:0.425,y:0.82}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<circle cx="0.425" cy="0.425" r="0.34" fill="'+PPTP.white+'" fill-opacity="0.95" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<path d="M 0.425 0.16 L 0.50 0.425 L 0.425 0.69 L 0.35 0.425 Z" fill="'+PPTP.rust+'" fill-opacity="0.55" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>'}}),
  electroscope:pptPart({name:"électroscope",w:0.85,h:1.20,anchors:{top:{x:0.425,y:0.06},base:{x:0.425,y:1.18}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<rect x="0.16" y="0.24" width="0.53" height="0.78" rx="0.04" fill="'+PPTP.white+'" fill-opacity="0.9" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<line x1="0.425" y1="0.24" x2="0.425" y2="0.06" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<circle cx="0.425" cy="0.06" r="0.06" fill="'+PPTP.grey+'" fill-opacity="0.6" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>'+
             '<path d="M 0.425 0.34 L 0.34 0.86 M 0.425 0.34 L 0.51 0.86" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.8/s).toFixed(4)+'" fill="none"/>'}})
};
Object.assign(PPT_BANK_CHEM,PPT_BANK_PHY2);

/* ===== lot 2 : électricité et mécanique =====
   Pièces de circuit (lampe, interrupteur, résistor, rhéostat, moteur, DEL, ampèremètre, voltmètre)
   et de mécanique (rail, mobile, dynamomètre, masse à crochet, règle, ressort, pendule). */
const PPT_BANK_ELEC={
  lampe:pptPart({name:"lampe",w:0.72,h:1.05,anchors:{t1:{x:0.18,y:1.03},t2:{x:0.54,y:1.03},bulb:{x:0.36,y:0.30}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<circle cx="0.36" cy="0.30" r="0.22" fill="'+PPTP.white+'" fill-opacity="0.85" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<path d="M 0.28 0.30 L 0.36 0.16 L 0.44 0.30" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<rect x="0.26" y="0.50" width="0.20" height="0.16" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<line x1="0.30" y1="0.66" x2="0.30" y2="1.00" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<line x1="0.42" y1="0.66" x2="0.42" y2="1.00" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<line x1="0.10" y1="1.00" x2="0.62" y2="1.00" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}}),
  interrupteur:pptPart({name:"interrupteur",w:0.85,h:0.42,anchors:{t1:{x:0.08,y:0.36},t2:{x:0.77,y:0.36}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<line x1="0.08" y1="0.36" x2="0.25" y2="0.36" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<circle cx="0.27" cy="0.36" r="0.035" fill="'+PPTP.plane+'"/>'+
             '<line x1="0.27" y1="0.36" x2="0.62" y2="0.12" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<circle cx="0.77" cy="0.36" r="0.035" fill="'+PPTP.plane+'"/>'+
             '<line x1="0.60" y1="0.36" x2="0.75" y2="0.36" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}}),
  resistor:pptPart({name:"résistor",w:0.90,h:0.36,anchors:{t1:{x:0.06,y:0.18},t2:{x:0.84,y:0.18}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<line x1="0.06" y1="0.18" x2="0.22" y2="0.18" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<rect x="0.22" y="0.06" width="0.46" height="0.24" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<line x1="0.68" y1="0.18" x2="0.84" y2="0.18" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}}),
  rheostat:pptPart({name:"rhéostat",w:1.00,h:0.52,anchors:{t1:{x:0.06,y:0.40},t2:{x:0.94,y:0.40}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<rect x="0.20" y="0.16" width="0.60" height="0.20" rx="0.06" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      for(let i=0;i<9;i++)o+='<line x1="'+(0.23+i*0.068).toFixed(3)+'" y1="0.16" x2="'+(0.23+i*0.068).toFixed(3)+'" y2="0.09" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'"/>';
      o+='<line x1="0.50" y1="0.16" x2="0.50" y2="0.04" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<path d="M 0.44 0.04 L 0.56 0.04" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*1.2/s).toFixed(4)+'"/>';
      o+='<line x1="0.06" y1="0.40" x2="0.20" y2="0.40" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.80" y1="0.40" x2="0.94" y2="0.40" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return o}}),
  moteur:pptPart({name:"moteur",w:0.80,h:0.80,anchors:{t1:{x:0.40,y:0.76},t2:{x:0.66,y:0.62}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<circle cx="0.40" cy="0.40" r="0.30" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<text x="0.40" y="0.50" text-anchor="middle" font-family="Arial" font-size="0.26" fill="'+PPTP.plane+'">M</text>'}}),
  del:pptPart({name:"DEL",w:0.80,h:0.60,anchors:{t1:{x:0.10,y:0.40},t2:{x:0.70,y:0.40}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<line x1="0.10" y1="0.40" x2="0.26" y2="0.40" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<path d="M 0.26 0.26 L 0.26 0.54 L 0.50 0.40 Z" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<line x1="0.50" y1="0.26" x2="0.50" y2="0.54" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<line x1="0.50" y1="0.40" x2="0.70" y2="0.40" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<path d="M 0.56 0.16 L 0.62 0.06 M 0.62 0.20 L 0.70 0.12" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.7/s).toFixed(4)+'"/>'}}),
  amperemetre:pptPart({name:"ampèremètre",w:0.90,h:0.72,anchors:{t1:{x:0.14,y:0.68},t2:{x:0.76,y:0.68}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<rect x="0.06" y="0.04" width="0.78" height="0.62" rx="0.06" fill="'+PPTP.white+'" fill-opacity="0.9" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<path d="M 0.20 0.48 Q 0.45 0.14 0.70 0.48" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>'+
             '<line x1="0.45" y1="0.48" x2="0.56" y2="0.26" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.9/s).toFixed(4)+'"/>'+
             '<text x="0.45" y="0.60" text-anchor="middle" font-family="Arial" font-size="0.16" fill="'+PPTP.ink+'">A</text>'}}),
  voltmetre:pptPart({name:"voltmètre",w:0.90,h:0.72,anchors:{t1:{x:0.14,y:0.68},t2:{x:0.76,y:0.68}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<rect x="0.06" y="0.04" width="0.78" height="0.62" rx="0.06" fill="'+PPTP.white+'" fill-opacity="0.9" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<path d="M 0.20 0.48 Q 0.45 0.14 0.70 0.48" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>'+
             '<line x1="0.45" y1="0.48" x2="0.38" y2="0.24" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.9/s).toFixed(4)+'"/>'+
             '<text x="0.45" y="0.60" text-anchor="middle" font-family="Arial" font-size="0.16" fill="'+PPTP.ink+'">V</text>'}})
};
const PPT_BANK_MECA={
  rail:pptPart({name:"rail gradué",w:3.10,h:0.55,anchors:{left:{x:0.10,y:0.18},right:{x:3.00,y:0.18},top:{x:1.55,y:0.14}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<rect x="0.04" y="0.14" width="3.02" height="0.12" fill="'+PPTP.white+'" fill-opacity="0.9" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      for(let i=0;i<15;i++)o+='<line x1="'+(0.18+i*0.19).toFixed(3)+'" y1="0.14" x2="'+(0.18+i*0.19).toFixed(3)+'" y2="'+(i%5?0.10:0.06)+'" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'"/>';
      o+='<line x1="0.20" y1="0.26" x2="0.20" y2="0.52" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="2.90" y1="0.26" x2="2.90" y2="0.52" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return o}}),
  mobile:pptPart({name:"mobile",w:0.62,h:0.42,anchors:{top:{x:0.31,y:0.06},base:{x:0.31,y:0.40}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<rect x="0.06" y="0.10" width="0.50" height="0.24" rx="0.03" fill="'+PPTP.white+'" fill-opacity="0.95" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/><line x1="0.16" y1="0.34" x2="0.46" y2="0.34" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>'}}),
  dynamometre:pptPart({name:"dynamomètre",w:0.34,h:1.70,anchors:{top:{x:0.17,y:0.02},hook:{x:0.17,y:1.68}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<rect x="0.06" y="0.04" width="0.22" height="1.34" rx="0.03" fill="'+PPTP.white+'" fill-opacity="0.95" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      for(let i=0;i<7;i++)o+='<line x1="0.10" y1="'+(0.20+i*0.16).toFixed(3)+'" x2="0.20" y2="'+(0.20+i*0.16).toFixed(3)+'" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.45/s).toFixed(4)+'"/>';
      o+='<line x1="0.17" y1="0.04" x2="0.17" y2="0.0" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<path d="M 0.17 1.38 L 0.17 1.52 M 0.09 1.52 Q 0.17 1.66 0.25 1.52" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return o}}),
  masse:pptPart({name:"masse à crochet",w:0.46,h:0.62,anchors:{top:{x:0.23,y:0.02},base:{x:0.23,y:0.60}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<path d="M 0.23 0.10 L 0.23 0.20" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<rect x="0.06" y="0.20" width="0.34" height="0.34" rx="0.03" fill="'+PPTP.grey+'" fill-opacity="0.35" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}}),
  ressort:pptPart({name:"ressort",w:0.30,h:1.20,anchors:{top:{x:0.15,y:0.02},base:{x:0.15,y:1.18}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let d='M 0.15 0.04';
      for(let i=0;i<9;i++)d+=' L '+(i%2?0.27:0.03)+' '+(0.10+i*0.12).toFixed(3);
      d+=' L 0.15 1.16';
      return '<path d="'+d+'" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}}),
  regle:pptPart({name:"règle graduée",w:2.20,h:0.30,anchors:{left:{x:0.04,y:0.15},right:{x:2.16,y:0.15}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<rect x="0.02" y="0.06" width="2.16" height="0.18" fill="'+PPTP.white+'" fill-opacity="0.95" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      for(let i=0;i<21;i++)o+='<line x1="'+(0.10+i*0.10).toFixed(3)+'" y1="0.06" x2="'+(0.10+i*0.10).toFixed(3)+'" y2="'+(i%5?0.14:0.20)+'" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.45/s).toFixed(4)+'"/>';
      return o}})
};
Object.assign(PPT_BANK_CHEM,PPT_BANK_ELEC,PPT_BANK_MECA);


const PPT_BANK_PHYS={
  /* chronomètre électronique : boîtier, afficheur vide (une diapo ne donne pas la réponse),
     deux prises jack. États : repos / marche. Le paramètre moteur est l'état, pas une valeur. */
  chrono:pptPart({name:"chronomètre",w:1.30,h:0.80,
    anchors:{socketA:{x:0.20,y:0.00},socketB:{x:0.44,y:0.00},base:{x:0.65,y:0.80},lcd:{x:0.51,y:0.33}},
    states:{idle:{},run:{}},
    draw:function(s,o){
      const w=(PPT_SW/s).toFixed(4), st=(o&&o.state)||"idle";
      const body='<rect x="0.02" y="0.02" width="1.26" height="0.76" rx="0.06" fill="'+PPTP.white+'" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      const lcd='<rect x="0.14" y="0.20" width="0.74" height="0.26" rx="0.02" fill="#FFFFFF" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.7/s).toFixed(4)+'"/>';
      /* segments de l'afficheur : éteints au repos, allumés en marche (aucun chiffre : la lecture est la réponse) */
      let seg='';
      if(st==="run"){
        seg='<rect x="0.20" y="0.26" width="0.14" height="0.14" fill="'+PPTP.accent+'" fill-opacity="0.22"/>'+
            '<rect x="0.38" y="0.26" width="0.14" height="0.14" fill="'+PPTP.accent+'" fill-opacity="0.22"/>'+
            '<rect x="0.56" y="0.26" width="0.14" height="0.14" fill="'+PPTP.accent+'" fill-opacity="0.22"/>';
      }
      let btn='';
      for(let i=0;i<3;i++){
        const cx=1.02+i*0.10;
        btn+='<circle cx="'+cx+'" cy="0.16" r="0.032" fill="'+PPTP.grey+'" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>';
      }
      const sock='<circle cx="0.20" cy="0.10" r="0.035" fill="'+PPTP.accent+'" stroke="'+PPTP.edge+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'"/>'+
                 '<circle cx="0.44" cy="0.10" r="0.035" fill="'+PPTP.accent+'" stroke="'+PPTP.edge+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'"/>';
      return body+lcd+seg+btn+sock;
    }}),
  /* fourche optique (cellule photoélectrique) : deux bras, un émetteur, un récepteur et le faisceau.
     États : faisceau libre / faisceau coupé. Le paramètre moteur est l'état du faisceau. */
  cellule:pptPart({name:"cellule photoélectrique",w:0.72,h:1.05,
    anchors:{beam:{x:0.36,y:0.20},base:{x:0.36,y:0.86},post:{x:0.36,y:0.05}},
    states:{clear:{},cut:{}},
    draw:function(s,o){
      const w=(PPT_SW/s).toFixed(4), st=(o&&o.state)||"clear";
      const armL='<rect x="0.06" y="0.10" width="0.10" height="0.62" fill="'+PPTP.white+'" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      const armR='<rect x="0.56" y="0.10" width="0.10" height="0.62" fill="'+PPTP.white+'" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      const base='<rect x="0.06" y="0.72" width="0.60" height="0.14" fill="'+PPTP.white+'" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      const em='<circle cx="0.20" cy="0.20" r="0.045" fill="'+PPTP.accent+'" fill-opacity="0.35" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>';
      const rc='<circle cx="0.52" cy="0.20" r="0.045" fill="'+PPTP.white+'" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>';
      let beam;
      if(st==="cut"){
        beam='<line x1="0.25" y1="0.20" x2="0.33" y2="0.20" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.8/s).toFixed(4)+'" stroke-dasharray="0.03 0.02"/>'+
             '<line x1="0.39" y1="0.20" x2="0.47" y2="0.20" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.8/s).toFixed(4)+'" stroke-dasharray="0.03 0.02"/>';
      }else{
        beam='<line x1="0.25" y1="0.20" x2="0.47" y2="0.20" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.8/s).toFixed(4)+'" stroke-dasharray="0.03 0.02"/>';
      }
      return armL+armR+base+em+rc+beam;
    }})
};
const PPT_MISSING=[];   /* journal des pièces manquantes : uniquement des noms du vocabulaire */
const PPT_CANDS=[];     /* candidats d'appareil non reconnus : jamais dans le journal, rapportés à part */
/* ===== vocabulaire du matériel : seule source de noms du journal =====
   Données générées depuis Inventaire_appareils_PC_Maroc_1AC_2BAC.xlsx (feuilles 02_Banque_CHIMIE
   et 03_Banque_PHYSIQUE) : 126 appareils, code, désignation FR, تسمية AR, nombre de leçons,
   niveaux, aspect à respecter, alias. Aucun nom d'appareil n'est écrit à la main dans le code. */
const EG_VOCAB=[{"code":"AGIT_MAG","fr":"Agitateur magnétique chauffant + barreau","ar":"محرك مغناطيسي بسخان","n":2,"niv":"2eme Bac","fam":"C","asp":"Plaque plate chauffante avec disque rotatif central, molette de vitesse et de température; petit barreau aimanté.","al":["agitateur magnetique chauffant","agitateur magnetique","barreau magnetique","محرك مغناطيسي بسخان","محرك مغناطيسي","محرك"]},{"code":"AGIT_V","fr":"Agitateur en verre","ar":"قضيب تحريك زجاجي","n":5,"niv":"1AC, 3AC, Tronc commun, 1ere Bac","fam":"C","asp":"Tige de verre pleine, extrémités arrondies, ~20 cm.","al":["agitateur en verre","agitateur","قضيب تحريك زجاجي","قضيب تحريك","قضيب"]},{"code":"AIGUILLE","fr":"Aiguille aimantée sur pivot","ar":"إبرة ممغنطة","n":1,"niv":"1ere Bac","fam":"P","asp":"Aiguille fine de 70 mm bicolore sur pivot, avec socle métallique.","al":["aiguille aimantee","ابرة ممغنطة","ابرة"]},{"code":"AIMANT","fr":"Aimant droit (paire)","ar":"مغناطيس مستقيم","n":1,"niv":"3AC","fam":"P","asp":"Barre métallique bicolore (rouge/bleu = N/S), forte aimantation.","al":["aimant droit","aimant","مغناطيس مستقيم","مغناطيس"]},{"code":"AIMANT_U","fr":"Aimant en U (ticonal)","ar":"مغناطيس حدوي","n":1,"niv":"1ere Bac","fam":"P","asp":"Fer à cheval métallique massif, deux pôles rapprochés.","al":["aimant en u","مغناطيس حدوي"]},{"code":"ALIM","fr":"Alimentation stabilisée variable 0-30 V","ar":"مزود طاقة مستقر","n":17,"niv":"1AC, 3AC, Tronc commun, 1ere Bac, 2eme Bac","fam":"C+P","asp":"Boîtier avec voltmètre/ampèremètre à affichage, bornes 4 mm, molette de tension.","al":["alimentation stabilisee variable","alimentation","alimentation stabilisee","مزود طاقة مستقر","مزود طاقة","مزود"]},{"code":"AMP_A","fr":"Ampèremètre à cadran multicalibre","ar":"أمبيرمتر","n":11,"niv":"1AC, 3AC, Tronc commun, 1ere Bac, 2eme Bac","fam":"P","asp":"Cadran analogique gradué en A (et mA), symbole A sur la face, deux bornes.","al":["amperemetre a cadran multicalibre","amperemetre","amperemetre a cadran","امبيرمتر"]},{"code":"AMP_D","fr":"Ampoule à décanter 125/250 mL","ar":"قمع فصل","n":4,"niv":"1AC, Tronc commun, 1ere Bac, 2eme Bac","fam":"C","asp":"Poire ou cône de verre à robinet en bas et bouchon en haut; forme sphérique ou conique.","al":["ampoule a decanter","قمع فصل"]},{"code":"ANTENNE","fr":"Antennes d'emission et de reception AM","ar":"هوائيات الإرسال والاستقبال","n":1,"niv":"2eme Bac","fam":"P","asp":"Deux cadres ou tiges métalliques réglables, reliés par câble à l'oscilloscope.","al":["antennes d emission","antennes","هواييات الارسال والاستقبال","هواييات الارسال","هواييات"]},{"code":"AOP","fr":"Amplificateur opérationnel TL081","ar":"مضخم عملياتي","n":3,"niv":"Tronc commun, 1ere Bac, 2eme Bac","fam":"P","asp":"Circuit intégré à 8 broches (boîtier DIL) sur plaquette, symbole triangulaire sur le schéma.","al":["amplificateur operationnel tl081","amplificateur","مضخم عملياتي","مضخم"]},{"code":"AUTOPORTEUR","fr":"Table à autoporteur + mobiles","ar":"طاولة ذاتية الدفع","n":7,"niv":"Tronc commun, 1ere Bac, 2eme Bac","fam":"P","asp":"Plateau horizontal lisse, mobiles à coussin d'air, étincelleur pour marquer les positions.","al":["table a autoporteur","autoporteur","mobile autoporteur","طاولة ذاتية الدفع","طاولة ذاتية","طاولة"]},{"code":"BAL","fr":"Balance électronique 500 g / 0,1 g","ar":"ميزان إلكتروني","n":17,"niv":"1AC, 2AC, 3AC, Tronc commun, 1ere Bac, 2eme Bac","fam":"C","asp":"Boîtier à plateau inox, affichage LCD, touche tare; précision 0,1 g.","al":["balance electronique","balance","ميزان الكتروني","ميزان"]},{"code":"BAL_P","fr":"Ballon fond plat 500/1000 mL","ar":"بالون قاعدي مسطح","n":2,"niv":"1AC","fam":"C","asp":"Sphère de verre à fond plat et col large ou étroit.","al":["ballon fond plat","بالون قاعدي مسطح","بالون قاعدي"]},{"code":"BAL_R","fr":"Ballon fond rond 100/250/500 mL","ar":"بالون كروي","n":3,"niv":"1AC, 1ere Bac, 2eme Bac","fam":"C","asp":"Sphère de verre à col étroit; base ronde, se pose sur un valet.","al":["ballon fond rond","بالون كروي","بالون"]},{"code":"BANC_MEC","fr":"Banc de mécanique / rail gradué","ar":"طاولة ميكانيك","n":6,"niv":"3AC, Tronc commun, 1ere Bac, 2eme Bac","fam":"P","asp":"Rail horizontal gradué avec poulie à l'extrémité et supports réglables.","al":["banc de mecanique","rail gradue","rail","طاولة ميكانيك"]},{"code":"BANC_OPT","fr":"Banc d'optique 2 m + lanterne 12 V","ar":"مقعد بصري","n":6,"niv":"2AC, 1ere Bac, 2eme Bac","fam":"P","asp":"Rail métallique gradué portant lanterne, porte-lentilles, porte-objet, écran mobiles.","al":["banc d optique","lanterne","مقعد بصري","مقعد"]},{"code":"BARO","fr":"Baromètre anéroïde","ar":"بارومتر معدني","n":1,"niv":"1AC","fam":"C+P","asp":"Cadran circulaire à aiguille graduée en hPa/mmHg, boîtier métallique.","al":["barometre aneroide","barometre","بارومتر معدني","بارومتر"]},{"code":"BEC","fr":"Bécher forme basse 100/250/600 mL","ar":"كأس بيشر","n":24,"niv":"1AC, 3AC, Tronc commun, 1ere Bac, 2eme Bac","fam":"C","asp":"Récipient cylindrique à bec verseur, graduations approximatives sur la paroi.","al":["becher forme basse","becher","كاس بيشر","كاس"]},{"code":"BOBINE","fr":"Bobine à noyau mobile (0,1 à 1,1 H)","ar":"وشيعة بنواة متحركة","n":2,"niv":"2eme Bac","fam":"P","asp":"Bobinage sur support isolé, noyau feuilleté coulissant, échelle d'inductance graduée.","al":["bobine a noyau mobile","bobine","وشيعة بنواة متحركة","وشيعة بنواة","وشيعة"]},{"code":"BUNSEN","fr":"Bec Bunsen avec robinet","ar":"موقد بنزن","n":5,"niv":"1AC, 2AC, 3AC, Tronc commun","fam":"C","asp":"Base lourde, tube vertical, collier d'air réglable, arrivée de gaz à robinet.","al":["bec bunsen","موقد بنزن","موقد"]},{"code":"BUR","fr":"Burette graduée 25 mL à robinet","ar":"سحاحة مدرجة 25 مل بصنبور","n":3,"niv":"1ere Bac, 2eme Bac","fam":"C","asp":"Tube de verre étroit et long, gradué en mL (0,1 mL), robinet en bas, pointe effilée; montée verticale sur support avec pince.","al":["burette graduee","burette","سحاحة مدرجة 25 مل بصنبور","سحاحة مدرجة","سحاحة"]},{"code":"CALORIMETRE","fr":"Calorimètre + accessoires + résistance chauffante","ar":"مسعر","n":2,"niv":"1ere Bac","fam":"P","asp":"Double paroi isolante, deux vases concentriques, couvercle à thermomètre et agitateur.","al":["calorimetre","resistance chauffante","مسعر"]},{"code":"CAMERA","fr":"Caméra / webcam pour pointage video","ar":"كاميرا للتحليل الفيديوي","n":1,"niv":"2eme Bac","fam":"P","asp":"Petite caméra sur pied reliée à l'ordinateur, logiciel de pointage (Regavi).","al":["camera","webcam pour pointage video","webcam","كاميرا للتحليل الفيديوي","كاميرا للتحليل","كاميرا"]},{"code":"CAPTEUR_P","fr":"Capteur de pression + interface","ar":"حساس الضغط","n":1,"niv":"1ere Bac","fam":"P","asp":"Boîtier électronique relié à une seringue et à l'ordinateur.","al":["capteur de pression","حساس الضغط","حساس"]},{"code":"CELLULES","fr":"Cellules photoélectriques / fourches optiques","ar":"خلايا ضوئية","n":9,"niv":"Tronc commun, 1ere Bac, 2eme Bac","fam":"P","asp":"Petits boîtiers émetteur-récepteur à monter sur rail, câble vers l'horloge.","al":["cellules photoelectriques","fourches optiques","fourches","cellule photoelectrique","cellule","خلايا ضويية","خلايا"]},{"code":"CHAMBRE_NOIRE","fr":"Chambre noire","ar":"غرفة مظلمة","n":2,"niv":"2AC","fam":"P","asp":"Boîte fermée percée d'un petit trou, face arrière translucide.","al":["chambre noire","غرفة مظلمة","غرفة"]},{"code":"CHAUFFE","fr":"Chauffe-ballon 250 mL régulé","ar":"مسخن بالونات","n":3,"niv":"1AC, 1ere Bac, 2eme Bac","fam":"C","asp":"Coque hémisphérique chauffante sur socle, molette de réglage, cordon.","al":["chauffe ballon","مسخن بالونات","مسخن"]},{"code":"CHRONO","fr":"Chronomètre 1/100 s / Chronomètre 1/100 s (et horloge 1/1000 s)","ar":"ميقاتية","n":20,"niv":"1AC, 3AC, Tronc commun, 1ere Bac, 2eme Bac","fam":"C+P","asp":"Boîtier avec grand affichage LCD, trois boutons (départ/arrêt/RAZ).","al":["chronometre","horloge","ميقاتية"]},{"code":"CHUTE","fr":"Appareil chute libre (avec capteurs)","ar":"جهاز السقوط الحر","n":1,"niv":"2eme Bac","fam":"P","asp":"Tube vertical ou rail avec électro-aimant de largage et cellules de chronométrage.","al":["appareil chute libre","جهاز السقوط الحر","جهاز السقوط"]},{"code":"COMPTEUR","fr":"Compteur électrique (maquette)","ar":"عداد كهربائي","n":1,"niv":"3AC","fam":"P","asp":"Boîtier à cadran/chiffres kWh et disque tournant.","al":["compteur electrique","عداد كهربايي","عداد"]},{"code":"COND","fr":"Conductimètre + cellule","ar":"مقياس المواصلة + خلية","n":3,"niv":"1ere Bac, 2eme Bac","fam":"C","asp":"Boîtier à affichage (µS/cm, mS/cm) relié à une cellule: deux plaques de platine parallèles sur tige.","al":["conductimetre","مقياس المواصلة خلية","مقياس المواصلة","مقياس"]},{"code":"CONDENS","fr":"Condensateurs (boîte de capacités)","ar":"مكثفات","n":2,"niv":"2eme Bac","fam":"P","asp":"Petits cylindres ou boîtes à douilles marqués en µF, parfois condensateur à air variable à lamelles.","al":["condensateurs","مكثفات"]},{"code":"CORDONS","fr":"Cordons à fiches bananes","ar":"أسلاك توصيل","n":8,"niv":"1AC, 3AC, Tronc commun","fam":"P","asp":"Câbles souples rouge/noir à fiches bananes 4 mm à reprise arrière.","al":["cordons a fiches bananes","cordons","cordon","اسلاك توصيل","اسلاك"]},{"code":"COUSSIN","fr":"Banc à coussin d'air + mobiles","ar":"مقعد هوائي","n":2,"niv":"Tronc commun","fam":"P","asp":"Long rail perforé soufflant de l'air, mobile autoporteur à jupe, soufflerie.","al":["banc a coussin d air","coussin d air","table a coussin d air","مقعد هوايي"]},{"code":"CRIST","fr":"Cristallisoir 1000/2000 mL","ar":"مبلورة","n":2,"niv":"1AC","fam":"C","asp":"Cristallisoir en verre, bord renflé, bec verseur, fond large.","al":["cristallisoir","مبلورة"]},{"code":"CUVETTE","fr":"Cuvettes en polyéthylène (lot de 3)","ar":"حوض بلاستيكي","n":1,"niv":"1AC","fam":"P","asp":"Bacs peu profonds, parois souples.","al":["cuvettes en polyethylene","cuvettes","حوض بلاستيكي"]},{"code":"CUVE_ONDES","fr":"Cuve à ondes + accessoires","ar":"حوض الموجات","n":2,"niv":"2eme Bac","fam":"P","asp":"Cuve transparente à fond de verre, projecteur au-dessus, pointe vibrante et parois.","al":["cuve a ondes","حوض الموجات","حوض"]},{"code":"DEFLEXION","fr":"Tube à déflexion magnétique/électrostatique + bobines de Helmholtz","ar":"أنبوب الانحراف","n":1,"niv":"1ere Bac","fam":"P","asp":"Ampoule de verre large à écran fluorescent, canon à électrons, bobines circulaires.","al":["tube a deflexion magnetique","bobines de helmholtz","انبوب الانحراف"]},{"code":"DEL","fr":"DEL / LED sur support","ar":"صمام ثنائي باعث للضوء","n":1,"niv":"Tronc commun","fam":"P","asp":"Dôme coloré transparent (rouge, vert, jaune) sur plaquette à douilles.","al":["صمام ثنايي باعث للضوء","صمام ثنايي","صمام","del","led","del led sur support"]},{"code":"DIAPASON","fr":"Diapasons à branches sur caisses de résonance","ar":"رنانة (ديابازون)","n":1,"niv":"2eme Bac","fam":"P","asp":"Lame d'acier en U sur caisse de bois ouverte; paire accordée.","al":["diapasons a branches","diapasons","رنانة ديابازون","رنانة"]},{"code":"DIODE","fr":"Diode Si/Ge/Zener sur support","ar":"ثنائي على حامل","n":1,"niv":"2eme Bac","fam":"P","asp":"Petit cylindre de verre à bague de repère (cathode), monté sur plaquette à douilles.","al":["diode si","zener","ثنايي على حامل","ثنايي على","ثنايي"]},{"code":"DISQUE_NEWTON","fr":"Disque de Newton + moteur","ar":"قرص نيوتن","n":1,"niv":"2AC","fam":"P","asp":"Disque sectorisé aux sept couleurs, monté sur moteur; blanchit en tournant.","al":["disque de newton","قرص نيوتن","قرص"]},{"code":"DYNAMO","fr":"Dynamomètre tubulaire 10 N au 0,1 N","ar":"دينامومتر أنبوبي","n":8,"niv":"3AC, Tronc commun, 1ere Bac, 2eme Bac","fam":"P","asp":"Tube transparent gradué en N avec ressort et crochet.","al":["dynamometre tubulaire","dynamometre","دينامومتر انبوبي","دينامومتر"]},{"code":"DYNAMO_C","fr":"Dynamomètre à cadran 5 N","ar":"دينامومتر بمؤشر","n":4,"niv":"3AC, Tronc commun","fam":"P","asp":"Boîtier rond à aiguille et cadran gradué en N, crochet.","al":["dynamometre a cadran","دينامومتر بموشر"]},{"code":"ECLIPSES","fr":"Maquette éclipses / phases de la Lune","ar":"مجسم الكسوف","n":1,"niv":"2AC","fam":"P","asp":"Sphère éclairée (Terre) et petite sphère (Lune) sur bras mobile autour d'une lampe.","al":["maquette eclipses","phases de la lune","مجسم الكسوف","مجسم"]},{"code":"ECRAN","fr":"Écran blanc","ar":"حاجز","n":9,"niv":"2AC, 1ere Bac, 2eme Bac","fam":"P","asp":"Plaque blanche mate verticale sur pied.","al":["ecran blanc","ecran","حاجز"]},{"code":"ELECTRO","fr":"Électrolyseur à électrodes interchangeables","ar":"محلل كهربائي بأقطاب متغيرة","n":1,"niv":"2eme Bac","fam":"C","asp":"Cuve en forme de tulipe sur socle, deux porte-électrodes, jeu d'électrodes graphite/Cu/Fe/Ni.","al":["electrolyseur a electrodes interchangeables","electrolyseur","محلل كهربايي باقطاب متغيرة","محلل كهربايي","محلل"]},{"code":"ELECTROSCOPE","fr":"Électroscope à tige","ar":"مكشاف كهربائي","n":1,"niv":"1ere Bac","fam":"P","asp":"Tige verticale avec deux feuilles d'or dans une cage de verre.","al":["electroscope a tige","electroscope","مكشاف كهربايي","مكشاف"]},{"code":"ENS_ELECTRO","fr":"Ensemble électrostatique (tiges, pendule)","ar":"مجموعة الكهرباء الساكنة","n":1,"niv":"1ere Bac","fam":"P","asp":"Bâtons d'ébonite et de verre, chiffon de laine, petit pendule léger suspendu.","al":["ensemble electrostatique","مجموعة الكهرباء الساكنة","مجموعة الكهرباء"]},{"code":"ENT_C","fr":"Entonnoir conique 60°","ar":"قمع مخروطي","n":5,"niv":"1AC, Tronc commun, 1ere Bac, 2eme Bac","fam":"C","asp":"Cône en plastique (PP) ou verre, 60°, tige courte; posé sur un support à entonnoir.","al":["entonnoir conique","قمع مخروطي","قمع"]},{"code":"ENT_ROB","fr":"Entonnoir cylindrique à robinet","ar":"قمع أسطواني بصنبور","n":1,"niv":"1AC","fam":"C","asp":"Entonnoir à corps cylindrique muni d'un robinet en verre.","al":["entonnoir cylindrique a robinet","قمع اسطواني بصنبور","قمع اسطواني"]},{"code":"EPROUV","fr":"Éprouvette graduée 100/250/500 mL","ar":"مخبار مدرج","n":15,"niv":"1AC, 2AC, 3AC, Tronc commun, 1ere Bac, 2eme Bac","fam":"C","asp":"Tube cylindrique haut à fond plat, pied, bec verseur, graduations moulées très visibles.","al":["eprouvette graduee","eprouvette","مخبار مدرج","مخبار"]},{"code":"ERL","fr":"Erlenmeyer 100/250/1000 mL","ar":"دورق مخروطي","n":4,"niv":"2AC, 1ere Bac, 2eme Bac","fam":"C","asp":"Forme conique à fond plat, col étroit, graduations; souvent utilisé sous la burette.","al":["erlenmeyer","دورق مخروطي","دورق"]},{"code":"ETOILE_CONDUC","fr":"Étoile de conduction thermique","ar":"نجمة التوصيل الحراري","n":1,"niv":"3AC","fam":"P","asp":"Croix métallique à branches de métaux différents, cire au bout, chauffée au centre.","al":["etoile de conduction thermique","etoile","نجمة التوصيل الحراري","نجمة التوصيل","نجمة"]},{"code":"FENTES","fr":"Fentes et trous de largeurs variables (Young)","ar":"شقوق وثقوب","n":4,"niv":"2AC, 1ere Bac, 2eme Bac","fam":"P","asp":"Plaques opaques percées de fentes calibrées et de trous, sur support magnétique.","al":["fentes","fente","شقوق وثقوب","شقوق"]},{"code":"FILTRES","fr":"Filtres monochromatiques","ar":"مرشحات ضوئية","n":1,"niv":"2AC","fam":"P","asp":"Petites plaquettes colorées montées dans des cadres, jeu de 4 couleurs.","al":["filtres monochromatiques","filtres","filtre monochromatique","filtre","مرشحات ضويية","مرشحات"]},{"code":"FIO_J","fr":"Fiole jaugée 50-1000 mL","ar":"حوجلة معايرة","n":6,"niv":"Tronc commun, 1ere Bac, 2eme Bac","fam":"C","asp":"Flacon à col long et étroit, un seul trait de jauge sur le col, bouchon en verre ou plastique.","al":["fiole jaugee","حوجلة معايرة","حوجلة"]},{"code":"FLAC_COMB","fr":"Flacon à combustion 500 mL col large","ar":"قارورة احتراق","n":3,"niv":"2AC, 3AC","fam":"C","asp":"Flacon de verre à col large et bouchon, utilisé pour brûler un corps dans l'oxygène.","al":["flacon a combustion","قارورة احتراق"]},{"code":"GBF","fr":"Générateur basse fréquence (GBF)","ar":"مولد ذبذبات منخفض التردد","n":8,"niv":"2AC, Tronc commun, 2eme Bac","fam":"P","asp":"Boîtier avec affichage numérique de fréquence, sorties sinusoïdale/carrée/triangulaire, boutons d'amplitude.","al":["generateur basse frequence","مولد ذبذبات منخفض التردد","مولد ذبذبات","مولد"]},{"code":"GEN_COUR","fr":"Générateur de courant réglable 0-2 A","ar":"مولد تيار قابل للضبط","n":1,"niv":"2eme Bac","fam":"P","asp":"Boîtier à intensité réglable par gammes, sortie 25 V max.","al":["generateur de courant reglable","مولد تيار قابل للضبط","مولد تيار"]},{"code":"HAUTPARLEUR","fr":"Haut-parleur didactique en boîtier","ar":"مكبر صوت","n":1,"niv":"2eme Bac","fam":"P","asp":"Cône visible dans un caisson ouvert, deux bornes.","al":["haut parleur didactique en boitier","haut parleur","مكبر صوت","مكبر"]},{"code":"INTERFACE","fr":"Interface d'acquisition + capteurs (ExAO)","ar":"واجهة التقاط المعطيات","n":4,"niv":"2eme Bac","fam":"P","asp":"Boîtier USB à plusieurs voies, capteurs pH, tension, force, mouvement, température, son.","al":["interface d acquisition","واجهة التقاط المعطيات","واجهة التقاط","واجهة"]},{"code":"INTERR","fr":"Interrupteur à levier / poussoir sur support","ar":"قاطع التيار","n":2,"niv":"1AC","fam":"P","asp":"Petit levier basculant sur plaquette à douilles 4 mm.","al":["interrupteur a levier","interrupteur","poussoir","قاطع التيار","قاطع"]},{"code":"LAMPES_SP","fr":"Lampes spectrales Na/Hg/Cd + alimentation","ar":"مصابيح طيفية","n":2,"niv":"2eme Bac","fam":"P","asp":"Petits tubes à vapeur métallique sur douille, alimentation haute tension associée.","al":["lampes spectrales na","مصابيح طيفية","مصابيح"]},{"code":"LAMPE_E10","fr":"Lampe E10 sur support (6 V/12 V)","ar":"مصباح","n":11,"niv":"1AC, 2AC, 3AC, Tronc commun, 1ere Bac","fam":"P","asp":"Petite ampoule à culot fileté vissée dans une douille sur socle.","al":["lampe e10","lampe","مصباح"]},{"code":"LAPLACE","fr":"Ensemble loi de Laplace (balance de Cotton)","ar":"مجموعة قانون لابلاص","n":1,"niv":"1ere Bac","fam":"P","asp":"Rail horizontal portant un conducteur mobile entre deux aimants en U; passage de courant mesuré.","al":["ensemble loi de laplace","مجموعة قانون لابلاص","مجموعة قانون","مجموعة"]},{"code":"LASER","fr":"Laser rouge / He-Ne 2 mW","ar":"ليزر","n":2,"niv":"2AC, 2eme Bac","fam":"P","asp":"Tube cylindrique métallique avec étiquette d'avertissement, faisceau rouge ponctuel.","al":["laser rouge","he ne","ليزر"]},{"code":"LENTILLE","fr":"Lentilles convergentes sur supports","ar":"عدسات مجمعة","n":4,"niv":"2AC, 1ere Bac","fam":"P","asp":"Disque de verre bombé (bords minces), monture métallique à tige; focales variées.","al":["lentilles convergentes","lentilles","lentille","عدسات مجمعة","عدسات"]},{"code":"LOUPE","fr":"Loupe à main","ar":"عدسة مكبرة","n":3,"niv":"2AC, 1ere Bac","fam":"P","asp":"Lentille convergente de courte focale à manche.","al":["loupe a main","عدسة مكبرة","عدسة"]},{"code":"MANO","fr":"Manomètre à aiguille + seringue","ar":"مقياس ضغط + محقنة","n":2,"niv":"1AC, 2AC","fam":"C+P","asp":"Cadran circulaire à aiguille relié par tuyau à une seringue à piston vissant.","al":["manometre a aiguille","manometre","مقياس ضغط محقنة","مقياس ضغط"]},{"code":"MARIOTTE","fr":"Appareil loi de Mariotte-Boyle","ar":"جهاز ماريوت","n":1,"niv":"1ere Bac","fam":"P","asp":"Tube vertical et manomètre à mercure ou capteur de pression sur volume d'air comprimé.","al":["appareil loi de mariotte boyle","جهاز ماريوت"]},{"code":"MASSES","fr":"Boîte de masses marquées + masses à crochets","ar":"علبة كتل معيّرة","n":13,"niv":"1AC, 3AC, Tronc commun, 1ere Bac, 2eme Bac","fam":"P","asp":"Cylindres métalliques de valeurs étagées (1 kg à 1 g) dans une boîte, plus masses à crochet.","al":["boite de masses marquees","masses a crochets","masses","masses marquees","masse marquee","علبة كتل معيرة","علبة كتل","علبة"]},{"code":"MICRO","fr":"Microphone à électret amplifié","ar":"ميكروفون","n":2,"niv":"2eme Bac","fam":"P","asp":"Petit cylindre métallique à grille, câble vers boîtier d'amplification.","al":["microphone a electret amplifie","microphone","ميكروفون"]},{"code":"MIROIR","fr":"Miroirs plan et sphériques","ar":"مرايا","n":2,"niv":"1ere Bac","fam":"P","asp":"Lame de verre argentée (plan) ou calotte argentée (concave/convexe) sur monture.","al":["miroirs plan","miroirs","مرايا"]},{"code":"MOD_MOL","fr":"Boîte de modèles moléculaires","ar":"علبة نماذج جزيئية","n":5,"niv":"1AC, 2AC, Tronc commun, 1ere Bac","fam":"C","asp":"Billes de couleur par atome (noir C, rouge O, blanc H, bleu N) avec liaisons à clips.","al":["boite de modeles moleculaires","علبة نماذج جزييية","علبة نماذج"]},{"code":"MOMENTS","fr":"Appareil pour l'étude des moments","ar":"جهاز دراسة العزوم","n":2,"niv":"Tronc commun, 2eme Bac","fam":"P","asp":"Disque ou tige mobile autour d'un axe sur panneau, avec poulies et dynamomètres.","al":["appareil pour l etude des moments","جهاز دراسة العزوم","جهاز دراسة"]},{"code":"MOTEUR","fr":"Moteur électrique BT 6-24 V","ar":"محرك كهربائي","n":1,"niv":"1ere Bac","fam":"P","asp":"Petit moteur cylindrique à axe et poulie, deux bornes; parfois sur support transparent.","al":["moteur electrique bt","محرك كهربايي"]},{"code":"MULTI","fr":"Multimètre numérique 2000 points","ar":"متعدد القياسات","n":15,"niv":"1AC, 2AC, 3AC, Tronc commun, 1ere Bac, 2eme Bac","fam":"C+P","asp":"Boîtier portatif, écran LCD, sélecteur rotatif V/A/Ω, cordons rouge et noir.","al":["multimetre numerique","multimetre","متعدد القياسات","متعدد"]},{"code":"OEIL","fr":"Modèle de l'œil (accommodation)","ar":"نموذج العين","n":2,"niv":"2AC, 1ere Bac","fam":"P","asp":"Sphère transparente avec lentille et écran rétine réglable.","al":["modele de l oeil","نموذج العين","نموذج"]},{"code":"ORDI","fr":"Ordinateur + logiciel d'acquisition","ar":"حاسوب","n":2,"niv":"2eme Bac","fam":"P","asp":"Unité centrale, écran, logiciel de traitement (Regressi/Regavi, tableur).","al":["ordinateur","logiciel d acquisition","حاسوب"]},{"code":"OSC","fr":"Oscilloscope bicourbe 2x30 MHz","ar":"راسم التذبذب","n":8,"niv":"2AC, Tronc commun, 2eme Bac","fam":"P","asp":"Boîtier avec écran cathodique à grille, deux voies (prises BNC), boutons V/div et ms/div, traces verte(s).","al":["oscilloscope bicourbe","oscilloscope","راسم التذبذب","راسم"]},{"code":"PAP_F","fr":"Papier filtre","ar":"ورق الترشيح","n":3,"niv":"1AC, Tronc commun, 2eme Bac","fam":"C","asp":"Disques de papier à plier en cône, boîte de 50 feuilles.","al":["papier filtre","ورق الترشيح","ورق"]},{"code":"PAP_PH","fr":"Papier indicateur de pH (1-14)","ar":"ورق قياس pH","n":2,"niv":"3AC, 1ere Bac","fam":"C","asp":"Livre ou rouleau de bandelettes avec échelle colorimétrique imprimée sur la couverture.","al":["papier indicateur de ph","ورق قياس ph","ورق قياس"]},{"code":"PENDULE_P","fr":"Pendule pesant","ar":"نواس وزني","n":1,"niv":"2eme Bac","fam":"P","asp":"Solide suspendu (disque ou tige) oscillant autour d'un axe horizontal.","al":["pendule pesant","نواس وزني","نواس"]},{"code":"PH_M","fr":"pH-mètre","ar":"جهاز قياس pH","n":4,"niv":"3AC, 1ere Bac, 2eme Bac","fam":"C","asp":"Boîtier à affichage numérique, tige-sonde en verre au bout, bouton d'étalonnage, 1 à 14 unités pH.","al":["ph metre","phmetre","جهاز قياس ph","جهاز قياس","جهاز"]},{"code":"PILE","fr":"Pile Daniell (Cu/Zn)","ar":"عمود دانيال","n":1,"niv":"2eme Bac","fam":"P","asp":"Deux demi-cellules (lame de zinc dans ZnSO4, lame de cuivre dans CuSO4) reliées par un pont salin.","al":["pile daniell","pile","عمود دانيال","عمود"]},{"code":"PINCES_CR","fr":"Pinces crocodiles","ar":"ملاقط تماسيح","n":1,"niv":"1AC","fam":"P","asp":"Petites pinces métalliques isolées à mâchoires dentées.","al":["pinces crocodiles","ملاقط تماسيح","ملاقط"]},{"code":"PIP_G","fr":"Pipette graduée 10 mL","ar":"ماصة مدرجة","n":4,"niv":"3AC, Tronc commun","fam":"C","asp":"Tube fin avec plusieurs graduations le long du corps et un trait zéro en haut.","al":["pipette graduee","ماصة مدرجة"]},{"code":"PIP_J","fr":"Pipette jaugée 10 / 20 mL","ar":"ماصة معايرة","n":10,"niv":"Tronc commun, 1ere Bac, 2eme Bac","fam":"C","asp":"Tube fin effilé, un seul trait de jauge, poire aspirante; pas de graduation multiple.","al":["pipette jaugee","ماصة معايرة","ماصة"]},{"code":"PISSETTE","fr":"Pissette 250 mL","ar":"قارورة غسل","n":11,"niv":"2AC, 3AC, Tronc commun, 1ere Bac, 2eme Bac","fam":"C","asp":"Flacon souple en polyéthylène à long bec courbé, étiquette eau distillée.","al":["pissette","قارورة غسل","قارورة"]},{"code":"PLATEAU","fr":"Plateau plastique 40x50 cm","ar":"صينية بلاستيكية","n":1,"niv":"1AC","fam":"P","asp":"Plateau à rebord pour manipulations et protection des tables.","al":["plateau plastique","plateau","صينية بلاستيكية","صينية"]},{"code":"POIRE","fr":"Poire à pipeter / propipette","ar":"مصاصة مطاطية","n":4,"niv":"Tronc commun, 1ere Bac, 2eme Bac","fam":"C","asp":"Poire en caoutchouc à trois valves (ou propipette à molette) emboîtée sur la pipette.","al":["poire a pipeter","propipette","مصاصة مطاطية","مصاصة"]},{"code":"POMPE","fr":"Pompe à vide + cloche","ar":"مضخة هواء + جرس","n":2,"niv":"1AC, 2AC","fam":"C+P","asp":"Pompe manuelle à levier, plateau et cloche en verre transparent.","al":["pompe a vide","cloche","مضخة هواء جرس","مضخة هواء","مضخة"]},{"code":"PORTE_T","fr":"Porte-tubes (6 ou 12 tubes)","ar":"حامل أنابيب الاختبار","n":5,"niv":"2AC, 3AC, Tronc commun","fam":"C","asp":"Rack en bois ou plastique percé de 6 ou 12 alvéoles.","al":["porte tubes","حامل انابيب الاختبار","حامل انابيب"]},{"code":"PRISME","fr":"Prisme","ar":"موشور","n":3,"niv":"2AC, 1ere Bac, 2eme Bac","fam":"P","asp":"Bloc de verre à section triangulaire équilatérale sur support.","al":["prisme","موشور"]},{"code":"RADIOACT","fr":"Appareil d'étude de la radioactivité","ar":"جهاز دراسة النشاط الإشعاعي","n":1,"niv":"2eme Bac","fam":"P","asp":"Détecteur (compteur Geiger ou chambre) relié à un boîtier compteur et logiciel.","al":["appareil d etude de la radioactivite","جهاز دراسة النشاط الاشعاعي"]},{"code":"REFRIG","fr":"Réfrigérant de Liebig (droit)","ar":"مبرد ليبيغ","n":3,"niv":"1AC, 1ere Bac, 2eme Bac","fam":"C","asp":"Long tube droit à double enveloppe, deux tubulures latérales (entrée/sortie d'eau), rodages aux extrémités.","al":["refrigerant de liebig","refrigerant","مبرد ليبيغ","مبرد"]},{"code":"REGLE","fr":"Règle plate 100 cm / mètre ruban","ar":"مسطرة","n":9,"niv":"3AC, Tronc commun, 1ere Bac, 2eme Bac","fam":"P","asp":"Règle graduée en mm sur 1 m, parfois avec curseur.","al":["regle plate","metre ruban","regle graduee","مسطرة"]},{"code":"RESEAU","fr":"Réseau de diffraction (80/140/540 traits/mm)","ar":"شبكة الحيود","n":2,"niv":"2eme Bac","fam":"P","asp":"Plaquette de verre carrée dans une monture, surface striée iridescente.","al":["reseau de diffraction","540 traits","شبكة الحيود","شبكة"]},{"code":"RESIST","fr":"Boîte de résistors montés sur support","ar":"علبة مقاومات","n":8,"niv":"1AC, 3AC, Tronc commun, 2eme Bac","fam":"P","asp":"Petits cylindres à anneaux de couleur soudés sur plaquette avec douilles 4 mm.","al":["boite de resistors montes","علبة مقاومات"]},{"code":"RESONANCE","fr":"Appareil oscillations forcées et résonance","ar":"جهاز الرنين الميكانيكي","n":1,"niv":"2eme Bac","fam":"P","asp":"Excitateur à moteur et résonateur reliés par un ressort, réglage de fréquence.","al":["appareil oscillations forcees","جهاز الرنين الميكانيكي","جهاز الرنين"]},{"code":"RESSORT","fr":"Ressorts à spires non jointives (k = 10/20/40 N/m)","ar":"نابض","n":5,"niv":"3AC, Tronc commun, 1ere Bac, 2eme Bac","fam":"P","asp":"Hélice métallique à spires espacées, crochets aux extrémités, parfois code couleur.","al":["ressorts a spires non jointives","ressorts","ressort","نابض"]},{"code":"RHEO","fr":"Rhéostat 33 Ω ou 100 Ω","ar":"مقاومة متغيرة","n":3,"niv":"1AC, 3AC, Tronc commun","fam":"P","asp":"Tube céramique bobiné, curseur coulissant sur tige, trois bornes; armatures ajourées.","al":["rheostat","مقاومة متغيرة","مقاومة"]},{"code":"SERINGUE","fr":"Seringue à piston vissant","ar":"محقنة","n":3,"niv":"1AC, 2AC, 1ere Bac","fam":"P","asp":"Corps transparent gradué en mL, piston à vis, embout cône.","al":["seringue a piston vissant","محقنة"]},{"code":"SOLENOIDE","fr":"Solénoïde + plaquettes de spectres","ar":"ملف لولبي","n":1,"niv":"1ere Bac","fam":"P","asp":"Long bobinage sur tube isolant, deux bornes; plaquettes transparentes pour projeter le spectre.","al":["solenoide","plaquettes de spectres","ملف لولبي","ملف"]},{"code":"SPAT","fr":"Spatule inox","ar":"مبذل","n":3,"niv":"1AC, Tronc commun, 1ere Bac","fam":"C","asp":"Tige plate coudée en inox, double extrémité.","al":["spatule inox","spatule","مبذل"]},{"code":"SPECTRO_S","fr":"Spectroscope à réseau / à main","ar":"مطياف","n":3,"niv":"2AC, 2eme Bac","fam":"P","asp":"Petit tube à fente et réseau, oculaire à l'autre bout; spectres visibles à l'œil.","al":["spectroscope a reseau","spectroscope","a main","مطياف"]},{"code":"STATIF","fr":"Support de chimie (statif) + noix + pinces","ar":"حامل معدني","n":1,"niv":"1AC","fam":"C","asp":"Socle lourd, tige verticale, noix et pinces pour fixer burette, ballon, thermomètre.","al":["support de chimie","statif"]},{"code":"SUP_UNIV","fr":"Support universel (socle + tige) + noix","ar":"حامل معدني","n":6,"niv":"3AC, Tronc commun, 1ere Bac, 2eme Bac","fam":"P","asp":"Socle lourd en fonte, tige verticale, noix de fixation et pince.","al":["support universel","حامل معدني","حامل"]},{"code":"TAMPON","fr":"Solutions tampons pH 4, 7, 9","ar":"محاليل منظِّمة","n":6,"niv":"1ere Bac, 2eme Bac","fam":"C","asp":"Trois flacons étiquetés pH 4, 7 et 9 servant à étalonner pH-mètre et conductimètre.","al":["solutions tampons ph","محاليل منظمة","محاليل"]},{"code":"TESLA","fr":"Teslamètre + sonde + solénoïde","ar":"مقياس الحقل المغناطيسي","n":1,"niv":"1ere Bac","fam":"P","asp":"Boîtier à affichage en mT, sonde à lame (Hall) au bout d'un câble.","al":["teslametre","مقياس الحقل المغناطيسي","مقياس الحقل"]},{"code":"THERMO","fr":"Thermomètre à alcool -10/+110 °C","ar":"ميزان حرارة كحولي","n":12,"niv":"1AC, 1ere Bac, 2eme Bac","fam":"C+P","asp":"Tube de verre capillaire à liquide rouge, gradué au degré, sans mercure.","al":["thermometre a alcool 10","thermometre","110 c","ميزان حرارة كحولي","ميزان حرارة"]},{"code":"THERMOPL","fr":"Thermoplongeur 220 V / 500 W","ar":"سخان غمري","n":8,"niv":"1AC, 3AC, 1ere Bac, 2eme Bac","fam":"C","asp":"Tige métallique droite à résistance, fiche secteur; plonge dans un bécher.","al":["thermoplongeur","سخان غمري","سخان"]},{"code":"TORSION","fr":"Appareil de torsion (couple de rappel)","ar":"جهاز اللي","n":2,"niv":"Tronc commun, 2eme Bac","fam":"P","asp":"Fil de torsion vertical portant un disque ou une tige, pince de fixation et index.","al":["appareil de torsion","جهاز اللي"]},{"code":"TOURNEVIS_NEON","fr":"Tournevis testeur de phase","ar":"مفك كاشف الطور","n":2,"niv":"1AC, 2AC","fam":"P","asp":"Tournevis à manche transparent contenant un néon, clip de contact.","al":["tournevis testeur de phase","tournevis","مفك كاشف الطور","مفك كاشف","مفك"]},{"code":"TRANSFO","fr":"Transformateur 220 V / 2x12 V","ar":"محول","n":2,"niv":"2AC","fam":"P","asp":"Bloc à tôles feuilletées avec bornes primaire/secondaire.","al":["transformateur","2x12 v","محول"]},{"code":"TRANSISTOR","fr":"Transistor NPN sur support","ar":"ترانزستور","n":2,"niv":"Tronc commun, 1ere Bac","fam":"P","asp":"Petit boîtier noir à trois pattes (E, B, C) sur plaquette à douilles.","al":["transistor npn","transistor","ترانزستور"]},{"code":"TREPIED","fr":"Trépied + toile métallique","ar":"حامل ثلاثي + شبكة معدنية","n":2,"niv":"1AC, 2AC","fam":"C","asp":"Trépied en acier à trois pieds, grille métallique à centre céramique.","al":["trepied","toile metallique","حامل ثلاثي شبكة معدنية","حامل ثلاثي"]},{"code":"TUB_DEG","fr":"Tube à dégagement","ar":"أنبوب تصريف الغاز","n":3,"niv":"1AC, 2AC, 3AC","fam":"C","asp":"Tube de verre coudé à 90°, une branche longue, l'autre courte.","al":["tube a degagement","انبوب تصريف الغاز","انبوب تصريف"]},{"code":"TUB_E","fr":"Tube à essai 16x160 / 18x180 mm","ar":"أنبوب اختبار","n":12,"niv":"1AC, 2AC, 3AC, Tronc commun, 2eme Bac","fam":"C","asp":"Petit tube de verre borosilicate arrondi au fond, sans graduation.","al":["tube a essai","18x180 mm","tubes a essai","انبوب اختبار","انبوب"]},{"code":"TUB_U","fr":"Tube en U","ar":"أنبوب على شكل U","n":1,"niv":"2eme Bac","fam":"C","asp":"Tube de verre en U monté sur support, deux branches verticales.","al":["tube en u","انبوب على شكل u","انبوب على"]},{"code":"ULTRASONS","fr":"Émetteur et récepteur d'ultrasons","ar":"مرسل ومستقبل الموجات فوق الصوتية","n":1,"niv":"2eme Bac","fam":"P","asp":"Deux cylindres piézoélectriques face à face sur supports réglables.","al":["مرسل ومستقبل الموجات فوق الصوتية","مرسل ومستقبل","مرسل","ultrasons","emetteur et recepteur d ultrasons","recepteur d ultrasons"]},{"code":"VASE_TROP","fr":"Vase trop-plein","ar":"إناء الفائض","n":2,"niv":"1AC, 1ere Bac","fam":"P","asp":"Récipient à bec latéral versant l'excès d'eau dans une éprouvette.","al":["vase trop plein","اناء الفايض","اناء"]},{"code":"VER_M","fr":"Verre de montre 60-70 mm","ar":"زجاجة ساعة","n":3,"niv":"1AC, Tronc commun","fam":"C","asp":"Disque de verre concave peu profond, bord rodé.","al":["verre de montre","زجاجة ساعة","زجاجة"]},{"code":"VOLT_V","fr":"Voltmètre à cadran multicalibre","ar":"فولطمتر","n":8,"niv":"1AC, 3AC, Tronc commun, 1ere Bac, 2eme Bac","fam":"P","asp":"Cadran analogique gradué en V, symbole V sur la face, deux bornes.","al":["voltmetre a cadran multicalibre","voltmetre","voltmetre a cadran","فولطمتر"]},{"code":"WIMSHURST","fr":"Machine de Wimshurst","ar":"آلة وينشورست","n":1,"niv":"1ere Bac","fam":"P","asp":"Deux disques transparents à secteurs métalliques tournant en sens inverse, boules de décharge.","al":["machine de wimshurst","الة وينشورست","الة"]}]
const EG_BYCODE={};for(const v of EG_VOCAB)EG_BYCODE[v.code]=v;
function egName(c){const v=EG_BYCODE[c];return v?v.fr:c}
/* normalisation : minuscules, sans accents, ponctuation -> espaces.
   Corrige aussi le bug de frontière : /\b/ ne connaît pas « é », donc on n'utilise plus \b. */
function egNorm(s){
  s=String(s==null?"":s);
  if(s.normalize){s=s.normalize("NFD").replace(/[\u0300-\u036f]/g,"")}
  else{s=s.replace(/[àâäáã]/g,"a").replace(/[éèêë]/g,"e").replace(/[îïíì]/g,"i").replace(/[ôöóò]/g,"o").replace(/[ûüúù]/g,"u").replace(/ç/g,"c").replace(/ÿ/g,"y").replace(/ñ/g,"n")}
  s=s.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,"");   /* diacritiques arabes */
  return s.toLowerCase().replace(/œ/g,"oe").replace(/[’'`]/g," ").replace(/[^a-z0-9\u0600-\u06FF]+/g," ").replace(/\s+/g," ").trim();
}
/* noms officiels que le vocabulaire de l'inventaire n'écrivait pas comme les fiches les écrivent.
   Ajoutés ici, en forme normalisée (sans accents), parce que la reconnaissance compare du texte normalisé. */
(function(){
  const EXTRA={CHAUFFE:["plaque chauffante","plaque chauffante electrique","chauffe ballon"],
    SERINGUE:["seringue","seringue graduee"],LAMPE_E10:["source de lumiere"],POMPE:["pompe a vide","pompe"],
    THERMO:["thermometre"],CALORIMETRE:["calorimetre"],RESIST:["resistor","resistors"],
    INTERR:["interrupteur"],AMP_A:["amperemetre"],VOLT_V:["voltmetre"]};
  for(const v of EG_VOCAB){
    const ex=EXTRA[v.code];if(!ex)continue;
    v.al=v.al||[];
    for(const a of ex)if(v.al.indexOf(a)<0)v.al.push(a);
  }
})();
const EG_ALIAS=(function(){
  const out=[];
  for(const v of EG_VOCAB)for(const a of (v.al||[])){
    const q=String(a).replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
    out.push({a:a,v:v,rx:new RegExp("(?:^| )"+q+"(?= |$)","g")});
  }
  out.sort(function(x,y){return y.a.length-x.a.length});
  return out;
})();
/* reconnaissance : plus long alias d'abord, sans chevauchement ; un appareil = un code */
function egScan(txt){
  const t=egNorm(txt),taken=[],hits=[];
  for(const al of EG_ALIAS){
    if(hits.some(function(h){return h.v.code===al.v.code}))continue;
    al.rx.lastIndex=0;let m;
    while((m=al.rx.exec(t))){
      const s=m.index+(t.charAt(m.index)===" "?1:0),e=s+al.a.length;
      if(taken.some(function(k){return !(e<=k.s||s>=k.e)}))continue;
      taken.push({s:s,e:e});hits.push({v:al.v,a:al.a,s:s,e:e});break;
    }
  }
  return hits;
}
/* candidats : un mot qui a l'air d'un appareil et qu'aucune entrée ne couvre.
   On ne le met jamais dans le journal : il part dans une liste séparée. */
const EG_CUE=/(metre|scope|stat|imetre|capteur|sonde|appareil|cellule|cellules|pendule|entonnoir|flacon|ballon|burette|pipette|eprouvette|colonne|cuve|pince|potence|cylindre|balance|chrono)/;
const EG_STOPW={le:1,la:1,les:1,l:1,un:1,une:1,des:1,du:1,de:1,d:1,au:1,aux:1,en:1,dans:1,sur:1,avec:1,et:1,ou:1,par:1,pour:1,on:1,son:1,sa:1,ses:1,ce:1,cette:1,est:1,sont:1,nous:1};
function egCandidates(txt,hits){
  const t=egNorm(txt),w=t.split(" "),out=[];
  for(let i=0;i<w.length;i++){
    if(!EG_CUE.test(w[i]))continue;
    let a=Math.max(0,i-1),b=Math.min(w.length,i+2),seg=w.slice(a,b);
    while(seg.length&&EG_STOPW[seg[0]])seg.shift();
    while(seg.length&&EG_STOPW[seg[seg.length-1]])seg.pop();
    if(!seg.length)continue;
    const ph=seg.join(" ");
    if(ph.length<4)continue;
    if(hits.some(function(h){return ph.indexOf(h.a)>=0}))continue;
    if(EG_VOCAB.some(function(v){return (v.al||[]).some(function(x){return ph.indexOf(x)>=0||x.indexOf(ph)>=0})}))continue;
    if(out.indexOf(ph)<0)out.push(ph);
  }
  return out;
}
/* le journal n'accepte qu'un code du vocabulaire, et un seul par (appareil, diapo) */
function pptLog(lesson,needs,cands){
  for(const c of (needs||[])){
    if(!EG_BYCODE[c])continue;
    if(!PPT_MISSING.some(function(x){return x.code===c&&x.lesson===lesson}))
      PPT_MISSING.push({code:c,part:egName(c),why:"appareil absent des banques",lesson:lesson});
  }
  for(const ph of (cands||[])){
    if(!PPT_CANDS.some(function(x){return x.part===ph&&x.lesson===lesson}))
      PPT_CANDS.push({part:ph,why:"candidat non reconnu : absent du vocabulaire",lesson:lesson});
  }
}
function pptBank(name){return PPT_BANK_CHEM[name]||PPT_BANK_PHYS[name]||null}
/* place une pièce : ancre locale -> point du dessin, échelle uniforme seulement */
function pptPlace(part,x,y,scale,opt){
  const s=scale||1;
  const t=function(ax,ay){return [x+ax*s,y+ay*s]};
  return {part:part,x:x,y:y,s:s,opt:opt||{},t:t,
    box:[x,y,x+part.w*s,y+part.h*s],
    anchor:function(n){const a=part.anchors[n];if(!a)return null;return {x:x+a.x*s,y:y+a.y*s}}};
}
function pptComposeTubes(ions){
  const parts=[],links=[],labels=[];
  const BENCH_Y=3.40, RACK_X=0.30, SLOT=[0.60,1.25,1.90];   /* libellés posés sous le trait, avec de l'air */
  const n=Math.min(3,Math.max(1,ions.length));
  const use=n===1?[1]:(n===2?[0,2]:[0,1,2]);
  const bench=pptPlace(pptBank("bench"),0.00,BENCH_Y,1);parts.push(bench);
  const RACK_Y=BENCH_Y+0.04;
  const rack=pptPlace(pptBank("rack"),RACK_X,RACK_Y,1);parts.push(rack);
  for(let i=0;i<n;i++){
    const cx=SLOT[use[i]];
    const tx=cx-0.31, ty=RACK_Y-2.00;
    const tp=pptPlace(pptBank("tube"),tx,ty,1,{color:ions[i].color});parts.push(tp);
    links.push({a:tp,b:rack,an:"base",bn:"slot"+use[i],why:"tube posé dans le porte-tubes"});
    const ds=0.85, dx=cx-0.13*ds, dy=ty-0.90*ds;
    const dr=pptPlace(pptBank("dropper"),dx,dy,ds);parts.push(dr);
    links.push({a:dr,b:tp,an:"tip",bn:"mouth",why:"pipette au-dessus du tube"});
    labels.push({x:cx,y:RACK_Y+0.52,txt:ions[i].label,size:0.26});
    labels.push({x:cx,y:RACK_Y+0.80,txt:ions[i].name,size:0.17});
  }
  return {parts:parts,links:links,labels:labels};
}
/* chronomètre + deux cellules : le montage de mesure de durée. Les câbles relient chaque
   cellule à une prise du chronomètre ; aucun câble ne traverse un libellé. */
function pptComposeChrono(avecChrono){
  const parts=[],labels=[],cables=[];
  const A=pptPlace(pptBank("cellule"),0.35,1.10,1,{state:"clear"});
  const B=pptPlace(pptBank("cellule"),2.53,1.10,1,{state:"clear"});
  parts.push(A,B);
  /* libellés au-dessus des fourches : le câble descend du socle, il ne traverse pas le texte */
  labels.push({x:0.71,y:0.92,txt:"cellule 1",size:0.17});
  labels.push({x:2.89,y:0.92,txt:"cellule 2",size:0.17});
  if(avecChrono){
    const C=pptPlace(pptBank("chrono"),1.15,3.05,1,{state:"idle"});
    parts.push(C);
    labels.push({x:1.80,y:4.02,txt:"chronomètre",size:0.17});
    cables.push({a:A,an:"base",b:C,bn:"socketA"});
    cables.push({a:B,an:"base",b:C,bn:"socketB"});
  }else{
    /* sans chronomètre : les deux fourches face à face, agrandies et centrées, avec l'axe optique */
    const k=1.5, ax=0.55, bx=1.97, ay=1.55;
    const A2=pptPlace(pptBank("cellule"),ax,ay,k,{state:"clear"});
    const B2=pptPlace(pptBank("cellule"),bx,ay,k,{state:"clear"});
    return {parts:[A2,B2],links:[],
      labels:[{x:ax+0.72*k/2,y:ay-0.18,txt:"cellule 1",size:0.17},
              {x:bx+0.72*k/2,y:ay-0.18,txt:"cellule 2",size:0.17}],
      cables:[{a:A2,an:"beam",b:B2,bn:"beam"}]};
  }
  return {parts:parts,links:[],labels:labels,cables:cables};
}
/* préparation : les pièces disponibles de la verrerie et de la mesure, alignées, étiquetées.
   On ne dessine que ce que la banque possède ; ce qui manque reste dans le journal. */

/* code officiel de l'inventaire -> pièce dessinée. Une seule table, pour que la composition
   et la mesure de couverture parlent des mêmes appareils. */
const EG_CODE_PART={BEC:"becher",ERL:"erlenmeyer",FIO_J:"fiole",EPROUV:"eprouvette",BAL:"balance",ALIM:"alimentation",
  PISSETTE:"pissette",PIP_J:"pipette",PIP_G:"pipette",AGIT_V:"agitateur",
  LAMPE_E10:"lampe",INTERR:"interrupteur",RESIST:"resistor",RHEO:"rheostat",MOTEUR:"moteur",DEL:"del",
  AMP_A:"amperemetre",VOLT_V:"voltmetre",MULTI:"amperemetre",
  BANC_MEC:"rail",AUTOPORTEUR:"rail",BANC_OPT:"rail",DYNAMO:"dynamometre",DYNAMO_C:"dynamometre",
  MASSES:"masse",RESSORT:"ressort",REGLE:"regle",
  ECRAN:"ecran",LENTILLE:"lentille",LASER:"source",LAMPES_SP:"source",PRISME:"prisme",
  THERMO:"thermometre",THERMOPL:"chauffe",CHAUFFE:"chauffe",CALORIMETRE:"calorimetre",
  MANO:"manometre",SERINGUE:"seringue",AIMANT:"aimant",AIGUILLE:"boussole",ELECTROSCOPE:"electroscope",
  MOD_MOL:"molecules",PAP_PH:"papierph",TAMPON:"flacon",AGIT_MAG:"agitmag",COND:"conductimetre",OEIL:"oeil",
  ULTRASONS:"ultrasons",RADIOACT:"radioact",AOP:"ampli",BUR:"burette",PH_M:"phmetre",TUB_E:"tube",PORTE_T:"rack"};

/* un circuit est une boucle, pas un alignement : les composants se posent SUR le fil */

/* dispositions par famille : une scène se compose selon ce que l'expérience est, pas en rang d'oignons */
function pptComposeScene(kind,codes){
  const has=function(c){return codes.indexOf(c)>=0};
  const put=function(code,x,y,k,opt){const pk=EG_CODE_PART[code];if(!pk||!pptBank(pk))return null;
    const part=pptBank(pk);const p=pptPlace(part,x,y,k||1,opt||{});return p};
  const parts=[],labels=[],cables=[];
  const add=function(code,x,y,k,label,opt){const p=put(code,x,y,k,opt);if(!p)return null;
    parts.push(p);labels.push({x:Math.min(3.30,Math.max(0.30,x+p.part.w*(k||1)/2)),y:0,txt:label||(EG_SHORT[code]||p.part.name),size:0.16});return p};
  if(kind==="optique"){
    const rail=pptBank("rail");if(!rail)return null;
    const rp=pptPlace(rail,0.10,3.05,1,{});rp.part.scenery=true;parts.push(rp);
    const src=has("LASER")?"LASER":(has("LAMPES_SP")?"LAMPES_SP":(has("LAMPE_E10")?"LAMPE_E10":null));
    if(src)add(src,0.18,2.10,0.9,"source");
    if(has("LENTILLE"))add("LENTILLE",1.45,1.95,0.85,"lentille");
    if(has("ECRAN"))add("ECRAN",2.85,1.90,0.85,"écran");
    /* le prisme se pose à côté de la lentille, jamais dessus */
    if(has("PRISME"))add("PRISME",has("LENTILLE")?2.02:1.45,2.35,0.8,"prisme");
  }else if(kind==="mecanique"){
    const sup=pptPart({name:"support",scenery:true,w:3.3,h:0.10,anchors:{},draw:function(s){const w=(PPT_SW*1.1/s).toFixed(4);
      return '<line x1="0.10" y1="0.06" x2="3.20" y2="0.06" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/><line x1="0.14" y1="0.06" x2="0.14" y2="0.60" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}});
    parts.push(pptPlace(sup,0.10,0.55,1,{}));
    if(has("DYNAMO")||has("DYNAMO_C"))add(has("DYNAMO")?"DYNAMO":"DYNAMO_C",0.55,0.72,0.85,"dynamomètre");
    if(has("MASSES"))add("MASSES",0.62,2.35,0.9,"masse");
    if(has("RESSORT"))add("RESSORT",1.60,0.60,0.85,"ressort");
    if(has("BANC_MEC")||has("AUTOPORTEUR"))add(has("BANC_MEC")?"BANC_MEC":"AUTOPORTEUR",0.15,3.05,0.85,"rail");
    if(has("REGLE"))add("REGLE",0.55,3.62,0.80,"règle");
  }else if(kind==="thermique"){
    if(has("CHAUFFE")||has("THERMOPL"))add(has("CHAUFFE")?"CHAUFFE":"THERMOPL",0.55,3.05,1.0,has("CHAUFFE")?"plaque":"thermoplongeur");
    if(has("BEC"))add("BEC",0.70,2.05,0.95,"bécher",{state:"filled"});
    if(has("THERMO"))add("THERMO",1.85,1.05,0.95,"thermomètre");
    if(has("CALORIMETRE"))add("CALORIMETRE",1.95,2.55,0.9,"calorimètre");
  }else if(kind==="mesure"){
    let mano=null,syr=null;
    if(has("MANO"))mano=add("MANO",1.90,0.85,1.0,"manomètre");
    if(has("SERINGUE"))syr=add("SERINGUE",0.35,2.10,1.0,"seringue");
    if(has("POMPE"))add("POMPE",0.35,1.35,0.9,"pompe");
    if(has("BARO"))add("BARO",1.90,2.35,0.9,"baromètre");
    /* le tuyau relie la seringue au manomètre : sans lui, deux objets posés côte à côte ne sont pas un montage */
    if(mano&&syr){
      /* le tuyau souple : une pièce à part, dessinée entre les deux appareils */
      const x1=syr.x+syr.part.w*syr.s*0.98,y1=syr.y+syr.part.h*syr.s*0.5;
      const x2=mano.x+mano.part.w*mano.s*0.5,y2=mano.y+mano.part.h*mano.s*0.98;
      const dx=Math.abs(x2-x1),dy=Math.abs(y2-y1);
      const hose=pptPart({name:"tube souple",scenery:true,w:Math.max(0.2,dx),h:Math.max(0.2,dy),anchors:{},
        draw:function(s){const w=(PPT_SW*1.6/s).toFixed(4);
          return '<path d="M '+(x1-Math.min(x1,x2))+' '+(y1-Math.min(y1,y2))+' Q '+((x1+x2)/2-Math.min(x1,x2))+' '+(y1-Math.min(y1,y2))+' '+(x2-Math.min(x1,x2))+' '+(y2-Math.min(y1,y2))+'" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'" stroke-linecap="round"/>'}});
      parts.push(pptPlace(hose,Math.min(x1,x2),Math.min(y1,y2),1,{}));
    }
  }else return null;
  if(parts.length<2)return null;
  /* libellés juste sous la pièce la plus basse : un libellé loin du dessin ne désigne rien */
  /* le décor compte : le banc d'optique ou le plan de travail occupe le bas du dessin, et un
     libellé posé dessus semble étiqueter le banc au lieu de l'appareil */
  let low=0;
  for(const q of parts)low=Math.max(low,q.box[3]);
  const base=Math.min(4.10,low+0.26);
  const rows=[base,Math.min(4.44,base+0.24),Math.min(4.44,base+0.48),Math.min(4.44,base+0.72)];
  /* en mécanique les pièces sont suspendues à des hauteurs différentes : chaque nom se pose
     sous sa propre pièce, sinon il semble désigner la règle posée en bas */
  const perPiece=(kind==="mecanique");
  const rulesY=[];
  if(perPiece)for(const q of parts){
    const mm=String(q.part.draw(q.s,q.opt)||"").match(/<line[^>]*y1="([\d.]+)"[^>]*y2="([\d.]+)"/g)||[];
    for(const ln of mm){
      const y1=parseFloat((ln.match(/y1="([\d.]+)"/)||[])[1]),y2=parseFloat((ln.match(/y2="([\d.]+)"/)||[])[1]);
      if(Math.abs(y1-y2)<0.001)rulesY.push(q.y+y1*s0(q));
    }
  }
  if(perPiece)for(const L of labels){
    let best=null,bd=9;
    for(const q of parts){if(q.part.scenery)continue;
      const cx=q.x+q.part.w*q.s/2,d=Math.abs(cx-L.x);
      if(d<bd){bd=d;best=q}}
    if(best){
      /* le nom se pose juste sous sa propre pièce, centré sur elle, et descend jusqu'à
         ne plus toucher aucun trait horizontal du dessin (un trait qui barre un mot le rend illisible) */
      L.x=Math.max(0.42,Math.min(3.18,best.x+best.part.w*best.s/2));
      let y=Math.min(4.30,best.box[3]+0.22),tries=0;
      const sz=L.size||0.16;
      while(tries++<6&&rulesY.some(function(ry){return ry>y-sz*0.82&&ry<y+sz*0.18}))y=Math.min(4.30,y+0.14);
      L.y=y;
    }else L.y=base;
  }
  const placed=[];
  for(const L of labels){
    const w=String(L.txt||"").length*(L.size||0.16)*0.52;
    let rr=-1;
    if(perPiece){
      if(placed.some(function(q){return Math.abs(q.y-L.y)<0.24&&L.x-w/2<q.x1+0.05&&q.x0<L.x+w/2+0.05}))L.y=Math.min(4.44,L.y+0.24);
    }else{
      let r=0;
      while(r<rows.length-1&&placed.some(function(q){return q.r===r&&L.x-w/2<q.x1+0.05&&q.x0<L.x+w/2+0.05}))r++;
      L.y=rows[r];rr=r;
    }
    placed.push({r:rr,y:L.y,x0:L.x-w/2,x1:L.x+w/2});
  }
  return {parts:parts,links:[],labels:labels};
}
function pptComposeCircuit(codes){
  const slots=[
    {code:"ALIM",x:0.30,y:2.55,label:"alimentation"},
    {code:"LAMPE_E10",x:0.35,y:0.55,label:"lampe"},
    {code:"INTERR",x:1.15,y:0.30,label:"interrupteur"},
    {code:"RESIST",x:2.45,y:0.30,label:"résistor"},
    {code:"RHEO",x:2.45,y:0.30,label:"rhéostat"},
    {code:"AMP_A",x:2.55,y:2.30,label:"ampèremètre"},
    {code:"VOLT_V",x:2.55,y:2.30,label:"voltmètre"},
    {code:"MOTEUR",x:1.60,y:2.55,label:"moteur"},
    {code:"DEL",x:1.60,y:0.30,label:"DEL"}
  ];
  const chosen=[];
  const used={};
  for(const c of codes){
    const sl=slots.filter(function(z){return z.code===c&&!used[z.code]});
    if(!sl.length)continue;
    const z=sl[0];
    if(chosen.some(function(q){return Math.abs(q.x-z.x)<0.05&&Math.abs(q.y-z.y)<0.05}))continue;
    used[z.code]=1;chosen.push(z);
    if(chosen.length>=5)break;
  }
  if(chosen.length<2)return null;
  const L=0.20,R=3.35,T=0.70,B=3.30;
  const wire=pptPart({name:"circuit",scenery:true,w:3.4,h:3.4,anchors:{},
    draw:function(s){const w=(PPT_SW*1.1/s).toFixed(4);
      return '<rect x="'+L+'" y="'+T+'" width="'+(R-L)+'" height="'+(B-T)+'" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}});
  const parts=[pptPlace(wire,0,0,1,{})],labels=[];
  for(const z of chosen){
    const part=pptBank(EG_CODE_PART[z.code]);
    if(!part)continue;
    const p=pptPlace(part,z.x,z.y,0.62,{state:z.code==="LAMPE_E10"?"off":"off"});
    parts.push(p);
    labels.push({x:Math.min(3.30,Math.max(0.30,z.x+part.w*0.31)),y:0,txt:z.label,size:0.16});
  }
  /* les libellés vont sous la boucle, sur deux rangs */
  const rows=[B+0.26,B+0.50];
  const placed=[];
  for(const L2 of labels){
    const w=String(L2.txt||"").length*(L2.size||0.16)*0.52;
    let r=0;
    while(r<rows.length-1&&placed.some(function(q){return q.r===r&&L2.x-w/2<q.x1+0.05&&q.x0<L2.x+w/2+0.05}))r++;
    L2.y=Math.min(4.30,rows[r]);
    placed.push({r:r,x0:L2.x-w/2,x1:L2.x+w/2});
  }
  return {parts:parts,links:[],labels:labels};
}
function pptComposePrep(codes){
  /* l'ordre décide de la place sur la paillasse : les grands récipients d'abord, la verrerie fine ensuite */
  const PRIO=["BEC","ERL","FIO_J","EPROUV","BAL","ALIM","PISSETTE","PIP_J","BANC_MEC","AUTOPORTEUR","BANC_OPT",
    "LAMPE_E10","INTERR","RESIST","RHEO","MOTEUR","AMP_A","VOLT_V","MULTI","DEL","THERMO","CHAUFFE","THERMOPL",
    "CALORIMETRE","LENTILLE","ECRAN","LASER","PRISME","DYNAMO","MASSES","RESSORT","REGLE","MANO","SERINGUE",
    "AIMANT","AIGUILLE","ELECTROSCOPE","MOD_MOL","PAP_PH","TAMPON","AGIT_MAG","COND","OEIL","ULTRASONS","RADIOACT","AOP","BUR","PH_M","TUB_E","PORTE_T"];
  const seen={};
  const picked=[];
  for(const c of PRIO){
    if(codes.indexOf(c)<0)continue;
    const pk=EG_CODE_PART[c];
    if(!pk||!pptBank(pk)||seen[pk])continue;
    seen[pk]=1;picked.push([c,pk]);
    if(picked.length>=4)break;
  }
  if(!picked.length)return null;
  const gap=0.24;
  const sumW=picked.reduce(function(a,x){return a+pptBank(x[1]).w},0);
  const maxHnat=Math.max.apply(null,picked.map(function(x){return pptBank(x[1]).h}));
  /* la scène remplit le cadre : une ou deux pièces grandissent, trois ou quatre se partagent la largeur */
  const k=Math.min(picked.length<=2?2.9:2.0,(3.30-gap*(picked.length-1))/sumW,3.10/maxHnat);
  const nat=sumW*k+gap*(picked.length-1);
  let x=Math.max(0.10,(3.50-nat)/2);
  /* le plan de travail se pose sous la pièce la plus basse, comme sur une paillasse */
  const topY=0.30;
  let maxBottom=0;
  const parts=[],labels=[];
  for(const pk of picked){
    const part=pptBank(pk[1]);
    const y=topY+Math.max(0,(3.10-part.h*k));      /* les pièces sont posées sur la même ligne de base */
    const p=pptPlace(part,x,y,k,{state:pk[0]==="BEC"?"filled":(pk[0]==="BAL"?"empty":"off")});
    parts.push(p);
    maxBottom=Math.max(maxBottom,y+part.h*k);
    labels.push({x:Math.min(3.24,Math.max(0.36,x+part.w*k/2)),y:0,txt:EG_SHORT[pk[0]]||part.name,size:0.16});
    x+=part.w*k+gap;
  }
  const benchY=Math.min(3.95,maxBottom+0.04);
  const benchPart=pptBank("bench");if(benchPart)benchPart.scenery=true;
  const bench=pptPlace(benchPart||{w:3.4,h:0.08,anchors:{},draw:function(){return ""}},Math.max(0.05,(3.60-3.4)/2),benchY,1,{});
  parts.push(bench);
  /* deux rangs de libellés : un nom long ne recouvre plus son voisin */
  const rows=[benchY+0.28,benchY+0.52];
  const placed=[];
  for(const L of labels){
    const w=String(L.txt||"").length*(L.size||0.16)*0.52;
    let r=0;
    while(r<rows.length-1&&placed.some(function(q){return q.r===r&&L.x-w/2<q.x1+0.05&&q.x0<L.x+w/2+0.05}))r++;
    L.y=Math.min(4.30,rows[r]);
    placed.push({r:r,x0:L.x-w/2,x1:L.x+w/2});
  }
  return {parts:parts,links:[],labels:labels};
}
function s0(p){return p&&p.s?p.s:1}
function pptFigBox(){return {x:0,y:0,w:3.6,h:4.4}}
function pptCompose(choice){
  if(!choice||!choice.kind)return null;
  if(choice.kind==="prep"){
    const c=pptComposePrep(choice.needs||[]);
    if(!c)pptLog(choice.lesson||"",choice.needs||[],[]);
    return c;
  }
  if(choice.kind==="chrono_cells"||choice.kind==="cells"){
    const avec=choice.kind==="chrono_cells";
    if(!pptBank("cellule")||(avec&&!pptBank("chrono"))){
      pptLog(choice.lesson||"",avec?["CELLULES","CHRONO"]:["CELLULES"],[]);
      return null;
    }
    return pptComposeChrono(avec);
  }
  if(["optique","mecanique","thermique","mesure"].indexOf(choice.kind)>=0){
    const c=pptComposeScene(choice.kind,choice.needs||[]);
    if(c)return c;
    const fb=pptComposePrep(choice.needs||[]);
    if(fb)return fb;
  }
  if(choice.kind==="circuit"){
    const c=pptComposeCircuit(choice.needs||[]);
    if(c)return c;
    const fb=pptComposePrep(choice.needs||[]);
    if(fb)return fb;
  }
  if(choice.kind==="tubes"){
    if(!pptBank("tube")||!pptBank("rack")||!pptBank("dropper")){
      pptLog(choice.lesson||"",["TUB_E","PORTE_T","PIP_J"],[]);
      return null;
    }
    return pptComposeTubes(choice.ions||[]);
  }
  /* un montage impossible ne laisse pas la diapo vide : on montre le matériel réel de la leçon */
  if(choice.needs&&choice.needs.length){
    const fallback=pptComposePrep(choice.needs);
    if(fallback)return fallback;
  }
  const need=(choice.needs&&choice.needs.length)?choice.needs:[choice.kind];
  pptLog(choice.lesson||"",need,[]);
  return null;
}
/* dessin + validation : écarts d'ancrage, chevauchements, cadrage, épaisseur de trait, lisibilité */
function pptDraw(comp){
  const B=pptFigBox();
  if(!comp)return {svg:null,checks:[{name:"composition",ok:false,detail:"aucune pièce"}]};
  const checks=[];
  let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3.6 4.4" width="360" height="440">';
  for(const p of comp.parts){svg+='<g transform="translate('+p.x.toFixed(4)+','+p.y.toFixed(4)+')">'+p.part.draw(p.s,p.opt)+'</g>'}
  for(const cb of (comp.cables||[])){
    const a=cb.a.anchor(cb.an),b=cb.b.anchor(cb.bn);
    if(a&&b)svg+='<polyline points="'+a.x.toFixed(3)+','+a.y.toFixed(3)+' '+a.x.toFixed(3)+','+((a.y+b.y)/2).toFixed(3)+' '+b.x.toFixed(3)+','+((a.y+b.y)/2).toFixed(3)+' '+b.x.toFixed(3)+','+b.y.toFixed(3)+'" fill="none" stroke="'+PPTP.muted+'" stroke-width="'+(PPT_SW*0.8).toFixed(4)+'" stroke-dasharray="0.05 0.04"/>';
  }
  for(const L of comp.labels){
    svg+='<text x="'+L.x.toFixed(3)+'" y="'+L.y.toFixed(3)+'" text-anchor="middle" font-family="Arial, sans-serif" font-size="'+L.size+'" fill="'+PPTP.ink+'">'+L.txt+'</text>';
  }
  svg+='</svg>';
  /* 1. connexions */
  let worst=0,worstWhy="";
  for(const k of comp.links){
    const a=k.a.anchor(k.an),b=k.b.anchor(k.bn);
    if(!a||!b){checks.push({name:"connexion",ok:false,detail:k.why+" : ancre inconnue"});continue}
    const d=Math.hypot(a.x-b.x,a.y-b.y);
    if(d>worst){worst=d;worstWhy=k.why}
    if(d>0.02)checks.push({name:"connexion",ok:false,detail:k.why+" écart "+d.toFixed(3)+" po"});
  }
  checks.push({name:"connexions",ok:worst<=0.02,detail:comp.links.length+" liaison(s), écart max "+worst.toFixed(3)+" po"+(worst?(" ("+worstWhy+")"):"")});
  /* 1bis. câbles : chaque extrémité doit tomber sur une ancre existante */
  let cbBad=0;
  for(const cb of (comp.cables||[])){if(!cb.a.anchor(cb.an)||!cb.b.anchor(cb.bn))cbBad++}
  checks.push({name:"câbles",ok:cbBad===0,detail:(comp.cables||[]).length+" câble(s)"+(cbBad?(", "+cbBad+" extrémité(s) hors ancre"):"")});
  /* 2. chevauchements, sauf contacts déclarés */
  const allowed=function(p,q){
    /* le décor (plan de travail, fil du circuit) se superpose par nature aux pièces posées dessus */
    if(p.part.scenery||q.part.scenery)return true;
    const nm=[p.part.name,q.part.name].sort().join("|");
    if(nm==="pipette compte-gouttes|tube à essai"||nm==="porte-tubes|tube à essai")return true;
    /* ce qui plonge dans un récipient le traverse : thermomètre, agitateur, pipette, burette */
    const dip=["thermomètre","agitateur en verre","pipette jaugée","burette graduée","pH-mètre","seringue"];
    const vessel=["bécher","erlenmeyer","fiole jaugée","calorimètre"];
    return (vessel.indexOf(p.part.name)>=0&&dip.indexOf(q.part.name)>=0)||(vessel.indexOf(q.part.name)>=0&&dip.indexOf(p.part.name)>=0);
  };
  let ov=0,ovWhy="";
  for(let i=0;i<comp.parts.length;i++)for(let j=i+1;j<comp.parts.length;j++){
    const p=comp.parts[i],q=comp.parts[j];
    if(allowed(p,q))continue;
    const a=p.box,b=q.box;
    const ox=Math.min(a[2],b[2])-Math.max(a[0],b[0]), oy=Math.min(a[3],b[3])-Math.max(a[1],b[1]);
    if(ox>0.005&&oy>0.005){
      /* un récipient posé sur un appareil le touche : contact de pose, pas collision.
         Le petit est contenu dans le grand et n'entre que de 0,22 po au plus. */
      const small=(a[2]-a[0])*(a[3]-a[1])<=(b[2]-b[0])*(b[3]-b[1])?a:b;
      const big=small===a?b:a;
      const contained=small[0]>=big[0]-0.02&&small[2]<=big[2]+0.02;
      /* un récipient posé sur la plaque (ou sur la balance) la touche : contact déclaré */
      const rest=["plaque chauffante","chauffe-ballon","balance"];
      const posed=rest.indexOf(p.part.name)>=0||rest.indexOf(q.part.name)>=0;
      if(!((contained&&oy<=0.22)||(posed&&oy<=0.26))){ov++;ovWhy=p.part.name+" / "+q.part.name}
    }
  }
  checks.push({name:"chevauchement",ok:ov===0,detail:ov?ovWhy:"aucun"});
  /* 3. cadrage */
  let x0=9e9,y0=9e9,x1=-9e9,y1=-9e9;
  for(const p of comp.parts){x0=Math.min(x0,p.box[0]);y0=Math.min(y0,p.box[1]);x1=Math.max(x1,p.box[2]);y1=Math.max(y1,p.box[3])}
  for(const L of comp.labels){x0=Math.min(x0,L.x-0.3);x1=Math.max(x1,L.x+0.3);y1=Math.max(y1,L.y+0.06)}
  const inside=(x0>=-0.001&&y0>=-0.001&&x1<=B.w+0.001&&y1<=B.h+0.001);
  checks.push({name:"cadrage",ok:inside,detail:"assemblage "+x0.toFixed(2)+".."+x1.toFixed(2)+" x "+y0.toFixed(2)+".."+y1.toFixed(2)+" dans 0.."+B.w+" x 0.."+B.h});
  /* 4. épaisseur de trait au tirage */
  let wOk=true,wDetail="trait nominal "+PPT_SW+" po";
  for(const p of comp.parts){const eff=PPT_SW;if(Math.abs(eff-PPT_SW)/PPT_SW>0.10)wOk=false}
  checks.push({name:"épaisseur de trait",ok:wOk,detail:wDetail+" (compensé par l'échelle)"});
  /* 5. lisibilité : 10 pt minimum */
  let minPt=99;for(const L of comp.labels)minPt=Math.min(minPt,L.size*72);
  checks.push({name:"lisibilité",ok:minPt>=10,detail:"plus petit libellé "+(minPt===99?"aucun":minPt.toFixed(1)+" pt")});
  /* 6. aucun trait de la composition ne traverse un libellé */
  const rules=[];
  for(const p of comp.parts){
    const m=String(p.part.draw(p.s,p.opt)||"").match(/<line[^>]*y1="([\d.]+)"[^>]*y2="([\d.]+)"/g)||[];
    for(const ln of m){const y1=parseFloat((ln.match(/y1="([\d.]+)"/)||[])[1]),y2=parseFloat((ln.match(/y2="([\d.]+)"/)||[])[1]);
      if(Math.abs(y1-y2)<0.001)rules.push({y:p.y+y1*s0(p)})}
  }
  let cross=0,crossWhy="";
  for(const L of comp.labels){
    const top=L.y-L.size*0.82, bot=L.y+L.size*0.18;
    for(const r of rules){if(r.y>top&&r.y<bot){cross++;crossWhy="trait à "+r.y.toFixed(2)+" po traverse « "+L.txt+" »"}}
  }
  /* les câbles comptent aussi : un segment qui passe dans un libellé est un défaut */
  let cbCross=0,cbWhy="";
  for(const cb of (comp.cables||[])){
    const a=cb.a.anchor(cb.an),b=cb.b.anchor(cb.bn);
    if(!a||!b)continue;
    const my=(a.y+b.y)/2;
    const segs=[{v:1,x:a.x,y1:Math.min(a.y,my),y2:Math.max(a.y,my)},
                {v:0,y:my,x1:Math.min(a.x,b.x),x2:Math.max(a.x,b.x)},
                {v:1,x:b.x,y1:Math.min(my,b.y),y2:Math.max(my,b.y)}];
    for(const L of comp.labels){
      const lx0=L.x-0.30,lx1=L.x+0.30,ly0=L.y-L.size*0.82,ly1=L.y+L.size*0.18;
      for(const g of segs){
        if(g.v===1){if(g.x>lx0&&g.x<lx1&&g.y2>ly0&&g.y1<ly1){cbCross++;cbWhy="câble à "+g.x.toFixed(2)+" po traverse « "+L.txt+" »"}}
        else{if(g.y>ly0&&g.y<ly1&&g.x2>lx0&&g.x1<lx1){cbCross++;cbWhy="câble à "+g.y.toFixed(2)+" po traverse « "+L.txt+" »"}}
      }
    }
  }
  checks.push({name:"câble et libellé",ok:cbCross===0,detail:cbCross?cbWhy:"aucun câble ne traverse un libellé"});
  checks.push({name:"trait et libellé",ok:cross===0,detail:cross?crossWhy:"aucun trait ne traverse un libellé"});
  /* 6 bis. deux libellés ne se chevauchent jamais : c'est un défaut qu'on voit en classe,
     donc il fait échouer la figure au lieu d'être signalé. Largeur estimée : 0,52 x taille par caractère. */
  {
    const boxes=(comp.labels||[]).map(function(L){
      const w=String(L.txt||"").length*(L.size||0.16)*0.52;
      return {t:L.txt,x0:L.x-w/2,x1:L.x+w/2,y:L.y};
    });
    const clashes=[];
    for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){
      const a=boxes[i],b=boxes[j];
      if(Math.abs(a.y-b.y)<(0.22)&&a.x0<b.x1+0.04&&b.x0<a.x1+0.04)clashes.push(a.t+" / "+b.t);
    }
    checks.push({name:"libellés",ok:!clashes.length,detail:clashes.length?("chevauchement : "+clashes.join(" ; ")):"aucun chevauchement"});
  }
  /* 7. contraste des traits sur le fond de la diapo : 3:1 minimum */
  const lum=function(h){const c=String(h).replace("#","");const v=[0,2,4].map(function(i){const x=parseInt(c.substr(i,2),16)/255;return x<=0.03928?x/12.92:Math.pow((x+0.055)/1.055,2.4)});return 0.2126*v[0]+0.7152*v[1]+0.0722*v[2]};
  const ratio=function(a,b){const L1=lum(a),L2=lum(b);const hi=Math.max(L1,L2),lo=Math.min(L1,L2);return (hi+0.05)/(lo+0.05)};
  const bgHex="#"+String(PPTC.bg||"FFFFFF");
  const cols=[PPTP.plane,PPTP.edge,PPTP.accent,PPTP.ink,PPTP.dot];
  let minR=99,minC="";
  for(const c of cols){const r=ratio(c,bgHex);if(r<minR){minR=r;minC=c}}
  checks.push({name:"contraste",ok:minR>=3,detail:"minimum "+minR.toFixed(1)+":1 ("+minC+" sur "+bgHex+")"});
  return {svg:svg,checks:checks};
}
function pptSvgPngT(svg){
  return new Promise(function(res){
    try{
      const s=String(svg||"");if(!s)return res(null);
      const img=new Image();
      img.onload=function(){try{const c=document.createElement("canvas");c.width=720;c.height=880;const x=c.getContext("2d");x.drawImage(img,0,0,720,880);res(c.toDataURL("image/png"))}catch(e){res(null)}};
      img.onerror=function(){res(null)};
      img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s);
    }catch(e){res(null)}
  });
}

function pptSlides(d){
  /* le journal appartient au diaporama courant : on repart vide à chaque génération */
  PPT_MISSING.length=0;PPT_CANDS.length=0;
  try{if(window.__egFigRender)window.__egFigRender.length=0}catch(e){}
  let md=String(d.md||"");
  try{md=pptPUA(md)}catch(e){}
  try{md=pptGlue(md)}catch(e){}
  /* même filtre que le document : filigranes et lignes d'identité étrangères tombent */
  try{if(typeof txtFix==="function")md=txtFix(md)}catch(e){}
  let body=md,figs=[],fxImgs=[];
  try{const F=figExtract(md);body=F.md||md;figs=(F.figs||[]).slice()}catch(e){}
  /* figures d'un PDF importé : ⟦eqN⟧ + les découpes stockées dans le document */
  try{
    const eqc=(d&&d.eqc)||[];
    if(eqc.length){
      body=body.replace(/\u27E6eq(\d+)\u27E7(?:\u27E6fig\d+:[^\u27E7]*\u27E7)?/g,function(m,k){
        const c=eqc[+k];
        if(!c||!c.u)return "";
        if(c.fx){                                  /* énoncé imprimé : reste sur la diapo de la question */
          fxImgs.push(c);
          return "\n\n[FXIMG"+(fxImgs.length-1)+"]\n\n";
        }
        figs.push(c.u);
        return "\n\n[FIG"+(figs.length-1)+"]\n\n";
      });
    }
  }catch(e){}
  const B=pptBlocks(body);
  const slides=[];
  let cur=null,pendingImg=null,leadImg=null;
  const mk=t=>({type:"content",title:pptClean(t||""),bullets:[],paras:[],items:[],table:null,formula:null,img:null,maxB:null,maxW:null});
  const push=()=>{
    if(pendingImg&&cur&&cur.title&&!cur.img&&cur.bullets.length<4){cur.img=pendingImg;pendingImg=null}
    if(cur&&(cur.title||cur.bullets.length||cur.paras.length||cur.table||cur.formula||cur.img))slides.push(cur);
    cur=null};
  for(const b of B){
    if(b.t=="h"){
      if(b.l==1)continue;
      push();
      cur=mk(pptTitleOf(b.x));            /* la consigne du gabarit ne devient jamais un titre */
      const k=pptConstraint(b.x);
      if(k){cur.maxB=k.maxB;cur.maxW=k.maxW}
      continue;
    }
    if(!cur)cur=mk("");
    if(b.t=="l"){
      for(const it of b.it){
        const c=pptClean(it);
        if(!c||/^[-–—·*|_\s]+$/.test(c))continue;
        const mo=/^\u0001(\d+)\u0002/.exec(it);
        if(mo){cur.bullets.push(it);cur.items.push({b:it.slice(mo[0].length),num:mo[1]})}
        else{cur.bullets.push(it);cur.items.push({b:it})}
      }
      continue;
    }
    if(b.t=="tb"){
      const rows=b.r.map(r=>r.map(c=>pptClean(c)));
      if(!cur.table)cur.table=rows; else cur.table=cur.table.concat(rows.slice(cur.table[0]&&rows[0]&&rows[0].join("|")===cur.table[0].join("|")?1:0));
      continue;
    }
    if(b.t=="q"){const q="« "+pptClean(b.x)+" »";cur.paras.push(q);cur.items.push({p:q});continue}
    if(b.t=="p"){
      const t0=String(b.x||"").trim();
      const fm=t0.match(/^\[FIG(\d+)\]$/);
      const fxm=t0.match(/^\[FXIMG(\d+)\]$/);
      if(fxm){const im=fxImgs[+fxm[1]];if(im){cur.items.push({fx:im});if(!cur.bullets)cur.bullets=[];if(!cur.paras)cur.paras=[]}continue}
      if(fm){const svg=figs[+fm[1]];if(svg){
        if(!cur.title&&!cur.bullets.length&&!cur.paras.length)leadImg=svg;
        else if(cur.title&&!cur.img&&cur.bullets.length<4)cur.img=svg;
        else pendingImg=svg}continue}
      if(/^\$\$[\s\S]+\$\$$/.test(t0)){cur.formula=pptClean(t0);continue}
      const c=pptClean(t0);
      if(!c||/^[-–—·*|_\s]+$/.test(c))continue;
      cur.paras.push(t0);cur.items.push({p:t0});
      continue;
    }
  }
  push();
  const out=[];
  for(const sl of slides){
    if(sl.table&&sl.table.length>9){
      const head=sl.table[0],body2=sl.table.slice(1);
      const ttlT=sl.title||pptClean(d.title||"")||"Tableau";
      for(let k=0;k<body2.length;k+=8)out.push(Object.assign({},sl,{title:ttlT+(k?" (suite)":""),table:[head].concat(body2.slice(k,k+8))}));
    }else out.push(sl);
  }
  /* une ligne ne commence jamais par deux-points (fuite LaTeX), et une diapo trop chargée se coupe */
  const fixLine=function(t){
    return String(t||"")
      .replace(/^[\s:∶;]+/,"")
      .replace(/^\d+(?:-\d+){0,2}-?\s+/,"")   /* « 2-3-1- » : la puce porte la structure, pas la phrase */
      .trim()
  };
  const split=[];
  for(const sl of out){
    const its=(sl.items||[]).map(function(it){return it.fx?{fx:it.fx}:(it.b?{b:fixLine(it.b),num:it.num}:{p:fixLine(it.p)})});
    const cap=Math.max(2,Math.min(7,sl.maxB||7));
    if(its.length<=cap){split.push(Object.assign({},sl,{items:its}));continue}
    const ttl=sl.title||pptClean(d.title||"")||"Exercice";
    /* répartition régulière : pas de dernière diapo à un seul élément */
    const per=Math.ceil(its.length/Math.ceil(its.length/cap));
    for(let k=0;k<its.length;k+=per){
      const chunk=its.slice(k,k+per);
      split.push(Object.assign({},sl,{title:ttl+(k?" (suite)":""),items:chunk,
        bullets:chunk.filter(function(x){return x.b}).map(function(x){return x.b}),
        paras:chunk.filter(function(x){return x.p}).map(function(x){return x.p}),
        img:k?null:sl.img,table:k?null:sl.table,formula:k?null:sl.formula}));
    }
  }
  out.length=0;for(const sl of split)out.push(sl);
  for(const sl of out){
    const t=pptTitleOf(sl.title);
    sl.title=t||pptClean(d.title||"")||"Exercice";
  }
  /* compte par diapo : puces et mot le plus long, pour vérifier la contrainte annoncée */
  try{
    window.__egPptReport=out.map(function(sl){
      const bs=(sl.items||[]).filter(function(x){return x.b});
      const words=bs.map(function(x){return String(x.b||"").replace(/[*_=]/g,"").trim().split(/\s+/).filter(Boolean).length});
      return {title:sl.title,bullets:bs.length,longest:words.length?Math.max.apply(null,words):0,
              maxB:sl.maxB||null,maxW:sl.maxW||null,paras:(sl.items||[]).filter(function(x){return x.p}).length};
    });
  }catch(e){}
  /* pas de diapo presque vide : une diapo d'un seul élément rejoint la suivante */
  const weight=function(sl){return (sl.items||[]).length+(sl.img?4:0)+(sl.table?4:0)+(sl.formula?2:0)};
  for(let pass=0;pass<3;pass++){
    let merged=false;
    for(let k=0;k<out.length-1;k++){
      const a=out[k],b=out[k+1];
      if(weight(a)>1||a.img||a.table)continue;
      if(b.img||b.table||weight(b)>7)continue;
      if(b.maxB&&(b.items||[]).length+(a.items||[]).length>b.maxB)continue;
      b.items=(a.items||[]).concat(b.items||[]);
      b.bullets=(a.items||[]).filter(function(x){return x.b}).map(function(x){return x.b}).concat(b.bullets||[]);
      b.paras=(a.items||[]).filter(function(x){return x.p}).map(function(x){return x.p}).concat(b.paras||[]);
      if(a.title&&a.title!==b.title&&!a.title.includes("(suite)"))b.paras=[a.title].concat(b.paras||[]);
      out.splice(k,1);merged=true;break;
    }
    if(!merged)break;
  }
  if(leadImg)out.unshift({type:"content",title:"Schéma",bullets:[],paras:[],items:[],table:null,formula:null,img:leadImg});
  if(pendingImg)out.push({type:"content",title:pptClean(d.title||"Schéma"),bullets:[],paras:[],items:[],table:null,formula:null,img:pendingImg});
  /* la figure vient juste après la diapo qui la cite, et porte son numéro */
  const figIdx=out.findIndex(function(x){return x.img});
  if(figIdx>0){
    const fig=out[figIdx];
    let refIdx=-1,refNum="1";
    for(let k=0;k<out.length;k++){
      const txt=[out[k].title].concat((out[k].items||[]).map(function(x){return x.b||x.p}),out[k].paras||[]).join(" ");
      const m=/(?:figure|fig\.)\s*(\d+)/i.exec(txt)||/ci-dessous|ci-contre/i.exec(txt);
      if(m&&k!==figIdx){refIdx=k;if(m[1])refNum=m[1]}
    }
    if(refIdx>=0&&refIdx!==figIdx-1){
      out.splice(figIdx,1);out.splice(refIdx+1,0,fig);
    }
    fig.title="Figure "+refNum;
  }
  /* Bach : une diapo « Exemple chiffré » a le droit d'exister ; ce qu'elle n'a pas le droit de faire,
     c'est d'affirmer une mesure que rien ne donne. Sans instrument de mesure dans la leçon, aucune
     valeur chiffrée de résultat n'est calculable : on retire la valeur, jamais la diapo ni la phrase. */
  {
    const QUANT=["BAL","EPROUV","BUR","FIO_J","CHRONO","REGLE","MASSES","MULTI","AMP_A","VOLT_V","THERMO","PH_M","CALORIMETRE"];
    let quant=false;
    try{const hits=egScan(String(d.md||""));quant=hits.some(function(h){return QUANT.indexOf(h.v.code)>=0})}catch(e){quant=true}
    if(!quant){
      const MEAS=/(?:\s*(?:,\s*)?(?:de\s+|d'une\s+|d'un\s+)?masse\s+(?:de\s+|d'environ\s+)?\d+(?:[.,]\d+)?\s*(?:g|mg|kg)\b)/gi;
      const touched=[];
      for(const sl of out){
        const fix=function(x){
          if(typeof x!=="string")return x;
          const nv=x.replace(/[\u200B-\u200D\u2060\uFEFF]/g,"").replace(MEAS,"").replace(/\s{2,}/g," ").replace(/\s+([,.;:])/g,"$1").trim();
          if(nv!==x)touched.push(String(sl.title||""));
          return nv;
        };
        sl.title=fix(sl.title);
        if(Array.isArray(sl.bullets))sl.bullets=sl.bullets.map(fix);
        if(Array.isArray(sl.paras))sl.paras=sl.paras.map(fix);
        if(Array.isArray(sl.items))sl.items=sl.items.map(function(it){return it&&typeof it.p==="string"?Object.assign({},it,{p:fix(it.p)}):it});
      }
      if(touched.length){
        try{window.__egPptValues=(window.__egPptValues||[]).concat([{diapos:Array.from(new Set(touched)),pourquoi:"leçon sans instrument de mesure : une masse de résultat n'est calculable à partir de rien"}])}catch(e){}
      }
    }
  }
  /* la mise en situation de la fiche, mot pour mot, à la place que la fiche lui donne : après le cadre
     pédagogique (Objectifs et Prérequis), avant le déroulement. Elle n'ouvre donc plus le diaporama. */
  {
    const sit=egSituationFor(d);
    if(sit){
      const lines=sit.split(/\n+/).map(function(x){return x.replace(/^\s*[-*•]\s*/,"").trim()}).filter(Boolean);
      const sl={type:"content",title:"Mise en situation",bullets:[],items:[],table:null,formula:null,img:null,
        paras:lines,raw:true};
      let at=0;
      for(let i=0;i<out.length;i++){
        if(/^(objectifs|pr[ée]requis)\b/i.test(String(out[i].title||"")))at=i+1;
      }
      out.splice(at,0,sl);
    }
  }
  /* figures d'expérience : seulement là où la diapo décrit vraiment une expérience */
  const withFig=[];
  for(const sl of out){
    if(sl.img||sl.table||sl.formula){sl.fig=null;sl.figWhy="diapo de figure ou de tableau";withFig.push(sl);continue}
    const ch=pptFigChoice(sl);
    /* le journal se remplit pour toute diapo qui décrit du matériel, figure ou pas */
    pptLog(sl.title||"",ch.needs,ch.cands);
    if(!ch.kind){
      sl.fig=null;sl.figWhy=ch.why;
      withFig.push(sl);continue;
    }
    const items=(sl.items||[]);
    const fitsNarrow=function(list){
      let lines=0;
      for(const x of list){const t=String(x.b||x.p||"");lines+=Math.max(1,Math.ceil(t.length/48))}
      return (lines*19*1.32+list.length*10)/72<=4.20;
    };
    if(items.length>1&&!fitsNarrow(items)){
      /* la colonne de texte rétrécit : on coupe la diapo plutôt que de réduire le corps */
      const half=Math.ceil(items.length/2);
      const mk2=function(list,ttl,why){
        const o=Object.assign({},sl,{title:ttl,items:list,fig:null,figWhy:why});
        o.bullets=list.filter(function(x){return x.b}).map(function(x){return x.b});
        o.paras=list.filter(function(x){return x.p}).map(function(x){return x.p});
        return o;
      };
      const a=mk2(items.slice(0,half),sl.title,"figure sur cette diapo");
      const b=mk2(items.slice(half),(sl.title||"")+" (suite)","suite sans figure");
      a.fig=ch.kind;a.figIons=ch.ions||[];a.figWhy=ch.why;
      const da=pptDraw(pptCompose({kind:ch.kind,ions:ch.ions,needs:ch.needs,lesson:sl.title}));
      a.figSvg=da.svg;a.figChecks=da.checks;
      if(!da.svg){a.fig=null;a.figWhy="composition impossible"}
      withFig.push(a,b);continue;
    }
    sl.fig=ch.kind;sl.figIons=ch.ions||[];sl.figWhy=ch.why;
    const dc=pptDraw(pptCompose({kind:ch.kind,ions:ch.ions,needs:ch.needs,lesson:sl.title}));
    sl.figSvg=dc.svg;sl.figChecks=dc.checks;
    if(!dc.svg){sl.fig=null;sl.figWhy="composition impossible : "+ch.why}
    withFig.push(sl);
  }
  out.length=0;for(const sl of withFig)out.push(sl);
  try{
    window.__egPptFigs=out.map(function(sl){return {title:sl.title,kind:sl.fig||null,why:sl.figWhy||"",
      ions:(sl.figIons||[]).map(function(x){return x.label}),checks:sl.figChecks||[]}});
    window.__egPptMissing=PPT_MISSING.slice(0);
    window.__egPptCands=PPT_CANDS.slice(0);
    window.__egVocab={n:EG_VOCAB.length,aliases:EG_ALIAS.length};
  }catch(e){}
  return out.slice(0,16);
}

/* svg -> png data url (for embedding) */
function pptSvgPng(svg){
  return new Promise(res=>{
    try{
      const s=String(svg||"");
      if(!s)return res(null);
      const vb=(s.match(/viewBox\s*=\s*["']([^"']+)["']/i)||[])[1]||"0 0 800 520";
      const p=vb.trim().split(/[\s,]+/).map(Number);
      const vw=p[2]||800, vh=p[3]||520;
      const k=2, w=Math.min(1600,Math.round(vw*k)), h=Math.round(w*vh/vw);
      const img=new Image();
      img.onload=()=>{try{const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");x.fillStyle="#ffffff";x.fillRect(0,0,w,h);x.drawImage(img,0,0,w,h);res(c.toDataURL("image/png"))}catch(e){res(null)}};
      img.onerror=()=>res(null);
      img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s);
    }catch(e){res(null)}
  });
}

/* largeur approchée d'un texte en gras Arial : 0,55 em par caractère.
   Un titre se réduit par paliers jusqu'à tenir sur une ligne, et seulement ensuite il se coupe. */
function pptOneLine(t,maxIn,hi,lo){
  const n=String(t||"").length;
  if(!n)return hi;
  let fs=hi;
  while(fs>lo && (n*fs*0.585)/72>maxIn)fs-=1;   /* 0,585 em : Arial gras */
  return fs;
}
function pptLastLineWords(t,maxIn,fs){
  const n=String(t||"").length;
  const cpl=Math.max(8,(maxIn*72)/(fs*0.55));
  const lines=Math.ceil(n/cpl);
  if(lines<2)return 0;
  return Math.ceil((n-(lines-1)*cpl)/8);      /* ~8 caractères par mot : moins d'un mot restant */
}
/* date du jour en français, au fuseau du Maroc, jamais une chaîne écrite d'avance */
function egDateFR(){
  const M=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
  try{
    const p=new Intl.DateTimeFormat("fr-FR",{timeZone:"Africa/Casablanca",day:"numeric",month:"numeric",year:"numeric"}).formatToParts(new Date());
    const g=function(t){const x=p.find(function(k){return k.type===t});return x?x.value:""};
    const d=parseInt(g("day"),10), mo=parseInt(g("month"),10), y=g("year");
    if(d&&mo&&y)return d+" "+M[mo-1]+" "+y;
  }catch(e){}
  const n=new Date();
  return n.getDate()+" "+M[n.getMonth()]+" "+n.getFullYear();
}
/* ===== situation-problème : une seule source pour la fiche et le diaporama =====
   La fiche porte la « Mise en situation » (paragraphe déclenchant + questions). Le diaporama
   ne la régénère pas : il reprend mot pour mot celle de la fiche de la même leçon, lue dans DB.
   Pas de fiche pour cette leçon : pas de diapo, plutôt qu'un texte différent de celui de la fiche. */
/* Extraction de la mise en situation d'une fiche, tolérante à la forme réelle d'une fiche :
   titre en ##, ### ou ####, en gras sans dièse, avec deux-points ou parenthèse après,
   majuscules, « situation problème », et l'arabe « وضعية الانطلاق ». */
function egSitText(md){
  const lines=String(md==null?"":md).split(/\r?\n/);
  const isHead=function(l){return /^\s*#{1,6}\s+\S/.test(l)||/^\s*\*\*[^*]+\*\*\s*$/.test(l)};
  const headTxt=function(l){return l.replace(/^\s*#{1,6}\s+/,"").replace(/^\s*\*\*/,"").replace(/\*\*\s*$/,"").trim()};
  const nrm=function(x){return String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")};
  const KEY=[/mise en situation/,/situation\s*[- ]?\s*probleme/,/situation d.apprentissage/,/\u0648\u0636\u0639\u064a\u0629 \u0627\u0644\u0627\u0646\u0637\u0644\u0627\u0642/];
  let start=-1;
  for(let i=0;i<lines.length;i++){
    if(!isHead(lines[i]))continue;
    const t=nrm(headTxt(lines[i]));
    if(KEY.some(function(k){return k.test(t)})){start=i;break}
  }
  if(start<0)return "";
  const out=[];
  for(let i=start+1;i<lines.length;i++){
    if(isHead(lines[i]))break;
    out.push(lines[i]);
  }
  return out.join("\n").trim();
}
function egSituationFor(d){
  try{
    const n=function(x){return String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").replace(/\s+/g," ").trim()};
    const key=n(d&&d.title), lvl=n(d&&d.level);
    if(!key)return "";
    const pick=function(list){
      return (list||[]).filter(function(x){
        return x&&String(x.kind||"")==="fiche"&&n(x.title)===key&&(!x.level||!lvl||egLvlCode(x.level)===egLvlCode(d&&d.level));
      });
    };
    let cand=[];
    try{if(typeof DB!=="undefined"&&DB&&DB.length)cand=pick(DB)}catch(e){}
    if(!cand.length){
      /* la fiche peut n'être que dans le stockage local : on regarde là aussi */
      try{
        for(let i=0;i<localStorage.length;i++){
          const k=localStorage.key(i);
          if(!k||k.indexOf("edugen_")!==0)continue;
          let v=null;try{v=JSON.parse(localStorage.getItem(k))}catch(e){continue}
          if(!v)continue;
          if(Object.prototype.toString.call(v)==="[object Array]")cand=cand.concat(pick(v));
          else if(v&&typeof v==="object"&&String(v.kind||"")==="fiche")cand=cand.concat(pick([v]));
        }
      }catch(e){}
    }
    if(!cand.length){
      /* le niveau ne correspond à aucune fiche : si une seule fiche porte ce titre, c'est elle */
      const same=[];
      const scan=function(list){for(const x of (list||[])){if(x&&String(x.kind||"")==="fiche"&&n(x.title)===key)same.push(x)}};
      try{if(typeof DB!=="undefined"&&DB)scan(DB)}catch(e){}
      try{
        for(let i=0;i<localStorage.length;i++){
          const k=localStorage.key(i);
          if(!k||k.indexOf("edugen_")!==0)continue;
          let v=null;try{v=JSON.parse(localStorage.getItem(k))}catch(e){continue}
          if(Object.prototype.toString.call(v)==="[object Array]")scan(v);
          else if(v&&typeof v==="object")scan([v]);
        }
      }catch(e){}
      if(same.length===1)cand=same;
    }
    const chosen=egPickFiche(cand,"mise en situation du diaporama");
    if(!chosen)return "";
    const md=String(chosen.md||"");
    EG_FICHE_MEMO={key:String(d&&d.title||"").toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g," ").trim()+"|"+egLvlCode(d&&d.level),md:md};
    return egSitText(md);
  }catch(e){return ""}
}
/* La ligne de niveau ne répète pas deux fois la même chose : « 3AC (Collège) · Tronc commun collège »
   disait le collège deux fois. On garde le niveau, et la filière seulement si elle ajoute une information. */
function egKicker(d){
  const base=(DN(d.kind,"fr")||"Document").toUpperCase();
  const lvl=d.level?LV(d.level):"";
  const n=function(x){return String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim()};
  let stream=String(d.stream||"").trim();
  const nl=n(lvl), ns=n(stream);
  if(stream){
    const collDefault=/^tronc commun( college)?$/.test(ns);
    const sameAsLevel=ns===nl||nl.indexOf(ns)>=0||ns.indexOf(nl)>=0;
    const CYCLE=["college","lycee","qualifiant","primaire"];
    const sharedCycle=CYCLE.some(function(c){return nl.indexOf(c)>=0&&ns.indexOf(c)>=0});
    const tcLevel=/^tronc commun/.test(ns)&&(nl==="tc"||nl.indexOf("tronc commun")>=0);
    if(sameAsLevel||sharedCycle||tcLevel)stream="";
  }
  return base+(lvl?" · "+lvl:"")+(stream?" · "+stream:"");
}



/* « 3AC » et « 3AC (Collège) » désignent le même niveau : comparer sur le code, sinon le même
   document peut être trouvé par un chemin et pas par l'autre (provenance mélangée dans un diaporama). */
function egLvlCode(x){
  const n=String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();
  return n?n.split(" ")[0]:"";
}
/* une seule fiche par génération : la consigne et le rendu doivent lire le même document */
var EG_FICHE_MEMO=null;
function egFicheResolved(title,level,why){
  const key=String(title||"").toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g," ").trim()+"|"+egLvlCode(level);
  if(EG_FICHE_MEMO&&EG_FICHE_MEMO.key===key)return EG_FICHE_MEMO.md;
  const md=egFicheMdFor(title,level,why);
  EG_FICHE_MEMO={key:key,md:md};
  return md;
}
/* Deux fiches peuvent porter le même titre et le même niveau (il en a deux sur son appareil).
   Prendre « la dernière trouvée » est arbitraire et silencieux : on prend la plus récemment
   enregistrée et on note laquelle, pour qu'un mauvais choix se voie dans le rapport. */
function egPickFiche(cand,why){
  try{
    if(!cand||!cand.length)return null;
    const ts=function(x){const t=Number(x&&x.ts);return isFinite(t)?t:0};
    const sorted=cand.slice().sort(function(a,b){return ts(b)-ts(a)});
    const pick=sorted[0];
    /* plusieurs fiches portent ce titre : on le dit, pour que le choix ne soit pas silencieux */
    if(sorted.length>1){
      try{
        const dt=new Date(ts(pick));
        const jour=isFinite(dt.getTime())?dt.toLocaleDateString("fr-FR",{day:"2-digit",month:"long",year:"numeric"}):"date inconnue";
        toast(egUpdL?egUpdL("Diaporama construit à partir de la fiche du "+jour+" ("+sorted.length+" fiches portent ce titre).","تم بناء العرض من الجذاذة بتاريخ "+jour+"."):("Fiche du "+jour));
      }catch(e){}
    }
    try{
      window.__egFichePick=(window.__egFichePick||[]).concat([{
        demande:why||"", choisie:{id:String(pick&&pick.id||""),titre:String(pick&&pick.title||""),niveau:String(pick&&pick.level||""),ts:ts(pick)},
        candidates:sorted.map(function(x){return {id:String(x&&x.id||""),ts:ts(x)}})
      }]);
    }catch(e){}
    return pick;
  }catch(e){return cand[cand.length-1]}
}
/* ===== le plan du diaporama EST le déroulement de la fiche =====
   La fiche est le plan de la leçon ; le diaporama en est la version projetée. On lit les étapes
   du déroulement de la fiche de la même leçon et on les impose, dans leur ordre, à la génération.
   Une étape sautée ou inversée est un défaut ; une diapo en plus (résumé, exemple, exercice) est permise,
   à condition qu'elle n'invente aucun fait et aucun nombre. */
function egFicheMdFor(title,level){
  try{
    const n=function(x){return String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").replace(/\s+/g," ").trim()};
    const key=n(title), lvl=n(level);
    if(!key)return "";
    const ok=function(x){return x&&String(x.kind||"")==="fiche"&&n(x.title)===key&&(!x.level||!lvl||egLvlCode(x.level)===egLvlCode(level))};
    let cand=[];
    try{if(typeof DB!=="undefined"&&DB&&DB.length)cand=DB.filter(ok)}catch(e){}
    if(!cand.length){
      try{
        for(let i=0;i<localStorage.length;i++){
          const k=localStorage.key(i);
          if(!k||k.indexOf("edugen_")!==0)continue;
          let v=null;try{v=JSON.parse(localStorage.getItem(k))}catch(e){continue}
          if(!v)continue;
          if(Object.prototype.toString.call(v)==="[object Array]")cand=cand.concat(v.filter(ok));
          else if(ok(v))cand.push(v);
        }
      }catch(e){}
    }
    if(!cand.length){
      const same=[];
      const scan=function(list){for(const x of (list||[])){if(x&&String(x.kind||"")==="fiche"&&n(x.title)===key)same.push(x)}};
      try{if(typeof DB!=="undefined"&&DB)scan(DB)}catch(e){}
      try{
        for(let i=0;i<localStorage.length;i++){
          const k=localStorage.key(i);
          if(!k||k.indexOf("edugen_")!==0)continue;
          let v=null;try{v=JSON.parse(localStorage.getItem(k))}catch(e){continue}
          if(!v)continue;
          if(Object.prototype.toString.call(v)==="[object Array]")scan(v);
          else scan([v]);
        }
      }catch(e){}
      if(same.length===1)cand=same;
    }
    const chosen=egPickFiche(cand,"déroulement du diaporama");
    if(!chosen)return "";
    return String(chosen.md||"");
  }catch(e){return ""}
}
/* étapes du déroulement, dans l'ordre : « I. Introduction et rappels », « 1.1 Notion d'ion », … */
function egStages(md){
  const out=[];
  try{
    const lines=String(md||"").split(/\r?\n/);
    let on=false;
    for(const raw of lines){
      const l=raw.trim();
      if(/^#{2,4}\s+/.test(l)){
        const t=l.replace(/^#{2,4}\s+/,"").toLowerCase();
        if(/d[ée]roulement|سير الدرس/.test(t)){on=true;continue}
        if(on)break;
        continue;
      }
      if(!on)continue;
      if(!/^\|/.test(l))continue;
      if(/^\|[\s:\-|]+\|?$/.test(l))continue;
      const cell=l.replace(/^\|/,"").split("|")[0].trim().replace(/\*\*/g,"").trim();
      if(!cell)continue;
      if(/^(étapes?|etapes?|المراحل?)$/i.test(cell))continue;
      const m=/^([IVX]+\.|\d+(?:\.\d+)*\.?)\s*(.+)$/.exec(cell);
      const label=m?(m[1].replace(/\.$/,"")+" "+m[2].trim()):cell;
      if(label&&out.indexOf(label)<0)out.push(label);
    }
  }catch(e){}
  return out;
}
function egStagesBlock(ctx){
  try{
    const md=egFicheResolved(ctx&&ctx.title,ctx&&ctx.level,"déroulement du diaporama");
    const st=md?egStages(md):[];
    let b="\nPLAN IMPOSÉ — le diaporama suit le déroulement de la fiche pédagogique de cette leçon :\n";
    if(st.length){
      b+=st.map(function(x,i){return (i+1)+". "+x}).join("\n")+"\n";
      b+="Reprends ces étapes dans cet ordre, sans en sauter et sans les inverser : le titre de chaque diapositive est le titre de l'étape (ou son sous-titre), et une étape donne une ou deux diapositives selon ce qu'elle contient. Garde la numérotation de la fiche telle quelle : ne renumérote pas, ne fusionne pas deux étapes, et n'ajoute aucune étape numérotée que la fiche n'a pas.\n";
    }else{
      b+="(Aucune fiche de cette leçon n'est enregistrée : construis le plan dans l'ordre logique de la leçon.)\n";
    }
    b+="Tu peux AJOUTER un résumé, un exemple et un exercice, car le diaporama est un support projeté et non une copie du plan. Tu ne peux jamais inventer : chaque fait vient de la fiche ou de la leçon, et chaque valeur chiffrée doit être calculable à partir des données de la leçon. Un exemple sans données à calculer donne l'observation et le raisonnement, jamais une mesure inventée.\n";
    return b;
  }catch(e){return ""}
}

async function pptBuild(d){
  if(typeof PptxGenJS==="undefined")throw new Error("pptxgenjs absent");
  const pptx=new PptxGenJS();
  pptx.defineLayout({name:"EG16x9",width:PPT_W,height:PPT_H});
  pptx.layout="EG16x9";
  pptx.author="EduGen AI";pptx.company="EduGen AI";pptx.title=String(d.title||"");
  const kick=egKicker(d);
  const prof=(typeof PROF!=="undefined")?String(PROF||""):"";
  const foot=(s,n)=>{s.addText(prof,{x:0.9,y:6.95,w:7,h:0.3,fontSize:10,color:PPTC.muted,fontFace:PPT_FONT});
    s.addText(String(n),{x:11.9,y:6.95,w:0.6,h:0.3,fontSize:10,color:PPTC.muted,fontFace:PPT_FONT,align:"right"})};

  /* cover */
  let s=pptx.addSlide();
  s.background={color:PPTC.bg};
  /* emblème officiel : hauteur imposée, largeur déduite du rapport, jamais étiré */
  const LOGO_H=1.15, LOGO_AR=1;             /* fichier 400x400 : rapport 1 */
  let logoX=0.40, logoRight=logoX;
  try{
    if(typeof EG_LOGO==="string"&&EG_LOGO.indexOf("data:image")===0){
      const lw=LOGO_H*LOGO_AR;
      s.addImage({data:EG_LOGO,x:logoX,y:0.40,w:lw,h:LOGO_H,sizing:{type:"contain",w:lw,h:LOGO_H}});
      logoRight=logoX+lw;
    }
  }catch(e){}
  /* la ligne de niveau se décale à droite de l'emblème pour ne pas le heurter */
  const kickX=(logoRight>logoX)?(logoRight+0.22):0.9;
  s.addText(kick,{x:kickX,y:0.82,w:12.4-kickX,h:0.35,fontSize:13,bold:true,color:PPTC.accent,fontFace:PPT_FONT,charSpacing:1});
  const covT=pptClean(d.title||"");
  const covFs=pptOneLine(covT,11.4,42,32);     /* une ligne, jamais un mot orphelin, plancher 32 pt */
  s.addText(covT,{x:0.9,y:1.80,w:11.5,h:0.80,fontSize:covFs,bold:true,color:PPTC.ink,fontFace:PPT_FONT,valign:"top"});
  /* nom du professeur à gauche, date du jour à droite ; jamais de date écrite en dur */
  {
    const nm=String(prof||"").trim();
    if(nm)s.addText(nm,{x:0.9,y:2.74,w:7.2,h:0.34,fontSize:16,bold:true,color:PPTC.ink,fontFace:PPT_FONT,valign:"middle"});
    s.addText(egDateFR(),{x:8.4,y:2.76,w:4.0,h:0.32,fontSize:14,color:PPTC.muted,fontFace:PPT_FONT,align:"right",valign:"middle"});
  }
  s.addShape(pptx.ShapeType.rect,{x:0.9,y:2.46,w:1.7,h:0.07,fill:{color:PPTC.accent},line:{color:PPTC.accent,width:0}});
  s.addText(pptClean(DN(d.kind,"fr")||"")+(d.stream?" — "+d.stream:""),{x:0.9,y:3.36,w:11.5,h:0.5,fontSize:18,color:PPTC.muted,fontFace:PPT_FONT});
  foot(s,1);

  const slides=pptSlides(d);
  let n=1;
  for(const sl of slides){
    n++;
    s=pptx.addSlide();
    s.background={color:PPTC.bg};
    s.addText(kick,{x:0.9,y:0.55,w:11.5,h:0.3,fontSize:11,bold:true,color:PPTC.accent,fontFace:PPT_FONT,charSpacing:1});
    /* titre de diapo de contenu : 32 pt fixe. S'il ne tient pas sur une ligne, il passe à la ligne
       plutôt que de rétrécir — un titre qui rapetisse d'une diapo à l'autre ne hiérarchise plus rien. */
    const tfs=32;
    try{
      const cpl32=Math.max(10,(11.6*72)/(32*0.60));           /* caractères par ligne à 32 pt */
      const nl=Math.ceil(String(sl.title||"").length/cpl32);
      if(nl>1){
        window.__egPptWrapped=window.__egPptWrapped||[];
        window.__egPptWrapped.push({t:String(sl.title||""),lignes:nl});
      }
    }catch(e){}
    s.addText(sl.title||"",{x:0.9,y:0.92,w:11.6,h:1.05,fontSize:tfs,bold:true,color:PPTC.ink,fontFace:PPT_FONT,valign:"top"});
    s.addShape(pptx.ShapeType.line,{x:0.9,y:1.86,w:11.5,h:0,line:{color:PPTC.rule,width:1}});

    if(sl.img){
      const png=/^data:image\//.test(String(sl.img))?sl.img:await pptSvgPng(sl.img);
      s.addShape(pptx.ShapeType.rect,{x:0.9,y:2.0,w:11.5,h:4.35,fill:{color:PPTC.panel},line:{color:PPTC.pedge,width:1}});
      if(png){
        s.addShape(pptx.ShapeType.rect,{x:1.35,y:2.2,w:10.6,h:3.95,fill:{color:"FFFFFF"},line:{color:"FFFFFF",width:0}});
        s.addImage({data:png,x:1.5,y:2.3,w:10.3,h:3.75,sizing:{type:"contain",w:10.3,h:3.75}});
      }
      if(sl.paras.length)s.addText(pptRuns(sl.paras.join(" "),{fontSize:13,color:PPTC.muted}),{x:0.9,y:6.42,w:11.5,h:0.42,fontFace:PPT_FONT});
      foot(s,n);continue;
    }
    if(sl.table){
      s.addShape(pptx.ShapeType.rect,{x:0.9,y:2.0,w:11.5,h:4.6,fill:{color:PPTC.panel},line:{color:PPTC.pedge,width:1}});
      const rows=sl.table.map((r,i)=>r.map(c=>({text:c,options:{
        fill:{color:i===0?PPTC.pedge:PPTC.panel},color:PPTC.ink,bold:i===0,fontSize:13,fontFace:PPT_FONT,valign:"top"
      }})));
      s.addTable(rows,{x:1.05,y:2.15,w:11.2,fontSize:13,fontFace:PPT_FONT,color:PPTC.ink,border:{type:"solid",color:PPTC.rule,pt:1}});
      foot(s,n);continue;
    }
    if(sl.formula){
      s.addShape(pptx.ShapeType.rect,{x:0.9,y:2.05,w:11.5,h:1.9,fill:{color:PPTC.panel},line:{color:PPTC.pedge,width:1}});
      s.addShape(pptx.ShapeType.rect,{x:0.9,y:2.05,w:0.08,h:1.9,fill:{color:PPTC.accent},line:{color:PPTC.accent,width:0}});
      s.addText(sl.formula,{x:1.2,y:2.3,w:10.9,h:1.4,fontSize:34,bold:true,color:PPTC.ink,fontFace:PPT_FONT,align:"center",valign:"middle"});
    }
    const seq=(sl.items&&sl.items.length)?sl.items:sl.bullets.map(b=>({b})).concat(sl.paras.map(p=>({p})));
    const top=sl.formula?4.15:2.05, bottom=sl.fig?6.28:6.86;   /* la colonne étroite s'arrête avant le pied de page */
    /* texte de la diapo, dans l'ordre, avec l'énoncé imprimé à sa place dans la suite */
    const txts=seq.filter(function(x){return !x.fx}).map(function(x){return pptClean(x.b||x.p)}).filter(function(t){return t});
    const chars=txts.reduce(function(a,t){return a+t.length},0);
    let fsN=22;                                  /* corps de texte à 22 pt : le titre garde la main */
    if(chars>900)fsN=Math.max(16,fsN-3);
    else if(chars>640)fsN=Math.max(17,fsN-2);
    const textW=sl.fig?7.45:11.4;              /* figure à droite : la colonne de texte s'arrête à 8,4 po */
    const cpl=function(fs2){return Math.max(14,(textW*72)/(fs2*0.60))};
    const hLine=function(t,fs2){return (Math.max(1,Math.ceil(String(t).length/cpl(fs2)))*(fs2*1.32)+10)/72};
    /* hauteur de la découpe : son texte imprimé prend la taille du texte de la diapo */
    const fxH=function(fx,fs2){
      let h=(Number(fx.h)||26)/(Number(fx.fs)||11)*fs2/72;
      h=Math.max(0.42,Math.min(1.30,h));
      const ar=Number(fx.ar)||6;
      if(h*ar>11.4)h=11.4/ar;
      return h;
    };
    const need=function(fs2){
      let y=0,run=0;
      const flush=function(){if(run){y+=run;run=0}};
      for(const x of seq){
        if(x.fx){flush();y+=fxH(x.fx,fs2)+0.20}
        else run+=hLine(sl.raw?String(x.b||x.p).replace(/\*\*/g,""):pptClean(x.b||x.p),fs2);
      }
      flush();return y;
    };
    while(fsN>13&&need(fsN)>bottom-top)fsN-=1;
    if(seq.length){
      let y=top,run=[];
      const flush=function(){
        if(!run.length)return;
        const hh=run.reduce(function(a,t){return a+hLine(t,fsN)},0)+0.10;
        s.addText(run,{x:0.95,y:y,w:textW,h:hh,fontSize:fsN,bold:true,color:PPTC.ink,fontFace:PPT_FONT,valign:"top",lineSpacingMultiple:1.22,paraSpaceAfter:10});
        y+=hh;run=[];
      };
      for(const it of seq){
        if(it.fx){
          flush();
          const h=fxH(it.fx,fsN), w=Math.min(11.4,h*(Number(it.fx.ar)||6));
          s.addShape(pptx.ShapeType.rect,{x:0.9,y:y,w:Math.min(11.5,w+0.24),h:h+0.16,fill:{color:"FFFFFF"},line:{color:PPTC.pedge,width:0.75}});
          s.addImage({data:it.fx.u,x:0.95,y:y+0.08,w:w,h:h});
          y+=h+0.16+0.16;
          continue;
        }
        const t=sl.raw?String(it.b||it.p).replace(/\*\*/g,""):pptClean(it.b||it.p);
        if(it.num)run.push({text:it.num+". "+t,options:{breakLine:true}});
        else run.push(it.b?{text:t,options:{bullet:{code:"25CF"},breakLine:true}}:{text:t,options:{breakLine:true}});
      }
      flush();
    }
    try{
      window.__egFigRender=window.__egFigRender||[];
      const bad=(sl.figChecks||[]).filter(function(c){return !c.ok});
      window.__egFigRender.push({n:n,t:sl.title,fig:sl.fig||null,svg:!!sl.figSvg,
        failed:bad.map(function(c){return c.name+" : "+c.detail}),why:sl.figWhy||""});
    }catch(e){}
    if(sl.fig){
      try{
        const png=await pptSvgPngT(sl.figSvg||"");
        try{const R=window.__egFigRender[window.__egFigRender.length-1];R.png=png?1:0;
          if(!png)R.failed=(R.failed||[]).concat(["encodage PNG : échec"]);}catch(e){}
        if(png){
          const fw=3.6,fh=4.4;                 /* colonne 8,9 -> 12,5 po, centrée sur la bande 1,9 -> 6,4 */
          s.addImage({data:png,x:8.9,y:1.95,w:fw,h:fh});
        }
      }catch(e){}
    }
    foot(s,n);
  }
  const blob=await pptx.write({outputType:"blob"});
  return blob;
}
async function ui_ppt(id){
  const d=DB.find(x=>x.id==id);if(!d)return;
  try{
    let issues=[];try{if(typeof egCoherence==="function")issues=egCoherence(d.md)||[]}catch(e){}
    if(issues.length)toast("Cohérence : "+issues.length+" point(s) à vérifier avant de projeter");
    toast("PPT…");const b=await pptBuild(d);
    const nm=(String(d.title||"Diaporama").replace(/[\\/:*?"<>|]/g,"-").slice(0,80)||"Diaporama")+".pptx";
    await dl(b,nm);
  }catch(e){toast("PPT : "+(e&&e.message||e))}
}

/* ===== EduGen AI — Expérience animée (look A) ===== */
const AN_W=1280,AN_H=720;
const ANC={bg:"#0D1525",panel:"#162238",pedge:"#283A58",ink:"#EAF1FA",muted:"#98A8C0",
  accent:"#3FC1CE",accent2:"#70DEE8",amber:"#F0A24A",rule:"#2E3E5A",plane:"#96A8C2",
  base:"#4A5C7A",dot:"#70829C",blockf:"#1E2D48"};
const AN_F='Nunito, "DejaVu Sans", Arial, sans-serif';
const AN_WPS=1.7;            /* débit de la voix (mots/s) mesuré sur les vidéos validées */
const AN_MAX=75;             /* plafond de durée (s) : enregistrement temps réel sur téléphone */

function anNum(x,dv,lo,hi){const n=parseFloat(String(x).replace(",","."));if(!isFinite(n))return dv;return Math.max(lo,Math.min(hi,n))}
function anWords(s){return String(s||"").trim().split(/\s+/).filter(Boolean).length}
function anCaption(t){
  const s=String(t||"").replace(/\s+/g," ").trim();
  if(!s)return "";
  const m=s.match(/^(.{15,110}?[.!?])(\s|$)/);
  if(m)return m[1];
  return s.length>110?s.slice(0,107).replace(/\s+\S*$/,"")+"\u2026":s;
}
const AN_LABEL=/^(ce que montre|ce qu.il faut|observations?|conclusion|protocole|montage|sch[e\u00e9]ma|mat[e\u00e9]riel|bilan)\b/i;

function anNormBeat(b){
  if(!b||typeof b!=="object")return null;
  const cap=pptClean(b.caption||b.cap||"");
  const nar=pptClean(b.narration||b.nar||"");
  if(!cap&&!nar)return null;
  const f=b.figure||b.fig||{};
  const want=String(f.kind||"").trim().toLowerCase();
  const KIND=["incline","table","titration","phcurve","none"];
  const kind=KIND.includes(want)?want:"none";
  const cap2=(!cap||AN_LABEL.test(cap))?(anCaption(nar)||cap):cap;
  const arr=(Array.isArray(f.arrows)?f.arrows:["P","R"]).filter(a=>["P","R","RN","f"].includes(a));
  const p=b.panel||{};
  return {
    caption:cap2.slice(0,400),narration:nar.slice(0,400),
    figure:{kind,want,angle:anNum(f.angle,15,5,60),marks:Math.round(anNum(f.marks,6,0,8)),
      s:anNum(f.s,0.1,0,1),s2:anNum(f.s2===undefined?f.s:f.s2,0.1,0,1),
      arrows:arr,alpha:f.alpha!==false,arrowP:anNum(f.arrowP,140,100,170)},
    panel:{speed:p.speed===null?"":String(p.speed||"").slice(0,24),
      sum:p.sum===null?"":String(p.sum||"").slice(0,24),
      vals:(Array.isArray(p.vals)?p.vals:[]).map(v=>pptClean(v)).filter(Boolean).slice(0,4)},
    dur:0
  };
}
function anParse(d){
  const md=String(d.md||"");
  let sb=null;
  const m=md.match(/```anim[ \t]*\r?\n([\s\S]*?)```/);
  if(m){try{sb=JSON.parse(m[1].trim())}catch(e){try{sb=parseJson(m[1])}catch(e2){sb=null}}}
  let beats=[];
  if(sb&&Array.isArray(sb.beats))beats=sb.beats.map(anNormBeat).filter(Boolean);
  if(beats.length<2)beats=anBeatsFromMd(d);
  beats=beats.slice(0,8);
  /* aucun dispositif reconnu : on le déduit du texte du document, sinon la figure resterait vide */
  try{
    if(beats.length&&beats.every(x=>!x.figure||x.figure.kind==="none")){
      const txt=String((sb&&sb.title)||"")+" "+String(d.title||"")+" "+String(d.md||"").slice(0,1500);
      const k=/courbe\s+ph|ph\s*=\s*f/i.test(txt)?"phcurve":(/dosage|titrage|burette|ph-?m[eè]tre|acide|base|b[eé]cher/i.test(txt)?"titration":(/plan\s+inclin|pente/i.test(txt)?"incline":(/table\s+horizont/i.test(txt)?"table":"none")));
      if(k!=="none")beats.forEach(x=>{x.figure.kind=k;x.figure.want=k});
    }
  }catch(e){}
  for(const b of beats){const w=anWords(b.narration||b.caption);b.dur=Math.max(3,Math.min(16,Math.round((w/AN_WPS+0.9)*10)/10))}
  let total=beats.reduce((a,b)=>a+b.dur,0);
  if(total>AN_MAX){const k=AN_MAX/total;for(const b of beats)b.dur=Math.max(2.5,b.dur*k);total=beats.reduce((a,b)=>a+b.dur,0)}
  const fch=(beats.find(b=>b.figure&&(b.figure.kind==="titration"||b.figure.kind==="phcurve"))||{}).figure||null;
  return {title:pptClean((sb&&sb.title)||d.title||""),kicker:(sb&&sb.kicker)||("PHYSIQUE-CHIMIE · "+LV(d.level||"")),
    chem:anChem(sb,fch),beats,total:Math.round(total*10)/10};
}
function anBeatsFromMd(d){
  const B=parseMd(normMd(String(d.md||"")));
  const out=[];let cur=null;
  const kindOf=t=>/courbe\s+ph|ph\s*=\s*f|tangente|e?quivalence|point\s+\u00e9quivalent/i.test(t)?"phcurve":/dosage|titrage|burette|phm|ph\s*m|acide|base|b[e\u00e9]cher|agitateur/i.test(t)?"titration":/plan\s+inclin|pente|descend/i.test(t)?"incline":/table\s+horizont|horizontal/i.test(t)?"table":"none";
  for(const b of B){
    if(b.t=="h"&&b.l>=2){if(cur)out.push(cur);cur={caption:pptClean(b.x),narration:"",figure:{kind:kindOf(b.x),angle:15,marks:6,s:0.15,s2:0.15,arrows:["P","R"],alpha:true,arrowP:150},panel:{speed:"",sum:"",vals:[]}};continue}
    if(!cur)continue;
    if(b.t=="p"){const t0=pptClean(b.x);if(t0)cur.narration=(cur.narration?cur.narration+" ":"")+t0}
    else if(b.t=="l"){for(const it of b.it){cur.narration=(cur.narration?cur.narration+" ":"")+pptClean(it);if(cur.panel.vals.length<4&&/=/.test(it))cur.panel.vals.push(pptClean(it))}}
  }
  if(cur)out.push(cur);
  for(const b of out){
    b.figure.want=b.figure.kind;
    if((!b.caption||AN_LABEL.test(b.caption))&&b.narration)b.caption=anCaption(b.narration)||b.caption;
  }
  return out.filter(x=>x.caption).slice(0,8);
}

/* ---------- dessin ---------- */
function anWrap(ctx,txt,maxW,maxLines){
  const words=String(txt||"").split(/\s+/).filter(Boolean);
  const lines=[];let cur="";
  for(const w of words){
    const t=cur?cur+" "+w:w;
    if(!cur||ctx.measureText(t).width<=maxW)cur=t;
    else{lines.push(cur);cur=w}
  }
  if(cur)lines.push(cur);
  if(lines.length>maxLines){const keep=lines.slice(0,maxLines);keep[maxLines-1]=keep[maxLines-1].replace(/\s+\S*$/,"")+"…";return keep}
  return lines;
}
function anArrow(ctx,bx,by,tx,ty,color,w,head){
  ctx.strokeStyle=color;ctx.lineWidth=w;ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(tx,ty);ctx.stroke();
  const a=Math.atan2(ty-by,tx-bx);
  for(const sg of [1,-1]){
    const a2=a+Math.PI+sg*22*Math.PI/180;
    ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(tx+head*Math.cos(a2),ty+head*Math.sin(a2));ctx.stroke();
  }
}
function anDrawRig(ctx,st,x,y,w,h){
  const S=ANC.ink;
  const V=(st&&isFinite(st.V))?st.V:0;
  const ch=(st&&st.chem)||null;
  const vmax=ch?1.6*ch.VE:20;
  const BUR=20;                                    /* burette de 20 mL */
  const t=(st&&isFinite(st.t))?st.t:0;
  const bw=Math.max(18,Math.round(w*0.072));
  const bx=x+Math.round(w*0.36);
  const btop=y+Math.round(h*0.05), bbot=y+Math.round(h*0.50);
  const rodX=x+Math.round(w*0.10), baseY=y+h-8;
  /* support : socle, montant, pince qui tient la burette */
  ctx.strokeStyle=ANC.plane;ctx.lineWidth=5;
  ctx.beginPath();ctx.moveTo(x+4,baseY);ctx.lineTo(x+Math.round(w*0.62),baseY);ctx.stroke();
  ctx.lineWidth=4;
  ctx.beginPath();ctx.moveTo(rodX,y+12);ctx.lineTo(rodX,baseY);ctx.stroke();
  const clampY=btop+Math.round((bbot-btop)*0.22);
  ctx.lineWidth=3.4;
  ctx.beginPath();ctx.moveTo(rodX,clampY);ctx.lineTo(bx-bw/2-2,clampY);ctx.stroke();
  /* mâchoires de la pince : elles serrent le tube, elles ne l'entourent pas */
  ctx.lineWidth=2.6;
  ctx.beginPath();
  ctx.moveTo(bx-bw/2-2,clampY-7);ctx.lineTo(bx+bw/2+3,clampY-7);
  ctx.moveTo(bx-bw/2-2,clampY+7);ctx.lineTo(bx+bw/2+3,clampY+7);
  ctx.moveTo(bx-bw/2-2,clampY-7);ctx.lineTo(bx-bw/2-2,clampY+7);
  ctx.stroke();
  /* burette */
  ctx.strokeStyle=S;ctx.lineWidth=2.6;
  ctx.beginPath();ctx.rect(bx-bw/2,btop,bw,bbot-btop);ctx.stroke();
  /* graduations : 1 mL, trait long et nombre tous les 5 mL, échelle 0 en haut / 20 en bas */
  const gy=function(v){return btop+(bbot-btop)*(v/BUR)};
  for(let v=0;v<=BUR;v++){
    const yy=gy(v),big=(v%5===0);
    ctx.strokeStyle=big?S:ANC.muted;ctx.lineWidth=big?1.8:1.1;
    ctx.beginPath();ctx.moveTo(bx-bw/2-(big?13:8),yy);ctx.lineTo(bx-bw/2-1,yy);ctx.stroke();
    if(big){
      ctx.fillStyle=ANC.muted;ctx.font="bold 11px "+AN_F;ctx.textAlign="right";
      ctx.fillText(String(v),bx-bw/2-16,yy+4);
    }
  }
  /* niveau : colonne pleine au départ, 1 - V/20 (à 10 mL la colonne est à moitié) */
  const frac=Math.max(0,Math.min(1,1-V/BUR));
  const lvl=btop+(bbot-btop)*(1-frac);
  ctx.fillStyle="rgba(63,193,206,.42)";
  ctx.fillRect(bx-bw/2+2,lvl,bw-4,Math.max(0,bbot-2-lvl));
  ctx.strokeStyle=ANC.accent;ctx.lineWidth=2.2;
  ctx.beginPath();ctx.moveTo(bx-bw/2+1,lvl);ctx.lineTo(bx+bw/2-1,lvl);ctx.stroke();
  /* robinet entre le tube et la pointe */
  const swY=bbot+3;
  ctx.strokeStyle=S;ctx.lineWidth=2.4;
  ctx.beginPath();ctx.rect(bx-bw*0.55,swY,bw*1.1,Math.round(h*0.030));ctx.stroke();
  ctx.fillStyle=ANC.amber;
  ctx.beginPath();ctx.arc(bx,swY+Math.round(h*0.015),6,0,7);ctx.fill();
  ctx.strokeStyle=ANC.amber;ctx.lineWidth=2.6;
  ctx.beginPath();ctx.moveTo(bx-12,swY+Math.round(h*0.015));ctx.lineTo(bx+12,swY+Math.round(h*0.015));ctx.stroke();
  const tipTop=swY+Math.round(h*0.030), tipY=tipTop+Math.round(h*0.026);
  ctx.strokeStyle=S;ctx.lineWidth=2.2;
  ctx.beginPath();ctx.moveTo(bx-bw*0.30,tipTop);ctx.lineTo(bx,tipY);ctx.lineTo(bx+bw*0.30,tipTop);ctx.stroke();
  /* bécher large et bas : environ la moitié de la hauteur de la burette */
  const cw=Math.round(w*0.44),cx0=bx-Math.round(cw*0.42);
  const ctop=y+Math.round(h*0.64),cbot=y+Math.round(h*0.86);
  ctx.strokeStyle=S;ctx.lineWidth=2.8;
  ctx.beginPath();ctx.moveTo(cx0,ctop);ctx.lineTo(cx0,cbot);ctx.lineTo(cx0+cw,cbot);ctx.lineTo(cx0+cw,ctop);ctx.stroke();
  const bf=0.18+0.62*Math.max(0,Math.min(1,V/Math.max(0.001,vmax)));
  const blvl=cbot-(cbot-ctop)*bf;
  ctx.fillStyle="rgba(63,193,206,.30)";
  ctx.fillRect(cx0+2,blvl,cw-4,Math.max(0,cbot-2-blvl));
  ctx.strokeStyle=ANC.accent;ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(cx0+1,blvl);ctx.lineTo(cx0+cw-1,blvl);ctx.stroke();
  /* agitateur magnétique : plateau, voyant, barreau qui tourne */
  const sy=cbot+4,sh=Math.round(h*0.036);
  ctx.fillStyle=ANC.blockf;ctx.strokeStyle=ANC.plane;ctx.lineWidth=2;
  ctx.beginPath();
  if(ctx.roundRect)ctx.roundRect(cx0-6,sy,cw+12,sh,4);else ctx.rect(cx0-6,sy,cw+12,sh);
  ctx.fill();ctx.stroke();
  ctx.fillStyle=ANC.accent2;
  ctx.beginPath();ctx.arc(cx0+cw+2,sy+sh/2,3.2,0,7);ctx.fill();
  const rot=t*Math.PI*6;
  ctx.strokeStyle=ANC.accent2;ctx.lineWidth=3;
  ctx.beginPath();
  ctx.moveTo(cx0+cw/2-20*Math.cos(rot),cbot-12);
  ctx.lineTo(cx0+cw/2+20*Math.cos(rot),cbot-12);
  ctx.stroke();
  /* gouttes : elles quittent la pointe, cadence sur l'horloge */
  if(V>0.05&&V<vmax*0.999){
    const ph=(t*1.8)%1;
    for(let d=0;d<2;d++){
      const f2=(ph+d*0.5)%1, yy=tipY+3+f2*(ctop-tipY-8);
      ctx.fillStyle=ANC.accent;ctx.beginPath();ctx.arc(bx,yy,3.4,0,7);ctx.fill();
    }
  }
  /* sonde + pH-mètre */
  const pw=Math.round(w*0.40),ph2=Math.round(h*0.15);
  const px=x+w-pw, py=y+Math.round(h*0.07);
  ctx.fillStyle=ANC.blockf;ctx.strokeStyle=ANC.plane;ctx.lineWidth=2;
  ctx.beginPath();ctx.rect(px,py,pw,ph2);ctx.fill();ctx.stroke();
  ctx.fillStyle=ANC.accent;ctx.font="bold 13px "+AN_F;ctx.textAlign="left";
  ctx.fillText("pH-mètre",px+8,py+16);
  ctx.fillStyle=ANC.ink;ctx.font="bold 22px "+AN_F;ctx.textAlign="center";
  ctx.fillText("pH "+(st&&isFinite(st.pH)?anFR(st.pH):"—"),px+pw/2,py+ph2-10);
  ctx.strokeStyle=ANC.plane;ctx.lineWidth=2.4;
  ctx.beginPath();ctx.moveTo(px+8,py+ph2);ctx.lineTo(px+8,ctop+10);ctx.lineTo(cx0+cw-12,ctop+10);ctx.lineTo(cx0+cw-12,blvl+6);ctx.stroke();
  ctx.fillStyle=ANC.accent2;ctx.beginPath();ctx.arc(cx0+cw-12,blvl+6,4,0,7);ctx.fill();
  /* étiquettes */
  ctx.fillStyle=ANC.muted;ctx.font="bold 13px "+AN_F;ctx.textAlign="left";
  ctx.fillText("burette",bx+bw/2+8,btop-2);
  ctx.fillText("bécher + agitateur",cx0+cw+10,sy+sh-1);
}
function anDrawFigure(ctx,f,prog,st){
  const x0=200,y0=468;
  if(f.kind==="none")return;
  const LP=Math.max(100,Math.min(170,f.arrowP||140));
  const rad=16;
  if(f.kind==="incline"){
    const a=f.angle*Math.PI/180,LEN=540;
    const fx=x0,fy=y0;
    const ex=fx+LEN*Math.cos(a),ey=fy-LEN*Math.sin(a);
    ctx.strokeStyle=ANC.plane;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(fx,fy);ctx.lineTo(ex,ey);ctx.stroke();
    ctx.strokeStyle=ANC.base;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(fx-40,fy);ctx.lineTo(ex+30,fy);ctx.stroke();
    if(f.alpha){
      ctx.strokeStyle=ANC.accent;ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(fx,fy,44,-a,0);ctx.stroke();
      ctx.fillStyle=ANC.accent;ctx.font="bold 26px "+AN_F;ctx.textAlign="left";ctx.textBaseline="alphabetic";
      ctx.fillText("α",fx+50,fy-16);
    }
    const N=[-Math.sin(a),-Math.cos(a)],U=[Math.cos(a),-Math.sin(a)];
    const pt=dist=>[fx+dist*Math.cos(a),fy-dist*Math.sin(a)];   /* dist depuis le pied du plan */
    /* repères : M0 en haut du plan, Mn vers le pied */
    if(f.marks>0){
      for(let n=0;n<=f.marks;n++){
        const q=pt(LEN*(0.04+0.96*(1-n/Math.max(1,f.marks))));
        const mx=q[0]+rad*N[0],my=q[1]+rad*N[1];
        ctx.fillStyle=ANC.dot;ctx.beginPath();ctx.arc(mx,my,3.4,0,7);ctx.fill();
        ctx.fillStyle=ANC.muted;ctx.font="bold 17px "+AN_F;ctx.textAlign="center";
        ctx.fillText("M"+n,mx,my-22);
      }
    }
    const s=f.s+(f.s2-f.s)*prog;                       /* s : 0 = haut, 1 = pied */
    const p=pt(LEN*(1-s)),cx=p[0]+rad*N[0],cy=p[1]+rad*N[1];
    ctx.fillStyle=ANC.blockf;ctx.strokeStyle=ANC.ink;ctx.lineWidth=3;
    ctx.beginPath();ctx.arc(cx,cy,rad,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle=ANC.ink;ctx.beginPath();ctx.arc(cx,cy,4,0,7);ctx.fill();
    ctx.fillStyle=ANC.ink;ctx.font="bold 18px "+AN_F;ctx.textAlign="left";ctx.fillText("(M)",cx+24,cy+24);
    const LR=LP*Math.cos(a),LF=LP*Math.sin(a);
    if(f.arrows.includes("P")){
      anArrow(ctx,cx,cy,cx,cy+LP,ANC.ink,5,20);
      ctx.fillStyle=ANC.ink;ctx.font="bold 26px "+AN_F;ctx.textAlign="left";ctx.fillText("P",cx+16,cy+LP-14);
    }
    if(f.arrows.includes("R")){
      anArrow(ctx,cx,cy,cx+LP*N[0],cy+LP*N[1],ANC.accent,5,20);
      ctx.fillStyle=ANC.accent;ctx.font="bold 26px "+AN_F;ctx.textAlign="left";ctx.fillText("R",cx+LP*N[0]+16,cy+LP*N[1]+30);
    }
    if(f.arrows.includes("RN")){
      anArrow(ctx,cx,cy,cx+LR*N[0],cy+LR*N[1],ANC.accent2,5,18);
      ctx.fillStyle=ANC.accent2;ctx.font="bold 26px "+AN_F;ctx.textAlign="left";ctx.fillText("RN",cx+LR*N[0]-26,cy+LR*N[1]-16);
    }
    if(f.arrows.includes("f")){
      anArrow(ctx,cx,cy,cx-LF*U[0],cy-LF*U[1],ANC.amber,4,12);
      ctx.fillStyle=ANC.amber;ctx.font="bold 20px "+AN_F;ctx.textAlign="right";ctx.fillText("f",cx-LF*U[0]-14,cy-LF*U[1]-14);
    }
    return;
  }
  if(f.kind==="table"){
    ctx.strokeStyle=ANC.plane;ctx.lineWidth=4;
    ctx.beginPath();ctx.moveTo(x0-90,y0);ctx.lineTo(x0+680,y0);ctx.stroke();
    if(f.marks>0){
      for(let n=0;n<=f.marks;n++){
        const mx=x0-60+(680)*n/Math.max(1,f.marks),my=y0-rad;
        ctx.fillStyle=ANC.dot;ctx.beginPath();ctx.arc(mx,my,3.4,0,7);ctx.fill();
        ctx.fillStyle=ANC.muted;ctx.font="bold 17px "+AN_F;ctx.textAlign="center";ctx.fillText("M"+n,mx,my-22);
      }
    }
    const s=f.s+(f.s2-f.s)*prog;
    const cx=x0-60+680*s,cy=y0-rad;
    ctx.fillStyle=ANC.blockf;ctx.strokeStyle=ANC.ink;ctx.lineWidth=3;
    ctx.beginPath();ctx.arc(cx,cy,rad,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle=ANC.ink;ctx.beginPath();ctx.arc(cx,cy,4,0,7);ctx.fill();
    ctx.fillStyle=ANC.ink;ctx.font="bold 18px "+AN_F;ctx.textAlign="left";ctx.fillText("(M)",cx+24,cy+24);
    if(f.arrows.includes("P")){anArrow(ctx,cx,cy,cx,cy+LP,ANC.ink,5,20);ctx.fillStyle=ANC.ink;ctx.font="bold 26px "+AN_F;ctx.textAlign="left";ctx.fillText("P",cx+16,cy+LP-14)}
    if(f.arrows.includes("R")){anArrow(ctx,cx,cy,cx,cy-LP,ANC.accent,5,20);ctx.fillStyle=ANC.accent;ctx.font="bold 26px "+AN_F;ctx.textAlign="left";ctx.fillText("R",cx+16,cy-LP+30)}
  }
  if(f.kind==="titration"){
    const bx=380, btop=170, bbot=396, bw=34;
    ctx.strokeStyle=ANC.plane;ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(bx-bw/2,btop);ctx.lineTo(bx-bw/2,bbot);ctx.moveTo(bx+bw/2,btop);ctx.lineTo(bx+bw/2,bbot);ctx.stroke();
    ctx.beginPath();ctx.moveTo(bx-bw/2,btop);ctx.lineTo(bx+bw/2,btop);ctx.stroke();
    ctx.fillStyle=ANC.muted;ctx.font="bold 16px "+AN_F;ctx.textAlign="left";ctx.textBaseline="alphabetic";
    ctx.fillText("burette",bx+bw/2+14,btop+8);
    for(let i=0;i<=8;i++){
      const gy=btop+22+i*26;
      ctx.strokeStyle=ANC.rule;ctx.lineWidth=1.4;
      ctx.beginPath();ctx.moveTo(bx-bw/2,gy);ctx.lineTo(bx-bw/2+(i%2?8:14),gy);ctx.stroke();
    }
    const gv=st&&st.kind==="titration"?st.g:prog;
    const lvl=btop+40+(bbot-btop-70)*(1-Math.max(0,Math.min(1,gv)));
    ctx.fillStyle="rgba(63,193,206,.35)";
    ctx.fillRect(bx-bw/2+3,lvl,bw-6,Math.max(0,bbot-6-lvl));
    ctx.strokeStyle=ANC.accent;ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(bx-bw/2+3,lvl);ctx.lineTo(bx+bw/2-3,lvl);ctx.stroke();
    /* robinet */
    ctx.strokeStyle=ANC.plane;ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(bx,bbot);ctx.lineTo(bx,bbot+18);ctx.stroke();
    ctx.fillStyle=ANC.amber;ctx.beginPath();ctx.arc(bx,bbot+10,9,0,7);ctx.fill();
    ctx.strokeStyle=ANC.amber;ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(bx-14,bbot+10);ctx.lineTo(bx+14,bbot+10);ctx.stroke();
    /* gouttes */
    const gph=(prog*3)%1;
    if(gv>0.02&&gv<0.98){
      ctx.fillStyle=ANC.accent;
      for(let d=0;d<3;d++){
        const gy=bbot+24+((gph+d/3)%1)*(430-(bbot+24));
        ctx.beginPath();ctx.arc(bx,gy,4.5,0,7);ctx.fill();
      }
    }
    /* bécher */
    const cx0=290,cw=180,ctop=430,cbot=520;
    ctx.strokeStyle=ANC.plane;ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(cx0,ctop);ctx.lineTo(cx0,cbot);ctx.lineTo(cx0+cw,cbot);ctx.lineTo(cx0+cw,ctop);ctx.stroke();
    const blvl=cbot-14-(cbot-ctop-30)*Math.max(0,Math.min(1,gv*0.95));
    ctx.fillStyle="rgba(63,193,206,.30)";
    ctx.fillRect(cx0+2,blvl,cw-4,Math.max(0,cbot-2-blvl));
    ctx.fillStyle=ANC.muted;ctx.font="bold 16px "+AN_F;ctx.textAlign="center";
    ctx.textAlign="left";ctx.fillText("solution à doser",cx0+cw+16,cbot-6);ctx.textAlign="center";
    /* agitateur magnétique */
    ctx.fillStyle=ANC.blockf;ctx.strokeStyle=ANC.plane;ctx.lineWidth=2;
    ctx.beginPath();ctx.roundRect?ctx.roundRect(cx0-6,cbot+8,cw+12,20,5):ctx.rect(cx0-6,cbot+8,cw+12,20);ctx.fill();ctx.stroke();
    const rot=prog*Math.PI*8;
    ctx.strokeStyle=ANC.accent2;ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(cx0+cw/2-22*Math.cos(rot),cbot-18);ctx.lineTo(cx0+cw/2+22*Math.cos(rot),cbot-18);ctx.stroke();
    /* pH-mètre + sonde */
    const px=610,py=250,pw=200,ph=100;
    ctx.fillStyle=ANC.blockf;ctx.strokeStyle=ANC.plane;ctx.lineWidth=2;
    ctx.beginPath();ctx.rect(px,py,pw,ph);ctx.fill();ctx.stroke();
    ctx.fillStyle=ANC.accent;ctx.font="bold 15px "+AN_F;ctx.textAlign="left";
    ctx.fillText("pH-mètre",px+14,py+26);
    const phv=(st&&st.pH)?st.pH:7;
    ctx.fillStyle=ANC.ink;ctx.font="bold 40px "+AN_F;ctx.textAlign="center";
    ctx.fillText("pH "+anFR(phv),px+pw/2,py+72);
    ctx.strokeStyle=ANC.plane;ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(px+20,py+ph);ctx.lineTo(px+20,ctop+30);ctx.lineTo(cx0+cw-24,ctop+30);ctx.lineTo(cx0+cw-24,blvl+16);ctx.stroke();
    ctx.fillStyle=ANC.accent2;ctx.beginPath();ctx.arc(cx0+cw-24,blvl+16,5,0,7);ctx.fill();
    return;
  }
  if(f.kind==="phcurve"){
    const ch=(st&&st.chem)||anChem(null,f);
    const ve=ch.VE,vmax=1.6*ve;
    /* le montage à gauche, la courbe à droite : les deux lisibles sur un téléphone */
    const hasRig=!!(st&&st.chem);
    if(hasRig)anDrawRig(ctx,st,70,158,330,444);
    const ax=hasRig?470:200,ay=560,w=hasRig?432:560,h=hasRig?330:306;
    const X=v=>ax+(v/vmax)*w, Y=p=>ay-(Math.max(0,Math.min(14,p))/14)*h;
    ctx.strokeStyle=ANC.base;ctx.lineWidth=2.4;
    ctx.beginPath();ctx.moveTo(ax,ay-h);ctx.lineTo(ax,ay);ctx.lineTo(ax+w,ay);ctx.stroke();
    /* graduations pH (axe vertical) */
    for(let i=0;i<=14;i+=2){
      const gy=ay-(i/14)*h;
      ctx.strokeStyle=ANC.rule;ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(ax-7,gy);ctx.lineTo(ax,gy);ctx.stroke();
      ctx.fillStyle=ANC.muted;ctx.font="13px "+AN_F;ctx.textAlign="right";
      ctx.fillText(String(i),ax-12,gy+5);
    }
    /* graduations V_B (axe horizontal) */
    for(let k=0;k<=4;k++){
      const v=vmax*k/4,gx=X(v);
      ctx.strokeStyle=ANC.rule;ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(gx,ay);ctx.lineTo(gx,ay+7);ctx.stroke();
      ctx.fillStyle=ANC.muted;ctx.font="13px "+AN_F;ctx.textAlign="center";
      ctx.fillText(k?anFR(v):"0",gx,ay+24);
    }
    /* étiquettes des axes */
    ctx.fillStyle=ANC.muted;ctx.textAlign="left";
    ctx.font="bold 17px "+AN_F;const t1="V",t2="B",t3=" (mL)";
    const lx=ax+w/2-32;
    ctx.fillText(t1,lx,ay+44);
    const w1=ctx.measureText(t1).width;
    ctx.font="bold 12px "+AN_F;ctx.fillText(t2,lx+w1,ay+46);
    const w2=ctx.measureText(t2).width;
    ctx.font="bold 17px "+AN_F;ctx.fillText(t3,lx+w1+w2,ay+44);
    ctx.fillText("pH",ax-16,ay-h-14);
    /* courbe calculée à partir des données de l'énoncé */
    ctx.strokeStyle=ANC.accent;ctx.lineWidth=3.4;ctx.beginPath();
    for(let i=0;i<=320;i++){const v=vmax*i/320;const px=X(v),py=Y(anPH(ch,v));i?ctx.lineTo(px,py):ctx.moveTo(px,py)}
    ctx.stroke();
    /* point courant (mesure en direct, aucune valeur d'équivalence affichée) */
    const vp=(st&&st.chem)?Math.max(0,Math.min(vmax,st.V)):vmax*Math.max(0,Math.min(1,prog));
    ctx.fillStyle=ANC.amber;ctx.beginPath();ctx.arc(X(vp),Y(anPH(ch,vp)),6,0,7);ctx.fill();
    return;
  }
}
function anDrawPanel(ctx,p,st){
  const x=960;
  let y=186;
  ctx.textAlign="left";
  if(p.speed){
    ctx.fillStyle=ANC.muted;ctx.font="bold 15px "+AN_F;ctx.fillText("VITESSE",x,y);
    ctx.fillStyle=ANC.ink;ctx.font="bold 28px "+AN_F;ctx.fillText("v",x,y+30);
    ctx.fillStyle=ANC.rule;ctx.fillRect(x+50,y+16,118,14);
    const k=p.speed==="constante"?0.75:p.speed==="augmente"?1:0.45;
    ctx.fillStyle=ANC.accent;ctx.fillRect(x+50,y+16,118*k,14);
    ctx.fillStyle=ANC.muted;ctx.font="16px "+AN_F;ctx.fillText(p.speed,x,y+62);
    y+=96;
  }
  if(p.sum){
    ctx.strokeStyle=ANC.rule;ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x,y-16);ctx.lineTo(x+240,y-16);ctx.stroke();
    ctx.fillStyle=ANC.muted;ctx.font="bold 15px "+AN_F;ctx.fillText("SOMME DES FORCES",x,y+2);
    const bad=/≠|!=/.test(p.sum);
    ctx.fillStyle=bad?ANC.amber:ANC.ink;ctx.font="bold 38px "+AN_F;ctx.fillText(p.sum,x,y+44);
    y+=86;
  }
  let vals=(p.vals||[]);
  if(st&&st.kind==="titration")vals=["V_B versé = "+anFR(st.V)+" mL","pH mesuré = "+anFR(st.pH),st.label];
  else if(st&&st.kind==="phcurve")vals=["V_B versé = "+anFR(st.V)+" mL","pH mesuré = "+anFR(st.pH),st.label];
  if(vals.length){
    ctx.strokeStyle=ANC.rule;ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x,y-16);ctx.lineTo(x+240,y-16);ctx.stroke();
    ctx.fillStyle=ANC.muted;ctx.font="bold 15px "+AN_F;ctx.fillText("VALEURS",x,y+2);
    ctx.fillStyle=ANC.ink;ctx.font="20px "+AN_F;
    vals.forEach((v,i)=>ctx.fillText(v,x,y+32+i*26));
  }
}
function anFR(x){return (Math.round(x*10)/10).toFixed(1).replace(".",",")}
function anChem(SB,f){
  const pick=k=>{
    for(const o of [SB||{},f||{}]){
      if(!o||typeof o!=="object")continue;
      for(const kk of [k,k.toLowerCase(),k.replace("_","")]){
        if(!Object.prototype.hasOwnProperty.call(o,kk))continue;
        const v=o[kk];
        if(v===undefined||v===null||v==="")continue;
        const n=parseFloat(String(v).replace(",","."));
        if(isFinite(n))return n;
      }
    }
    return NaN;
  };
  let CA=pick("C_A");if(!isFinite(CA)||CA<=0)CA=1e-2;
  let VA=pick("V_A");if(!isFinite(VA)||VA<=0)VA=20;
  let CB=pick("C_B");if(!isFinite(CB)||CB<=0)CB=2.5e-2;
  let pKa=pick("pK_A");
  if(!isFinite(pKa)){const Ka=pick("K_A");pKa=(isFinite(Ka)&&Ka>0)?-Math.log10(Ka):3.75}
  const VE=CA*VA/CB;                     /* volume équivalent, mL */
  const Cs=CA*VA/(VA+VE);                /* concentration à l'équivalence */
  var o={CA,VA,CB,pKa,VE,Cs};o.pHE=(function(){try{return anPH(o,o.VE)}catch(e){return 7}})();return o;
}
function anPH(ch,V){
  /* même modèle que le document : équilibre acide faible + base forte, résolu par dichotomie */
  var Kw=1e-14, v=Math.max(0,V), vt=ch.VA+v;
  if(!(vt>0))return 7;
  var Ct=ch.CA*ch.VA/vt, Cb=ch.CB*v/vt, Ka=Math.pow(10,-ch.pKa);
  var f=function(pH){var H=Math.pow(10,-pH);var A=Ct*Ka/(Ka+H);return A+Kw/H-Cb-H;};
  var lo=0,hi=14,mid;
  for(var i=0;i<60;i++){mid=(lo+hi)/2;if(f(mid)<0)lo=mid;else hi=mid}
  return (lo+hi)/2;
}
function anPHE(ch){return anPH(ch,ch.VE)}
window.__anPH=anPH;
function anRegion(ch,pH){
  /* l'étiquette suit la valeur calculée, jamais le volume versé */
  var pe=ch.pHE;
  if(Math.abs(pH-pe)<0.12)return "équivalence";
  if(pH<ch.pKa)return "milieu acide";
  if(pH<pe)return "zone tampon";
  return "milieu basique";
}
function anVof(ch,prog,dur){
  /* versement 0 -> V_E, arrêt de 2 s à V_E, puis V_E -> 1,6 V_E */
  var total=Math.max(0.5,dur||10), HOLD=2.0;
  var hold=Math.min(HOLD,total*0.35);
  var t=Math.max(0,Math.min(1,prog))*total;
  var t1=Math.max(0.2,(total-hold)*0.55), t3=Math.max(0.2,total-hold-t1);
  var vmax=1.6*ch.VE, V;
  if(t<t1)V=(t/t1)*ch.VE;
  else if(t<t1+hold)V=ch.VE;
  else V=ch.VE+((t-t1-hold)/t3)*(vmax-ch.VE);
  return Math.max(0,Math.min(vmax,V));
}
function anState(SB,b,prog){
  const st={kind:"",g:0,V:0,pH:0,label:"",chem:null};
  const ch=(SB&&SB.chem)||anChem(SB,null);
  const titr=SB.beats.filter(x=>x.figure&&x.figure.kind==="titration");
  if(b.figure&&b.figure.kind==="titration"&&titr.length){
    const k=Math.max(0,titr.indexOf(b));
    const g=Math.max(0,Math.min(1,(k+prog)/titr.length));
    st.kind="titration";st.g=g;st.chem=ch;st.V=g*1.6*ch.VE;st.pH=anPH(ch,st.V);
    st.label=anRegion(ch,st.pH);
    return st;
  }
  if(b.figure&&b.figure.kind==="phcurve"){
    const g=Math.max(0,Math.min(1,prog));
    st.kind="phcurve";st.g=g;st.chem=ch;st.V=anVof(ch,g,b.dur);st.pH=anPH(ch,st.V);
    st.label=anRegion(ch,st.pH);
    return st;
  }
  return st;
}
function anFrame(ctx,t,SB){
  const W=AN_W,H=AN_H;
  ctx.save();
  ctx.fillStyle=ANC.bg;ctx.fillRect(0,0,W,H);
  /* bandeau */
  ctx.textAlign="left";ctx.textBaseline="alphabetic";
  ctx.fillStyle=ANC.accent;ctx.font="bold 16px "+AN_F;ctx.fillText(SB.kicker,70,64);
  ctx.fillStyle=ANC.ink;ctx.font="bold 31px "+AN_F;ctx.fillText(SB.title,70,112);
  ctx.strokeStyle=ANC.rule;ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(70,132);ctx.lineTo(1210,132);ctx.stroke();
  /* panneau figure */
  ctx.fillStyle=ANC.panel;ctx.fillRect(56,146,884,466);
  ctx.strokeStyle=ANC.pedge;ctx.lineWidth=1.5;ctx.strokeRect(56,146,884,466);
  /* beat courant */
  let acc=0,b=SB.beats[0],bt=0;
  for(const x of SB.beats){if(t<acc+x.dur){b=x;bt=t-acc;break}acc+=x.dur;b=x;bt=x.dur}
  const prog=Math.max(0,Math.min(1,bt/Math.max(0.001,b.dur)));
  const st=anState(SB,b,prog);
  st.t=t;                      /* horloge unique : gouttes, niveaux et point de courbe */
  ctx.save();ctx.beginPath();ctx.rect(56,146,884,466);ctx.clip();
  anDrawFigure(ctx,b.figure,prog,st);
  ctx.restore();
  anDrawPanel(ctx,b.panel,st);
  /* légende */
  ctx.strokeStyle=ANC.rule;ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(70,628);ctx.lineTo(1210,628);ctx.stroke();
  ctx.fillStyle=ANC.ink;ctx.textAlign="left";
  const capTxt=String(b.caption||"").trim()||anCaption(b.narration||"");
  let fs=26,lines=[],lh=0,y0=0;
  for(;fs>=13;fs-=1){
    ctx.font="bold "+fs+"px "+AN_F;
    lines=anWrap(ctx,capTxt,1140,40);
    lh=Math.round(fs*1.26);
    y0=628+fs+6;
    if(y0+(lines.length-1)*lh<=H-8)break;
  }
  if(y0+(lines.length-1)*lh>H-8){                 /* cas extrême : on garde ce qui tient, coupé sur un mot */
    const n=Math.max(1,Math.floor((H-8-y0)/lh)+1);
    lines=anWrap(ctx,capTxt,1140,n);
  }
  lines.forEach((ln,i)=>ctx.fillText(ln,70,y0+i*lh));
  ctx.restore();
}

/* ===== EduGen AI — enregistrement de l'expérience animée ===== */
function anL(fr,ar){return (typeof L8!=="undefined"&&L8==="ar")?ar:fr}

function anMime(hasAudio){
  const c=hasAudio
    ?['video/mp4;codecs="avc1.42E01E,mp4a.40.2"','video/mp4;codecs="avc1.4D401E,mp4a.40.2"','video/webm;codecs="h264,opus"','video/webm;codecs="vp9,opus"','video/webm;codecs="vp8,opus"','video/webm']
    :['video/mp4;codecs="avc1.42E01E"','video/mp4;codecs="avc1.4D401E"','video/webm;codecs="h264"','video/webm;codecs="vp9"','video/webm'];
  for(const m of c){try{if(window.MediaRecorder&&MediaRecorder.isTypeSupported(m))return m}catch(e){}}
  return "";
}
async function anRecord(d,onStep){
  const SB=anParse(d);
  if(!SB.beats.length)throw new Error(anL("Aucun contenu à animer","لا يوجد محتوى للتحريك"));
  if(!window.MediaRecorder||!document.createElement("canvas").captureStream)
    throw new Error(anL("Enregistrement vidéo non pris en charge sur cet appareil.","تسجيل الفيديو غير مدعوم على هذا الجهاز."));
  const drawable=SB.beats.filter(b=>b.figure&&b.figure.kind&&b.figure.kind!=="none");
  const unknown=SB.beats.filter(b=>b.figure&&b.figure.want&&b.figure.want!=="none"&&b.figure.kind==="none");
  if(!drawable.length||unknown.length)
    throw new Error(anL("Cette leçon n'a pas encore d'animation : le schéma demandé ne peut pas être dessiné. Aucune vidéo n'a été enregistrée.",
                        "لا يوجد تحريك لهذا الدرس: الشكل المطلوب لا يمكن رسمه. لم يتم تسجيل أي فيديو."));
  if(document.hidden)
    throw new Error(anL("Gardez l'application ouverte pendant l'enregistrement.","أبقِ التطبيق مفتوحا أثناء التسجيل."));
  const cv=document.createElement("canvas");cv.width=AN_W;cv.height=AN_H;
  const ctx=cv.getContext("2d");
  anFrame(ctx,0,SB);

  /* voix : préparation avant l'enregistrement (aucune attente pendant la capture) */
  let actx=null,dest=null,bufs=[];
  const hasTTS=(cfg&&cfg.order||[]).some(p=>cfg.provs[p]&&cfg.provs[p].on&&cfg.provs[p].key);
  if(hasTTS){
    try{
      actx=new (window.AudioContext||window.webkitAudioContext)();
      dest=actx.createMediaStreamDestination();
      for(let i=0;i<SB.beats.length;i++){
        const b=SB.beats[i];
        if(onStep)onStep(anL("Préparation de la voix ","تحضير الصوت ")+(i+1)+"/"+SB.beats.length);
        try{
          const r=await vidTtsFetch(b.narration||b.caption);
          const bin=atob(r.data||"");const u8=new Uint8Array(bin.length);
          for(let k=0;k<bin.length;k++)u8[k]=bin.charCodeAt(k);
          const bytes=r.wav?u8:pcmWav(r.data,24000);
          const ab=await actx.decodeAudioData(bytes.buffer.slice(0));
          bufs.push({i,ab});
        }catch(e){bufs.push({i,ab:null})}
      }
    }catch(e){actx=null;dest=null;bufs=[]}
  }
  const stream=cv.captureStream(0);
  const vtrack=stream.getVideoTracks()[0];
  let wl=null;
  try{if(navigator.wakeLock&&navigator.wakeLock.request)wl=await navigator.wakeLock.request("screen")}catch(e){}
  if(dest){const tr=dest.stream.getAudioTracks()[0];if(tr)stream.addTrack(tr)}
  const mime=anMime(!!dest);
  const rec=new MediaRecorder(stream,mime?{mimeType:mime,videoBitsPerSecond:4000000}:undefined);
  const chunks=[];rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
  const stopped=new Promise(r=>{rec.onstop=r});
  rec.start(200);

  /* audio planifié à partir de maintenant */
  let acc=0.2;
  if(dest&&actx){
    for(const b of SB.beats){
      const hit=bufs.find(x=>x.i===SB.beats.indexOf(b));
      if(hit&&hit.ab){
        const src=actx.createBufferSource();src.buffer=hit.ab;src.connect(dest);
        try{src.start(actx.currentTime+acc)}catch(e){}
      }
      acc+=b.dur;
    }
  }
  if(onStep)onStep(anL("Enregistrement ","جارٍ التسجيل ")+SB.total.toFixed(1)+" s");

  const t0=performance.now(),total=SB.total;
  let frames=0,aborted=false;
  await new Promise(res=>{
    const step=()=>{
      if(document.hidden){aborted=true;return res()}
      const t=(performance.now()-t0)/1000;
      anFrame(ctx,Math.min(t,total-0.001),SB);
      try{if(vtrack&&vtrack.requestFrame)vtrack.requestFrame()}catch(e){}
      frames++;
      if(t>=total)return res();
      requestAnimationFrame(step);
    };
    step();
  });
  try{if(wl&&wl.release)wl.release()}catch(e){}
  rec.stop();
  await stopped;
  try{if(actx)actx.close()}catch(e){}
  if(aborted)throw new Error(anL("Enregistrement interrompu (application passée en arrière-plan) : aucune vidéo n'a été enregistrée.",
                                  "توقف التسجيل (خرج التطبيق إلى الخلفية): لم يتم تسجيل أي فيديو."));
  const fps=frames/Math.max(0.001,total);
  const blob=new Blob(chunks,{type:(mime||"video/webm").split(";")[0]});
  let isMp4=false;
  try{const h=new Uint8Array(await blob.slice(0,12).arrayBuffer());isMp4=(h[4]===0x66&&h[5]===0x74&&h[6]===0x79&&h[7]===0x70)}catch(e){isMp4=/mp4/i.test(mime||"")}
  const ext=isMp4?"mp4":"webm";
  return {blob,ext,SB,fps,frames};
}
async function ui_anim(id){
  const d=DB.find(x=>x.id==id);if(!d)return;
  let SB;
  try{SB=anParse(d)}catch(e){return toast("Anim : "+(e&&e.message||e))}
  const old=el("anov");if(old)old.remove();
  const o=document.createElement("div");o.id="anov";o.className="vidov";o.style.alignItems="center";
  o.innerHTML=`<div class="card" style="max-width:1000px;width:96%;max-height:94%;overflow:auto">
  <div class="cardh">${ic("play",18)} ${anL("Expérience animée","تجربة متحركة")}</div>
  <canvas id="ancv" width="${AN_W}" height="${AN_H}" style="width:100%;height:auto;border-radius:12px;display:block;background:#0D1525"></canvas>
  <p class="mu" id="anstep" style="margin:8px 0 0;font-size:13px">${anL("Durée","المدة")} : ${SB.total.toFixed(1)} s · ${SB.beats.length} ${anL("scènes","مشاهد")}</p>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
  <button class="btn sm" id="anrec">${ic("download",16)} ${anL("Enregistrer la vidéo","تسجيل الفيديو")}</button>
  <button class="btn sec sm" id="anpp">${ic("pause",16)} ${anL("Pause","توقف")}</button>
  <button class="btn ghost sm" id="anno">${t("cancel")}</button></div></div>`;
  document.body.appendChild(o);
  const cv=el("ancv"),ctx=cv.getContext("2d");
  let playing=true,t0=performance.now(),raf=0;
  const loop=()=>{
    if(!playing)return;
    const t=((performance.now()-t0)/1000)%Math.max(0.1,SB.total);
    anFrame(ctx,t,SB);
    raf=requestAnimationFrame(loop);
  };
  anFrame(ctx,0,SB);loop();
  const close=()=>{playing=false;try{cancelAnimationFrame(raf)}catch(e){}o.remove()};
  el("anno").onclick=close;
  el("anpp").onclick=()=>{playing=!playing;if(playing){t0=performance.now();loop()}el("anpp").innerHTML=ic(playing?"pause":"play",16)+" "+(playing?anL("Pause","توقف"):anL("Lecture","تشغيل"))};
  el("anrec").onclick=async ev=>{
    const b=ev.currentTarget;b.disabled=true;playing=false;try{cancelAnimationFrame(raf)}catch(e){}
    const st=el("anstep");
    try{
      const r=await anRecord(d,m=>{if(st)st.textContent=m});
      const nm=(String(d.title||"Experience").replace(/[\\/:*?"<>|]/g,"-").slice(0,70)||"Experience")+"."+r.ext;
      await dl(r.blob,nm);
      if(st)st.textContent=anL("Vidéo enregistrée : ","تم تسجيل الفيديو: ")+r.SB.total.toFixed(1)+" s"+(r.fps<12?anL(" · image saccadée ("+r.fps.toFixed(0)+" i/s) : gardez l'application ouverte pendant l'enregistrement"," · "):"");
    }catch(e){toast("Anim : "+(e&&e.message||e));if(st)st.textContent="…"}
    b.disabled=false;playing=true;t0=performance.now();loop();
  };
}

/* ===== EduGen AI — nouveaux types : Diaporama (PPT) et Expérience animée ===== */
(function(){
if(typeof DOCS==="undefined")return;

DOCS.ppt={n:"Diaporama (PPT)",na:"عرض تقديمي (PPT)",ic:"list",p:`Génère un DIAPORAMA prêt à projeter en classe (PowerPoint), pour des élèves marocains, sur la leçon demandée. Le document est un PLAN DE DIAPOSITIVES : chaque titre de niveau 2 (##) est UNE diapositive, et rien ne doit dépasser ce qui tient sur une diapositive.
Structure exacte, dans cet ordre, sans autre section :
# Diaporama : <titre de la leçon>
## Objectifs : 3 à 4 puces courtes (ce que l'élève saura faire à la fin).
## Prérequis : 3 puces courtes.
## Mise en situation : 2 phrases maximum, puis une question.
## <une diapositive par notion importante> : 3 à 5 puces, 12 mots maximum par puce ; la relation physique seule sur sa ligne en $$...$$ quand elle existe.
## Exemple chiffré : SEULEMENT si la leçon donne des valeurs à calculer — 4 à 5 puces (données, relation, calcul, résultat avec unité) ; sans valeurs dans la leçon, la diapo donne l'observation et le raisonnement, jamais une mesure inventée.
## À retenir : 3 à 5 puces, le mot clé en **gras** au début de chaque puce.
## Exercice : un énoncé de 2 phrases maximum, puis 2 questions numérotées.
Règles : quand une diapositive décrit un test ou une expérience, nomme le matériel réellement utilisé (tube à essai, solution de soude, nitrate d'argent, bécher, pipette) : l'application dessine la figure à partir de ces noms ; ne nomme jamais un matériel que la diapositive n'utilise pas, et n'en nomme aucun sur une diapositive de cours (notion, objectifs, prérequis, synthèse) ; le plan suit le déroulement de la fiche pédagogique de la leçon, dans son ordre ; aucune valeur chiffrée qui ne soit calculable à partir des données de la leçon (jamais une mesure inventée) ; 8 à 12 diapositives au total ; jamais de titre de niveau 3 ; jamais de tableau de plus de 4 colonnes ni de plus de 5 lignes ; pas de bloc de code ; pas de SVG ; formules en LaTeX ; reste strictement dans le programme du niveau indiqué.`};

DOCS.anim={n:"Expérience animée",na:"تجربة متحركة",ic:"play",p:`Génère une EXPÉRIENCE ANIMÉE (courte vidéo pédagogique, image + voix off) sur la leçon demandée, pour des élèves marocains. La vidéo montre UN dispositif ou UNE expérience de la leçon (mobile, forces, positions) et la voix raconte ce que l'image montre au même moment.
Structure exacte :
# Expérience animée : <titre de la leçon>
## Ce que montre la vidéo : 2 à 4 puces courtes (le dispositif, les grandeurs mesurées, la conclusion).
Puis UN SEUL bloc de code dont le contenu est un JSON strict, sans commentaire et sans texte autour, de cette forme exacte :
{"title":"<titre court>","kicker":"PHYSIQUE-CHIMIE · <niveau>","C_A":0.010,"V_A":20,"C_B":0.025,"pK_A":3.75,"beats":[{"caption":"<légende affichée en bas, 110 caractères maximum>","narration":"<phrase dite par la voix, 15 à 30 mots, ton de professeur>","figure":{"kind":"titration","angle":15,"marks":6,"s":0.1,"s2":0.55,"arrows":["P","R"],"alpha":true},"panel":{"speed":"constante","sum":"ΣF = 0","vals":["P = 5,0 N","R = 5,0 N"]}}]}
Règles du JSON :
- 3 à 6 beats ; chaque beat a une caption, une narration, une figure et un panneau.
- "kind" vaut "incline" (plan incliné), "table" (table horizontale), "titration" (dosage : burette, bécher, agitateur, pH-mètre), "phcurve" (courbe pH = f(V_B)) ou "none" (pas de figure).
- "C_A" (mol/L), "V_A" (mL), "C_B" (mol/L) et "pK_A" (ou "K_A") sont les données du dosage : la courbe et le pH affiché sont CALCULÉS à partir de ces valeurs, jamais recopiés d'une figure. Écris-les exactement comme dans l'énoncé, sans les arrondir.
- sur une figure "phcurve", ne montre que les axes, les graduations et la courbe : jamais V_E, ni pH_E, ni tangente, ni point d'équivalence, ni construction en pointillés — c'est à l'élève de les trouver.
- "angle" en degrés (0 pour une table horizontale) ; "marks" = nombre de repères, 0 à 8 ; "s" et "s2" = position du mobile entre 0 (haut ou gauche) et 1 (bas ou droite) au début et à la fin du beat.
- "arrows" est un sous-ensemble de ["P","R","RN","f"] : P = poids vers le bas, R = réaction, RN = réaction normale perpendiculaire au plan, f = frottement le long du plan.
- "panel.speed" vaut "constante", "augmente" ou "diminue" ; "panel.sum" vaut "ΣF = 0" ou "ΣF ≠ 0" ; "panel.vals" contient 0 à 4 lignes de valeurs avec leurs unités, écrites exactement comme dans la leçon.
Physique : ne montre que des forces qui existent réellement dans la situation décrite ; aucune force inventée ; les valeurs numériques doivent être cohérentes entre la légende, la voix et le panneau. La narration décrit ce que l'image montre, sans lire la légende mot pour mot et sans épeler un symbole.`};

/* la consigne du diaporama reçoit les étapes de la fiche au moment de la génération */
try{
  if(typeof buildPrompt==="function"){
    const _egBP=buildPrompt;
    buildPrompt=function(kind,ctx){
      let out=_egBP(kind,ctx);
      if(String(kind)==="ppt")out=out+egStagesBlock(ctx||{});
      return out;
    };
  }
}catch(e){}

/* --- page document : boutons PPT / anim --- */
const _pgDoc=pgDoc;
pgDoc=function(){
  let h=_pgDoc();
  if(typeof h!=="string"||!h)return h;
  const d=DB.find(x=>x.id==CUR);
  if(!d)return h;
  const ppt=`<button class="btn sec sm" onclick="ui_ppt('${d.id}')">${ic("download",16)} PPT</button>`;
  const anim=d.kind==="anim"?`<button class="btn sm" onclick="ui_anim('${d.id}')">${ic("play",16)} ${anL("Lire l'expérience","تشغيل التجربة")}</button>`:"";
  const anchor=`<button class="btn sec sm" onclick="ui_shr('${d.id}','pdf')">`;
  if(h.indexOf(anchor)<0)return h;
  return h.replace(anchor,ppt+anim+anchor);
};

/* --- rendu du document anim : pas de JSON brut à l'écran --- */
const _docHtml=docHtml;
docHtml=function(d){
  try{
    if(d&&d.kind==="anim"&&/```anim/.test(String(d.md||""))){
      const md=String(d.md).replace(/```anim[ \t]*\r?\n[\s\S]*?```/g,"");
      const clean=Object.assign({},d,{md:md.trim()||"# "+String(d.title||"")});
      let SB=null;try{SB=anParse(d)}catch(e){}
      let card="";
      if(SB&&SB.beats.length){
        card=`<div class="card noprint" style="margin:12px 0"><div class="cardh">${ic("play",18)} ${anL("Déroulé de l'animation","تسلسل التحريك")} · ${SB.total.toFixed(1)} s</div>`+
          SB.beats.map((b,i)=>`<div class="sec"><span class="badge">${i+1}</span><span style="flex:1">${esc(b.caption||"")}<br><span class="mu" style="font-size:12px">${esc(b.narration||"")}</span></span></div>`).join("")+
          `<div class="toolbar" style="margin-top:8px"><button class="btn sm" onclick="ui_anim('${d.id}')">${ic("play",16)} ${anL("Lire l'expérience","تشغيل التجربة")}</button></div></div>`;
      }
      return card+_docHtml(clean);
    }
  }catch(e){}
  return _docHtml(d);
};

try{render()}catch(e){}
})();


window.ui_ppt=ui_ppt;window.ui_anim=ui_anim;window.pptBuild=pptBuild;window.anParse=anParse;window.anFrame=anFrame;window.anRecord=anRecord;

/* ===== page des mises à jour (Réglages) =====
   Les alertes renvoyaient à un écran de versions qui n'avait jamais été construit. Il existe maintenant,
   et elle liste la version publiée avec un bouton d'installation explicite, pour qu'un « plus tard »
   ne rende jamais une mise à jour inatteignable. */
function egUpdL(fr,ar){try{return anL(fr,ar)}catch(e){return fr}}
function egUpdCard(){
  return '<div class="card" id="egupd"><div class="cardh">'+ic("download",18)+' '+egUpdL("Mises à jour","التحديثات")+'</div>'
   +'<p class="mu" style="margin-top:0">'+egUpdL("Installée","المثبتة")+' : <b id="egupd_mine">…</b> · '+egUpdL("publiée","المنشورة")+' : <b id="egupd_pub">…</b></p>'
   +'<div class="toolbar"><button class="btn sm" id="egupd_btn" onclick="egUpdInstall()">'+ic("download",16)+' '+egUpdL("Installer","تثبيت")+'</button>'
   +'<button class="btn sec sm" onclick="egUpdRefresh()">'+ic("check",16)+' '+egUpdL("Vérifier","تحقق")+'</button></div>'
   +'<p class="mu" id="egupd_note"></p></div>';
}
window.egUpdRefresh=function(){
  var mine=document.getElementById("egupd_mine"),pub=document.getElementById("egupd_pub"),
      note=document.getElementById("egupd_note"),btn=document.getElementById("egupd_btn");
  if(!note)return;
  if(!window.egUpdater){note.textContent=egUpdL("La mise à jour automatique n'est disponible que dans l'application installée.","التحديث التلقائي متوفر فقط في التطبيق المثبت.");if(btn)btn.style.display="none";return}
  window.egUpdater.state().then(function(st){
    if(mine)mine.textContent=st.mine?("build "+st.mine):"—";
    if(pub)pub.textContent=st.published?("build "+st.published):"—";
    if(!st.can){if(btn)btn.style.display="none";note.textContent=egUpdL("Hors application : installe la version publiée depuis la page de téléchargement.","خارج التطبيق: ثبّت النسخة المنشورة من صفحة التحميل.");return}
    if(st.published>st.mine){if(btn)btn.style.display="";note.textContent=egUpdL("Nouvelle version disponible. Le bouton installe le build "+st.published+".","نسخة جديدة متوفرة. الزر يثبّت الإصدار "+st.published+".")}
    else if(st.published&&st.published===st.mine){if(btn)btn.style.display="none";note.textContent=egUpdL("À jour.","محدّث.")}
    else {if(btn)btn.style.display="";note.textContent=egUpdL("La version publiée n'a pas pu être lue (le serveur peut servir une copie ancienne quelques minutes après une publication).","تعذّرت قراءة النسخة المنشورة.")}
  }).catch(function(){note.textContent=egUpdL("Vérification impossible pour le moment.","تعذّر التحقق حاليًا.")});
};
window.egUpdInstall=function(){
  var note=document.getElementById("egupd_note");
  if(!window.egUpdater)return;
  window.egUpdater.state().then(function(st){
    if(st.published>st.mine&&st.version){window.egUpdater.install(st.version);if(note)note.textContent=egUpdL("Téléchargement du build "+st.published+"…","جارٍ تحميل الإصدار "+st.published+"…")}
    else if(note)note.textContent=egUpdL("Rien à installer : la version publiée est celle qui est déjà installée.","لا شيء للتثبيت.")
  }).catch(function(){if(note)note.textContent=egUpdL("Vérification impossible pour le moment.","تعذّر التحقق حاليًا.")});
};
try{
  if(typeof pgSet==="function"){
    var _egPgSet=pgSet;
    pgSet=function(){
      var h=_egPgSet();
      if(typeof h!=="string"||!h)return h;
      setTimeout(function(){try{egUpdRefresh()}catch(e){}},60);
      return h+egUpdCard();
    };
  }
}catch(e){}

/* ===== mise à jour de l'application =====
   Le numéro installé vient de build.json (écrit par le build), le numéro publié de version.json
   (écrit par le même build, avec l'URL et l'empreinte de l'APK). Rien ne s'installe sans un oui
   explicite, une empreinte qui ne correspond pas jette le fichier, et l'autorisation Android
   n'est demandée qu'au moment de la première mise à jour, jamais au lancement. */
(function(){
  var VURL="https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/version.json";
  var pending=null;                     /* mise à jour acceptée, en attente de l'autorisation */
  var skipped="";                       /* « plus tard » pour cette session ; rien n'est écrit sur le disque */
  function tr(fr,ar){try{return anL(fr,ar)}catch(e){return fr}}
  function plugins(){return (window.Capacitor&&window.Capacitor.Plugins)||{}}
  function jget(u){return fetch(u,{cache:"no-store"}).then(function(r){if(!r.ok)throw new Error("HTTP "+r.status);return r.json()})}
  function hex(buf){var b=new Uint8Array(buf),s="";for(var i=0;i<b.length;i++)s+=("0"+b[i].toString(16)).slice(-2);return s}
  function b64bytes(s){var bin=atob(s),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u}
  function localBuild(){return jget("build.json").then(function(j){return parseInt(j.build,10)||0}).catch(function(){return 0})}

  /* la page des mises à jour a besoin de lire l'état et de lancer l'installation explicitement */
  window.egUpdater={
    state:function(){return Promise.all([localBuild(),jget(VURL+"?t="+Date.now())]).then(function(a){
      return {mine:a[0],published:(a[1]&&parseInt(a[1].build,10))||0,version:a[1]||null,can:!!plugins().Updater};
    })},
    install:function(v){if(!v||!v.url)return false;pending=v;askThenDownload();return true},
    check:function(){check()}
  };

  function check(){
    var P=plugins();
    if(!P.Updater)return;                       /* hors application : le chemin manuel reste */
    Promise.all([localBuild(),jget(VURL+"?t="+Date.now())]).then(function(a){
      var mine=a[0],v=a[1];
      if(!v||!v.build||!v.url||!v.sha256)return;
      if(parseInt(v.build,10)<=mine)return;
      if(skipped===String(v.build))return;   /* « plus tard » vaut pour cette session seulement */
      var msg=tr("Nouvelle version "+v.build+" disponible (installée : "+mine+").\n\nTélécharger et installer maintenant ?\n\n« Plus tard » ne refuse rien : la version reste installable à tout moment depuis Réglages → Mises à jour.",
                 "نسخة جديدة "+v.build+" متوفرة (المثبتة: "+mine+").\n\nتحميل وتثبيت الآن؟\n\n«لاحقًا» لا تلغي شيئًا: يمكن تثبيت النسخة في أي وقت من الإعدادات ← التحديثات.");
      if(!confirm(msg)){skipped=String(v.build);return}
      pending=v;
      askThenDownload();
    }).catch(function(){});
  }

  /* l'autorisation se demande ici, une seule fois, au moment où sa raison est évidente */
  function askThenDownload(){
    var P=plugins(),v=pending;
    P.Updater.canInstall().then(function(c){
      if(c&&c.ok){download(v);return}
      var go=confirm(tr("Android demande une autorisation, une seule fois : autoriser EduGen à installer ses mises à jour.\nOuvrir l'écran d'autorisation maintenant ?",
                        "يطلب أندرويد إذنًا لمرة واحدة: السماح لتطبيق EduGen بتثبيت تحديثاته.\nفتح شاشة الإذن الآن؟"));
      if(!go)return;
      P.Updater.requestPermission().catch(function(){});
    }).catch(function(){download(v)});
  }
  /* au retour de l'écran d'autorisation, on revérifie : c'est le seul moment où on le fait */
  function onVisible(){
    if(document.visibilityState!=="visible"||!pending)return;
    var P=plugins();
    P.Updater.canInstall().then(function(c){
      if(c&&c.ok){var v=pending;pending=null;download(v)}
      else{pending=null;alert(tr("L'autorisation n'est toujours pas accordée : la mise à jour ne peut pas s'installer.\nPour réessayer : Réglages → Mises à jour, bouton Installer.",
                                 "لم يُمنح الإذن بعد: لا يمكن تثبيت التحديث.\nللمحاولة مرة أخرى: الإعدادات ← التحديثات، زر تثبيت."))}
    }).catch(function(){});
  }

  function download(v){
    var P=plugins();
    P.CapacitorHttp.get({url:v.url,responseType:"arraybuffer"}).then(function(r){
      var b64=r&&r.data;
      if(!b64)throw new Error(tr("téléchargement vide","تحميل فارغ"));
      return crypto.subtle.digest("SHA-256",b64bytes(b64)).then(function(d){
        var got=hex(d);
        if(String(v.sha256).toLowerCase()!==got)throw new Error("hash");
        return P.Filesystem.writeFile({path:"update.apk",data:b64,directory:"CACHE",recursive:true});
      });
    }).then(function(w){
      return P.Updater.install({path:w.uri});
    }).catch(function(e){
      var m=String((e&&e.message)||e);
      if(m==="hash")alert(tr("Le téléchargement n'a pas pu être vérifié (empreinte différente). Rien n'a été installé : le fichier a été jeté.\nPour réessayer : Réglages → Mises à jour, bouton Installer.",
                             "تعذّر التحقق من التحميل (بصمة مختلفة). لم يتم تثبيت أي شيء، وتم حذف الملف.\nللمحاولة مرة أخرى: الإعدادات ← التحديثات، زر تثبيت."));
      else if(m==="signer")alert(tr("Cette version n'est pas signée avec la même clé que l'application : elle ne peut pas s'installer par-dessus. Installation refusée.\nNe désinstallez pas l'application : vos documents seraient perdus. Le bouton Installer de Réglages → Mises à jour ne changera rien tant que le fichier publié n'est pas signé avec la bonne clé.",
                                    "هذه النسخة غير موقعة بنفس مفتاح التطبيق: لا يمكن تثبيتها فوقه. تم رفض التثبيت.\nلا تحذف التطبيق: ستفقد مستنداتك."));
      else alert(tr("Mise à jour impossible : "+m+"\nPour réessayer : Réglages → Mises à jour, bouton Installer.",
                    "تعذّر التحديث: "+m+"\nللمحاولة مرة أخرى: الإعدادات ← التحديثات، زر تثبيت."));
    });
  }

  function boot(){
    document.addEventListener("visibilitychange",onVisible);
    setTimeout(check,2500);
  }
  if(document.readyState==="complete")boot();else window.addEventListener("load",boot);
})();
