/* ===== EduGen AI — correctifs du pipeline de texte (2026-12-11) =====
   Chargé après le script principal de l'application.
   1) mhchem chargé en local (KaTeX est déjà embarqué) : \ce et \pu hors ligne
   2) lignes composées uniquement de # supprimées (nettoyage et rendu)
   3) ligne vide après une formule d'affichage ; puces "•" recollées
   4) titres et étiquettes : plus de coupure qui laisse "##" tout seul ;
      une puce de données ne colle plus la définition suivante
   5) figures : "ci-contre" reconnu, cylindre composite ajouté, référence
      orpheline retirée quand aucune figure ne peut être produite
   6) contrôle avant export : plus de bouton de réparation inutilisable sans clé
*/
(function(){
"use strict";
if(typeof parseMd==="undefined")return;

/* ---------- 1. mhchem en local ---------- */
var MH_PATH="katex/contrib/mhchem.min.js";
function mhReady(){
  try{katex.renderToString("\\ce{H2O}",{throwOnError:true});return true}catch(e){return false}
}
function mhLoad(){
  if(window.__mhchemOK)return Promise.resolve(true);
  if(!window.katex)return Promise.resolve(false);
  if(window.__mhchemLoading)return new Promise(function(r){window.__mhchemQueue.push(r)});
  window.__mhchemLoading=1;window.__mhchemQueue=[];
  return new Promise(function(res){
    window.__mhchemQueue.push(res);
    var done=function(ok){
      window.__mhchemOK=ok;window.__mhchemLoading=0;
      var q=window.__mhchemQueue||[];window.__mhchemQueue=[];
      q.forEach(function(f){try{f(ok)}catch(e){}});
    };
    var s=document.createElement("script");
    s.src=MH_PATH;
    s.onload=function(){done(mhReady())};
    s.onerror=function(){done(false)};
    document.head.appendChild(s);
  });
}
if(typeof ensureKatex==="function"){
  var _ensureKatex=ensureKatex;
  ensureKatex=async function(){
    var ok=false;
    try{ok=await _ensureKatex.apply(this,arguments)}catch(e){ok=false}
    try{await mhLoad()}catch(e){}
    return ok;
  };
}
try{mhLoad()}catch(e){}

/* ---------- 1b. \ce et \pu ne sont plus convertis en \text ---------- */
if(typeof deTexOut==="function"){
  var _deTexOut=deTexOut;
  deTexOut=function(s){
    var store=[];
    var t=String(s==null?"":s).replace(/\\(ce|pu)\s*\{([^{}]*)\}/g,function(m,k,b){
      store.push("\\"+k+"{"+b+"}");
      return "\uE010"+(store.length-1)+"\uE011";
    });
    var r=_deTexOut(t);
    return r.replace(/\uE010(\d+)\uE011/g,function(m,i){return store[+i]||""});
  };
}

/* ---------- 2. lignes "#" seules ---------- */
function dropHashLines(t){
  return String(t==null?"":t)
    .replace(/[ \t]+#{1,6}[ \t]*$/gm,"")
    .replace(/^[ \t]*#{1,6}[ \t]*$/gm,"");
}
if(typeof cleanMd==="function"){
  var _cleanMd=cleanMd;
  cleanMd=function(md,kind,title,dl){return _cleanMd(dropHashLines(md),kind,title,dl)};
}
if(typeof parseMd==="function"){
  var _parseMd=parseMd;
  parseMd=function(md){
    return _parseMd(dropHashLines(md)).filter(function(b){
      return !(b&&b.t==="p"&&/^\s*#{1,6}\s*$/.test(String(b.x||"")));
    });
  };
}

/* ---------- 2b. questions numérotées écrites en ligne ---------- */
function splitQ(t){
  /* les modèles insèrent des espaces insécables : elles cassaient toute découpe */
  var parts=String(t==null?"":t).replace(/[\u00a0\u202f]/g," ").split(/(\$\$[\s\S]*?\$\$|\$[^$\n]*\$)/);
  for(var i=0;i<parts.length;i++){
    if(i%2)continue;
    parts[i]=parts[i].replace(/([.!?:;\u2026]|\))[ \t]+(\d+-\d+(?:-\d+)*-)[ \t]*/g,"$1\n\n$2 ")
                   .replace(/([.!?:\u2026]|\))[ \t]+(\d+-)[ \t]*(?=[A-Z\u00c0-\u00dd«"])/g,"$1\n\n$2 ");
    /* un item numéroté commence une ligne même sans ponctuation devant : "…= 2,9 1-5- Calculer" */
    parts[i]=parts[i].replace(/([^\n])[ \t]+(\d{1,2}-\d{1,2}(?:-\d{1,2})?-)[ \t]+(?=[A-Z\u00c0-\u00dd«"])/g,"$1\n\n$2 ")
                   .replace(/^[ \t]+(\d{1,2}-\d{1,2}(?:-\d{1,2})?-)[ \t]+(?=[A-Z\u00c0-\u00dd«"])/,"\n\n$1 ");
  }
  return parts.join("");
}

/* ===== correcteurs partagés par TOUS les types de document =====
   Un seul endroit pour la consigne de gabarit et pour la notation chimique :
   les 14 types passent par mdHtml/txtFix, donc une correction ici les couvre tous. */
window.__egTitleHits=window.__egTitleHits||[];
const EG_INSTR=/(?:puces?\b|mots?\s+maximum|phrases?\s+maximum|saura\s+faire|données,\s*relation,\s*calcul|\b\d+\s*à\s*\d+\b|\b\d+\s*à\s+(?:pas|des?\b)|\bmaximum\b)/i;
function egTitleClean(t){
  let s=String(t==null?"":t).replace(/\s+/g," ").trim();
  if(!s)return "";
  if(/^<.*>$/.test(s))return "";
  if(!EG_INSTR.test(s))return s;
  let head=s;
  const c=s.search(/\s*[:：]\s*/);
  if(c>0)head=s.slice(0,c);
  else{
    const m=s.search(/\b\d+\s*à\s*|\b\d+\s+puces?\b|\bun\s+énoncé\b|\b2\s+questions\b/i);
    if(m>0)head=s.slice(0,m);
  }
  head=head.replace(/[\s,;:.\-–—]+$/,"").trim();
  if(!head||EG_INSTR.test(head)){
    try{window.__egTitleHits.push(s.slice(0,80))}catch(e){}
    return "";
  }
  return head;
}
const EG_SUP={"0":"⁰","1":"¹","2":"²","3":"³","4":"⁴","5":"⁵","6":"⁶","7":"⁷","8":"⁸","9":"⁹","+":"⁺","-":"⁻"};
const EG_SUB={"0":"₀","1":"₁","2":"₂","3":"₃","4":"₄","5":"₅","6":"₆","7":"₇","8":"₈","9":"₉"};
function egSup(x){return String(x).split("").map(function(c){return EG_SUP[c]||c}).join("")}
function egSub(x){return String(x).split("").map(function(c){return EG_SUB[c]||c}).join("")}
/* notation chimique : les segments mathématiques ($...$ et $$...$$) sont laissés intacts */
function egChem(t){
  let s=String(t==null?"":t);
  const keep=[];
  s=s.replace(/\$\$[\s\S]*?\$\$|\$[^$\n]*\$/g,function(m){keep.push(m);return "\u0000"+(keep.length-1)+"\u0000"});
  s=s.replace(/\s*(?:-{1,2}&?gt;|-{1,2}>|=>|→)\s*/g," → ");
  /* un exposant purement numérique devient un exposant Unicode ; « ^{-pH} » reste du LaTeX */
  s=s.replace(/\^\s*\{?\s*([+-]?[0-9]+)\s*\}?/g,function(m,d){return egSup(d)});
  s=s.replace(/\^\s*\{?\s*([0-9]*)\s*([+-])\s*\}?(?![\w])/g,function(m,d,sg){return egSup(d)+EG_SUP[sg]});
  s=s.replace(/(\b[A-Z][a-z]?)([⁰¹²³⁴⁵⁶⁷⁸⁹]*)([+-])(?=\s|\(|\)|$|,|;|\.)/g,function(m,el,d,sg){return el+egSup(d)+EG_SUP[sg]});
  s=s.replace(/\)([0-9]+)/g,function(m,d){return ")"+egSub(d)});
  s=s.replace(/([A-Za-z])([0-9]+)(?=[A-Z]|\)|⁻|⁺|$)/g,function(m,el,d){return el+egSub(d)});
  s=s.replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻])\s*:/g,"$1 :");
  s=s.replace(/\u0000(\d+)\u0000/g,function(m,i){return keep[+i]});
  return s;
}
window.egTitleClean=egTitleClean;window.egChem=egChem;
/* ===== application des correcteurs partagés aux 14 types, sans toucher index.html =====
   index.html est un seul gros fichier ; on l'étend par enveloppe, comme pdfTextCrops.
   mdHtml, txtFix et ui_shr sont des déclarations globales : les réaffecter suffit. */
(function(){
  try{
    if(typeof mdHtml==="function"){
      const _md=mdHtml;
      mdHtml=function(md){
        try{
          if(typeof egChem==="function")md=egChem(String(md==null?"":md));
        }catch(e){}
        let h=_md.call(this,md);
        /* une consigne de gabarit n'est jamais un titre, quel que soit le type */
        try{
          if(typeof egTitleClean==="function"&&typeof h==="string")
            h=h.replace(/<h([1-4])>([\s\S]*?)<\/h\1>/g,function(m,lv,inner){
              const plain=inner.replace(/<[^>]+>/g,"");
              const t=egTitleClean(plain);
              if(!t)return "";
              if(t===plain)return m;
              return "<h"+lv+">"+t.replace(/&/g,"&amp;").replace(/</g,"&lt;")+"</h"+lv+">";
            });
        }catch(e){}
        return h;
      };
    }
  }catch(e){}
  try{
    if(typeof ui_shr==="function"){
      const _shr=ui_shr;
      ui_shr=function(id,kind){
        try{
          const d=(typeof DB!=="undefined")?DB.find(function(x){return x.id==id}):null;
          if(d&&typeof egAnsLeak==="function"){
            const leak=egAnsLeak(d.kind,d.md);
            if(leak){
              const msg="Ce document contient des réponses et ne peut pas être exporté.\n→ "+leak;
              try{alert(msg)}catch(e){}
              return;
            }
          }
        }catch(e){}
        return _shr.apply(this,arguments);
      };
    }
  }catch(e){}
})();

/* ===== un exercice ne s'exporte jamais avec ses réponses =====
   Détection étroite : un marqueur de réponse explicite dans la partie énoncé,
   ou un corrigé présent sans le séparateur ===CORRECTION===. */
const EG_ANS_TYPES=/^(exos|serie|eval|bacserie|bacexam)$/;
function egAnsLeak(kind,md){
  if(!EG_ANS_TYPES.test(String(kind||"")))return null;
  const all=String(md||"");
  const cut=all.indexOf("===CORRECTION===");
  const q=(cut>=0?all.slice(0,cut):all);
  const m=q.match(/^[ \t*#]*\*{0,2}(?:R[ée]ponse|Solution|R[ée]sultat|Corrig[ée])\s*(?:\d+\s*)?[:：]/im)
        ||q.match(/^[ \t]*#{1,3}[ \t]*Corrig[ée]/im)
        ||q.match(/\bR\s*=\s*[\d,.]+\s*(?:N|J|V|A|Ω|W|mol|g|kg|m\/s|cm)\b/);
  if(!m)return null;
  return String(m[0]).replace(/\s+/g," ").slice(0,80);
}
window.egAnsLeak=egAnsLeak;

/* ---------- 3. formules d'affichage et puces ---------- */
if(typeof normMd==="function"){
  var _normMd=normMd;
  normMd=function(md){
    var t=_normMd(splitQ(md));
    t=t.replace(/^([ \t]*\$\$[^\n]*\$\$)[ \t]*\n(?=[^\s$\n])/gm,"$1\n\n");
    t=t.replace(/([^\n•])[ \t]*•[ \t]*(?=\S)/g,"$1\n• ");
    t=t.replace(/^([ \t]*(?:Rappel|Donn[eé]es|But|Remarque|Conclusion|Bilan)[ \t]*:)[ \t]*$/gm,"$1");
    return t;
  };
}

/* ---------- 3b. garde : ne jamais imprimer la réponse cherchée ---------- */
function egSymRe(sym){
  return sym.replace(/_/g,"\\s*_?\\s*");
}
function egAnswerGuard(md){
  var t=String(md==null?"":md);
  try{window.__egDocRaw=t}catch(e){}
  /* la garde ne s'applique qu'aux documents qui posent des questions numérotées,
     et seulement à la ligne des données : une leçon qui énonce une relation garde son texte. */
  if(!/\b\d+-\d+/.test(t))return t;
  var want=[];
  if(/volume\s+[eé]quivalent|\bV\s*_?\s*E\b/i.test(t))want.push("V_E");
  if(/\bC\s*_?\s*B\b/.test(t))want.push("C_B");
  if(/p\s*K\s*_?\s*A\b/i.test(t))want.push("pK_A");
  if(/p\s*K\s*_?\s*A\b/i.test(t)||/\bK\s*_?\s*A\b/.test(t))want.push("K_A");
  if(!want.length)return t;
  var DON=/^\s*(?:\*\*)?\s*(Donn[eé]es|On donne|Rappel|Given|Data)\b/i;
  var lines=t.split("\n"),out=[],i,ln;
  for(i=0;i<lines.length;i++){
    ln=lines[i];
    if(!DON.test(ln)){out.push(ln);continue}
    want.forEach(function(sym){
      var S=egSymRe(sym);
      ln=ln.replace(new RegExp("\\$[^$\\n]*?"+S+"\\s*=[^$\\n]*?\\$[ \\t]*,?[ \\t]*","g"),"");
      ln=ln.replace(new RegExp("(^|[,\\u00a0;]\\s*)"+S+"\\s*=[^,;\\n]*","g"),"$1");
    });
    ln=ln.replace(/\$\s*\$/g,"").replace(/[ \t]+([,.;])/g,"$1").replace(/,\s*\./g,".")
         .replace(/(Donn[eé]es|On donne|Rappel)[ \t]*:[ \t]*[,.;]+[ \t]*$/i,"$1 :");
    out.push(ln);
  }
  return out.join("\n");
}
if(typeof normMd==="function"){
  var _normMdG=normMd;
  normMd=function(md){
    var t=_normMdG.apply(this,arguments);
    try{t=egAnswerGuard(t)}catch(e){}
    /* aucune ligne ne commence par : , ou ; — on recolle au terme qui précède */
    try{t=String(t).split("\n").reduce(function(acc,ln){
      if(/^[ \t]*[:;,·]/.test(ln)&&acc.length){
        acc[acc.length-1]=acc[acc.length-1].replace(/[ \t]+$/,"")+ln.replace(/^[ \t]+/," ");
      }else acc.push(ln);
      return acc;
    },[]).join("\n")}catch(e){}
    return t;
  };
}

/* ---------- 4. une puce ne colle pas la suite ---------- */
if(typeof mdBlk==="function"){
  var _mdBlk=mdBlk;
  mdBlk=function(md){
    var t=_mdBlk.apply(this,arguments);
    var L=String(t==null?"":t).split("\n"),o=[];
    var isIt=function(x){return /^\s*(?:[-*•]|\d+[.)])\s+/.test(x)};
    for(var i=0;i<L.length;i++){
      o.push(L[i]);
      if(isIt(L[i])){
        var j=i+1;
        while(j<L.length&&!L[j].trim())j++;
        if(j<L.length&&!isIt(L[j]))o.push("");
      }
    }
    return o.join("\n");
  };
}

/* ---------- 5. figures ---------- */
function figCyl3d(pr){
  pr=pr||{};
  var S='#0F172A', W=250,H=142;
  var cx=125, rx=62, ry=18, top=38, mid=80, bot=116;
  var L=function(x1,y1,x2,y2){return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+S+'" stroke-width="2.2" stroke-linecap="round"/>'};
  var T=function(x,y,body,a){return '<text x="'+x+'" y="'+y+'" font-family="Georgia,\'Times New Roman\',serif" font-style="italic" font-size="18" fill="'+S+'" text-anchor="'+(a||"middle")+'">'+body+'</text>'};
  var sub=function(main,idx){return main+'<tspan font-size="12" dy="5">'+idx+'</tspan>'};
  var s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" style="max-width:66mm;height:auto">';
  s+='<path d="M'+(cx-rx)+' '+top+' L'+(cx-rx)+' '+bot+' A'+rx+' '+ry+' 0 0 0 '+(cx+rx)+' '+bot+' L'+(cx+rx)+' '+top+'" fill="none" stroke="'+S+'" stroke-width="2.2"/>';
  s+='<ellipse cx="'+cx+'" cy="'+top+'" rx="'+rx+'" ry="'+ry+'" fill="#fff" stroke="'+S+'" stroke-width="2.2"/>';
  s+='<path d="M'+(cx-rx)+' '+mid+' A'+rx+' '+ry+' 0 0 0 '+(cx+rx)+' '+mid+'" fill="none" stroke="'+S+'" stroke-width="2" stroke-dasharray="7 5"/>';
  s+='<path d="M'+(cx-rx)+' '+bot+' A'+rx+' '+ry+' 0 0 0 '+(cx+rx)+' '+bot+'" fill="none" stroke="'+S+'" stroke-width="2.2" stroke-dasharray="7 5"/>';
  s+=L(cx,top,cx+rx,top)+T(cx+rx/2,top-8,"R");
  s+=L(cx-rx,mid,cx-rx,top)+L(cx-rx-5,top,cx-rx+5,top)+L(cx-rx-5,mid,cx-rx+5,mid);
  s+=T(cx-rx-30,(top+mid)/2+6,sub("h",1),'end');
  s+=L(cx-rx,mid,cx-rx,bot)+L(cx-rx-5,bot,cx-rx+5,bot);
  s+=T(cx-rx-30,(mid+bot)/2+6,sub("h",2),'end');
  s+='<circle cx="'+cx+'" cy="'+(top+mid)/2+'" r="2.6" fill="'+S+'"/>';
  s+=T(cx+12,(top+mid)/2+6,"G",'start');
  s+='</svg>';
  return s;
}
function figTitrage(pr){
  var S='#0F172A',W=500,H=410;
  var L=function(x1,y1,x2,y2,w,d){return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+S+'" stroke-width="'+(w||2)+'" stroke-linecap="round"'+(d?' stroke-dasharray="'+d+'"':'')+'/>'};
  var T=function(x,y,txt,a,z,it){return '<text x="'+x+'" y="'+y+'" font-family="Georgia,\'Times New Roman\',serif" font-size="'+(z||14)+'" font-style="'+(it===false?'normal':'italic')+'" fill="'+S+'" text-anchor="'+(a||"middle")+'">'+txt+'</text>'};
  var s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" style="width:96mm;max-width:100%;height:auto;max-height:none;display:block;margin:0 auto">';
  /* burette */
  s+='<rect x="112" y="16" width="34" height="176" fill="#fff" stroke="'+S+'" stroke-width="2.2"/>';
  s+='<rect x="116" y="66" width="26" height="122" fill="#DCE9F7" stroke="none"/>';
  s+=L(112,66,146,66,1.6);
  for(var i=0;i<8;i++){var gy=30+i*19;s+=L(112,gy,112+(i%2?7:12),gy,1);}
  s+=L(129,192,129,206,2.2);
  s+='<circle cx="129" cy="212" r="8" fill="#fff" stroke="'+S+'" stroke-width="2.2"/>';
  s+=L(119,212,139,212,2.6);
  s+=L(129,222,129,232,2.2)+'<circle cx="129" cy="237" r="3" fill="'+S+'"/>';
  s+=T(158,48,"burette",'start',14);
  var NUM=false;
  try{NUM=/num[eé]ro|composant|\(1\)|\b1\)/i.test(String(window.__egDocRaw||""))}catch(e){}
  var badge=function(cx,cy,n){if(!NUM)return "";
    return '<circle cx="'+cx+'" cy="'+cy+'" r="13" fill="#fff" stroke="'+S+'" stroke-width="1.8"/>'+
           '<text x="'+cx+'" y="'+(cy+5)+'" font-family="Georgia,serif" font-size="15" font-weight="bold" fill="'+S+'" text-anchor="middle">'+n+'</text>'};
  /* bécher */
  s+='<path d="M88 250 L88 312 L214 312 L214 250" fill="none" stroke="'+S+'" stroke-width="2.4"/>';
  s+='<rect x="90" y="278" width="122" height="32" fill="#DCE9F7" stroke="none"/>';
  s+=L(90,278,212,278,1.6);
  /* agitateur magnétique */
  s+='<rect x="80" y="316" width="142" height="14" rx="4" fill="#fff" stroke="'+S+'" stroke-width="2"/>';
  s+=T(151,346,"bécher + agitateur",'middle',13);
  /* pH-mètre et sonde */
  s+='<rect x="272" y="58" width="128" height="74" rx="5" fill="#fff" stroke="'+S+'" stroke-width="2.2"/>';
  s+=T(336,84,"pH-mètre",'middle',13,false);
  /* écran : la valeur de pH déjà donnée dans l'énoncé, sinon une aiguille (jamais la valeur cherchée) */
  var phDisp=null;
  try{
    var raw=egNorm(window.__egDocRaw||window.__egDoc||"");
    var m1=/pH\s*(?:initial|mesur[eé]|de la solution)[^.\n]{0,16}=\s*([0-9]{1,2}[.,][0-9]{1,2})/i.exec(raw);
    if(!m1){
      var m2=/(?:^|[^A-Za-z])pH\s*=\s*([0-9]{1,2}[.,][0-9]{1,2})/i.exec(raw);
      if(m2&&!/[eé]quival/i.test(raw.slice(Math.max(0,m2.index-40),m2.index+40)))m1=m2;
    }
    if(m1)phDisp=String(m1[1]).replace(".",",");
  }catch(e){}
  s+='<rect x="294" y="90" width="84" height="32" rx="3" fill="#F1F5F9" stroke="'+S+'" stroke-width="1.5"/>';
  if(phDisp){
    s+='<text x="336" y="114" font-family="Georgia,serif" font-size="22" font-weight="bold" fill="'+S+'" text-anchor="middle">'+phDisp+'</text>';
  }else{
    s+=L(302,117,370,117,1.2)+L(336,117,349,99,2)+'<circle cx="336" cy="117" r="2.6" fill="'+S+'"/>';
  }
  s+='<path d="M292 132 L292 294 L196 294 L196 286" fill="none" stroke="'+S+'" stroke-width="2"/>';
  s+='<circle cx="196" cy="283" r="3.4" fill="'+S+'"/>';
  s+=T(250,282,"sonde",'end',13);
  s+=badge(100,40,1)+badge(78,300,2)+badge(206,262,3)+badge(120,296,4);
  s+='</svg>';
  return s;
}
window.__egFigTitrage=figTitrage;
function egNorm(t){
  return String(t||"")
    .replace(/\{,\}/g,",")
    .replace(/\\times\s*10\s*\^?\s*\{?/g,"e")
    .replace(/[{}]/g,"")
    .replace(/\\,|\\ |\$/g," ")
    .replace(/\s+/g," ");
}
function egNum(txt,re){
  var m=String(txt||"").match(re);
  if(!m)return null;
  var v=parseFloat(String(m[1]).replace(",","."));
  if(!isFinite(v))return null;
  if(m[2]!==undefined&&m[2]!==""){
    var e=parseInt(m[2],10);
    if(isFinite(e))v=v*Math.pow(10,e);
  }
  return v;
}
function egTitration(){
  var d="";
  try{d=egNorm(window.__egDocRaw||window.__egDoc||"")}catch(e){}
  var CA=egNum(d,/C\s*_?\s*A\s*=\s*([\d.,]+)(?:\s*e\s*(-?\d+))?/i);
  var VA=egNum(d,/V\s*_?\s*A\s*=\s*([\d.,]+)[^0-9]{0,14}mL/i);
  var CB=egNum(d,/C\s*_?\s*B\s*=\s*([\d.,]+)(?:\s*e\s*(-?\d+))?/i);
  if(!(CA>0&&VA>0))return null;
  if(!(CB>0))CB=2.5e-2;   /* valeur interne : jamais imprimée, sert seulement à dessiner */
  var pKa=egNum(d,/p\s*K\s*_?\s*A\s*=\s*([\d.,]+)/i);
  if(pKa===null){
    var Ka=egNum(d,/K\s*_?\s*A\s*=\s*([\d.,]+)(?:\s*e\s*(-?\d+))?/i);
    if(Ka>0&&Ka<1)pKa=-Math.log10(Ka);
  }
  var o={CA:CA,VA:VA,CB:CB,VE:CA*VA/CB,pKa:pKa};try{o.pHE=egPH(o,o.VE)}catch(e){o.pHE=7}return o;
}
function egPH(t,V){
  /* équilibre exact : acide faible + base forte, bilan de charge résolu par dichotomie.
     Une seule expression pour tout le dosage : pas de raccord entre branches, donc pas de
     point parasite au voisinage de V = 0. */
  var Kw=1e-14, v=Math.max(0,V), vt=t.VA+v;
  if(!(vt>0))return 7;
  var Ct=t.CA*t.VA/vt, Cb=t.CB*v/vt;
  if(t.pKa===null||t.pKa===undefined){
    if(Ct>Cb){return -Math.log10(Math.max(Ct-Cb,1e-12))}
    if(Cb>Ct){return 14+Math.log10(Math.max(Cb-Ct,1e-12))}
    return 7;
  }
  var Ka=Math.pow(10,-t.pKa);
  var f=function(pH){var H=Math.pow(10,-pH);var A=Ct*Ka/(Ka+H);return A+Kw/H-Cb-H;};
  var lo=0,hi=14,mid;
  for(var i=0;i<80;i++){mid=(lo+hi)/2;if(f(mid)<0)lo=mid;else hi=mid}
  return (lo+hi)/2;
}
function egPHE(t){return t?egPH(t,t.VE):7}
window.__egPH=egPH;
window.__egTitration=egTitration;
function anFRp(x){return (Math.round(x*10)/10).toFixed(1).replace(".",",")}
function figPhCurve(pr){
  var S='#0F172A',W=460,H=360;
  var L=function(x1,y1,x2,y2,w,d){return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+S+'" stroke-width="'+(w||1.8)+'" stroke-linecap="round"'+(d?' stroke-dasharray="'+d+'"':'')+'/>'};
  var T=function(x,y,txt,a,z){return '<text x="'+x+'" y="'+y+'" font-family="Georgia,\'Times New Roman\',serif" font-size="'+(z||14)+'" fill="'+S+'" text-anchor="'+(a||"middle")+'">'+txt+'</text>'};
  var t=egTitration();
  /* sans données dans le texte (leçon), on garde la forme d'un acide faible :
     mêmes constantes internes que le modèle, aucun nombre imprimé sur la figure. */
  if(!t)t={CA:1e-2,VA:20,CB:2.5e-2,VE:8,pKa:3.75,pHE:7.81};
  var ax=50,ay=300,w=396,h=256;
  var VE=t?t.VE:12, vmax=t?Math.round(VE*1.6*10)/10:20;
  var X=function(v){return ax+(v/vmax)*w}, Y=function(p){return ay-(Math.max(0,Math.min(14,p))/14)*h};
  var s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" style="width:132mm;max-width:100%;height:auto;max-height:none;display:block;margin:0 auto">';
  s+=L(ax,ay-h,ax,ay,1.8)+L(ax,ay,ax+w,ay,1.8);
  s+=T(ax-12,ay-h-8,"pH",'end',14);
  var d='',i,v,px,py,first=true;
  for(i=0;i<=240;i++){
    v=vmax*i/240;
    px=X(v);
    py=Y(egPH(t,v));
    d+=(first?'M':'L')+px.toFixed(1)+' '+py.toFixed(1)+' ';first=false;
  }
  s+='<path d="'+d+'" fill="none" stroke="'+S+'" stroke-width="2.8"/>';
  for(var t2=0;t2<=4;t2++){
    var vv=vmax*t2/4;
    s+=L(X(vv),ay,X(vv),ay+5,1.4);
    s+=T(X(vv),ay+20,String(Math.round(vv*10)/10).replace(".",","),'middle',12);
  }
  for(var p2=0;p2<=14;p2+=2){
    s+=L(ax-5,Y(p2),ax,Y(p2),1.2);
    s+=T(ax-10,Y(p2)+5,String(p2),'end',12);
  }
  /* étiquette de l'axe des volumes, centrée sous les graduations */
  s+='<text x="'+(ax+w/2)+'" y="'+(ay+46)+'" font-family="Georgia,serif" font-style="italic" font-size="15" fill="'+S+'" text-anchor="middle">V<tspan font-size="11" dy="4">B</tspan><tspan font-size="13" font-style="normal" dy="-4"> (mL)</tspan></text>';
  s+='</svg>';
  return s;
}
if(typeof figBuild==="function"){
  var _figBuild=figBuild;
  figBuild=function(name,pr){
    if(name==="cyl3d")return figCyl3d(pr||{});
    if(name==="titrage")return figTitrage(pr||{});
    if(name==="phcurve")return figPhCurve(pr||{});
    return _figBuild(name,pr);
  };
}
if(typeof figLibFor==="function"){
  var _figLibFor=figLibFor;
  figLibFor=function(t){
    var s=String(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
    if(/courbe|variations?\s+du\s+ph|ph\s+en\s+fonction/.test(s))return ["phcurve",{}];
    if(/montage|dispositif|titrage|burette|ph-?metre/.test(s))return ["titrage",{}];
    var r=_figLibFor(t);
    if(r)return r;
    if(/cylindre/.test(s))return ["cyl3d",{}];
    return null;
  };
}

var REF=/figure\s*(?:ci-(?:contre|dessous|dessus|apr[eè]s|jointes?)|suivante|\d+)|sur\s+(?:le\s+|la\s+)?(?:sch[eé]ma|figure)|sch[eé]ma\s*ci-(?:contre|dessous)|d['’]apr[eè]s\s+(?:le\s+)?(?:sch[eé]ma|figure)/i;
var HASFIG=/```svg|```fig|\[FIG\d+\]|\[FIGIMG:|\[XIMG|<svg/i;
function stripRef(txt){
  var t=String(txt);
  t=t.replace(/[ \t]*,?[ \t]*(?:comme\s+)?(?:l['’]\s*)?indiqu[eé]e?\s+sur\s+(?:la\s+|le\s+)?(?:figure|sch[eé]ma)\s*ci-(?:contre|dessous|apr[eè]s)/gi,"");
  t=t.replace(/[ \t]*,?[ \t]*comme\s+(?:le\s+montre|indiqu[eé]\s+sur)\s+(?:la\s+|le\s+)?(?:figure|sch[eé]ma)\s*ci-(?:contre|dessous|apr[eè]s)/gi,"");
  t=t.replace(/[ \t]*,?[ \t]*dont\s+les\s+dimensions\s+sont\s+indiqu[eé]es\s+sur\s+(?:la\s+|le\s+)?(?:figure|sch[eé]ma)\s*ci-(?:contre|dessous|apr[eè]s)/gi,"");
  t=t.replace(/[ \t]*\((?:voir\s+)?(?:la\s+|le\s+)?(?:figure|sch[eé]ma)\s*ci-(?:contre|dessous|apr[eè]s)\)/gi,"");
  t=t.replace(/[ \t]*,?[ \t]*sur\s+(?:la\s+|le\s+)?(?:figure|sch[eé]ma)\s*ci-(?:contre|dessous|apr[eè]s)/gi,"");
  t=t.replace(/[ \t]*,?[ \t]*(?:voir\s+)?(?:la\s+|le\s+)?(?:figure|sch[eé]ma)\s*ci-(?:contre|dessous|apr[eè]s)\.?/gi,"");
  t=t.replace(/[ \t]*\[FIGMISS[^\]]*\]/gi,"");
  return t.replace(/[ \t]{2,}/g," ").replace(/[ \t]+([.,;:])/g,"$1").replace(/\s+$/,"");
}
function figEnsure(md){
  var parts=String(md).split(/\n{2,}/);
  for(var i=0;i<parts.length;i++){
    var b=parts[i];
    if(!REF.test(b)||HASFIG.test(b))continue;
    var svg=null;
    try{
      var lib=figLibFor(b);
      if(lib){
        var pr=Object.assign({},lib[1]||{},(typeof figCtx==="function"?figCtx(b,Math.min(b.length,600)):{}));
        svg=figBuild(lib[0],pr);
      }
    }catch(e){}
    if(svg&&/<svg/i.test(svg)&&(svg.match(/<(path|line|circle|rect|text)\b/g)||[]).length>=4){/* figure déjà posée */}
    else if(svg&&/<svg/i.test(svg)){parts[i]=stripRef(b)}
    else parts[i]=stripRef(b);
  }
  return parts.join("\n\n");
}

/* ensureFigs réécrit : seg ne coupe plus un titre, "ci-contre" est reconnu */
function ensureFigs2(md){
  var seg=function(t){
    /* une ligne de tableau n'est jamais coupee : "| 1.1 Notion ... |" reste une rangee */
    return String(t==null?"":t).split("\n").map(function(l){
      if(/^[ \t]*\|/.test(l))return l;
      return l
        .replace(/([^\n])([ \t]+)(\d{1,2}\.\d{1,2})[ \t]+(?=[A-Z\u00c0-\u00dd])/g,"$1\n$3 ")
        .replace(/([^\n#*])([ \t]+)(\*{0,2}(?:Exercice|Activit[e\u00e9])[ \t]*\d+\*{0,2}[ \t]*:?)/g,"$1\n\n$3")
        .replace(/([^\n#*])([ \t]+)(\*{0,2}Partie[ \t]*(?:\d+|[IVX]+)[ \t]*:)/g,"$1\n\n$3");
    }).join("\n");
  };
  var L=seg(md).split("\n"),out=[],blk=[],used={};
  var asks=/sch[e\u00e9]ma|repr[e\u00e9]senter\s+(?:les\s+)?forces|figure\s*(?:ci-(?:dessous|contre|dessus)|suivante|\d)|sur\s+le\s+sch[e\u00e9]ma|dessin|montage|dispositif|titrage/i;
  var GEOM={titrage:1,dischole:1,trapezoid:1,squarecut:1,rect4:1,spheres2:1,points:1,ropet:1,wavetypes:1,wavelength:1,sourcedelay:1,oscillo:1,prism:1,diffraction:1,diffscreen:1,segre:1,energychain:1,filtration:1,decantation:1,distillation:1,extraction:1,chromato:1,phcurve:1,condcurve:1,shadow:1,glassware:1,freefall:1,pendulum:1,projectile:1,daniel:1};
  var POS=/positions?\s*successives|chronophotograph|enregistre(?:ment)?\s+(?:des\s+)?positions|vitesses?\s+instantan/i;
  var flush=function(){
    if(!blk.length)return;
    var b=blk.join("\n");
    var has=/```(?:svg|fig)\b|<svg\b|\[Figure\s*:|\[FIGIMG:|\[XIMG\s*\d+\]/i.test(b);
    if(!has){
      var lib=figLibFor(b);
      if(POS.test(b))lib=["points",{}];
      if(lib&&(asks.test(b)||GEOM[lib[0]]||lib[0]=="points")){
        var pr=Object.assign({},lib[1],figCtx(b,Math.min(b.length,600)));
        if(lib[0]=="points"){
          var ms=[];var mm;var rx=/M\s*_?\{?\s*(\d+)\s*\}?/g;
          while((mm=rx.exec(b)))ms.push(+mm[1]);
          if(ms.length){pr.n=String(Math.max.apply(null,ms));pr.start=String(Math.min.apply(null,ms))}
          if(/inclin/i.test(b))pr.tilt="20";
        }
        if(lib[0]=="spheres2"&&!pr.legend)pr.legend=/rigid|solidaire|tige|reli[e\u00e9]es/i.test(b)?"deux sph\u00e8res li\u00e9es rigidement":"deux sph\u00e8res de centres G1 et G2";
        var fk=lib[0]+"|"+(pr.tilt||"")+"|"+(pr.legend||"")+"|"+(pr.radii||"")+"|"+(pr.start||"")+"|"+(pr.n||"");
        if(!used[fk]){
          var svg=figBuild(lib[0],pr);
          if(svg&&(String(svg).match(/<(path|line|circle|rect|text)\b/g)||[]).length<4)svg=null;
          if(!svg){
            used[fk]=1;
            var rr=b.split("\n");
            var aa=rr.findIndex(function(x){return asks.test(x)||POS.test(x)});
            if(aa<0)aa=rr.length-1;
            while(aa+1<rr.length&&rr[aa+1].trim()!=="")aa++;
            rr.splice(aa+1,0,"","[FIGMISS: sch\u00e9ma non reproduit]","");
            b=rr.join("\n");
          }
          if(svg){
            used[fk]=1;
            var rows=b.split("\n");
            var at=rows.findIndex(function(x){var r=figLibFor(x);return r&&r[0]===lib[0]&&x.trim().length>12});
            if(at<0)at=rows.findIndex(function(x){return asks.test(x)||POS.test(x)});
            if(at<0)at=rows.length-1;
            while(at+1<rows.length&&rows[at+1].trim()!==""&&!/^\s*\d{1,2}[.)]\s/.test(rows[at+1]))at++;
            rows.splice(at+1,0,"",svg,"");
            b=rows.join("\n");
          }
        }
      }
    }
    var pf=/(?:figure|sch[e\u00e9]ma)\s*(?:ci-(?:contre|dessous|dessus)|suivante)|voir\s+(?:la\s+)?figure/i.test(b);
    if(!/<svg/i.test(b)&&pf&&!/non reproduit/i.test(b)){b=b.replace(/\s+$/,"")+"\n\n*[Figure non reproduite]*"}
    out.push(b);blk=[];
  };
  for(var i=0;i<L.length;i++){
    var l=L[i];
    if(/^#{1,4}\s*Exercice\s*0?\d/i.test(l)||/^\s*(?:#{1,4}\s*)?(?:\*\*)?\s*Partie\s*(?:\d+|[IVX]+)\b/i.test(l))flush();
    blk.push(l);
  }
  flush();
  var res=[];
  for(var i2=0;i2<out.length;i2++){
    var ln=out[i2];
    if(ln.trim()&&res.length&&res[res.length-1].trim()&&(isHead(ln)||isItem(ln))&&!isItem(res[res.length-1]))res.push("");
    res.push(ln);
  }
  return res.join("\n");
}
if(typeof ensureFigs==="function"){
  ensureFigs=function(md){
    var t;
    try{window.__egDoc=String(md||"");window.__egDocRaw=String(md||"")}catch(e){}
    /* une question qui renvoie à "la courbe de la figure 1" doit avoir cette courbe :
       si le document n'en produit aucune, on l'ajoute juste après la question. */
    try{
      var src=splitQ(String(md||""));
      /* la phrase qui renvoie a la figure ("la figure ci-dessous") doit rester dans le texte :
         on la protege le temps du traitement, puis on la remet telle quelle. */
      var __prot=[];
      try{
        src=String(src).replace(/((?:la\s+|le\s+|l[\u2019'])?figures?\s+ci-(?:dessous|contre|dessus))/gi,function(m){__prot.push(m);return "\u0001R"+(__prot.length-1)+"\u0001"});
      }catch(e){}
      var hasCurve=/\[Figure[^\]]*courbe/i.test(src);
      if(!hasCurve&&/courbe/i.test(src)&&/figure\s*\d|figure\s*ci-/i.test(src)){
        var bl=src.split(/\n{2,}/);
        for(var bi=0;bi<bl.length;bi++){
          if(/figure\s*\d|figure\s*ci-/i.test(bl[bi])&&/courbe/i.test(bl[bi])){
            /* la description vient de la question elle-meme : plus jamais de figure de chimie
               ecrite en dur dans un exercice d'electricite. Si rien ne correspond dans la
               bibliotheque, on pose le marqueur honnete « figure non reproduite ». */
            var desc=String((bl[bi].match(/courbe[^.\n]{0,80}/i)||["courbe"])[0]).replace(/\s+/g," ").trim();
            /* une figure n'est proposee que si la question nomme vraiment un sujet de la
               bibliotheque (pH, dosage, plan incline, pendule...). « la courbe de la tension
               u_C(t) » ne doit pas devenir une courbe de pH. Sinon : marqueur honnete. */
            var spec=/\bpH\b|dosage|titrage|burette|conductim|chromatograph|filtration|d[ée]cantation|distillation|extraction|tableau\s*p[ée]riodique|mendele|chute\s*libre|plan\s*inclin|pendule|ressort|projectile|sinuso[iï]d|d[ée]croissance|niveaux\s*d|ombre|p[ée]nombre|verrerie|pile\b/i.test(desc);
            var lib=null;try{lib=(typeof figLibFor==="function")?figLibFor(desc):null}catch(e){}
            bl.splice(bi+1,0,(spec&&lib)?"[Figure : "+desc+"]":"[Figure non reproduite]");
            src=bl.join("\n\n");break;
          }
        }
      }
      t=ensureFigs2(src);
    }catch(e){t=md}
    try{t=figEnsure(t)}catch(e){}
    try{
      t=String(t).replace(/\u0001R(\d+)\u0001/g,function(_,i){return __prot[+i]||""});
    }catch(e){}
    return t;
  };
}

/* ---------- 5b. mise en page : encadré de contexte, questions soulignées ---------- */
try{
  var st=document.createElement("style");
  st.id="edugen-fix-css";
  st.textContent=[
    "h1{margin:4px 0 2px !important}",
    "h2{margin:8px 0 4px !important;padding:5px 10px !important}",
    "p{margin:4px 0 !important}",
    ".ctxbox{background:#F1F5F9;border:1px solid #CBD5E1;border-radius:8px;padding:6px 11px;margin:6px 0 8px}",
    ".ctxbox p{margin:0}",
    "figure.fig svg{max-width:118mm !important;width:118mm !important;height:auto !important;max-height:none !important}",
    ".figsm{max-width:118mm !important;margin:0 auto}",
    ".ql,.qlist>li{break-inside:avoid !important;page-break-inside:avoid !important}",
    ".figkeep{break-inside:avoid !important;page-break-inside:avoid !important}",
    "table{break-inside:avoid !important;page-break-inside:avoid !important}",
    ".paper p.ql{break-inside:avoid !important}",
    ".figsm img,.figsm svg{max-width:100%;height:auto}",
    ".figsm svg{max-width:100%;height:auto}",
    "figure.fig{margin:8px 0}",
    ".qlist{counter-reset:q;list-style:none;padding-left:42px;margin:6px 0}",
    ".ql{position:relative;padding-left:62px;margin:5px 0}",
    ".ql .qn{position:absolute;left:0;top:0;text-decoration:underline;font-weight:600}",
    ".qlist>li{position:relative;counter-increment:q}",
    ".qlist>li::before{content:counter(q) \"-\";position:absolute;left:-26px;width:22px;text-align:right;text-decoration:underline;font-weight:600}"
  ].join("\n");
  document.head.appendChild(st);
}catch(e){}
if(typeof mdHtml==="function"){
  var _mdHtmlFig=mdHtml;
  mdHtml=function(md){
    var h=_mdHtmlFig.apply(this,arguments);
    try{
      var box=document.createElement("div");box.innerHTML=h;
      Array.prototype.forEach.call(box.querySelectorAll("figure"),function(f){
        var pv=f.previousElementSibling;
        if(!pv||pv.tagName!=="P"){f.parentNode.removeChild(f);return}
        /* le paragraphe qui annonce la figure ("ci-dessous") ne se sépare jamais d'elle */
        var par=f.parentNode;
        if(par&&par.className&&/figkeep/.test(par.className))return;
        try{
          var w=document.createElement("div");w.className="figkeep";
          pv.parentNode.insertBefore(w,pv);
          w.appendChild(pv);w.appendChild(f);
        }catch(e){}
      });
      h=box.innerHTML;
    }catch(e){}
    return h;
  };
}
if(typeof mdHtml==="function"){
  var _mdHtml=mdHtml;
  mdHtml=function(md){
    var h=_mdHtml.apply(this,arguments);
    try{
      h=String(h).replace(/(<h2[^>]*>[\s\S]*?<\/h2>\s*)(<p>[\s\S]*?<\/p>)/g,function(m,a,b){
        return a+'<div class="ctxbox">'+b+'</div>';
      }).replace(/<ol>/g,'<ul class="qlist">').replace(/<\/ol>/g,'</ul>');
      h=h.replace(/<p>(\d+(?:-\d+)*-)\s+/g,'<p class="ql"><span class="qn">$1</span>');
      h=h.replace(/(<h1[^>]*>[\s\S]*?<\/h1>\s*)<p>((?:(?!<\/p>)[\s\S])*?)<\/p>/g,function(m,a,txt){
        var plain=String(txt).replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim();
        if(/^(?:\d\s*(?:ère|eme|ème|er)?\s*)?(?:Bac|Tronc\s+Commun|1ère|2ème)/i.test(plain)&&/(·|\||-|Sciences|Physique|SVT|PC\b)/i.test(plain))return a;
        return m;
      });
    }catch(e){}
    return h;
  };
}

if(typeof figHtml==="function"){
  var _figHtml=figHtml;
  figHtml=function(s){
    var h=_figHtml.apply(this,arguments);
    try{
      if(/^<figure class="fig/.test(h))h=h.replace(/^<figure class="fig([^"]*)">/,'<figure class="fig$1"><div class="figsm">').replace(/<\/figure>$/,'</div></figure>');
    }catch(e){}
    return h;
  };
}

if(typeof docHtml==="function"){
  var _docHtml=docHtml;
  docHtml=function(d){
    var h=_docHtml.apply(this,arguments);
    try{
      h=String(h).replace(/<figure class="fig([^"]*)">([\s\S]*?)<\/figure>/g,function(m,cls,inner){
        return '<figure class="fig'+cls+'"><div class="figsm">'+inner+'</div></figure>';
      });
    }catch(e){}
    return h;
  };
}

if(typeof figMapPlaceholders==="function"){
  var _figMap=figMapPlaceholders;
  figMapPlaceholders=function(md){
    var t=_figMap.apply(this,arguments);
    try{
      t=String(t).replace(/<figure class="fig([^"]*)">([\s\S]*?)<\/figure>/g,function(m,cls,inner){
        return '<figure class="fig'+cls+'"><div class="figsm">'+inner+'</div></figure>';
      });
    }catch(e){}
    return t;
  };
}

/* ---------- 5c. taille des figures dans l'export PDF ---------- */
if(typeof svgToImg==="function"){
  var _svgToImg=svgToImg;
  svgToImg=async function(svg,sc0){
    var img=await _svgToImg(svg,sc0);
    try{
      var w=String((svg.style&&svg.style.width)||"").trim();
      if(!w)w=String(svg.getAttribute("data-w")||"").trim();
      if(w){
        img.style.width=w;
        img.style.maxWidth="100%";
        img.style.maxHeight="none";
        img.style.height="auto";
      }
    }catch(e){}
    return img;
  };
}

/* ---------- 5d. tenir sur une page quand le contenu le permet ---------- */
function egMeasureH(d){
  var host=document.createElement("div");
  host.style.cssText="position:absolute;left:-10000px;top:0;width:680px;background:#fff";
  var cl=document.createElement("div");
  cl.className="paper pk-"+(d.kind||"serie");
  try{cl.innerHTML=docHtml(d)}catch(e){host.remove();return 0}
  cl.removeAttribute("id");
  cl.style.cssText="width:680px;padding:0;border:0;box-shadow:none;border-radius:0;margin:0;background:#fff";
  host.appendChild(cl);document.body.appendChild(host);
  var H=cl.getBoundingClientRect().height;
  host.remove();
  return H||0;
}
/* ---------- 5e. cohérence des espèces chimiques (avertissement, jamais blocage) ---------- */
function egSpecies(){
  return {
    acide:[
      ["acide m\u00e9thano\u00efque","HCOOH"],["acide \u00e9thano\u00efque","CH3COOH"],
      ["acide ac\u00e9tique","CH3COOH"],["acide chlorhydrique","HCl"],
      ["acide sulfurique","H2SO4"],["acide nitrique","HNO3"],["acide lactique","C3H6O3"],
      ["acide benzo\u00efque","C6H5COOH"],["acide phosphorique","H3PO4"]
    ],
    base:[
      ["hydroxyde de sodium","NaOH"],["soude","NaOH"],["hydroxyde de potassium","KOH"],
      ["potasse","KOH"],["ammoniaque","NH3"],["ammoniac","NH3"]
    ]
  };
}
function egCoherence(md){
  var out=[];
  try{
    var t=String(md||"").replace(/[\u00a0\u202f]/g," ");
    /* les questions peuvent être écrites en ligne : on les sépare avant de lire */
    t=t.replace(/([^\n])[ \t]+(\d{1,2}-\d{1,2}(?:-\d{1,2})?-)[ \t]+(?=[A-Z\u00c0-\u00dd«"])/g,"$1\n$2 ");
    var D=egSpecies();
    var lines=t.split(/\r?\n/);
    /* énoncé + données : tout ce qui précède la première question numérotée */
    var stmt="",q=[],cur=null,i,ln;
    var isQ=/^\s*\d+-\d+/;
    for(i=0;i<lines.length;i++){
      ln=lines[i];
      if(isQ.test(ln)){ if(cur)q.push(cur); cur={lab:(ln.match(/^\s*(\d+-\d+(?:-\d+)*)/)||["",""])[1],txt:ln}; continue }
      if(cur)cur.txt+=" "+ln; else stmt+=" "+ln;
    }
    if(cur)q.push(cur);
    if(!q.length)return out;
    var named=function(txt){
      var f={acide:[],base:[]},k,j;
      for(k in D)for(j=0;j<D[k].length;j++){
        var re=new RegExp(D[k][j][0].replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"i");
        if(re.test(txt)&&f[k].indexOf(D[k][j][0])<0)f[k].push(D[k][j][0]);
      }
      return f;
    };
    var S=named(stmt);
    q.forEach(function(item){
      var F=named(item.txt);
      ["acide","base"].forEach(function(k){
        if(!F[k].length||!S[k].length)return;
        var bad=F[k].filter(function(x){return S[k].indexOf(x)<0});
        if(bad.length&&bad.length<F[k].length+1){
          out.push({k:"coherence",m:"Question "+item.lab+" : parle d'« "+bad[0]+" », alors que l'\u00e9nonc\u00e9 parle d'« "+S[k][0]+" »."});
        }
      });
    });
    /* 8. une question qui redemande une grandeur deja donnee — dans le MEME exercice seulement.
       Avant, les donnees etaient lues dans tout le document : un E = 10 V de l'exercice 2
       faisait signaler la question 1-4-1 de l'exercice 1, qui doit justement lire E sur la
       courbe. Une vraie contradiction (valeur donnee dans l'enonce de l'exercice, puis
       redemandee) continue d'etre signalee. */
    var reG=/([A-Za-z][A-Za-z0-9]*(?:_\{[^}]{1,14}\}|_[A-Za-z0-9]{1,6})?)\s*=\s*(-?[0-9][0-9.,]*(?:\s*[×xX*]\s*10\s*\^?\s*\{?\s*-?\d+\s*\}?)?(?:\s*\^\s*\{?\s*-?\d+\s*\}?)?)/g;
    var reVerb=/(calculer|d[ée]terminer|donner|trouver|d[ée]duire)/i;
    var blocks=t.split(/\n(?=\s*#{0,4}\s*Exercice\s*\d)/i);
    blocks.forEach(function(blk){
      var blines=String(blk).split(/\r?\n/),bq=[],bstmt="",bcur=null,b;
      for(b=0;b<blines.length;b++){
        var bl2=blines[b];
        if(/^\s*\d+-\d+/.test(bl2)){ if(bcur)bq.push(bcur); bcur={lab:(bl2.match(/^\s*(\d+-\d+(?:-\d+)*)/)||["",""])[1],txt:bl2}; continue }
        if(bcur)bcur.txt+=" "+bl2; else bstmt+=" "+bl2;
      }
      if(bcur)bq.push(bcur);
      if(!bq.length)return;
      var given=[],seenG={},mG;
      while((mG=reG.exec(bstmt))){
        var sym=String(mG[1]).replace(/[{}]/g,""),val=String(mG[2]).replace(/\s+/g,"");
        if(seenG[sym.toLowerCase()])continue;
        seenG[sym.toLowerCase()]=1;given.push([sym,val]);
      }
      if(!given.length)return;
      bq.forEach(function(item){
        if(!reVerb.test(item.txt))return;
        if(/exprimer|expression|en fonction de|montrer que|v[ée]rifier que|justifier/i.test(item.txt))return;
        for(var g2=0;g2<given.length;g2++){
          var sy=given[g2][0],vl=given[g2][1];
          var esc=sy.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
          var reS=new RegExp("(^|[^A-Za-z0-9_])"+esc+"(?![A-Za-z0-9_])","i");
          var reEq=new RegExp("(^|[^A-Za-z0-9_])"+esc+"\\s*=","i");
          if(reS.test(item.txt)&&!reEq.test(item.txt)){
            out.push({k:"coherence",m:"Question "+item.lab+" : demande de calculer « "+sy+" », alors que « "+sy+" = "+vl+" » est déjà donné dans les données."});
            break;
          }
        }
      });
    });
  }catch(e){}
  return out;
}
window.__egCoherence=egCoherence;
/* ---------- 5f. chaîne d'import PDF : reproductibilité et diagnostic ---------- */
/* (a) pdf.js servi depuis l'application, plus depuis un CDN : l'import doit marcher hors ligne */
if(typeof needJs==="function"){
  var _needJs=needJs;
  needJs=function(src,g){
    try{
      if(/pdf\.js/i.test(String(src))){
        var loc=String(src).replace(/^https?:\/\/[^/]+\/ajax\/libs\/pdf\.js\/[^/]+\//,"pdfjs/");
        if(loc!==String(src))src=loc;
      }
    }catch(e){}
    return _needJs.call(this,src,g).then(function(v){
      try{
        if(window.pdfjsLib){
          try{
            if(!window.pdfjsLib.GlobalWorkerOptions.workerSrc||/^https?:/.test(window.pdfjsLib.GlobalWorkerOptions.workerSrc))
              window.pdfjsLib.GlobalWorkerOptions.workerSrc="pdfjs/pdf.worker.min.js";
            window.pdfjsLib.GlobalWorkerOptions.standardFontDataUrl="pdfjs/standard_fonts/";
            window.pdfjsLib.GlobalWorkerOptions.cMapUrl="pdfjs/cmaps/";
            window.pdfjsLib.GlobalWorkerOptions.cMapPacked=true;
          }catch(e){}
        }
        if(window.pdfjsLib&&!window.pdfjsLib.__egPageTrack){
          window.pdfjsLib.__egPageTrack=1;
          var _getDoc=window.pdfjsLib.getDocument.bind(window.pdfjsLib);
          window.pdfjsLib.getDocument=function(){
            var pr=_getDoc.apply(null,arguments);
            try{
              pr.then(function(doc){
                var _gp=doc.getPage.bind(doc);
                doc.getPage=function(n){window.__egPdfPage=n;return _gp(n)};
              });
            }catch(e){}
            return pr;
          };
        }
      }catch(e){}
      return v;
    });
  };
}
/* (b) import reproductible : température 0, un seul modèle, placeholders contrôlés */
window.__egImport=0;window.__egImportModel=null;window.__egImportModels=[];window.__egImportText="";
window.__egImportLog=[];window.__egPlaceholderMiss=[];
function egProbe(t){
  var s=String(t||"").replace(/\s+/g," ").trim();
  if(s.length<40)return null;
  var cut=s.slice(0,Math.min(80,s.length));
  return cut.replace(/["\\]/g,"").slice(0,60);
}
function egTokens(t){
  var out=[],re=/\u27E6(eq\d+|fig\d+)/g,m;
  while((m=re.exec(String(t||""))))out.push(m[1]);
  return out.filter(function(v,i,a){return a.indexOf(v)===i});
}
window.__egTokens=egTokens;
if(typeof httpPost==="function"){
  var _httpPost=httpPost;
  httpPost=function(url,headers,body){
    var isImport=false;
    try{
      var probe=egProbe(window.__egImportText);
      if(probe&&body){
        var ser="";
        try{ser=JSON.stringify(body)}catch(e){ser=""}
        if(ser&&ser.replace(/\\"/g,'"').indexOf(probe)>=0)isImport=true;
      }
    }catch(e){}
    if(isImport){
      try{
        if(body&&typeof body==="object"){
          if(Object.prototype.hasOwnProperty.call(body,"temperature"))body.temperature=0;
          if(body.generationConfig&&Object.prototype.hasOwnProperty.call(body.generationConfig,"temperature"))body.generationConfig.temperature=0;
          var mdl=(body.model&&String(body.model))||null;
          if(!mdl){var m=/models\/([^:\/]+)/.exec(String(url||""));if(m)mdl=decodeURIComponent(m[1])}
          if(mdl){
            if(window.__egImportModels.indexOf(mdl)<0)window.__egImportModels.push(mdl);
            if(!window.__egImportModel)window.__egImportModel=mdl;
          }
          window.__egImportLog.push({model:mdl||"",temperature:body.temperature,
            genTemp:(body.generationConfig||{}).temperature});
        }
      }catch(e){}
    }
    var pr=_httpPost.apply(this,arguments);
    if(isImport&&pr&&typeof pr.then==="function"){
      try{
        pr.then(function(res){
          try{
            var txt=typeof res==="string"?res:JSON.stringify(res);
            var miss=egTokens(window.__egImportText).filter(function(t){
              return txt.indexOf("\u27E6"+t)<0;
            });
            if(miss.length){
              window.__egPlaceholderMiss=miss;
              try{if(typeof toast==="function")toast("Import : "+miss.length+" repère(s) de figure perdus par le modèle. Vérifiez le document avant d'exporter.")}catch(e){}
            }
          }catch(e){}
        });
      }catch(e){}
    }
    return pr;
  };
}
/* (c) un seuil de détection qui rate laisse une trace exploitable : page + valeur mesurée */
window.__egEqMiss=[];
try{
  if(!window.EQERR)window.EQERR=[];
}catch(e){}
/* ---------- 5g. figures du PDF source : régions découpées, jamais redessinées ---------- */
/* Les lignes de texte sont connues par la couche texte : on les masque, et tout ce qui reste
   d'encre par bandes est une figure. Le classement ne dépend donc pas d'un seuil de hauteur. */
function egFigLines(tc){
  var lines=[];
  for(var i=0;i<tc.items.length;i++){
    var it=tc.items[i];
    if(it.str===undefined||String(it.str).trim()==="")continue;
    var x=it.transform[4],y=it.transform[5],hh=it.height||10,ln=null,bd=1e9;
    var tol=Math.max(3,0.8*Math.max(hh,10));
    for(var j=0;j<lines.length;j++){var d=Math.abs(lines[j].y-y);if(d<=tol&&d<bd){bd=d;ln=lines[j]}}
    if(!ln){ln={y:y,items:[]};lines.push(ln)}
    ln.items.push({s:it.str,x:x,y:y,w:it.width||0,h:hh});
  }
  for(var k=0;k<lines.length;k++){
    var L=lines[k],bm=L.items[0];
    for(var q=0;q<L.items.length;q++){if((L.items[q].w||0)>(bm.w||0))bm=L.items[q]}
    L.y=bm.y;L.x0=1e9;L.x1=-1e9;
    for(var q2=0;q2<L.items.length;q2++){var a=L.items[q2];if(a.x<L.x0)L.x0=a.x;if(a.x+a.w>L.x1)L.x1=a.x+a.w}
  }
  lines.sort(function(a,b){return b.y-a.y});
  return lines;
}
function egFigPageRegions(ctx,cv,vp,lines,medFs,pg){
  var out=[];
  try{
    var W=cv.width,H=cv.height,sc=vp.scale||1;
    var img=ctx.getImageData(0,0,W,H).data;
    /* lignes de texte → intervalles de lignes de pixels à masquer */
    var mask=new Uint8Array(H),lh=Math.max(6,Math.round(1.15*medFs*sc));
    for(var i=0;i<lines.length;i++){
      var L=lines[i];
      var yb=cv.height-L.y*sc;                 /* baseline en px (y pdf vers le haut) */
      var t=Math.max(0,Math.round(yb-0.92*lh)),b2=Math.min(H-1,Math.round(yb+0.30*lh));
      for(var y=t;y<=b2;y++)mask[y]=1;
    }
    var rn=new Uint8Array(H),rx0=new Int32Array(H),rx1=new Int32Array(H),rbl=new Uint8Array(H);
    for(var y3=0;y3<H;y3++){
      if(mask[y3]){rn[y3]=0;continue}
      var n=0,x0=-1,x1=-1,bl=0,base=y3*W;
      var xl=Math.round(0.012*W),xr=Math.round(0.988*W);   /* les filets de bordure ne tiennent pas une bande en vie */
      for(var x=xl;x<xr;x+=2){
        var k4=(base+x)*4;
        if(img[k4]<200||img[k4+1]<200||img[k4+2]<200){
          n++;if(x0<0)x0=x;x1=x;
          if(img[k4+2]>img[k4]+60&&img[k4+2]>img[k4+1]+60)bl++;   /* bleu saturé : filigrane */
        }
      }
      rn[y3]=n;rx0[y3]=x0;rx1[y3]=x1;rbl[y3]=bl;
    }
    var gap=Math.max(3,Math.round(0.22*medFs*sc));
    var bands=[],yy=0;
    while(yy<H){
      while(yy<H&&rn[yy]<2)yy++;
      if(yy>=H)break;
      var s0=yy,last=yy,blank=0;yy++;
      while(yy<H){
        if(rn[yy]>=2){last=yy;blank=0;yy++}
        else{blank++;if(blank>gap)break;yy++}
      }
      var bx0=W,bx1=-1;
      for(var y4=s0;y4<=last;y4++){if(rn[y4]>=2){if(rx0[y4]>=0&&rx0[y4]<bx0)bx0=rx0[y4];if(rx1[y4]>bx1)bx1=rx1[y4]}}
      if(bx1>bx0)bands.push({s:s0,e:last,x0:bx0,x1:bx1});
    }
    try{window.__egLastRn=Array.prototype.slice.call(rn,-70);window.__egLastH=H;window.__egLastBands=bands.map(function(b){return [b.s,b.e]})}catch(e){}
    var pad=4;
    for(var m=0;m<bands.length;m++){
      var r=bands[m],rw=r.x1-r.x0;
      /* recadrage : on s'arrête à la dernière ligne pleine largeur (bordure du cadre),
         pour ne pas embarquer un filigrane posé sous la figure */
      /* on retire les lignes du bas dominées par du texte bleu (filigrane) */
      while(r.e>r.s&&rbl[r.e]>0&&rbl[r.e]*2>=rn[r.e])r.e--;
      var cut=r.e,lowLim=r.s+Math.floor((r.e-r.s)*0.45);
      for(var yt=r.e-3;yt>lowLim;yt--){
        if(rn[yt]<2&&rn[yt+1]<2&&rn[yt+2]<2&&rn[yt+3]<2){cut=yt+1;break}
      }
      r.e=cut;
      var rh=r.e-r.s+1;
      if(rh<2.2*medFs*sc)continue;             /* moins de deux lignes : résidu, pas une figure */
      if(rw<0.12*W)continue;
      if(rh>0.9*H)continue;
      var px0=Math.max(0,r.x0-pad),py0=Math.max(0,r.s-pad);
      var pw=Math.min(W-px0,rw+2*pad),ph=Math.min(H-py0,rh+pad);
      if(pw<40||ph<40)continue;
      out.push({px:[px0,py0,pw,ph],x:px0/sc,w:pw/sc,h:ph/sc,b:0,fs:medFs,ch:ph,fig:1,
                pg:pg,vph:H,vpw:W,sc:sc,top:py0,bot:py0+ph,
                topPt:(H-py0)/sc,botPt:(H-(py0+ph))/sc});
    }
  }catch(e){}
  return out;
}
window.__egFigPageRegions=egFigPageRegions;
/* 5j. un item dont la couche texte est abîmée est découpé tel qu'il est imprimé.
   Test de chaîne, pas de jugement visuel : glyphe privé, caret, exposant manquant, parenthèse ouverte. */
window.__egItemStats={cropped:0,kept:0,items:[]};
function egItemDamage(t){
  var s=String(t||"").replace(/^\s*\d+(?:-\d+){1,2}-?\s*/,"");   /* le numéro de question n'est pas un défaut */
  /* un opérateur en zone privée (moins, plus, égal) est un trou certain ;
     une lettre grecque en zone privée (τ, K) s'affiche correctement et ne justifie pas une découpe */
  if(/[\uF020-\uF03F]/.test(s))return "opérateur en zone privée";
  if(/[\uE000-\uF8FF]/.test(s)&&(/\^/.test(s)||/[=]/.test(s)))return "glyphe privé dans une formule";
  if(/\^/.test(s))return "caret";
  if(/\d\s*-\s*[A-Za-z]/.test(s))return "exposant manquant";
  var o=(s.match(/\(/g)||[]).length,c=(s.match(/\)/g)||[]).length;
  if(o!==c)return "parenthèse non fermée";
  return null;
}
function egItemBands(lines){
  var join=function(L){var t="";for(var j=0;j<L.items.length;j++)t+=(j?" ":"")+L.items[j].s;return t.trim()};
  var isQ=function(t){return /^\s*\d+(?:-\d+){1,2}-/.test(t)};
  var frag=function(t){t=String(t||"").trim();return !!t&&t.length<=48&&t.split(/\s+/).length<=6};
  var out=[];
  for(var i=0;i<lines.length;i++){
    var t=join(lines[i]);
    if(!isQ(t))continue;
    /* la bande imprimée d'un item : sa ligne, plus les fragments abîmés juste au-dessus
       (numérateur d'une formule coupée). Les fragments du dessous vont à la question suivante. */
    var floor=out.length?out[out.length-1].end:-1;
    var start=i;
    while(start-1>floor){
      var up=join(lines[start-1]);
      if(!up||isQ(up)||!frag(up)||!egItemDamage(up))break;
      start--;
    }
    var end=i;
    /* si l'item est abîmé, le dénominateur imprimé juste en dessous fait partie de sa bande */
    var dmgSelf=egItemDamage(join(lines[i]));
    if(dmgSelf){
      while(end+1<lines.length){
        var dn=join(lines[end+1]);
        if(!dn||isQ(dn)||!frag(dn))break;
        end++;
      }
    }
    var band="",bad=null;
    for(var k=start;k<=end;k++){
      var tk=join(lines[k]);band+=" "+tk;
      if(!bad)bad=egItemDamage(tk);
    }
    if(!bad)continue;
    /* une formule cassée s'étale sur plusieurs lignes : un item d'une seule ligne
       dont le texte se recompose n'est pas découpé (le signe en zone privée s'affiche) */
    if(end<=start)continue;
    out.push({start:start,end:end,q:i,txt:t.slice(0,60),why:bad});
    i=end;
  }
  return out;
}
window.__egItemBands=egItemBands;
window.__egItemDamage=egItemDamage;

window.__egFigLines=egFigLines;
window.__egFigLog=[];window.__egVer="v9-margin";
/* balayage complet : un rendu par page, indépendant de la boucle de l'application */
async function egFigScanDoc(buf){
  var res={pages:[],crops:[]};
  try{
    if(!window.pdfjsLib)return res;
    var doc=await window.pdfjsLib.getDocument({data:buf}).promise;
    for(var p=1;p<=doc.numPages;p++){
      var page=await doc.getPage(p);
      var tc=await page.getTextContent();
      var lines=egFigLines(tc);
      var hs=[];for(var i=0;i<lines.length;i++)for(var j=0;j<lines[i].items.length;j++){var hh=lines[i].items[j].h;if(hh>0)hs.push(hh)}
      hs.sort(function(a,b){return a-b});
      var medFs=hs.length?hs[Math.floor(hs.length/2)]:10;
      var S=2.8,vp=page.getViewport({scale:S});
      var cv=document.createElement("canvas");cv.width=Math.round(vp.width);cv.height=Math.round(vp.height);
      var ctx=cv.getContext("2d",{willReadFrequently:true});
      ctx.fillStyle="#fff";ctx.fillRect(0,0,cv.width,cv.height);
      try{await page.render({canvasContext:ctx,viewport:vp}).promise}catch(re){window.__egFigLog.push({page:p,regions:0,err:String(re&&re.message||re)});continue}
      var regs=egFigPageRegions(ctx,cv,vp,lines,medFs,p);
      /* description : les mots réellement présents dans le rectangle */
      for(var k=0;k<regs.length;k++){
        var c=regs[k],seen={},words=[];
        for(var q=0;q<lines.length;q++){
          var L=lines[q];
          if(L.y>c.topPt||L.y<c.botPt)continue;
          for(var q2=0;q2<L.items.length;q2++){
            var it2=L.items[q2],ix=it2.x;
            if(ix<c.x-2||ix>c.x+c.w+2)continue;
            var w=String(it2.s).trim();
            if(!w||seen[w])continue;seen[w]=1;words.push(w);
            if(words.join(" ").length>110)break;
          }
        }
        c.above=null;
        var _lastLong=null,_lastAny=null;
        for(var q3=0;q3<lines.length;q3++){
          var Lb=lines[q3];
          if(Lb.y<c.topPt)continue;
          _lastAny=q3;
          var lenb=0;for(var q5=0;q5<Lb.items.length;q5++)lenb+=String(Lb.items[q5].s).length;
          /* on préfère la dernière phrase au-dessus, pas une étiquette (1)(2) posée dans la figure */
          if(lenb>=20)_lastLong=q3;
        }
        c.above=(_lastLong!=null?_lastLong:_lastAny);
        var d=words.join(" ").slice(0,140);
        if(d.length<15&&c.above!=null){
          var La=lines[c.above],sa="";
          for(var q4=0;q4<La.items.length;q4++)sa+=La.items[q4].s;
          d=sa.replace(/\s+/g," ").trim().slice(0,110);
        }
        c.desc=d;
        /* image de la région, à la résolution du rendu (2,8 x 72 = 202 dpi) */
        try{
          var c3=document.createElement("canvas");c3.width=Math.round(c.px[2]);c3.height=Math.round(c.px[3]);
          c3.getContext("2d").drawImage(cv,c.px[0],c.px[1],c3.width,c3.height,0,0,c3.width,c3.height);
          c.u=c3.toDataURL("image/png");
          c.ar=c3.width/c3.height;
        }catch(e){}
      }
      /* items abîmés : découpe de la bande imprimée, question comprise */
      var items=[];
      try{
        var bands=egItemBands(lines);
        for(var bi=0;bi<bands.length;bi++){
          var B=bands[bi],LS=lines[B.start],LE=lines[B.end];
          var fs1=LS.items[0].h||medFs,fs2=LE.items[0].h||medFs;
          /* le numérateur d'une fraction posée monte au-dessus de la ligne : on ouvre large en haut
             (1,2 fois le corps au-dessus du sommet du texte), le blanc ne se voit pas, un exposant coupé oui */
          var topPt=LS.y+2.15*fs1, botPt=LE.y-0.35*fs2;
          /* bord : l'étendue du texte de la bande, pas la colonne entière (filets et blanc dehors) */
          var xL=1e9,xR=0;
          for(var kk=B.start;kk<=B.end;kk++)for(var jj=0;jj<lines[kk].items.length;jj++){
            var it3=lines[kk].items[jj],xx=it3.x,xw=it3.width||0;
            if(xx<xL)xL=xx;
            if(xx+xw>xR)xR=xx+xw;
          }
          xR=Math.min(xR+4,vp.viewBox[2]-14);xL=Math.max(0,xL-1);   /* 1 pt : le filet de colonne reste dehors */
          var p0=vp.convertToViewportPoint(Math.max(0,xL),topPt),p1=vp.convertToViewportPoint(xR,botPt);
          var ix0=Math.max(0,Math.round(Math.min(p0[0],p1[0]))),iy0=Math.max(0,Math.round(Math.min(p0[1],p1[1])));
          var ix1=Math.min(cv.width,Math.round(Math.max(p0[0],p1[0]))),iy1=Math.min(cv.height,Math.round(Math.max(p0[1],p1[1])));
          if(ix1-ix0<40||iy1-iy0<14)continue;
          var c5=document.createElement("canvas");c5.width=ix1-ix0;c5.height=iy1-iy0;
          c5.getContext("2d").drawImage(cv,ix0,iy0,c5.width,c5.height,0,0,c5.width,c5.height);
          items.push({u:c5.toDataURL("image/png"),h:c5.height/(vp.scale||2.8),b:0,fs:medFs,
                      ar:c5.width/c5.height,fx:1,pg:p,start:B.start,end:B.end,q:B.q,txt:B.txt,why:B.why,
                      ix:[ix0,iy0,ix1,iy1],dpi:Math.round((vp.scale||2.8)*72)});
        }
      }catch(e){}
      /* la bande est agrandie sur la diapo : on la redécoupe d'un rendu plus fin (403 dpi)
         pour qu'elle reste nette à la taille du texte de la diapo */
      if(items.length){
        try{
          var S2=5.6,vp2=page.getViewport({scale:S2});
          var cv2=document.createElement("canvas");cv2.width=Math.round(vp2.width);cv2.height=Math.round(vp2.height);
          var ctx2=cv2.getContext("2d",{willReadFrequently:true});
          ctx2.fillStyle="#fff";ctx2.fillRect(0,0,cv2.width,cv2.height);
          await page.render({canvasContext:ctx2,viewport:vp2}).promise;
          var kr=S2/S;
          for(var qi=0;qi<items.length;qi++){
            var I2=items[qi];if(!I2.ix)continue;
            var a0=Math.round(I2.ix[0]*kr),b0=Math.round(I2.ix[1]*kr),a1=Math.round(I2.ix[2]*kr),b1=Math.round(I2.ix[3]*kr);
            if(a1-a0<20||b1-b0<10)continue;
            var c6=document.createElement("canvas");c6.width=a1-a0;c6.height=b1-b0;
            c6.getContext("2d").drawImage(cv2,a0,b0,c6.width,c6.height,0,0,c6.width,c6.height);
            I2.u=c6.toDataURL("image/png");I2.ar=c6.width/c6.height;I2.dpi=Math.round(S2*72);
          }
        }catch(e){}
      }
      res.pages.push({page:p,lines:lines,regions:regs,items:items});
      window.__egFigLog.push({page:p,regions:regs.length,
        sizes:regs.map(function(x){return [Math.round(x.w),Math.round(x.h)]})});
    }
  }catch(e){window.__egFigLog.push({page:0,regions:0,err:String(e&&e.message||e)})}
  return res;
}
/* 5h. après l'extraction : description de chaque figure + PDF scanné signalé */
function egFigDesc(buf,crops){
  return (async function(){
    try{
      if(!window.pdfjsLib)return;
      var doc=await window.pdfjsLib.getDocument({data:buf}).promise;
      for(var i=0;i<crops.length;i++){
        var c=crops[i];if(!c||!c.fig)continue;
        var d="";
        try{
          var pg=await doc.getPage(c.pg||1);var tc=await pg.getTextContent();
          var sc=c.sc||2.6,vh=c.vph||0;
          var x0=c.px[0]/sc,y1=(vh-c.px[1])/sc,y0=(vh-(c.px[1]+c.px[3]))/sc,x1=(c.px[0]+c.px[2])/sc;
          var seen={},words=[];
          for(var k=0;k<tc.items.length;k++){
            var it=tc.items[k];if(!it.str||!it.str.trim())continue;
            var ix=it.transform[4],iy=it.transform[5];
            if(ix<x0-2||ix>x1+2||iy<y0-2||iy>y1+2)continue;
            var w=it.str.trim();if(!w||seen[w])continue;seen[w]=1;words.push(w);
            if(words.join(" ").length>110)break;
          }
          d=words.join(" ");
        }catch(e){}
        c.desc=d.slice(0,140);
      }
    }catch(e){}
  })();
}
if(typeof pdfTextCrops==="function"){
  var _ptc=pdfTextCrops;
  pdfTextCrops=async function(buf){
    var myBuf=(buf&&typeof buf.slice==="function")?buf.slice(0):buf;   /* pdf.js détache le tampon */
    var r=await _ptc.apply(this,arguments);
    try{
      var txt=String((r&&r.text)||"");
      if(!r.crops)r.crops=[];
      var scan=null;
      try{scan=await egFigScanDoc(myBuf)}catch(e){}
      var orphan=0;
      /* items abîmés : la bande imprimée remplace le texte */
      if(scan&&scan.pages){
        /* les décalages de lignes changent à chaque remplacement : on les recalcule avant chaque item */
        var offs=[];
        var mkOffs=function(){offs=[0];var cc=0;while(true){var nl=txt.indexOf("\n",cc);if(nl<0)break;offs.push(nl+1);cc=nl+1}};
        mkOffs();
        var lineAt=function(k){var st=offs[k]||0,en=(k+1<offs.length)?offs[k+1]-1:txt.length;return {st:st,en:en,t:txt.slice(st,en)}}
        var used=0;
        for(var pi=0;pi<scan.pages.length;pi++){
          var its=scan.pages[pi].items||[];
          for(var ii=0;ii<its.length;ii++){
            mkOffs();
            var I=its[ii],QL=scan.pages[pi].lines[I.q];
            var qstr="";for(var qj=0;qj<QL.items.length;qj++)qstr+=QL.items[qj].s;
            var qtok=(qstr.trim().match(/^\d+(?:-\d+){1,2}-/)||[""])[0];
            if(!qtok){window.__egItemStats.items.push({page:I.pg,placed:0,why:I.why});continue}
            var hit=-1;
            for(var li=used;li<offs.length;li++){
              if(lineAt(li).t.trim().indexOf(qtok)===0){hit=li;break}
            }
            if(hit<0){window.__egItemStats.items.push({page:I.pg,placed:0,why:I.why});continue}
            /* la bande commence à la première ligne découpée (numérateur compris) et s'arrête
               juste avant la question suivante : aucune question ne peut disparaître */
            var hitStart=Math.max(0,hit-(I.q-I.start));
            var A2=lineAt(hitStart),endSt=txt.length;
            for(var lj=hit+1;lj<offs.length;lj++){
              if(/^\s*\d+(?:-\d+){1,2}-/.test(lineAt(lj).t)){endSt=lineAt(lj).st;break}
            }
            var nI=r.crops.length;
            r.crops.push({u:I.u,h:I.h,b:0,fs:I.fs,ar:I.ar,desc:"énoncé imprimé",pg:I.pg,fig:1,fx:1,dpi:I.dpi});
            txt=txt.slice(0,A2.st)+"\u27E6eq"+nI+"\u27E7\u27E6fig"+nI+":énoncé imprimé du document\u27E7\n"+txt.slice(endSt);
            used=hit+1;
            window.__egItemStats.cropped++;
            window.__egItemStats.items.push({page:I.pg,placed:1,why:I.why,txt:I.txt});
          }
        }
      }
      if(scan&&scan.pages){
        for(var p=0;p<scan.pages.length;p++){
          var pgd=scan.pages[p];
          for(var k=0;k<pgd.regions.length;k++){
            var reg=pgd.regions[k];
            var n=r.crops.length;
            r.crops.push({u:reg.u,h:reg.h,b:0,fs:reg.fs,ar:reg.ar,desc:reg.desc,pg:reg.pg,fig:1,dpi:Math.round(reg.px[3]/reg.h*72)});
            var d=String(reg.desc||"").replace(/[\u27E6\u27E7\[\]\r\n]+/g," ").replace(/\s+/g," ").trim();
            if(!d)d="figure page "+reg.pg;
            var ins="\u27E6eq"+n+"\u27E7\u27E6fig"+n+":"+d+"\u27E7";
            var at=-1;
            if(reg.above!=null&&pgd.lines[reg.above]){
              var L=pgd.lines[reg.above],str="";
              for(var q=0;q<L.items.length;q++)str+=L.items[q].s;
              str=str.trim();
              var probe=str.slice(0,24);
              if(probe){
                var f=txt.indexOf(probe);
                if(f>=0){var nl=txt.indexOf("\n",f);at=(nl>=0?nl:txt.length)}
              }
            }
            if(at>=0){txt=txt.slice(0,at)+ins+txt.slice(at)}
            else{txt+="\n"+ins;orphan++}
          }
        }
      }
      if(orphan)window.__egFigLog.push({page:0,orphan:orphan});
      var letters=txt.replace(/[^0-9A-Za-z\u00C0-\u024F]/g,"").length;
      if(r&&r.pages>0&&letters<40){
        window.__egScanPdf=1;
        var hasKey=false;
        try{hasKey=!!(typeof gemCfg==="function"&&gemCfg()&&gemCfg().key)}catch(e){}
        /* aucune couche texte utilisable : le dire dans les deux cas, avec la marche à suivre.
           avec une clé, la reconnaissance d'image est tentée juste après ; sans clé, il n'y a rien à tenter. */
        try{
          if(hasKey)alert("Ce PDF n'a pas de couche texte utilisable (scan, photocopie ou texte trop rare).\n\nLa reconnaissance d'image va être tentée ; vérifiez le texte obtenu avant de l'importer. Si le résultat est vide, importez un PDF d'origine dont le texte se sélectionne, ou collez l'énoncé à la main dans la zone d'import.");
          else alert("Ce PDF n'a pas de couche texte utilisable (scan, photocopie ou texte trop rare).\nSans clé d'IA, l'import ne peut pas en extraire le texte.\n\nCe qu'il faut faire : importez un PDF d'origine dont le texte se sélectionne, collez l'énoncé à la main dans la zone d'import, ou passez le scan par une reconnaissance de caractères avant de l'importer.");
        }catch(e){}
      }
      r.text=txt;
      try{window.__egItemStats.kept=String(txt).split(/\n/).filter(function(l){return /^\s*\d+(?:-\d+){1,2}-/.test(l)}).length}catch(e){}
      try{window.__egImportText=txt;window.__egImport=1;window.__egImportModel=null;window.__egImportModels=[];window.__egPlaceholderMiss=[]}catch(e){}
    }catch(e){}
    return r;
  };
}
/* la description ⟦figN:...⟧ est lue par le modèle, jamais imprimée */
if(typeof inl==="function"){
  var _inl=inl;
  inl=function(s){
    s=String(s).replace(/\u27E6fig\d+:[^\u27E7]*\u27E7/g,"");
    return _inl.call(this,s);
  };
}

/* ---------- 4. seuils de détection : chaque rate laisse une trace mesurable ---------- */
window.__egEqMiss=[];
window.__egEqLog=[];
if(typeof pdfEqScanLine==="function"){
  var _eqMiss=pdfEqScanLine;
  pdfEqScanLine=function(ctx,cv,vp,ln,S){
    var cuts=_eqMiss.apply(this,arguments)||[];
    try{
      var page=(window.__egPdfPage||0);
      var items=(ln&&ln.items)||[];
      var fs=0;for(var i=0;i<items.length;i++){var hh=items[i].h||0;if(hh>fs)fs=hh}
      if(!cuts.length){
        if(S&&fs>0&&fs<0.72*S){
          var rec={page:page,y:Math.round(ln.y),mesure:Math.round(fs*100)/100,
                   seuil:Math.round(0.72*S*100)/100,regle:"taille de police < 0,72 x mediane"};
          window.__egEqMiss.push(rec);
          try{EQERR.push("eqmiss p"+page+" y="+rec.y+" fs="+rec.mesure+" seuil="+rec.seuil)}catch(e){}
        }
      }
      window.__egEqLog.push([page,Math.round(ln.y),cuts.length,Math.round(fs*100)/100]);
    }catch(e){}
    return cuts;
  };
}

/* ---------- 6. remplissage des pages : la coupure suit le texte, pas les blocs ---------- */
async function egDocPdfBlob(d,frame,imgs){await ensureKatex();await document.fonts.ready;await needJs("jspdf.umd.min.js","jspdf");await needJs("html2canvas.min.js","html2canvas");
const FR=(frame===false)?false:(!!frame||d.kind=="serie"||d.kind=="bacserie");
const host=document.createElement("div");host.style.cssText="position:absolute;left:-10000px;top:0;width:680px;background:#fff";
try{
const cl=document.createElement("div");cl.className="paper pk-"+d.kind;if(d.dl=="ar")cl.dir="rtl";cl.innerHTML=docHtml(d)
/* numeros de questions : le pseudo-element ::before n'est pas rendu par html2canvas ;
   on ecrit le numero en vrai texte pour le PDF, l'ecran garde son style. */
try{cl.classList.add("pdfmk");var st0=document.getElementById("pdfmk-css");if(!st0){st0=document.createElement("style");st0.id="pdfmk-css";document.head.appendChild(st0)}
st0.textContent=".pdfmk .qlist>li::before{content:none !important}.pdfmk .qlist>li>.qnpdf{position:absolute;left:-26px;width:22px;text-align:right;font-weight:600;color:inherit}";
cl.querySelectorAll(".qlist").forEach(function(q){Array.prototype.forEach.call(q.children,function(li,i){if(!li.tagName||li.tagName!=="LI")return;var sp=document.createElement("span");sp.className="qnpdf";sp.textContent=(i+1)+".";li.insertBefore(sp,li.firstChild)})})}catch(e){}
cl.removeAttribute("id");cl.style.cssText="width:680px;padding:0;border:0;box-shadow:none;border-radius:0;margin:0;background:#fff";
await figsToImgs(cl);cl.querySelectorAll(".figtog").forEach(e=>e.remove());
if(imgs)cl.querySelectorAll("p").forEach(pp=>{const m=pp.textContent.trim().match(/^\[XIMG (\d+)\]$/);if(m&&imgs[+m[1]]){const im=document.createElement("img");im.src=imgs[+m[1]];im.style.cssText="width:100%;display:block;margin:8px 0;border:1px solid #e2e8f0";pp.replaceWith(im)}});
cl.querySelectorAll("table").forEach(x=>{x.style.display="table";x.style.width="100%"});host.appendChild(cl);document.body.appendChild(host);hlWords(cl);await kxToImgs(cl);
try{const AV=(cl.clientWidth||680)-28;for(const b of Array.from(cl.querySelectorAll(".fbox"))){const kx=b.querySelector(".katex")||b;const nat=Math.ceil(kx.getBoundingClientRect().width);if(nat<=AV-14||AV<80)continue;const W=2600;const wrap=document.createElement("div");wrap.style.cssText="position:fixed;left:-20000px;top:0;width:"+W+"px;background:#fff;padding:10px 14px;box-sizing:content-box;";const cp=b.cloneNode(true);cp.style.width=W+"px";cp.style.maxWidth="none";cp.style.overflow="visible";cp.style.margin="0";cp.style.background="transparent";cp.style.border="0";wrap.appendChild(cp);document.body.appendChild(wrap);const c2=await html2canvas(cp,{scale:2,backgroundColor:null,windowWidth:W+64});wrap.remove();let x0=c2.width,x1=-1,y0=c2.height,y1=-1;const px=c2.getContext("2d").getImageData(0,0,c2.width,c2.height).data;for(let y=0;y<c2.height;y++){for(let x=0;x<c2.width;x++){if(px[(y*c2.width+x)*4+3]>10){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}}if(x1<=x0||y1<=y0){continue}const cw=x1-x0+5,ch=y1-y0+5;const c3=document.createElement("canvas");c3.width=cw;c3.height=ch;c3.getContext("2d").drawImage(c2,-x0,-y0);const im=document.createElement("img");im.src=c3.toDataURL("image/png");im.style.cssText="display:block;margin:8px auto;width:"+Math.round((cw/2)*Math.min(1,(AV-30)/Math.max(1,nat)))+"px;height:auto";kx.replaceWith(im);}}catch(e){}
const SC=2,cv=await html2canvas(cl,{scale:SC,backgroundColor:"#ffffff",width:680,windowWidth:680});
const H=cl.getBoundingClientRect().height,top0=cl.getBoundingClientRect().top;
const tops=[];cl.querySelectorAll("h1,h2,h3,h4,p,li,tr,svg,.mthd").forEach(e=>{tops.push(e.getBoundingClientRect().top-top0)});
const heads=[];cl.querySelectorAll("h1,h2,h3,h4,.dhead").forEach(e=>heads.push(e.getBoundingClientRect().bottom-top0));
const r1=[];cl.querySelectorAll("tr").forEach(e=>{if(e.rowIndex==1)r1.push(e.getBoundingClientRect().top-top0)});
const noCut=[];cl.querySelectorAll("figure,img,.fbox").forEach(e=>{const r=e.getBoundingClientRect();noCut.push([r.top-top0,r.bottom-top0])});
const cand=tops.filter(t=>t>8&&!heads.some(b=>t-b>-2&&t-b<60)&&!r1.some(x=>Math.abs(x-t)<2)&&!noCut.some(r=>t>r[0]+1&&t<r[1]-1)).sort((a,b)=>a-b);

const lines=[];{const wk=document.createTreeWalker(cl,NodeFilter.SHOW_TEXT);let n;while(n=wk.nextNode()){if(!n.nodeValue.trim())continue;const rg=document.createRange();rg.selectNodeContents(n);for(const r of rg.getClientRects()){if(r.height>1){const q=r.height*0.3;lines.push([r.top-top0+q,r.bottom-top0-q,r.top-top0])}}}}
cl.querySelectorAll("tr,svg,img,.mthd,.mth,.katex").forEach(e=>{const r=e.getBoundingClientRect();lines.push([r.top-top0,r.bottom-top0])});
const fixEnd=(e,pos)=>{const e0=e;for(let k=0;k<400;k++){if(e0-e>90)break;let m=null;for(const L of lines){if(L[0]<e-0.5&&L[1]>e+0.5&&L[0]>pos+4){const T=L[2]!==undefined?L[2]:L[0];if(m===null||T<m)m=T}}if(m===null)break;e=m}
const hb=heads.filter(b=>b<=e+1&&e-b<60&&b>pos+20);if(hb.length){const hs=[];cl.querySelectorAll("h1,h2,h3,h4,.dhead").forEach(x=>{const r=x.getBoundingClientRect();if(Math.abs(r.bottom-top0-hb[hb.length-1])<1)hs.push(r.top-top0)});if(hs.length&&hs[0]>pos+20)e=hs[0]}
return e};
const jsPDF=window.jspdf.jsPDF,pdf=new jsPDF("p","mm","a4");
const MX=15,MY=15,CW=180,CH=267,pxPerMm=680/CW,pageCss=CH*pxPerMm;
const pages=[];let pos=0;
const listG=[];cl.querySelectorAll("ol").forEach(function(oe){const r=oe.getBoundingClientRect();const n=oe.querySelectorAll("li").length;if(n&&n<=6)listG.push([r.top-top0,r.bottom-top0])});
const lineTops=[];for(const L of lines){const t=(L[2]!==undefined?L[2]:L[0]);if(t>0)lineTops.push(t)}
lineTops.sort(function(a,b){return a-b});

while(pos<H-1){
 let lim=pos+pageCss,end=lim;
 if(H<=lim){end=H}
 else{
  /* on remplit la page : la coupure tombe sur la derniere ligne de texte qui tient,
     pas sur le dernier debut de bloc (c'est ce qui laissait un tiers de page vide) */
  let best=pos;
  for(let k=0;k<lineTops.length;k++){const t=lineTops[k];if(t>lim)break;if(t>pos+pageCss*0.55)best=t}
  if(best>pos+pageCss*0.55)end=best;
  /* une figure a cheval sur la coupure : elle passe entiere a la page suivante */
  const nc0=noCut.find(function(r){return end>r[0]+1&&end<r[1]-1});
  if(nc0&&nc0[0]-pos>pageCss*0.2)end=nc0[0]-1;
  const e2=fixEnd(end,pos);if(e2>pos+pageCss*0.3&&e2<end)end=e2;
  const lg=listG.find(function(r){return end>r[0]+1&&end<r[1]-1});if(lg&&lg[0]-pos>pageCss*0.1)end=lg[0]-1;
 }
 if(end<=pos)end=Math.min(H,pos+pageCss*0.5);
 pages.push([pos,end]);pos=end}
for(let n2=1;n2<pages.length;n2++){const st=pages[n2][0];let hit=null;for(const L2 of lines){if(L2[0]<st-0.5&&L2[1]>st+0.5){hit=(L2[2]!==undefined?L2[2]:L2[0]);break}}if(hit!==null&&hit>pages[n2-1][0]+20&&hit<pages[n2][1]){pages[n2-1][1]=hit;pages[n2][0]=hit}}
const RY=cv.height/H;
pages.forEach((p,n)=>{const y0=Math.round(p[0]*RY),hh=Math.max(1,Math.min(cv.height-y0,Math.round((p[1]-p[0])*RY)));
const c=document.createElement("canvas");c.width=cv.width;c.height=hh;const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,hh);g.drawImage(cv,0,y0,cv.width,hh,0,0,cv.width,hh);
if(n)pdf.addPage();pdf.addImage(c.toDataURL("image/jpeg",0.92),"JPEG",MX,MY,CW,hh/RY/pxPerMm);
if(FR){pdf.setDrawColor(0,0,0);pdf.setLineWidth(1.9);pdf.rect(7,7,196,283)}
pdf.setFontSize(8);pdf.setTextColor(120);pdf.text((n+1)+" / "+pages.length,105,294,{align:"center"})});

return pdf.output("blob")}finally{host.remove()}}
if(typeof docPdfBlob==="function"){
  var _docPdfBlob=docPdfBlob;
  docPdfBlob=async function(d,frame,imgs){
    try{
      var bl=await egDocPdfBlob(d,frame,imgs);
      if(bl&&bl.size)return bl;
    }catch(e){try{console.error("egDocPdfBlob",e&&e.message)}catch(e2){}}
    return _docPdfBlob.apply(this,arguments);
  };
}

/* ---------- 6. contrôle avant export ---------- */
if(typeof mdGuard==="function"){
  var _mdGuard=mdGuard;
  mdGuard=function(md,opt){
    var a=_mdGuard.apply(this,arguments)||[];
    if(!window.__mhchemOK)return a;
    a=a.filter(function(x){
      return !(x&&x.k==="latex"&&/: *\\(?:ce|pu)\b/.test(String(x.m||"")));
    });
    try{a=a.concat(egCoherence(md))}catch(e){}
    return a;
  };
}
if(typeof ui_guard==="function"){
  var _ui_guard=ui_guard;
  ui_guard=function(iss,onGo,onFix){
    var noKey=true;
    try{noKey=!(typeof gemCfg==="function"&&gemCfg()&&gemCfg().key)}catch(e){}
    var captured=null,ap=document.body.appendChild;
    if(noKey){document.body.appendChild=function(n){captured=n;return ap.apply(document.body,arguments)}}
    var r;
    try{r=_ui_guard.apply(this,arguments)}finally{if(noKey)document.body.appendChild=ap}
    if(noKey&&captured&&captured.querySelector){
      var fx=captured.querySelector('[data-x="2"]');
      if(fx&&fx.parentNode)fx.parentNode.removeChild(fx);
      var go=captured.querySelector('[data-x="1"]');
      if(go)go.textContent="Exporter";
      var p=captured.querySelector("p");
      if(p)p.textContent="Les points ci-dessous restent \u00e0 corriger. Vous pouvez modifier le document, ou exporter tel quel.";
    }
    return r;
  };
}
})();

/* ===== Bibliothèque : le bloc Documents au-dessus de la galerie de figures =====
   Les documents sont ce que le professeur ouvre ; la galerie est une réserve. On remonte
   le bloc Documents (titre + filtres + liste) avant la carte des figures, sans rien redessiner :
   même ordre interne, même espacement, mêmes cartes. */
(function(){
  function reorder(){
    try{
      const main=document.querySelector("main");
      if(!main)return;
      const kids=Array.prototype.slice.call(main.children);
      const h3=kids.filter(function(e){return e.tagName==="H3"&&/document/i.test(e.textContent||"")})[0];
      if(!h3)return;
      const figs=kids.filter(function(e){return e.classList&&e.classList.contains("card")})[0];
      if(!figs)return;
      const iH=kids.indexOf(h3), iF=kids.indexOf(figs);
      if(iH<iF)return;                     /* déjà dans l'ordre voulu */
      const block=kids.slice(iH);
      for(let i=0;i<block.length;i++)main.insertBefore(block[i],figs);
    }catch(e){}
  }
  let t=null;
  function schedule(){if(t)return;t=setTimeout(function(){t=null;reorder()},60)}
  function boot(){
    reorder();
    try{new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true})}catch(e){}
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);
  else setTimeout(boot,0);
})();

/* ===== export : écrire là où le fournisseur de fichiers peut servir le document =====
   L'application écrivait d'abord dans Documents. Le FileProvider de l'APK n'expose que cache et
   files : quand l'écriture dans Documents réussissait, le partage échouait sur un fichier que le
   fournisseur ne pouvait pas servir, et le message ne disait pas où. On écrit dans le cache, que
   le fournisseur sert, la copie dans Documents reste un extra qui ne conditionne pas le partage,
   et chaque étape porte son nom pour que le message dise où ça casse. */
(function(){
  const prev=window.dl;
  function dlB64(blob){return new Promise(function(res,rej){const r=new FileReader();
    r.onload=function(){res(String(r.result).split(",")[1]||"")};r.onerror=rej;r.readAsDataURL(blob)})}
  window.dl=async function(blob,name){
    if(typeof NAT!=="function"||!NAT()){return prev?prev(blob,name):undefined}
    const F=Capacitor.Plugins.Filesystem,S=Capacitor.Plugins.Share;
    let step="préparation",dir="CACHE",p=name,data="";
    try{
      step="lecture du fichier";
      data=await dlB64(blob);
      if(!data)throw new Error("fichier vide");
      try{await F.requestPermissions()}catch(e){}
      step="écriture (cache)";
      try{await F.writeFile({path:p,data:data,directory:"CACHE",recursive:true})}
      catch(eCache){
        step="écriture (documents)";
        dir="DOCUMENTS";p="EduGen AI/"+name;
        await F.writeFile({path:p,data:data,directory:dir,recursive:true});
      }
      step="uri";
      const u=await F.getUri({path:p,directory:dir});
      const uri=(u&&u.uri)||"";
      if(!uri)throw new Error("uri vide");
      step="partage";
      await S.share({title:name,url:uri});
      if(dir==="CACHE"){
        step="copie dans documents";
        try{await F.writeFile({path:"EduGen AI/"+name,data:data,directory:"DOCUMENTS",recursive:true})}catch(e){}
      }
      step="ok";
      toast(t("saved"));
    }catch(e){
      toast(t("save_err")+" ["+step+"] : "+String((e&&(e.message||e))||""));
    }
  };
})();

/* ===== banque de symboles : ce que le programme de 2BAC utilise vraiment =====
   Trois defauts distincts, un seul endroit pour les traiter :
   1. des grandeurs connues (B, U, t, R, r, Φ) n'etaient taguees que pour un autre niveau,
      donc le filtre par niveau les rendait "absentes" en 2BAC ;
   2. des symboles composes (U_c, f_c, P_c, P_BL, U_AM) doivent se lire comme la grandeur
      de base avec son indice, pas comme un identifiant inconnu ;
   3. quelques grandeurs manquaient vraiment (u, i instantanees, pi, pression).
   Rien n'est invente : chaque ligne porte son unite et son niveau. */
(function(){
  try{
    if(typeof EG_SYM==="undefined"||!EG_SYM||!EG_SYM.length)return;
    var NIV2={"B":"2BAC","\u03a6":"2BAC","U":"2BAC","t":"2BAC","R":"2BAC","r":"2BAC","I":"2BAC","E":"2BAC"};
    EG_SYM.forEach(function(r){
      if(!r)return;
      var add=NIV2[r[4]];
      if(!add)return;
      var n=String(r[0]||"").split(/\s+/).filter(Boolean);
      if(n.indexOf(add)<0){n.push(add);r[0]=n.join(" ")}
    });
    var has=function(row){
      return EG_SYM.some(function(r){return String(r[4])===String(row[4])&&String(r[3])===String(row[3])});
    };
    var addRow=function(row){if(!has(row))EG_SYM.unshift(row)};
    addRow(["2BAC","\u00c9lectricit\u00e9","2BAC \u2014 Dip\u00f4le RC : condensateur, r\u00e9ponse \u00e0 un \u00e9chelon de tension","tension instantan\u00e9e","u","volt","V","","",""]);
    addRow(["2BAC","\u00c9lectricit\u00e9","2BAC \u2014 Dip\u00f4le RC / RL","intensit\u00e9 instantan\u00e9e","i","amp\u00e8re","A","","",""]);
    addRow(["TC 1BAC 2BAC","Math\u00e9matiques","constante utilis\u00e9e dans les formules","nombre pi","\u03c0","sans unit\u00e9","\u2014","","",""]);
    addRow(["1AC TC 1BAC 2BAC","Mati\u00e8re","1AC \u2014 Pression et pression atmosph\u00e9rique","pression","P","pascal (hectopascal, bar)","Pa (hPa, bar)","","",""]);
    if(typeof EG_UNIT_IDX!=="undefined"&&EG_UNIT_IDX){
      /* l'index des unites est construit au chargement : on y ajoute les lignes nouvelles */
      try{
        if(typeof egSymUnitTokens==="function"){
          EG_SYM.slice(-4).forEach(function(r){
            (egSymUnitTokens(r[6])||[]).forEach(function(t){
              var k=egSymCanon(t);if(!k)return;(EG_UNIT_IDX[k]=EG_UNIT_IDX[k]||[]).push(r);
            });
          });
        }
      }catch(e){}
    }
  }catch(e){}
})();

/* un symbole compose se lit par sa grandeur de base quand la banque ne connait que celle-ci
   et que la base ne designe qu'une seule grandeur a ce niveau : m_recycle -> m (masse). */
(function(){
  try{
    if(typeof egSymLookup!=="function")return;
    var _look=egSymLookup;
    /* un indice colle sans accolades (m_recyclé, U_AM) est relu comme un indice complet :
       sinon le canonique decoupe « m » + « ecyclé » + « _r » et fabrique un faux identifiant. */
    window.egSymBrace=function(x){
      var t=String(x==null?"":x);
      if(t.indexOf("_{")>=0||t.indexOf("^")>=0&&t.indexOf("^{")>=0)return t;
      return t.replace(/([A-Za-z\u0370-\u03ff])_([A-Za-z0-9\u00c0-\u017f\u0300-\u036f]{2,})/g,"$1_{$2}");
    };
    window.egSymBase=function(sym,niv){
      var k=egSymCanon(sym);
      var m=/^([^_]+)_(.+)$/.exec(k);
      if(!m)return null;
      var base=m[1],corps=m[2];
      var rows=egSymFind(base,niv);
      if(!rows.length)return null;
      var court=/^[A-Za-z0-9\u0300-\u036f]{1,2}$/.test(corps)||(/^[A-Za-z0-9\u0300-\u036f]{3}$/.test(corps)&&/[0-9]/.test(corps));
      if(!court){
        /* un indice qui est un mot : la base doit ne designer qu'une seule grandeur,
           sinon on ne devine pas (p_eau n'est pas la quantite de mouvement) */
        /* un mot en indice : on ne devine que si la lettre ne designe qu'une seule ligne
           a ce niveau (sinon p_eau deviendrait « quantite de mouvement ») */
        if(rows.length!==1)return null;
      }
      return {rows:rows,corps:corps,base:base};
    };
    egSymLookup=function(sym,niv){
      var r=_look.call(this,window.egSymBrace(sym),niv);
      if(r&&r.kind!=="aucun"&&r.lignes&&r.lignes.length)return r;
      try{
        var b=window.egSymBase(window.egSymBrace(sym),niv);
        if(b)return {kind:"grandeur",lignes:b.rows,corps:b.corps};
      }catch(e){}
      return r;
    };
  }catch(e){}
})();
(function(){
  try{
    if(typeof egScanSymbols!=="function"||typeof window.egSymBrace!=="function")return;
    var _scan=egScanSymbols;
    egScanSymbols=function(text,niv){return _scan.call(this,window.egSymBrace(text),niv)};
  }catch(e){}
})();

/* ===== la casse fait partie du symbole =====
   Le programme ecrit la pression P, le poids P (fleche), la tension U, l'intensite I ;
   p minuscule est la quantite de mouvement, u la tension instantanee, i l'intensite
   instantanee. Une generation qui ecrit p_{eau} n'a pas ecrit un symbole inconnu : elle a
   ecrit la mauvaise lettre. On le dit avec le symbole attendu et son unite. */
(function(){
  try{
    if(typeof egSymLookup!=="function")return;
    window.egSymCase=function(sym,niv){
      var k=egSymCanon(window.egSymBrace?window.egSymBrace(sym):sym);
      var m=/^([A-Za-z\u0370-\u03ff])(?:_(.*))?$/.exec(k);
      if(!m)return null;
      var base=m[1],corps=m[2]||"";
      var other=/[a-z\u03b1-\u03c9]/.test(base)?base.toUpperCase():base.toLowerCase();
      if(other===base)return null;
      var rowsOther=[],rowsSame=[];
      try{rowsOther=egSymFind(other,niv)||[]}catch(e){}
      try{rowsSame=egSymFind(base,niv)||[]}catch(e){}
      /* on ne signale que le vrai desaccord : la lettre ecrite n'existe pas a ce niveau
         et l'autre casse, elle, y est. U_c (U existe) n'est donc jamais signale. */
      if(!rowsOther.length||rowsSame.length)return null;
      return {attendu:rowsOther,ecrit:base,corps:corps};
    };
  }catch(e){}
})();

/* l'ecran des symboles hors banque se relit contre la banque ACTUELLE : une entree que la
   banque couvre desormais disparait de la liste au lieu d'y rester pour toujours. */
(function(){
  try{
    if(typeof egMissHtml!=="function"||typeof egMissList!=="function")return;
    var _html=egMissHtml;
    window.egMissLive=function(){
      var out=[];
      (egMissList()||[]).forEach(function(x){
        var sym=x.symbole||x.canon||"";
        var niv=x.niveau||"";
        var lk=null;
        try{lk=egSymLookup(sym,niv||undefined)}catch(e){}
        if(lk&&lk.kind!=="aucun"&&lk.lignes&&lk.lignes.length)return; /* couvert : on ne l'affiche plus */
        out.push(x);
      });
      return out;
    };
    /* chaque ligne dit ce que la banque attend quand c'est un probleme de casse */
    var _row=null;
    window.egMissNote=function(x){
      try{
        var c=window.egSymCase?window.egSymCase(x.symbole||x.canon||"",x.niveau||undefined):null;
        if(!c||!c.attendu||!c.attendu.length)return "";
        var r=c.attendu[0];
        return "Attendu : "+r[4]+" ("+r[3]+") · "+r[5];
      }catch(e){return ""}
    };
    egMissHtml=function(){
      var live=window.egMissLive();
      var all=egMissList()||[];
      if(live.length===all.length)return _html.apply(this,arguments);
      /* on rend la liste vivante, sans reecrire le stockage */
      var keep=all.slice();
      try{
        localStorage.setItem("eg_miss_sym_v1",JSON.stringify(live));
        var h=_html.apply(this,arguments);
      }finally{
        try{localStorage.setItem("eg_miss_sym_v1",JSON.stringify(keep))}catch(e){}
      }
      return h;
    };
  }catch(e){}
})();

/* ===== controle qualite avant affichage (item 8) =====
   Quatre familles, et une regle qui passe avant la couverture : se taire quand on ne sait pas.
   Chaque detecteur ne parle que si toutes ses premisses sont reunies ; sinon il ne dit rien.
   Aucun n'empeche l'export : ce sont des avertissements attaches au document. */
(function(){
  try{
    if(typeof egSymFind!=="function")return;

    /* --- unites : dimension d'une unite ecrite --- */
    var DIM={m:"L",metre:"L",km:"L",cm:"L",mm:"L",s:"T",seconde:"T",ms:"T",min:"T",h:"T",
      kg:"M",g:"M",mg:"M",N:"M L T-2",J:"M L2 T-2",W:"M L2 T-3",Pa:"M L-1 T-2",
      A:"I",V:"M L2 T-3 I-1",C:"I T",F:"M-1 L-2 T4 I2",ohm:"M L2 T-3 I-2",T2:"M T-2 I-1",
      mol:"N",Hz:"T-1",rad:"A",cd:"J",K:"K",L2:"L3",m2:"L2",m3:"L3","m/s":"L T-1","m/s2":"L T-2","N/kg":"L T-2","kg/m3":"M L-3"};
    function dimOf(u){
      if(!u)return null;
      var s=String(u).replace(/[()\u00b7.\s]/g,"").replace(/\u2212/g,"-")
        .replace(/\^\{([-0-9]+)\}/g,"$1").replace(/\^([-0-9]+)/g,"$1")
        .replace(/[{}]/g,"")
        .replace(/\u00b2/g,"2").replace(/\u00b3/g,"3").replace(/\u00b9/g,"1")
        .replace(/\u207b/g,"-").replace(/\u207a/g,"+");
      if(/^m\/s2$/.test(s))return "L T-2";
      if(/^m\/s$/.test(s))return "L T-1";
      if(/^N\/kg$/.test(s))return "L T-2";
      if(/^kg\/m3$/.test(s))return "M L-3";
      if(/^J\/kg$/.test(s))return "L2 T-2";
      if(/^g\/L$/.test(s))return "M L-3";
      if(/^g\/mol$/.test(s))return "M N-1";
      if(/^mol\/L$/.test(s))return "N L-3";
      if(/^V\/m$/.test(s))return "M L T-3 I-1";
      if(/^A\.?m2$/.test(s))return "I L2";
      if(/^W\/m2$/.test(s))return "M T-3";
      return DIM[s]||null;
    }
    var UNIT_ALIAS={"m.s-1":"m/s","m.s-2":"m/s2","N.kg-1":"N/kg","kg.m-3":"kg/m3","\u03a9":"ohm","\u03a9m":"ohm"};

    /* affichage des unites : la banque les stocke en LaTeX (m^{3}, cm^{3}, ^{-1}).
       La comparaison a besoin de cette forme ; seul l'affichage doit etre lisible. */
    function sup(u){
      var M={"-":"\u207b","0":"\u2070","1":"\u00b9","2":"\u00b2","3":"\u00b3","4":"\u2074","5":"\u2075","6":"\u2076","7":"\u2077","8":"\u2078","9":"\u2079"};
      return String(u).replace(/\^\{?(-?)(\d)\}?/g,function(_,s,d){return (s?M["-"]:"")+(M[d]||d)}).replace(/\^\{\}/g,"");
    }

    /* --- 1. unite qui ne va pas avec la grandeur --- */
    function qcUnits(md,niv){
      var out=[], seen={};
      var cands=[];
      var re=/([A-Za-z\u0370-\u03ff][A-Za-z0-9_^{}]*)\s*=\s*(-?\d+(?:[.,]\d+)?)\s*(?:\$)?\s*([A-Za-z0-9\u00b0\u03a9\/\u00b7.\^\-\u00b2\u00b3\u00b9\u207b\u207a]{1,10})/g,m;
      while((m=re.exec(String(md||""))))cands.push([m[1],m[2],m[3]]);
      /* unite ecrite en LaTeX : g = 10\ \mathrm{N/kg} */
      var re2=/([A-Za-z\u0370-\u03ff][A-Za-z0-9_^{}]*)\s*=\s*(-?\d+(?:[.,]\d+)?)\s*(?:\\[,;:]?\s*)?\\(?:mathrm|text|rm)\{([^}]{1,15})\}/g,m2;
      while((m2=re2.exec(String(md||""))))cands.push([m2[1],m2[2],m2[3]]);
      for(var ci=0;ci<cands.length;ci++){
        var sym=cands[ci][0], val=cands[ci][1], unit=String(cands[ci][2]).replace(/[.,;:]+$/,"");
        var rows=[];
        try{rows=egSymFind(sym,niv)||[]}catch(e){}
        if(!rows.length){                            /* pas a ce niveau : on regarde la banque entiere,
                                                        mais seulement si toutes les lignes sont d'accord */
          try{var any=egSymFind(sym,undefined)||[];var us={};any.forEach(function(r){us[String(r[6]||"").split(/[\s,(]/)[0]]=1});
          if(Object.keys(us).length===1)rows=any}catch(e){}
        }
        if(!rows.length)continue;                    /* symbole inconnu : on ne juge pas */
        var bankUnit=String(rows[0][6]||"").split(/[\s,(]/)[0].trim();
        if(!bankUnit||bankUnit==="\u2014")continue;  /* grandeur sans unite : silence */
        var ua=UNIT_ALIAS[unit]||unit;
        var dA=dimOf(ua), dB=dimOf(bankUnit);
        if(!dA||!dB)continue;                        /* unite non reconnue : silence */
        var SCALE={"g":"kg","mg":"kg","cm":"m","mm":"m","km":"m","ms":"s","min":"s","h":"s","mL":"L","kJ":"J","mJ":"J","kW":"W","hPa":"Pa","kN":"N","mA":"A","mV":"V","mF":"F","kW2":"W"};
        /* un symbole peut avoir plusieurs sens (P = poids en N ou puissance en W) :
           si l'unite ecrite convient a l'un des sens de la banque, on se tait. */
        var fits=false;
        var allRows=rows;
        try{var every=egSymFind(sym,undefined)||[];if(every.length)allRows=rows.concat(every)}catch(e){}
        allRows.forEach(function(r){
          var bu=String(r[6]||"").split(/[\s,(]/)[0].trim();
          var dbu=dimOf(bu);
          if(!dbu)return;
          if(dbu===dA&&(ua===bu||SCALE[ua]===bu||SCALE[bu]===ua))fits=true;
        });
        var same=(ua===bankUnit)||(SCALE[ua]===bankUnit)||(SCALE[bankUnit]===ua);
        if(!fits&&dA!==dB){   /* seule une dimension differente parle : meme dimension = meme grandeur */
          var key=sym+"|"+unit;
          if(seen[key])continue;seen[key]=1;
          var disp=sup(unit);out.push({k:"unite",m:sym+" = "+val+" "+disp+" : pour « "+rows[0][3]+" », l’unité attendue est "+sup(bankUnit)+"."});
        }
      }
      return out;
    }

    /* --- 2. equation chimique non equilibree --- */
    function atoms(species){
      var s=String(species).replace(/\s+/g,"");
      if(!/^[A-Z(]/.test(s))return null;
      var m=s.match(/^(?:\(([^)]+)\)(\d*)|([A-Z][a-z]?)(\d*))/);
      if(!m)return null;
      var out={},i=0;
      while(i<s.length){
        var c=s[i];
        if(c==="("){var j=s.indexOf(")",i);if(j<0)return null;var inner=s.slice(i+1,j);var k=j+1,num="";while(k<s.length&&/\d/.test(s[k])){num+=s[k];k++}
          var sub=atoms(inner);if(!sub)return null;var mul=num?+num:1;for(var e in sub){out[e]=(out[e]||0)+sub[e]*mul}i=k;continue}
        if(/[A-Z]/.test(c)){var el=c;var n=i+1;while(n<s.length&&/[a-z]/.test(s[n])){el+=s[n];n++}var num2="";while(n<s.length&&/\d/.test(s[n])){num2+=s[n];n++}
          out[el]=(out[el]||0)+(num2?+num2:1);i=n;continue}
        return null;
      }
      return out;
    }
    function side(str){
      var parts=String(str).split("+").map(function(x){return x.trim()}).filter(Boolean),tot={};
      for(var p of parts){
        var m=/^(\d+)\s*(.+)$/.exec(p);var coef=m?+m[1]:1;var sp=m?m[2]:p;
        var a=atoms(sp);if(!a)return null;
        for(var e in a)tot[e]=(tot[e]||0)+a[e]*coef;
      }
      return tot;
    }
    function qcEquations(md){
      var out=[];
      var re=/([A-Za-z0-9()\u2080-\u2089+ ]{3,}?)\s*(?:\u2192|->|=>|=+>)\s*([A-Za-z0-9()\u2080-\u2089+ ]{3,})/g,m;
      while((m=re.exec(String(md||"")))){
        var L=side(m[1]),R=side(m[2]);
        if(!L||!R)continue;                          /* formule illisible : silence */
        if(!Object.keys(L).length||!Object.keys(R).length)continue;
        var bad=[];
        for(var e in L){if(!R[e]||R[e]!==L[e])bad.push(e)}
        for(var e2 in R){if(!L[e2]||L[e2]!==R[e2])bad.push(e2)}
        if(bad.length){
          var uniq=bad.filter(function(x,i){return bad.indexOf(x)===i});
          out.push({k:"equation",m:"Équation non équilibrée ("+uniq.join(", ")+") : "+m[1].trim()+" → "+m[2].trim()+"."});
        }
      }
      return out;
    }

    /* --- 3. formule connue ecrite avec un mauvais coefficient --- */
    var CANON=[
      {re:/\bE_?c\b\s*=\s*([^\\n,;.]{0,40})/,nom:"energie cinetique",forme:/1\s*\/\s*2|0[.,]5|\\frac\{1\}\{2\}|\\dfrac\{1\}\{2\}/,msg:"E_c = 1/2 m v^2"},
      {re:/\bE_?p\b\s*=\s*([^\\n,;.]{0,40})/,nom:"energie potentielle",forme:/m\s*g\s*h|g\s*h\s*m/,msg:"E_p = m g h"},
      {re:/\bP\b\s*=\s*U\s*I\b/,nom:"puissance",forme:/.{0,}/,msg:""}
    ];
    function qcFormulas(md){
      var out=[],t=String(md||"");
      /* Ec ecrit sans le facteur 1/2 : on ne le dit que si la formule est explicite */
      var m=/(?:E_?c|E_\{c\})\s*=\s*([^\\n]{1,60})/.exec(t);
      if(m){
        var rhs=m[1];
        var hasHalf=/1\s*\/\s*2|0[.,]5|\\frac\s*\{\s*1\s*\}\s*\{\s*2\s*\}|\\dfrac\s*\{\s*1\s*\}\s*\{\s*2\s*\}/.test(rhs);
        var hasMV=/\bm\s*v|v\s*\^?\s*2|v\s*\u00b2/.test(rhs);
        if(hasMV&&!hasHalf)out.push({k:"formule",m:"E_c s’écrit sans le facteur 1/2 ; la relation est E_c = ½ m v²."});
      }
      return out;
    }

    /* --- 4. valeurs declarees dans le texte, puis les relations du programme --- */
    /* On ne lit QUE des declarations du type  m = 2 kg  (nombre suivi d'une unite connue).
       Une ligne de calcul (W = 120 x 15 x cos 0) n'est pas une declaration : elle est ignoree.
       Tout ce qui n'est pas lisible reste silencieux. */
    var UNITS=["kg/m3","kg/L","m/s2","m/s\u00b2","N/kg","J/kg","m/s","kohm","kPa","hPa","kN","kJ","kW","mV","mA","mC","\u00b5C","nC","mF","\u00b5F","kg","mg","g","km","cm","mm","m","ms","min","h","s","N","J","W","V","A","ohm","\u03a9","F","C","Pa","mL","L","cm3","m3","\u00b0C","K","Hz","rad","\u00b0","degres","degr\u00e9s"];
    var URE=new RegExp("("+UNITS.map(function(u){return u.replace(/[.*+?^${}()|[\]\\\/]/g,"\\$&")}).join("|")+")(?![A-Za-z0-9])");
    var CONV={g:["kg",0.001],mg:["kg",0.000001],cm:["m",0.01],mm:["m",0.001],km:["m",1000],
      ms:["s",0.001],min:["s",60],h:["s",3600],mL:["m3",0.000001],L:["m3",0.001],
      cm3:["m3",0.000001],"kg/L":["kg/m3",1000],mC:["C",0.001],"µC":["C",0.000001],nC:["C",1e-9],mF:["F",0.001],"µF":["F",0.000001],nF:["F",1e-9],
      kJ:["J",1000],mJ:["J",0.001],kW:["W",1000],mW:["W",0.001],mA:["A",0.001],mV:["V",0.001],
      kPa:["Pa",1000],hPa:["Pa",100],kN:["N",1000],mN:["N",0.001],kohm:["ohm",1000]};
    function base(v,u){var c=CONV[u];return c?[v*c[1],c[0]]:[v,u]}
    function norm(md){
      return String(md||"")
        .replace(/\{,\}/g,",")
        .replace(/\\mathrm\{([^}]*)\}/g," $1 ")
        .replace(/\\text\{([^}]*)\}/g," $1 ")
        .replace(/\\(?:,|;|:|quad|qquad| )/g," ")
        .replace(/\\times/g,"\u00d7")
        .replace(/\\alpha/g,"\u03b1").replace(/\\rho/g,"\u03c1").replace(/\\beta/g,"\u03b2")
        .replace(/\\circ/g,"\u00b0").replace(/[{}$^]/g," ");
    }
    /* par partie du document : une serie d'exercices peut reutiliser les memes lettres */
    function decls(md){
      var t=norm(md),parts=t.split(/\n(?=#{1,4}\s)/),sections=[];
      parts.forEach(function(part){
        var d={},re=new RegExp("\\b([A-Za-z\\u0370-\\u03ff][A-Za-z0-9_]{0,4})\\s*=\\s*(-?\\d+(?:[.,]\\d+)?)\\s*","g"),m;
        var full=new RegExp("\\b([A-Za-z\\u0370-\\u03ff][A-Za-z0-9_]{0,4})\\s*=\\s*(-?\\d+(?:[.,]\\d+)?)\\s*"+URE.source,"g");
        while((m=full.exec(part))){
          var sym=m[1],v=parseFloat(String(m[2]).replace(",",".")),u=m[3];
          if(!isFinite(v))continue;
          if(sym.length>6)continue;
          (d[sym]=d[sym]||[]).push([v,u]);
        }
        sections.push(d);
      });
      return sections;
    }
    function qcValues(md){
      var out=[],secs=decls(md);
      function one(d,sym){var a=d[sym];return a&&a.length?a[0]:null}
      function num(d,sym){var a=one(d,sym);return a?base(a[0],a[1])[0]:null}
      function unitOf(d,sym){var a=one(d,sym);return a?a[1]:null}
      function fmt(x){
        if(!isFinite(x))return "?";
        if(x===0)return "0";
        if(Math.abs(x)<0.1)return String(parseFloat(x.toPrecision(2)));
        return String(Math.round(x*100)/100);
      }
      function fire(d,nom,sym,attendu,unite){
        var w=one(d,sym);if(w===null||attendu===null||!isFinite(attendu))return;
        var wv=base(w[0],w[1])[0];
        if(!isFinite(wv))return;
        if(Math.abs(wv-attendu)>Math.max(0.05*Math.abs(attendu),1e-6))
          out.push({k:"valeur",m:nom+" = "+w[0]+" "+w[1]+" ne suit pas des valeurs de l\u2019\u00e9nonc\u00e9 : on trouve "+fmt(attendu)+" "+unite+"."});
      }
      secs.forEach(function(d){
        var m=num(d,"m"),v=num(d,"v"),Ec=num(d,"E_c");
        if(m!==null&&v!==null&&Ec!==null)fire(d,"E_c","E_c",0.5*m*v*v,"J");
        var U=num(d,"U"),I=num(d,"I"),P=num(d,"P");
        if(U!==null&&I!==null&&P!==null)fire(d,"P","P",U*I,"W");
        var g=num(d,"g"),h=num(d,"h"),Ep=num(d,"E_p");
        if(m!==null&&g!==null&&h!==null&&Ep!==null)fire(d,"E_p","E_p",m*g*h,"J");
        var R=num(d,"R"),U2=num(d,"U"),I2=num(d,"I");
        if(R!==null&&I2!==null&&U2!==null)fire(d,"U","U",R*I2,"V");
        var F=num(d,"F"),dd=num(d,"d"),W=num(d,"W");
        if(F!==null&&dd!==null&&W!==null){
          var a=num(d,"\u03b1");if(a===null)a=num(d,"alpha");
          var c=(a===null)?1:((a>6.3)?Math.cos(a*Math.PI/180):Math.cos(a));
          fire(d,"W","W",F*dd*c,"J");
        }
        var rhoKey=one(d,"\u03c1")?"\u03c1":(one(d,"rho")?"rho":null);
        var rho=rhoKey?num(d,rhoKey):null;
        var Vv=num(d,"V");
        if(rho!==null&&Vv!==null&&m!==null&&Vv!==0)fire(d,rhoKey,rhoKey,m/Vv,"kg/m3");
        var Q=num(d,"Q"),C=num(d,"C");
        if(Q!==null&&C!==null&&U!==null&&U!==0)fire(d,"C","C",Q/U,"F");
        /* la meme grandeur deux fois dans la meme partie */
        for(var sym in d){
          var list=d[sym];if(list.length<2)continue;
          var vals=list.map(function(x){return base(x[0],x[1])[0]});
          var units=list.map(function(x){return base(x[0],x[1])[1]});
          if(vals.some(function(x){return !isFinite(x)}))continue;   /* illisible : silence */
          var spread=Math.max.apply(null,vals)-Math.min.apply(null,vals);
          var ref=Math.max.apply(null,vals.map(function(x){return Math.abs(x)}));
          if(spread>Math.max(0.02*ref,1e-9))
            out.push({k:"coherence",m:sym+" n\u2019a pas la m\u00eame valeur dans la m\u00eame partie ("+list.map(function(x){return x[0]+" "+x[1]}).join(" ; ")+")."});
        }
      });
      return out;
    }
    function qcConsistency(){return []}

    window.egQc=function(md,niv){
      var all=[];
      try{all=all.concat(qcUnits(md,niv))}catch(e){}
      try{all=all.concat(qcEquations(md))}catch(e){}
      try{all=all.concat(qcFormulas(md))}catch(e){}
      try{all=all.concat(qcValues(md))}catch(e){}
      try{all=all.concat(qcConsistency(md))}catch(e){}
      return all;
    };
  }catch(e){}
})();

/* le controle qualite s'attache au document et s'affiche en avertissement, sans bloquer l'export */
(function(){
  try{
    if(typeof mkDoc==="function"&&typeof window.egQc==="function"){
      var _mk=mkDoc;
      mkDoc=function(k,raw,title){
        var d=_mk.apply(this,arguments);
        try{
          if(d&&d.md){
            var niv=d.level;
            if(!niv&&typeof egLevelCode==="function")niv=egLevelCode(d.md);
            d.qc=window.egQc(d.md,niv)||[];
          }
        }catch(e){}
        return d;
      };
    }
  }catch(e){}
  try{
    if(typeof pgDoc==="function"){
      var _pg=pgDoc;
      pgDoc=function(){
        var h=_pg.apply(this,arguments);
        try{
          var d=(typeof DB!=="undefined"&&DB)?DB.filter(function(x){return x.id===CUR})[0]:null;
          if(!d||!d.qc||!d.qc.length)return h;
          var esc3=function(x){return String(x==null?"":x).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")};
          var rows=d.qc.map(function(x){return "<li>"+esc3(x.m)+"</li>"}).join("");
          var bar='<div class="noprint" style="margin:6px 0;padding:8px 10px;border:1px solid #e6b64d;background:#fff8e6;border-radius:10px">'
            +'<b>Contr\u00f4le qualit\u00e9 : '+d.qc.length+' point'+(d.qc.length>1?"s":"")+' \u00e0 v\u00e9rifier</b>'
            +'<ul style="margin:6px 0 0 18px;font-size:13px;line-height:1.35">'+rows+'</ul>'
            +'<div class="mu" style="font-size:12px;margin-top:4px">Le document reste imprimable : \u00e0 vous de d\u00e9cider de le r\u00e9g\u00e9n\u00e9rer.</div></div>';
          return bar+h;
        }catch(e){return h}
      };
    }
  }catch(e){}
})();
/* ===== 17. barre du bas sur telephone : libelles courts sur une ligne, et filieres en arabe =====
   La barre contient neuf onglets : sur un telephone elle defile, mais les libelles longs
   se coupaient et les filieres restaient en francais dans l'interface arabe. */
(function(){
  try{
    var SHORT={
      fr:{dash:"Accueil",sim:"Simulation",new:"Nouveau",lib:"Biblioth\u00e8que",exam:"Examens",cahier:"Cahier",memo:"M\u00e9mos",res:"Ressources",set:"Param\u00e8tres"},
      ar:{dash:"\u0644\u0648\u062d\u0629 \u0627\u0644\u0642\u064a\u0627\u062f\u0629",sim:"\u0645\u062d\u0627\u0643\u0627\u0629",new:"\u0648\u062b\u064a\u0642\u0629 \u062c\u062f\u064a\u062f\u0629",lib:"\u0627\u0644\u0645\u0643\u062a\u0628\u0629",exam:"\u0627\u0644\u0627\u0645\u062a\u062d\u0627\u0646\u0627\u062a",cahier:"\u062f\u0641\u062a\u0631 \u0627\u0644\u0646\u0635\u0648\u0635",memo:"\u0627\u0644\u0645\u0630\u0643\u0631\u0627\u062a",res:"\u0627\u0644\u0645\u0648\u0627\u0631\u062f",set:"\u0627\u0644\u0625\u0639\u062f\u0627\u062f\u0627\u062a"}
    };
    var STR={
      "Tronc commun coll\u00e8ge":"\u0627\u0644\u062a\u0639\u0644\u064a\u0645 \u0627\u0644\u0625\u0639\u062f\u0627\u062f\u064a",
      "Tronc Commun Scientifique":"\u0627\u0644\u062c\u0630\u0639 \u0627\u0644\u0645\u0634\u062a\u0631\u0643 \u0627\u0644\u0639\u0644\u0645\u064a",
      "Tronc Commun Technologique":"\u0627\u0644\u062c\u0630\u0639 \u0627\u0644\u0645\u0634\u062a\u0631\u0643 \u0627\u0644\u062a\u0643\u0646\u0648\u0644\u0648\u062c\u064a",
      "Tronc Commun Lettres et Sciences humaines":"\u0627\u0644\u062c\u0630\u0639 \u0627\u0644\u0645\u0634\u062a\u0631\u0643 \u0644\u0644\u0622\u062f\u0627\u0628 \u0648\u0627\u0644\u0639\u0644\u0648\u0645 \u0627\u0644\u0625\u0646\u0633\u0627\u0646\u064a\u0629",
      "Sciences Exp\u00e9rimentales":"\u0627\u0644\u0639\u0644\u0648\u0645 \u0627\u0644\u062a\u062c\u0631\u064a\u0628\u064a\u0629",
      "Sciences Math\u00e9matiques":"\u0627\u0644\u0639\u0644\u0648\u0645 \u0627\u0644\u0631\u064a\u0627\u0636\u064a\u0629",
      "Sciences et Technologies (\u00e9lectrique/m\u00e9canique)":"\u0627\u0644\u0639\u0644\u0648\u0645 \u0648\u0627\u0644\u062a\u0643\u0646\u0648\u0644\u0648\u062c\u064a\u0627\u062a (\u0643\u0647\u0631\u0628\u0627\u0626\u064a\u0629/\u0645\u064a\u0643\u0627\u0646\u064a\u0643\u064a\u0629)",
      "Lettres/Sciences humaines":"\u0627\u0644\u0622\u062f\u0627\u0628 \u0648\u0627\u0644\u0639\u0644\u0648\u0645 \u0627\u0644\u0625\u0646\u0633\u0627\u0646\u064a\u0629",
      "Sciences Physiques (PC)":"\u0627\u0644\u0639\u0644\u0648\u0645 \u0627\u0644\u0641\u064a\u0632\u064a\u0627\u0626\u064a\u0629",
      "Sciences de la Vie et de la Terre (SVT)":"\u0639\u0644\u0648\u0645 \u0627\u0644\u062d\u064a\u0627\u0629 \u0648\u0627\u0644\u0623\u0631\u0636",
      "Sciences Math\u00e9matiques A":"\u0627\u0644\u0639\u0644\u0648\u0645 \u0627\u0644\u0631\u064a\u0627\u0636\u064a\u0629 \u0623",
      "Sciences Math\u00e9matiques B":"\u0627\u0644\u0639\u0644\u0648\u0645 \u0627\u0644\u0631\u064a\u0627\u0636\u064a\u0629 \u0628",
      "Sciences et Technologies \u00c9lectriques":"\u0627\u0644\u0639\u0644\u0648\u0645 \u0648\u0627\u0644\u062a\u0643\u0646\u0648\u0644\u0648\u062c\u064a\u0627\u062a \u0627\u0644\u0643\u0647\u0631\u0628\u0627\u0626\u064a\u0629",
      "Sciences et Technologies M\u00e9caniques":"\u0627\u0644\u0639\u0644\u0648\u0645 \u0648\u0627\u0644\u062a\u0643\u0646\u0648\u0644\u0648\u062c\u064a\u0627\u062a \u0627\u0644\u0645\u064a\u0643\u0627\u0646\u064a\u0643\u064a\u0629",
      "Sciences Agronomiques":"\u0627\u0644\u0639\u0644\u0648\u0645 \u0627\u0644\u0632\u0631\u0627\u0639\u064a\u0629"
    };
    function lang(){try{return (typeof L8!=="undefined"&&L8)?L8:"fr"}catch(e){return "fr"}}
    function fixTabs(){
      var t=document.getElementById("tabs");if(!t)return;
      var map=SHORT[lang()]||SHORT.fr;
      for(var i=0;i<t.children.length;i++){
        var b=t.children[i],oc=b.getAttribute("onclick")||"";
        var m=/ui_go\('([a-z]+)'\)/.exec(oc);if(!m)continue;
        var lbl=map[m[1]];if(!lbl)continue;
        var sp=b.querySelector(".lbl");
        if(!sp){
          var tn=null;
          for(var k=0;k<b.childNodes.length;k++){var n=b.childNodes[k];if(n.nodeType===3&&n.textContent.trim()){tn=n;break}}
          sp=document.createElement("span");sp.className="lbl";
          if(tn)b.replaceChild(sp,tn);else b.appendChild(sp);
        }
        if(sp.textContent!==lbl)sp.textContent=lbl;
        if(b.getAttribute("title")!==lbl)b.setAttribute("title",lbl);
      }
    }
    function fixStreams(){
      if(lang()!=="ar")return;
      var s=document.getElementById("s_st");if(!s||!s.options)return;
      for(var i=0;i<s.options.length;i++){
        var o=s.options[i],ar=STR[o.value];
        if(ar&&o.textContent!==ar)o.textContent=ar;
      }
    }
    function fix(){try{fixTabs()}catch(e){}try{fixStreams()}catch(e){}}
    var st=document.createElement("style");
    st.textContent="#tabs{scroll-snap-type:x proximity}#tabs button{flex:0 0 auto;width:88px;min-width:88px;max-width:88px;padding:6px 4px;scroll-snap-align:start;overflow:hidden}#tabs button .lbl{display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.25}"
      /* petits telephones : le selecteur de langue et les rangees a deux champs debordaient de la page */
      +".seg{max-width:100%;overflow-x:auto;flex-wrap:nowrap;scrollbar-width:none}.seg::-webkit-scrollbar{display:none}.seg button{flex:0 0 auto}"
      +"@media (max-width:400px){#main div[style*=\"display:flex\"][style*=\"gap:8px\"]>div{min-width:0}#main div[style*=\"display:flex\"][style*=\"gap:8px\"]>div>input{min-width:0;width:100%;box-sizing:border-box}#main div[style*=\"display:flex\"][style*=\"gap:8px\"]>input{min-width:0}#main input[type=date]{font-size:13px;padding-inline:8px}}";
    (document.head||document.documentElement).appendChild(st);
    try{
      if(typeof window.render==="function"){
        var _r=window.render;
        window.render=function(){var x=_r.apply(this,arguments);setTimeout(fix,0);return x;};
      }
    }catch(e){}
    document.addEventListener("DOMContentLoaded",fix);
    setTimeout(fix,300);setTimeout(fix,1200);setTimeout(fix,2500);
  }catch(e){}
})();
/* ===== 18. import d'examens : dire clairement quel fichier a produit les resultats =====
   Un import qui echoue laissait l'ancienne liste a l'ecran, sans dire d'ou elle venait.
   On ne supprime rien : on nomme le fichier lu, et on signale l'echec au-dessus. */
(function(){
  try{
    if(typeof window.ui_xpdf!=="function")return;
    window.EG_XFAIL=null;
    var _x=window.ui_xpdf;
    window.ui_xpdf=function(inp){
      var f=inp&&inp.files&&inp.files[0],name=f?String(f.name||""):"";
      var msgs=[],_t=window.toast;
      try{window.toast=function(m){msgs.push(String(m));return _t.apply(this,arguments)}}catch(e){}
      var done=function(){
        try{window.toast=_t}catch(e){}
        var fails=[];
        try{fails=[t("x_none"),t("pst_pdf_err")]}catch(e){}
        var bad=msgs.some(function(m){return fails.indexOf(m)>=0});

        var src=(typeof XSRC!=="undefined")?XSRC:"";
        if(bad&&name)window.EG_XFAIL={file:name,prev:src};
        else if(!bad)window.EG_XFAIL=null;
        try{render()}catch(e){}
      };
      var r;
      try{r=_x.apply(this,arguments)}catch(e){done();throw e}
      if(r&&typeof r.then==="function")return r.then(function(v){done();return v},function(e){done();throw e});
      done();return r;
    };
    function esc2(x){try{return esc(x)}catch(e){return String(x).replace(/[<>&]/g,function(c){return {"<":"&lt;",">":"&gt;","&":"&amp;"}[c]})}}
    function notice(){
      try{
        if(typeof PG==="undefined"||PG!=="exam")return;
        var main=document.getElementById("main");if(!main)return;
        var old=document.getElementById("eg_xnote");if(old&&old.parentNode)old.parentNode.removeChild(old);
        var ar=(typeof L8!=="undefined"&&L8==="ar");
        var src=(typeof XSRC!=="undefined")?XSRC:"";
        var fail=window.EG_XFAIL;
        var box=document.createElement("div");box.id="eg_xnote";
        var html="";
        if(fail&&fail.file){
          box.setAttribute("style","margin:12px 0;padding:12px 14px;border:1px solid #F0B429;background:#FFF8E6;border-radius:12px;font-size:14px;line-height:1.45;color:#7A4E00");
          var f=esc2(fail.file);
          if(src&&fail.prev){
            html=ar
              ? "\u0644\u0645 \u064a\u064f\u0642\u0631\u064e\u0623 \u0627\u0644\u0645\u0644\u0641 \u00ab "+f+" \u00bb : \u0644\u0627 \u064a\u0648\u062c\u062f \u0641\u064a\u0647 \u0639\u0646\u0648\u0627\u0646 \u0627\u0645\u062a\u062d\u0627\u0646 \u0648\u0637\u0646\u064a. \u0627\u0644\u0646\u062a\u0627\u0626\u062c \u062a\u062d\u062a \u0645\u0646 \u0627\u0644\u0627\u0633\u062a\u064a\u0631\u0627\u062f \u0627\u0644\u0633\u0627\u0628\u0642 (\u00ab "+esc2(src)+" \u00bb) \u0648\u0644\u0645 \u062a\u064f\u0633\u062a\u0628\u062f\u0644."
              : "Le fichier \u00ab "+f+" \u00bb n\u2019a pas pu \u00eatre lu : aucun en-t\u00eate d\u2019examen national d\u00e9tect\u00e9. Les r\u00e9sultats ci-dessous viennent de l\u2019import pr\u00e9c\u00e9dent (\u00ab "+esc2(src)+" \u00bb) et n\u2019ont pas \u00e9t\u00e9 remplac\u00e9s.";
          }else{
            html=ar
              ? "\u0644\u0645 \u064a\u064f\u0642\u0631\u064e\u0623 \u0627\u0644\u0645\u0644\u0641 \u00ab "+f+" \u00bb : \u0644\u0627 \u064a\u0648\u062c\u062f \u0641\u064a\u0647 \u0639\u0646\u0648\u0627\u0646 \u0627\u0645\u062a\u062d\u0627\u0646 \u0648\u0637\u0646\u064a. \u0644\u0645 \u064a\u064f\u0633\u062a\u0648\u0631\u062f \u0623\u064a \u0634\u064a\u0621."
              : "Le fichier \u00ab "+f+" \u00bb n\u2019a pas pu \u00eatre lu : aucun en-t\u00eate d\u2019examen national d\u00e9tect\u00e9. Aucun r\u00e9sultat n\u2019a \u00e9t\u00e9 import\u00e9.";
          }
        }else if(src){
          box.setAttribute("style","margin:10px 0 0;font-size:12.5px;color:var(--mu)");
          html=(ar?"\u0627\u0644\u0645\u0635\u062f\u0631 : \u00ab ":"Source : \u00ab ")+esc2(src)+" \u00bb";
        }
        if(!html)return;
        box.innerHTML=html;
        var h1=main.querySelector("h1");
        if(h1&&h1.parentNode===main)main.insertBefore(box,h1.nextSibling);else main.insertBefore(box,main.firstChild);
      }catch(e){}
    }
    window.egExamNotice=notice;
    try{
      if(typeof window.render==="function"){
        var _r=window.render;
        window.render=function(){var x=_r.apply(this,arguments);setTimeout(notice,0);return x;};
      }
    }catch(e){}
    document.addEventListener("DOMContentLoaded",notice);
    setTimeout(notice,400);setTimeout(notice,1500);
  }catch(e){}
})();
/* ===== 19. import d'examens : le sommaire de la couverture n'est plus compte comme un exercice =====
   Sur un vrai sujet du national, les quatre lignes du sommaire (« Exercice I (7 points) : - Electrolyse… »)
   etaient comptees comme quatre exercices de plus. Regle volontairement etroite, dans une seule epreuve :
   une entree courte (<200 car.) qui finit par « : » et qui porte le meme numero que l'entree suivante
   est le sommaire de cet exercice ; elle est gardee en tete du corps, jamais jetee. Un exercice court
   mais complet, un exercice court en fin d'epreuve, ou le meme numero dans une autre epreuve ne sont
   pas touches. */
(function(){
  try{
    if(typeof window.exSplitExercises!=="function")return;
    var _s=window.exSplitExercises;
    function norm(lbl){return String(lbl||"").replace(/[\s\u00a0\u1680\u2000-\u200b\u2028\u2029\u202f\u205f\u3000\ufeff]/g," ")}
    function numOf(lbl){
      var m=/^\s*(?:Exercice|EXERCICE)\s*(?:n[\u00b0\u00ba]?|num(?:[e\u00e9]ro)?)?\s*([0-9]{1,2}|[IVX]+(?:[ \t]+[IVX]+)*)/.exec(norm(lbl));
      if(!m)return "";
      var s=m[1].replace(/[ \t]+/g,"").toUpperCase();
      if(/^[0-9]+$/.test(s))return "d"+parseInt(s,10);
      return "r"+s;
    }
    function ptsOf(lbl){
      var m=/([0-9]+(?:[.,][0-9]+)?)\s*(?:points?|pts?|\u0646\u0642\u0637\u0629|\u0646\u0642\u0627\u0637)/i.exec(norm(lbl));
      return m?m[1].replace(",","."):"";
    }
    /* « Exercice I V ( 5 points) » -> « Exercice IV ( 5 points) » : l'extraction coupe le chiffre romain.
       On ne touche qu'au numero du libelle, jamais au corps du texte. */
    function fixLabel(lbl){
      var s=norm(lbl);
      return s.replace(/^(\s*(?:Exercice|EXERCICE)\s*(?:n[\u00b0\u00ba]?|num(?:[e\u00e9]ro)?)?\s*)([IVX]+(?:[ \t]+[IVX]+)+)/,function(_,a,b){
        return a+b.replace(/[ \t]+/g,"");
      });
    }
    /* une ligne de sommaire : le libelle lui-meme finit par « : », et son texte est court.
       (sur le vrai sujet : « Exercice I (7 points) : » puis la liste des themes) */
    function isSommaire(x){
      var t=String((x&&x.text)||"").trim();
      if(!t)return false;
      return /[:\uff1a]\s*$/.test(String((x&&x.label)||"").trim());
    }
    window.exSplitExercises=function(txt){
      var out=_s.apply(this,arguments);
      if(!out||out.length<2)return out;
      /* 1) reperer les lignes de sommaire et leur exercice, dans la meme epreuve.
         Le sommaire peut etre juste avant son exercice, ou regroupe en tete d'epreuve
         (sur le vrai sujet : les 4 lignes du sommaire, puis les 4 exercices). */
      var body={};                     /* numero -> index du corps de l'exercice */
      for(var j=0;j<out.length;j++){
        var lj=String(out[j].text||"").length,nj=numOf(out[j].label);
        if(!nj||lj<400)continue;
        if(body[nj]===undefined)body[nj]=j;   /* le premier corps long de ce numero */
      }
      var drop={},merged=0;
      for(var i=0;i<out.length;i++){
        if(!isSommaire(out[i]))continue;
        var ni=numOf(out[i].label),bi=body[ni];
        if(!ni||bi===undefined||bi<=i)continue;                 /* le corps doit venir apres */
        if(drop[bi])continue;
        var b=out[bi],la=String(out[i].text||"").length,lb=String(b.text||"").length;
        /* le corps doit etre un vrai exercice, et le sommaire rester petit a cote :
           un exercice court mais complet (meme avec un libelle en « : ») n'est pas avale. */
        if(la>=400||lb<1200||lb<4*la)continue;
        var pa=ptsOf(out[i].label),pb=ptsOf(b.label);
        if(pa&&pb&&pa!==pb)continue;                            /* points differents : on ne fusionne pas */
        /* on garde le sommaire en tete du corps : rien n'est supprime */
        b.text=String(out[i].text||"").trim()+"\n"+String(b.text||"");
        if(out[i].p0&&b.p0&&out[i].p0<b.p0)b.p0=out[i].p0;
        drop[i]=1;merged++;
      }
      var keep=[];
      for(var k=0;k<out.length;k++)if(!drop[k])keep.push(out[k]);
      for(var m=0;m<keep.length;m++)keep[m].label=fixLabel(keep[m].label);
      try{window.EG_XMERGE=merged}catch(e){}
      return keep;
    };
  }catch(e){}
})();
/* ===== 20. import d'examens : une annee illisible se voit comme « a completer », et reste modifiable ===== */
(function(){
  try{
    if(typeof window.xReviewRows!=="function")return;
    var _r=window.xReviewRows;
    function isUnk(v){var s=String(v==null?"":v).trim();return !s||s==="?"||!/^(19|20)[0-9]{2}$/.test(s)}
    window.xReviewRows=function(){
      var html=_r.apply(this,arguments);
      if(typeof html!=="string")return html;
      var ar=(typeof L8!=="undefined"&&L8==="ar");
      var hint=ar?"\u0627\u0644\u0633\u0646\u0629 \u062a\u062d\u062a\u0627\u062c \u0625\u062a\u0645\u0627\u0645":"Ann\u00e9e \u00e0 compl\u00e9ter";
      var ph=ar?"\u0627\u0644\u0633\u0646\u0629 (\u0645\u062b\u0627\u0644 2019)":"ann\u00e9e (ex. 2019)";
      html=html.replace(/value="\?"/g,'value="" placeholder="'+ph+'"');
      html=html.replace(/>\? \u00b7 /g,">"+hint+" \u00b7 ");
      html=html.replace(/(<input[^>]*placeholder="[^"]*"[^>]*onchange="ui_xexam\([^"]*")/g,'$1 aria-label="'+hint+'"');
      return html;
    };
  }catch(e){}
})();
/* ===== 21. figures : plus de consigne brute dans le document, et \implies connu =====
   (a) quand le modele demande une figure que la bibliotheque ne sait pas dessiner, le bloc
       de code restait dans le texte et le professeur lisait « fig graph: 0..5 ; ... ».
       On consomme le bloc et on laisse le marqueur honnete. (b) \implies est une commande
       LaTeX valide : elle ne doit plus declencher un avertissement. */
(function(){
  try{
    if(typeof window.figExtract==="function"){
      var _fe=window.figExtract;
      window.figExtract=function(md){
        var r=_fe.apply(this,arguments);
        try{
          if(r&&typeof r.md==="string"){
            r.md=r.md.replace(/```(?:fig|svg)[ \t]*[^\n]*\r?\n[\s\S]*?```/g,"\n\n[Figure non reproduite]\n\n");
          }
        }catch(e){}
        return r;
      };
    }
  }catch(e){}
  try{
    if(typeof KWHITE!=="undefined"&&KWHITE){
      ["implies","impliedby","iff","to","mapsto","times","cdot","approx","neq","leq","geq","overrightarrow","vec","text","mathrm","left","right"].forEach(function(c){
        try{if(!KWHITE[c])KWHITE[c]=1}catch(e){}
      });
    }
  }catch(e){}
})();
/* ===== 22. choix de figure : seulement sur une description courte =====
   L'application appelait le choix de figure sur des paragraphes entiers : le premier mot-cle
   rencontre (« tension », « courbe ») suffisait a poser une paillasse de dosage dans un
   exercice d'electricite. Une figure ne se choisit que sur une description courte et explicite. */
(function(){
  try{
    if(typeof window.figLibFor!=="function")return;
    var _f=window.figLibFor;
    window.figLibFor=function(d){
      var t=String(d==null?"":d).replace(/\s+/g," ").trim();
      if(t.length>120)return null;
      return _f.apply(this,arguments);
    };
  }catch(e){}
})();
/* ===== 22b. consigne de figure restee en texte : on la retire =====
   Quand le modele ecrit une figure libre, la consigne (« fig graph: 0..5 ; ... ») arrivait
   jusqu'au document, en clair, au milieu de l'enonce. On la remplace par le marqueur honnete,
   sans toucher au texte des questions. */
(function(){
  try{
    if(typeof window.ensureFigs!=="function")return;
    var _e=window.ensureFigs;
    window.ensureFigs=function(md){
      var t=_e.apply(this,arguments);
      try{
        t=String(t).replace(/(^|\n)[ \t]*fig[ \t]+(graph|circuit|loop|forces|curve|axes|schema|sch\u00e9ma)\b[^\n]*/gi,"\n\n[Figure non reproduite]\n\n");
        t=String(t).replace(/(^|\n)[ \t]*```(?:fig|svg)[ \t]*[^\n]*\n[\s\S]*?```/g,"\n\n[Figure non reproduite]\n\n");
      }catch(e){}
      return t;
    };
  }catch(e){}
})();
/* ===== 22c. la consigne de figure ne doit pas s'afficher dans le document ouvert =====
   L'ecran du document rend le markdown enregistre ; un bloc de figure non dessinable y
   apparaissait en clair (« fig graph: 0..5 ; ... »). On nettoie a l'ouverture, sans jamais
   toucher au texte des questions. */
(function(){
  try{
    if(typeof window.ui_open!=="function")return;
    var _o=window.ui_open;
    var clean=function(md){
      var t=String(md||"");
      t=t.replace(/```(?:fig|svg)[ \t]*[^\n]*\r?\n[\s\S]*?```/g,"\n\n[Figure non reproduite]\n\n");
      t=t.replace(/(^|\n)[ \t]*fig[ \t]+(graph|circuit|loop|forces|curve|axes|schema|sch\u00e9ma)\b[^\n]*/gi,"\n\n[Figure non reproduite]\n\n");
      return t;
    };
    window.ui_open=function(id){
      try{
        var d=(typeof DB!=="undefined")?DB.find(function(x){return x.id==id}):null;
        if(d&&typeof d.md==="string"){
          var n=clean(d.md);
          if(n!==d.md){d.md=n;try{store.set("docs",DB)}catch(e){}}
        }
      }catch(e){}
      return _o.apply(this,arguments);
    };
  }catch(e){}
})();
/* ===== 23. deux avertissements non bloquants =====
   (a) une question qui renvoie a une figure du meme bloc quand cette figure a echoue ;
   (b) un document dont la reponse s'est arretee sur MAX_TOKENS (fait du fournisseur, garde tel quel).
   Aucun des deux n'empeche l'impression ni l'export. */
(function(){
  try{
    /* garder le motif de fin renvoye par le fournisseur */
    if(typeof window.httpPost==="function"){
      var _hp=window.httpPost;
      window.httpPost=function(url){
        var p=_hp.apply(this,arguments);
        try{
          if(String(url||"").indexOf(":generateContent")>=0&&p&&typeof p.then==="function"){
            return p.then(function(r){
              try{
                var j=(r&&r.j)||{};
                var fin=(j.candidates&&j.candidates[0]&&j.candidates[0].finishReason)||null;
                window.EG_FIN=fin;
              }catch(e){}
              return r;
            });
          }
        }catch(e){}
        return p;
      };
    }
    /* apres une generation : marquer le document si le fournisseur a coupe */
    if(typeof window.ui_gen==="function"){
      var _g=window.ui_gen;
      window.ui_gen=function(){
        try{window.EG_FIN=undefined}catch(e){}
        var after=function(){
          try{
            if(window.EG_FIN==="MAX_TOKENS"&&typeof DB!=="undefined"&&DB&&DB[0]){
              DB[0].egCut="MAX_TOKENS";try{store.set("docs",DB)}catch(e){};try{render()}catch(e){}
            }
          }catch(e){}
        };
        var r=_g.apply(this,arguments);
        if(r&&typeof r.then==="function")return r.then(function(v){after();return v},function(e){after();throw e});
        after();return r;
      };
    }
  }catch(e){}
})();
/* ===== 24. affichage des deux avertissements (jamais bloquants) ===== */
(function(){
  try{
    if(typeof window.ui_open!=="function")return;
    var _o=window.ui_open;
    function ar(){try{return typeof L8!=="undefined"&&L8==="ar"}catch(e){return false}}
    function paper(){return document.getElementById("paper")||document.getElementById("main")}
    function mk(txt,amber){
      var d=document.createElement("div");d.className="egnote";
      d.setAttribute("style","margin:6px 0 10px;padding:8px 10px;border-radius:10px;font-size:12px;line-height:1.4;"+
        (amber?"border:1px solid #F0B429;background:#FFF8E6;color:#7A4E00":"border:1px solid #CBD5E1;background:#F1F5F9;color:#334155"));
      d.textContent=txt;return d;
    }
    function notes(){
      try{
        var p=paper();if(!p)return;
        var old=p.querySelectorAll(".egnote");for(var i=0;i<old.length;i++)old[i].parentNode.removeChild(old[i]);
        var A=ar();
        /* (b) coupe signalee par le fournisseur */
        try{
          var d=null,id=window.__egOpenId;
          if(typeof DB!=="undefined")d=DB.filter(function(x){return x.id==id})[0];
          if(d&&d.egCut==="MAX_TOKENS"){
            p.insertBefore(mk(A?"\u062a\u0648\u0642\u0641 \u0627\u0644\u062c\u0648\u0627\u0628 \u0639\u0646\u062f \u062d\u062f \u0627\u0644\u0637\u0648\u0644 \u0644\u062f\u0649 \u0627\u0644\u0645\u0648\u0641\u0631 (MAX_TOKENS). \u0627\u0644\u0648\u062b\u064a\u0642\u0629 \u0642\u062f \u062a\u0643\u0648\u0646 \u063a\u064a\u0631 \u0643\u0627\u0645\u0644\u0629."
              :"La réponse s'est arrêtée sur la limite de longueur du fournisseur (MAX_TOKENS). Le document peut être incomplet.",1),p.firstChild);
          }
        }catch(e){}
        /* (a) une question renvoie a une figure, et cette figure a echoue dans le meme bloc.
           Le bloc = le dernier titre (Exercice / Partie) avant la question. */
        try{
          var nodes=[],all=p.querySelectorAll("h1,h2,h3,h4,p,li,div.ctxbox,div.sec"),z;
          for(z=0;z<all.length;z++)nodes.push(all[z]);
          var blocks={},order=[],cur="__top";
          order.push(cur);blocks[cur]={fail:[],ref:[]};
          for(z=0;z<nodes.length;z++){
            var el=nodes[z],t2=el.textContent||"";
            if(/^H[1-4]$/.test(el.tagName)){cur="b"+z;order.push(cur);blocks[cur]={fail:[],ref:[]};continue}
            if(!blocks[cur])blocks[cur]={fail:[],ref:[]};
            if(/\[?Figure non reproduite\]?/i.test(t2)||/n[\u2019']a pas pu \u00eatre g\u00e9n\u00e9r/i.test(t2))blocks[cur].fail.push(el);
            else if(/(ci-dessous|ci-contre|ci-dessus|figure\s*\d|figure ci|la figure|le sch[\u00e9e]ma|sch[\u00e9e]ma ci)/i.test(t2))blocks[cur].ref.push(el);
          }
          order.forEach(function(k){
            var B=blocks[k];
            if(!B||!B.fail.length||!B.ref.length)return;
            var last=B.fail[B.fail.length-1];
            var n2=mk(A?"\u0633\u0624\u0627\u0644 \u0645\u0631\u062a\u0628\u0637 \u0628\u0634\u0643\u0644 \u0644\u0645 \u064a\u064f\u0631\u0633\u0645: \u0631\u0627\u062c\u0639\u0647 \u0642\u0628\u0644 \u0627\u0644\u0637\u0628\u0639."
              :"Question liée à une figure qui n'a pas pu être dessinée : à vérifier avant d'imprimer.",0);
            if(last.parentNode===p)p.insertBefore(n2,last.nextSibling);else last.parentNode.appendChild(n2);
          });
        }catch(e){}
      }catch(e){}
    }
    window.ui_open=function(id){
      try{window.__egOpenId=id}catch(e){}
      var r=_o.apply(this,arguments);
      setTimeout(notes,80);setTimeout(notes,500);
      return r;
    };
    window.egNotes=notes;
  }catch(e){}
})();

/* ===== 7. clé API : gemCfg() expose enfin la clé du fournisseur =====
   Défaut corrigé : quatre endroits testaient cfg.key sur l'objet renvoyé par
   gemCfg(), qui ne contient que {order, provs}. La clé vit dans
   cfg.provs.gemini.key. Résultat : « Régénérer » une section et la réparation
   avant export refusaient toujours, même avec une clé enregistrée.
   Correctif minimal : gemCfg() renvoie aussi key, remplie seulement si le
   fournisseur est activé. Les quatre contrôles existants redeviennent justes,
   sans réécrire aucune de leurs fonctions. */
(function(){
  try{
    if(typeof window.gemCfg!=="function")return;
    var _g=window.gemCfg;
    window.gemCfg=function(){
      var c=_g.apply(this,arguments);
      try{
        var g=(c&&c.provs&&c.provs.gemini)||{};
        c.key=(g.on&&g.key)?g.key:"";
      }catch(e){}
      return c;
    };
  }catch(e){}
})();
/* ===== 8. panne du fournisseur : une reprise, et un message en francais =====
   Defaut corrige : une reponse 503/429 du fournisseur remontait telle quelle en
   anglais et la generation s'arretait. canRetry() existait deja mais n'etait
   utilise que par le scan photo. Ici : une seule reprise apres 2,5 s, puis un
   message lisible. Aucune reprise sur une cle refusee ni sur un modele inconnu. */
(function(){
  try{
    if(typeof window.callOne!=="function"||typeof window.canRetry!=="function")return;
    var _co=window.callOne,_cr=window.canRetry;
    function fr(e){
      if(!e||e._friendly)return e;
      var st=e._status;
      if(st==503||st==529){e.message="Le fournisseur est surcharge ("+st+"). Reessayez dans un instant.";e._friendly=1}
      else if(st==429){e.message="Trop de demandes en peu de temps (429). Patientez un instant puis reessayez.";e._friendly=1}
      return e;
    }
    window.callOne=async function(){
      try{return await _co.apply(this,arguments)}
      catch(e){
        if(_cr(e)){
          try{await new Promise(function(r){setTimeout(r,2500)});return await _co.apply(this,arguments)}
          catch(e2){e2._noRetry=1;throw fr(e2)}
        }
        throw fr(e);
      }
    };
    window.canRetry=function(e){if(e&&e._noRetry)return false;return _cr(e)};
  }catch(e){}
})();

/* ===== 9. diapositives a tableau : plus de cadre vide sous la table =====
   Defaut corrige : chaque diapositive a tableau dessine d'abord un panneau
   decoratif de 4,6 pouces de haut avec un contour visible, puis la table, qui
   elle s'arrete a son contenu. Le contour du panneau restait visible jusqu'en
   bas de la diapositive, comme un grand cadre vide.
   Ici on retire uniquement le contour de CE panneau (memes coordonnees, meme
   remplissage) ; la table garde ses bordures et le panneau garde son fond. */
(function(){
  try{
    if(typeof window.PptxGenJS!=="function"||!PptxGenJS.prototype||typeof PptxGenJS.prototype.addSlide!=="function")return;
    var _slide=PptxGenJS.prototype.addSlide,done=0;
    function patch(s){
      try{
        var pr=Object.getPrototypeOf(s);
        if(!pr||pr.__egNoFrame||typeof pr.addShape!=="function")return;
        var _sh=pr.addShape;
        pr.addShape=function(shape,opts){
          try{
            var o=opts||{};
            if(o.x===0.9&&o.y===2.0&&o.w===11.5&&o.h===4.6&&o.line&&o.fill&&o.fill.color){
              o.line={color:o.fill.color,width:0};
            }
          }catch(e){}
          return _sh.apply(this,arguments);
        };
        pr.__egNoFrame=1;done=1;
      }catch(e){}
    }
    PptxGenJS.prototype.addSlide=function(){
      var s=_slide.apply(this,arguments);
      if(!done)patch(s);
      return s;
    };
  }catch(e){}
})();

/* ===== 10. annee absente d'un sujet importe : le dire dans le document =====
   Defaut corrige : l'import d'un vrai sujet dont la couverture ne porte pas
   d'annee laisse le marqueur interne « ? » (sentinelle utilisee par le
   regroupement des pages). Ce marqueur finissait tel quel dans le titre du
   document exporte : « ## [? · Session Normale] ... ».
   Ici on ne touche pas a la sentinelle : on remplace le marqueur par
   « Annee a completer » au moment de fabriquer le PDF, et seulement sur ce
   marqueur exact. Les autres documents passent inchanges. */
(function(){
  try{
    if(typeof window.docPdfBlob!=="function")return;
    var _p=window.docPdfBlob;
    window.docPdfBlob=function(doc){
      try{
        if(doc&&typeof doc.md==="string"&&doc.md.indexOf("[? \u00b7 Session ")>-1){
          doc.md=doc.md.replace(/\[\? \u00b7 Session /g,"[Ann\u00e9e \u00e0 compl\u00e9ter \u00b7 Session ");
        }
      }catch(e){}
      return _p.apply(this,arguments);
    };
  }catch(e){}
})();

/* ===== 11. diaporama : plus de diapositive dupliquee =====
   Defaut corrige : sur une fiche pedagogique, le plan de diapositives sortait
   deux fois la meme diapositive (meme titre, meme texte, seul le numero de page
   differait). Le doublon est exact : on retire une diapositive seulement quand
   elle est identique a celle qui la precede, titre et contenu compris.
   Rien d'autre n'est touche : ni l'ordre, ni le contenu, ni les tables decoupees. */
(function(){
  try{
    if(typeof window.pptSlides!=="function")return;
    var _s=window.pptSlides;
    function key(s){
      if(!s)return "";
      return [s.title||"",(s.bullets||[]).join("\u0001"),(s.paras||[]).join("\u0001"),
        s.table?JSON.stringify(s.table):"",s.formula||"",s.img?"1":""].join("\u00a7");
    }
    window.pptSlides=function(){
      var list=_s.apply(this,arguments)||[];
      var out=[],prev=null,removed=0;
      for(var i=0;i<list.length;i++){
        var k=key(list[i]);
        if(k===prev){removed++;continue}
        out.push(list[i]);prev=k;
      }
      try{window.__egDeck={in:list.length,out:out.length,removed:removed}}catch(e){}
      return out;
    };
  }catch(e){}
})();

/* ---------- 7. un document vide ne s'exporte pas ; un import vide ne crée pas de document ----------
   Un PDF sans couche texte (scan, photocopie) traverse l'extraction avec zéro caractère et,
   quand une clé IA est configurée, sans aucun message. Le document était alors créé vide et
   l'export sortait une page avec l'en-tête seulement. On refuse les deux, et on dit quoi faire. */
(function(){
  function egLetters(t){return String(t||"").replace(/[^0-9A-Za-z\u00C0-\u024F]/g,"").length}
  var MSG_PDF="Ce document n'a pas de texte : l'export donnerait une page vide, il est annulé.\n\nCe qu'il faut faire : ouvrez le document et vérifiez qu'il contient bien le texte. S'il est vide, c'est que l'import n'a rien lu : réimportez un PDF qui contient du texte, ou collez l'énoncé à la main dans la zone d'import.";
  var MSG_IMP="Rien n'a été lu dans ce document : il n'a pas de couche texte (PDF scanné, photocopie ou image).\n\nCe qu'il faut faire : importez un PDF d'origine dont le texte se sélectionne, ou collez le texte à la main dans la zone d'import, ou passez le scan par une reconnaissance de caractères avant de l'importer.\n\nAucun document n'a été créé.";
  if(typeof docPdfBlob==="function"){
    var _dpb=docPdfBlob;
    docPdfBlob=async function(d,frame,imgs){
      var body=String((d&&d.md)||"");
      if(egLetters(body)<40){                       /* seul le cas vide est bloqué */
        try{alert(MSG_PDF)}catch(e){}
        throw new Error("document sans texte : export annulé");
      }
      return _dpb.apply(this,arguments);
    };
  }
  if(typeof ui_srcbuild==="function"){
    var _sb=ui_srcbuild;
    ui_srcbuild=async function(origin){
      var txt="";
      try{txt=String(((document.getElementById("s_paste")&&document.getElementById("s_paste").value)||(typeof fm!=="undefined"&&fm.pasteTxt)||"")).trim()}catch(e){}
      if(txt&&egLetters(txt)<40){try{alert(MSG_IMP)}catch(e){}return}
      return _sb.apply(this,arguments);
    };
  }
})();

/* ---------- 8. le repère du corrigé : une ligne à lui, espaces et casse libres ----------
   Un corrigé scanné écrit « === CORRECTION === » ou « =======CORRECTION======= » ne partageait
   pas la série : tout restait dans l'énoncé et le corrigé sortait vide. On lit le repère sur une
   ligne entière, avec des espaces autour des mots et au moins trois « = », puis on le remet sous
   la forme que le reste de l'application attend. Aucun contenu n'est déplacé ni supprimé. */
(function(){
  var RX=/^[ \t]*=+[ \t]*CORRECTION[ \t]*=+[ \t]*$/gim;
  function egNormCor(md){
    var s=String(md||"");
    if(!/correction/i.test(s))return s;
    return s.replace(RX,"===CORRECTION===");
  }
  try{window.egNormCor=egNormCor}catch(e){}
  if(typeof serieParts==="function"){
    var _sp=serieParts;
    serieParts=function(d){
      try{
        if(d&&typeof d.md==="string"){
          var n=egNormCor(d.md);
          if(n!==d.md){var c={};for(var k in d)c[k]=d[k];c.md=n;d=c}
        }
      }catch(e){}
      return _sp.apply(this,arguments);
    };
  }
  if(typeof docPdfBlob==="function"){
    var _dpb2=docPdfBlob;
    docPdfBlob=async function(d,frame,imgs){
      try{
        var t=String((d&&d.title)||"");
        var sp=(typeof serieParts==="function")?serieParts(d):null;
        if(sp&&/corrig/i.test(t)){
          var L=function(x){return String(x||"").replace(/[^0-9A-Za-z\u00C0-\u024F]/g,"").length};
          if(L(sp.co)<40&&L(sp.ex)>=40){
            alert("Ce document s'appelle « Corrigé » mais il ne contient pas de corrigé : le PDF n'aurait que l'énoncé.\n\nCe qu'il faut faire : vérifiez que le texte importé contient bien la partie corrigé, ou exportez-le comme une série d'exercices (sans « Corrigé » dans le titre).");
            throw new Error("corrigé vide : export annulé");
          }
        }
      }catch(e){if(e&&/corrigé vide/.test(String(e.message)))throw e}
      return _dpb2.apply(this,arguments);
    };
  }
})();

/* ---------- 9. un scan de fiche pédagogique s'importe comme une fiche ----------
   L'import ne cherchait que des blocs « Exercice N » : une fiche scannée ne produisait aucun
   document. Si le texte n'a aucun exercice mais porte au moins trois sections de fiche, on crée
   une fiche pédagogique et ses sections deviennent les titres du document. Le texte n'est pas
   réécrit : seuls les noms de section passent en titre. */
(function(){
  var SEC=["Identification","Cadre pédagogique","Objectifs spécifiques","Objectifs","Mise en situation","Déroulement","Remédiation","Prérequis","Matériel","Évaluation","Contenu","Activités"];
  var RXSEC=null;
  try{RXSEC=new RegExp("^[ \\t]*("+SEC.join("|")+")[ \\t]*:?[ \\t]*$","i")}catch(e){}
  function egFicheScore(txt){
    var t=String(txt||"");var n=0;
    for(var i=0;i<SEC.length;i++){
      try{if(new RegExp("(^|\\n)[ \\t]*"+SEC[i].replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"i").test(t))n++}catch(e){}
    }
    return n;
  }
  function egFicheMd(txt,title){
    var out=[];var L=String(txt||"").replace(/\r/g,"").split("\n");
    /* le texte scanné répète souvent « Fiche pédagogique : … » en première ligne : on ne la garde pas deux fois */
    while(L.length&&!L[0].trim())L.shift();
    if(L.length&&/^\s*fiche\b/i.test(L[0])&&L[0].length<90)L.shift();
    out.push("# Fiche pédagogique : "+String(title||"").trim());
    out.push("");
    for(var i=0;i<L.length;i++){
      var l=L[i];
      var m=RXSEC?l.match(RXSEC):null;
      if(m){out.push("## "+m[1].charAt(0).toUpperCase()+m[1].slice(1)+" :");out.push("");continue}
      /* un tableau scanné arrive en lignes « a | b | c » : on en fait un vrai tableau Markdown,
         sinon le planificateur jette la ligne et la section disparaît de la diapo */
      if(l.indexOf("|")>=0&&l.split("|").length>=2&&l.trim().replace(/[|\s-]/g,"").length>0){
        var rows=[];var j=i;
        while(j<L.length&&L[j].indexOf("|")>=0&&L[j].split("|").length>=2){rows.push(L[j].split("|").map(function(c){return c.trim()}));j++}
        if(rows.length){
          var n=rows[0].length;out.push("| "+rows[0].join(" | ")+" |");
          out.push("| "+rows[0].map(function(){return "---"}).join(" | ")+" |");
          for(var r=1;r<rows.length;r++){var rr=rows[r].slice(0,n);while(rr.length<n)rr.push("");out.push("| "+rr.join(" | ")+" |")}
          out.push("");i=j-1;continue;
        }
      }
      /* « Matière : Physique-Chimie » est une ligne de contenu, pas une ligne vide :
         on la garde comme élément de liste pour que la section reste dans le diaporama */
      var kv=l.match(/^[ \t]*([^:|]{2,40})[ \t]*:[ \t]*(\S.*)$/);
      if(kv){out.push("- **"+kv[1].trim()+"** : "+kv[2].trim());continue}
      out.push(l);
    }
    return out.join("\n").replace(/\n{3,}/g,"\n\n").replace(/\s+$/,"");
  }
  try{window.egFicheScore=egFicheScore;window.egFicheMd=egFicheMd}catch(e){}
  if(typeof ui_srcbuild==="function"){
    var _sb2=ui_srcbuild;
    ui_srcbuild=async function(origin){
      var txt="";
      try{txt=String(((document.getElementById("s_paste")&&document.getElementById("s_paste").value)||(typeof fm!=="undefined"&&fm.pasteTxt)||"")).trim()}catch(e){}
      if(txt){
        var hasEx=/(^|\n)[ \t]*(#{1,4}[ \t]*)?Exercice[ \t]*0?\d/i.test(txt);
        var sc=egFicheScore(txt);
        if(!hasEx&&sc>=3){
          var md=egFicheMd(txt,(typeof fm!=="undefined"&&fm.lesson)||"");
          var d={id:"src"+Date.now().toString(36),kind:"fiche",md:md,title:((typeof fm!=="undefined"&&fm.lesson)||"Fiche"),dl:(typeof fm!=="undefined"&&fm.dl)||"fr",level:(typeof fm!=="undefined"&&fm.level)||"",stream:(typeof fm!=="undefined"&&fm.stream)||"",ts:Date.now()};
          try{d.srcOrigin="scan"}catch(e){}
          try{DB.unshift(d);store.set("docs",DB);CUR=d.id;PG="doc";render()}catch(e){}
          try{toast("Fiche reconnue : importée comme fiche pédagogique")}catch(e){}
          return;
        }
      }
      return _sb2.apply(this,arguments);
    };
  }
})();
window.__EG_EXAMS_CAT=[{"year":2026,"session":"normale","stream":"ar","source":null,"paper":null,"key":null,"fmt":null,"status":"not_published","dead":"L'édition arabe de cette épreuve n'est pas encore publiée."},{"year":2026,"session":"rattrapage","stream":"ar","source":null,"paper":null,"key":null,"fmt":null,"status":"not_published","dead":"L'édition arabe de cette épreuve n'est pas encore publiée."},{"year":2026,"session":"normale","stream":"fr","source":"AdrarPhysic","paper":"https://drive.google.com/file/d/1TjUbLhuYc5Qlw7O2FxrlSix9mdISxsFL/view","key":null,"fmt":"pdf","dead":"La copie AdrarPhysic ne s'ouvre pas. Réessaie plus tard ou ouvre adrarphysic.fr.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/pcf-2026-normale-sujet.pdf","hosted":"EduGen","mirrorKind":"scan-watermarked"},{"year":2026,"session":"rattrapage","stream":"fr","source":"AdrarPhysic","paper":"https://drive.google.com/file/d/1gEsCnPv0r7NEeAJNh2V8rNhDpBPCXiR3/view","key":null,"fmt":"pdf","dead":"La copie AdrarPhysic ne s'ouvre pas. Réessaie plus tard ou ouvre adrarphysic.fr.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/pcf-2026-rattrapage-sujet.pdf","hosted":"EduGen","mirrorKind":"scan-watermarked"},{"year":2025,"session":"normale","stream":"ar","source":null,"paper":null,"key":null,"fmt":null,"status":"not_published","dead":"L'édition arabe de cette épreuve n'est pas encore publiée."},{"year":2025,"session":"rattrapage","stream":"ar","source":null,"paper":null,"key":null,"fmt":null,"status":"not_published","dead":"L'édition arabe de cette épreuve n'est pas encore publiée."},{"year":2025,"session":"normale","stream":"fr","source":"AdrarPhysic","paper":"https://drive.google.com/file/d/1ZToIqTGwLTqXwNMtwjE8SAWuPoXNbLw8/view","key":"https://drive.google.com/file/d/1ViUsPmH0UiebDX4UPI5xqa5NmGq9rP62/view","fmt":"pdf","dead":"La copie AdrarPhysic ne s'ouvre pas. Réessaie plus tard ou ouvre adrarphysic.fr.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/pcf-2025-normale-sujet.pdf","mirrorKey":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/pcf-2025-normale-corrige.pdf","hosted":"EduGen","mirrorKind":"scan-watermarked"},{"year":2025,"session":"rattrapage","stream":"fr","source":"AdrarPhysic","paper":"https://drive.google.com/file/d/1tHGgYHI8_qhUu0vsWKX_BQeT551JWG6x/view","key":null,"fmt":"pdf","dead":"La copie AdrarPhysic ne s'ouvre pas. Réessaie plus tard ou ouvre adrarphysic.fr.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/pcf-2025-rattrapage-sujet.pdf","hosted":"EduGen","mirrorKind":"scan-watermarked"},{"year":2024,"session":"normale","stream":"ar","source":null,"paper":null,"key":null,"fmt":null,"status":"not_published","dead":"L'édition arabe de cette épreuve n'est pas encore publiée."},{"year":2024,"session":"rattrapage","stream":"ar","source":null,"paper":null,"key":null,"fmt":null,"status":"not_published","dead":"L'édition arabe de cette épreuve n'est pas encore publiée."},{"year":2024,"session":"normale","stream":"fr","source":"AdrarPhysic","paper":"https://drive.google.com/file/d/1mmmHC2MURUsI0GuzrpICD6AqCqb1ThX4/view","key":"https://drive.google.com/file/d/1n8AdnHKo8TES9VwRItJDh_hXZqCw2xiW/view","fmt":"pdf","dead":"La copie AdrarPhysic ne s'ouvre pas. Réessaie plus tard ou ouvre adrarphysic.fr.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/mm-2024-normale-fr-sujet.pdf","mirrorKey":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/pcf-2024-normale-corrige.pdf","hosted":"Moutamadris","mirrorKind":"clean","mirrorSource":"Moutamadris","mirrorKindKey":"scan-watermarked"},{"year":2024,"session":"rattrapage","stream":"fr","source":"book","paper":"book p.13","key":"book: correction ELHAFYANI","fmt":"scan","note":"scan, compiler footer","dead":"Épreuve issue d'un scan (livre ELHAFYANI) : pas encore disponible ici.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/mm-2024-rattrapage-fr-sujet.pdf","mirrorKind":"clean","mirrorSource":"Moutamadris","hosted":"Moutamadris"},{"year":2023,"session":"normale","stream":"ar","source":null,"paper":null,"key":null,"fmt":null,"status":"not_published","dead":"L'édition arabe de cette épreuve n'est pas encore publiée."},{"year":2023,"session":"rattrapage","stream":"ar","source":null,"paper":null,"key":null,"fmt":null,"status":"not_published","dead":"L'édition arabe de cette épreuve n'est pas encore publiée."},{"year":2023,"session":"normale","stream":"fr","source":"AdrarPhysic","paper":"https://drive.google.com/file/d/1iRsTADq09_VHr7dN55jD4XCtusnD20og/view","key":"https://drive.google.com/file/d/1a4RLl8AuKVJKJyIHlKEhqXaF09z7uTgx/view","fmt":"pdf","dead":"La copie AdrarPhysic ne s'ouvre pas. Réessaie plus tard ou ouvre adrarphysic.fr.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/pcf-2023-normale-sujet.pdf","mirrorKey":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/pcf-2023-normale-corrige.pdf","hosted":"EduGen","mirrorKind":"scan-watermarked"},{"year":2023,"session":"rattrapage","stream":"fr","source":"AdrarPhysic","paper":"https://drive.google.com/file/d/1BhAQ1iGoOoQDlKtwdzGzYJsxnI3h83SE/view","key":"https://drive.google.com/file/d/1oCMccmKN8yCMcztND5hWvzn_ruati6-i/view","fmt":"pdf","dead":"La copie AdrarPhysic ne s'ouvre pas. Réessaie plus tard ou ouvre adrarphysic.fr.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/pcf-2023-rattrapage-sujet.pdf","mirrorKey":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/pcf-2023-rattrapage-corrige.pdf","hosted":"EduGen","mirrorKind":"scan-watermarked"},{"year":2022,"session":"normale","stream":"ar","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2022/NS%2028.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2022/NR28.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma."},{"year":2022,"session":"rattrapage","stream":"ar","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2022/RS%2028.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2022/RR%2028.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma."},{"year":2022,"session":"normale","stream":"fr","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2022/NS%2028F.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2022/NR%2028F.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/pcf-2022-normale-sujet.pdf","mirrorKey":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/pcf-2022-normale-corrige.pdf","hosted":"EduGen","mirrorKind":"scan-watermarked"},{"year":2022,"session":"rattrapage","stream":"fr","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2022/RS%2028F.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2022/RR%2028F.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/pcf-2022-rattrapage-sujet.pdf","mirrorKey":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/pcf-2022-rattrapage-corrige.pdf","hosted":"EduGen","mirrorKind":"scan-watermarked"},{"year":2021,"session":"normale","stream":"ar","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2021/NS28.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2021/NR28.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma."},{"year":2021,"session":"rattrapage","stream":"ar","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2021/RS28%20PC%20PC.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2021/RR28%20PC%20PC.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma."},{"year":2021,"session":"normale","stream":"fr","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2021/NS28F.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2021/NR28F.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/pcf-2021-normale-sujet.pdf","mirrorKey":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/pcf-2021-normale-corrige.pdf","hosted":"EduGen","mirrorKind":"scan-watermarked"},{"year":2021,"session":"rattrapage","stream":"fr","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2021/RS28F%20PC%20PC.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2021/RR28F%20PC%20PC.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/pcf-2021-rattrapage-sujet.pdf","mirrorKey":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/pcf-2021-rattrapage-corrige.pdf","hosted":"EduGen","mirrorKind":"scan-watermarked"},{"year":2020,"session":"normale","stream":"ar","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2020/NS%2028.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2020/NR%2028.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma."},{"year":2020,"session":"rattrapage","stream":"ar","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2020/RS%2028.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2020/RR%2028.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma."},{"year":2020,"session":"normale","stream":"fr","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2020/NS%2028F.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2020/NR%2028F.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/pcf-2020-normale-sujet.pdf","mirrorKey":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/pcf-2020-normale-corrige.pdf","hosted":"EduGen","mirrorKind":"scan-watermarked"},{"year":2020,"session":"rattrapage","stream":"fr","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2020/RS%2028F.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2020/RR%2028F.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma."},{"year":2019,"session":"normale","stream":"ar","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2019/NS28.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2019/NR28.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/mm-2019-normale-ar-sujet.pdf","mirrorKey":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/mm-2019-normale-ar-corrige.pdf","mirrorKind":"clean","mirrorSource":"Moutamadris","hosted":"Moutamadris"},{"year":2019,"session":"rattrapage","stream":"ar","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2019/RS%2028.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2019/RR28.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma."},{"year":2019,"session":"normale","stream":"fr","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2019/NS28F.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2019/NR28F.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/pcf-2019-normale-sujet.pdf","mirrorKey":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/pcf-2019-normale-corrige.pdf","hosted":"EduGen","mirrorKind":"scan-watermarked"},{"year":2019,"session":"rattrapage","stream":"fr","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2019/RS%2028F.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2019/RR28F.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/pcf-2019-rattrapage-sujet.pdf","mirrorKey":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/pcf-2019-rattrapage-corrige.pdf","hosted":"EduGen","mirrorKind":"scan-watermarked"},{"year":2018,"session":"normale","stream":"ar","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2018/NS%2028.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2018/NR%2028.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma."},{"year":2018,"session":"rattrapage","stream":"ar","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2018/RS28.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2018/RR%2028%20.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma."},{"year":2018,"session":"normale","stream":"fr","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2018/NS%2028F.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2018/NR%2028F.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/pcf-2018-normale-sujet.pdf","mirrorKey":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/pcf-2018-normale-corrige.pdf","hosted":"EduGen","mirrorKind":"scan-watermarked"},{"year":2018,"session":"rattrapage","stream":"fr","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2018/RS28F.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2018/RR%2028F.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/pcf-2018-rattrapage-sujet.pdf","mirrorKey":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/pcf-2018-rattrapage-corrige.pdf","hosted":"EduGen","mirrorKind":"scan-watermarked"},{"year":2017,"session":"normale","stream":"ar","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2017/sujets%202017/NS28.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2017/reponses%202017/NR28.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma."},{"year":2017,"session":"rattrapage","stream":"ar","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2017/sujets%202017/RS28.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2017/reponses%202017/RR28%20.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma."},{"year":2017,"session":"normale","stream":"fr","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2017/sujets%202017/NS28F.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2017/reponses%202017/NR28F%20.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/mm-2017-normale-fr-sujet.pdf","mirrorKey":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/pcf-2017-normale-corrige.pdf","hosted":"Moutamadris","mirrorKind":"clean","mirrorSource":"Moutamadris","mirrorKindKey":"scan-watermarked"},{"year":2017,"session":"rattrapage","stream":"fr","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2017/sujets%202017/RS28F.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2017/reponses%202017/RR28F%20.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/pcf-2017-rattrapage-sujet.pdf","mirrorKey":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/pcf-2017-rattrapage-corrige.pdf","hosted":"EduGen","mirrorKind":"scan-watermarked"},{"year":2016,"session":"normale","stream":"ar","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2016/sujets%202016/NS28.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2016/reponses%202016/NR28.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/mm-2016-normale-ar-sujet.pdf","mirrorKind":"clean","mirrorSource":"Moutamadris","hosted":"Moutamadris"},{"year":2016,"session":"rattrapage","stream":"ar","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2016/sujets%202016/RS28.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2016/reponses%202016/RR28.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/mm-2016-rattrapage-ar-sujet.pdf","mirrorKind":"clean","mirrorSource":"Moutamadris","hosted":"Moutamadris"},{"year":2016,"session":"normale","stream":"fr","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2016/sujets%202016/NS28F.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2016/reponses%202016/NR28F.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/pcf-2016-normale-sujet.pdf","mirrorKey":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/pcf-2016-normale-corrige.pdf","hosted":"EduGen","mirrorKind":"scan-watermarked"},{"year":2016,"session":"rattrapage","stream":"fr","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2016/sujets%202016/RS28F.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2016/reponses%202016/RR28F.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/pcf-2016-rattrapage-sujet.pdf","hosted":"EduGen","mirrorKind":"scan-watermarked"},{"year":2015,"session":"normale","stream":"ar","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2015/sujets%202015/NS%2028.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2015/reponses%202015/NR%2028.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/mm-2015-normale-ar-sujet.pdf","mirrorKind":"clean","mirrorSource":"Moutamadris","hosted":"Moutamadris"},{"year":2015,"session":"rattrapage","stream":"ar","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2015/sujets%202015/RS%2028.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2015/reponses%202015/RR%2028.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/mm-2015-rattrapage-ar-sujet.pdf","mirrorKind":"clean","mirrorSource":"Moutamadris","hosted":"Moutamadris"},{"year":2014,"session":"normale","stream":"ar","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2014/sujet2014/NS28.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2014/reponse2014/NR28.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/mm-2014-normale-ar-sujet.pdf","mirrorKind":"clean","mirrorSource":"Moutamadris","hosted":"Moutamadris"},{"year":2014,"session":"rattrapage","stream":"ar","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2014/sujet2014/RS28.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2014/reponse2014/RR28.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/mm-2014-rattrapage-ar-sujet.pdf","mirrorKind":"clean","mirrorSource":"Moutamadris","hosted":"Moutamadris"},{"year":2013,"session":"normale","stream":"ar","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2013/sujets2013/NS28.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2013/Reponses2013/NR28.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/mm-2013-normale-ar-sujet.pdf","mirrorKind":"clean","mirrorSource":"Moutamadris","hosted":"Moutamadris"},{"year":2013,"session":"rattrapage","stream":"ar","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2013/sujets2013/RS28.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2013/Reponses2013/RR28.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/mm-2013-rattrapage-ar-sujet.pdf","mirrorKey":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/mm-2013-rattrapage-ar-corrige.pdf","mirrorKind":"clean","mirrorSource":"Moutamadris","hosted":"Moutamadris"},{"year":2012,"session":"normale","stream":"ar","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2012/28NS.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2012/28NR.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/mm-2012-normale-ar-sujet.pdf","mirrorKind":"clean","mirrorSource":"Moutamadris","hosted":"Moutamadris"},{"year":2012,"session":"rattrapage","stream":"ar","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2012/28RS.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2012/28RR.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/mm-2012-rattrapage-ar-sujet.pdf","mirrorKind":"clean","mirrorSource":"Moutamadris","hosted":"Moutamadris"},{"year":2011,"session":"normale","stream":"ar","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2011/28NS.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2011/28NR.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/mm-2011-normale-ar-sujet.pdf","mirrorKind":"clean","mirrorSource":"Moutamadris","hosted":"Moutamadris"},{"year":2011,"session":"rattrapage","stream":"ar","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2011/28RS.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2011/28RR.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma."},{"year":2010,"session":"normale","stream":"ar","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2010/28NS.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2010/28NR.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/mm-2010-normale-ar-sujet.pdf","mirrorKind":"clean","mirrorSource":"Moutamadris","hosted":"Moutamadris"},{"year":2010,"session":"rattrapage","stream":"ar","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/2010/28RS.pdf","key":"https://cnee.men.gov.ma/NATIONAL/2010/28RR.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/mm-2010-rattrapage-ar-sujet.pdf","mirrorKind":"clean","mirrorSource":"Moutamadris","hosted":"Moutamadris"},{"year":2009,"session":"normale","stream":"ar","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/NS_2009/pc/sc_phys","key":"https://cnee.men.gov.ma/NATIONAL/NR_2009/NR_pc/pc_%20sc-physique","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/mm-2009-normale-ar-sujet.pdf","mirrorKind":"clean","mirrorSource":"Moutamadris","hosted":"Moutamadris"},{"year":2009,"session":"rattrapage","stream":"ar","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/RS_2009/RS_pc/pc_sc_ph","key":"https://cnee.men.gov.ma/NATIONAL/RR_2009/RR_pc/physique_sc-phys.pdf","fmt":"pdf","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma."},{"year":2008,"session":"normale","stream":"ar","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/NS_2008/NS_pc/pc_sc_ex.doc","key":"https://cnee.men.gov.ma/NATIONAL/NR_2008/NR_pc/pc_sc_ex_phys.doc","fmt":"doc","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/mm-2008-normale-ar-sujet.pdf","mirrorKind":"clean","mirrorSource":"Moutamadris","hosted":"Moutamadris"},{"year":2008,"session":"rattrapage","stream":"ar","source":"CNEE","paper":"https://cnee.men.gov.ma/NATIONAL/RS_2008/RS_pc/pc_sc_ph.doc","key":"https://cnee.men.gov.ma/NATIONAL/RR_2008/RR_pc/pc_sc_phys.doc","fmt":"doc","dead":"Le lien du Ministère ne répond pas. Réessaie plus tard ou ouvre cnee.men.gov.ma.","mirrorPaper":"https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/mm-2008-rattrapage-ar-sujet.pdf","mirrorKind":"clean","mirrorSource":"Moutamadris","hosted":"Moutamadris"}];
/* ===== EduGen AI — Archive des examens nationaux (2026-12-15) =====
   Ajouté à edugen-fix.js : bouton flottant + écran plein.
   Rien n'est embarqué dans l'APK : chaque ligne pointe sur le fichier d'origine
   (Ministère/CNEE, AdrarPhysic) et l'application garde une copie sur le téléphone
   la première fois qu'on ouvre une épreuve.
   Une ligne ne reste jamais vide : année, session, filière et source d'abord,
   puis le message d'échec propre à la source, puis deux actions. */
(function(){
  "use strict";
  if(window.__egExams)return; window.__egExams=1;

  /* ---------- données ---------- */
  var CAT=window.__EG_EXAMS_CAT||[];

  /* ---------- styles ---------- */
  var CSS=[
    "#egx-fab{position:fixed;right:14px;bottom:76px;z-index:9000;display:flex;align-items:center;gap:8px;",
    "padding:10px 14px;border-radius:999px;border:1px solid rgba(0,0,0,.12);background:#fff;color:#111;",
    "font:600 14px/1 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.18);cursor:pointer}",
    "#egx-fab svg{width:18px;height:18px}",
    "#egx{position:fixed;inset:0;z-index:9500;background:#f6f7f9;color:#111;display:none;flex-direction:column;",
    "font:15px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}",
    "#egx.on{display:flex}",
    "#egx-hd{display:flex;align-items:center;gap:10px;padding:14px 16px;background:#fff;border-bottom:1px solid #e6e8ec}",
    "#egx-hd b{font-size:16px;flex:1}",
    "#egx-x{border:0;background:#eef0f3;border-radius:10px;width:34px;height:34px;font-size:18px;cursor:pointer}",
    "#egx-bd{flex:1;overflow:auto;padding:14px 16px 90px}",
    ".egx-lbl{font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:#6b7280;margin:14px 0 6px}",
    ".egx-row{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px}",
    ".egx-chip{flex:0 0 auto;padding:8px 12px;border-radius:999px;border:1px solid #d7dbe2;background:#fff;font-size:14px;cursor:pointer}",
    ".egx-chip.on{background:#111;color:#fff;border-color:#111}",
    ".egx-chip.off{opacity:.45}",
    ".egx-card{background:#fff;border:1px solid #e6e8ec;border-radius:14px;padding:14px;margin-top:10px}",
    ".egx-card h3{margin:0 0 4px;font-size:15px}",
    ".egx-meta{font-size:13px;color:#6b7280;margin-bottom:10px}",
    ".egx-btns{display:flex;gap:8px;flex-wrap:wrap}",
    ".egx-b{border:0;border-radius:10px;padding:10px 14px;font-size:14px;font-weight:600;cursor:pointer;background:#111;color:#fff}",
    ".egx-b.sec{background:#eef0f3;color:#111}",
    ".egx-b[disabled]{opacity:.4;cursor:default}",
    ".egx-note{margin-top:10px;font-size:13px;color:#8a5a00;background:#fff7e6;border:1px solid #ffe0a3;border-radius:10px;padding:10px}",
    ".egx-err{margin-top:10px;font-size:13px;color:#8b1a1a;background:#fdecec;border:1px solid #f6c9c9;border-radius:10px;padding:10px}",
    ".egx-src{font-size:12px;color:#6b7280;margin-top:8px}",
    "#egx-rd{position:fixed;inset:0;z-index:9600;background:#222;display:none;flex-direction:column}",
    "#egx-rd.on{display:flex}",
    "#egx-rd-hd{display:flex;align-items:center;gap:10px;padding:10px 12px;background:#111;color:#fff;font-size:14px}",
    "#egx-rd-hd b{flex:1;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    "#egx-rd-hd button{border:0;background:#333;color:#fff;border-radius:8px;padding:7px 10px;font-size:13px;cursor:pointer}",
    "#egx-rd-bd{flex:1;overflow:auto;padding:10px;text-align:center}",
    "#egx-rd-bd canvas{max-width:100%;margin:0 auto 10px;display:block;background:#fff;border-radius:4px}",
    ".egx-spin{padding:40px;color:#ddd;font-size:14px}"
  ].join("");

  /* ---------- panneau « Mises à jour » : version installée + version publiée, lisible ---------- */
  var EGX_VER_RAW="https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/version.json";
  function egUpdRefreshFix(){
    var mine=document.getElementById("egupd_mine"),pub=document.getElementById("egupd_pub"),
        note=document.getElementById("egupd_note"),btn=document.getElementById("egupd_btn");
    if(!note)return;
    if(btn)btn.style.display="none";
    var local=null;
    if(mine)mine.textContent="build …";
    if(pub)pub.textContent="build …";
    fetch("build.json",{cache:"no-store"}).then(function(r){return r.json()}).then(function(j){
      local=(j&&j.build)||null;
      if(mine)mine.textContent=local?("build "+local):"build inconnu";
      return fetch(EGX_VER_RAW,{cache:"no-store"});
    }).then(function(r){
      if(!r.ok)throw new Error("HTTP "+r.status);
      return r.json();
    }).then(function(j){
      var p=(j&&j.build)||null;
      if(pub)pub.textContent=p?("build "+p):"build inconnu";
      if(!p){note.textContent="La version publiée n'a pas pu être lue : le fichier publié est vide ou illisible.";return}
      if(local&&p>local){note.textContent="Nouvelle version disponible : build "+p+". Ouvre le lien de téléchargement pour l'installer.";return}
      if(local&&p===local){note.textContent="À jour : build "+local+".";return}
      note.textContent="La version publiée (build "+p+") est plus ancienne que la tienne (build "+(local||"?")+"). Rien à installer.";
    }).catch(function(e){
      if(mine&&local)mine.textContent="build "+local;
      if(pub)pub.textContent="non lue";
      note.textContent="Impossible de lire la version publiée : le téléphone n'a peut-être pas de réseau, ou le serveur ne répond pas. Ta version installée est le build "+(local||"inconnu")+".";
    });
  }
  /* ---------- symboles hors banque : dire ce que c'est, et pouvoir les ajouter ---------- */
  function egBankAdd(sym,niv){
    sym=String(sym||"").trim();if(!sym)return;
    try{if(typeof EG_SYM!=="undefined"&&EG_SYM.push)EG_SYM.push([niv||"2BAC","(ajouté depuis la liste)","(vérifié par l'enseignant)",sym,sym,"","","",""])}catch(e){}
    try{
      var K=(typeof EG_MISS_KEY!=="undefined")?EG_MISS_KEY:"egmiss.v1";
      var l=JSON.parse(localStorage.getItem(K)||"[]");
      l=l.filter(function(x){return String(x.canon||x.symbole||"")!==sym});
      localStorage.setItem(K,JSON.stringify(l));
    }catch(e){}
    hookMiss(true);
  }
  window.egBankAdd=egBankAdd;
  /* ---------- fournisseur « activé » sans clé : le dire au lieu de le laisser croire ---------- */
  function hookProv(){
    try{
      if(typeof cfg==="undefined"||!cfg||!cfg.provs)return;
      var btns=document.querySelectorAll("button");
      for(var i=0;i<btns.length;i++){
        var b=btns[i],oc=b.getAttribute("onclick")||"";
        var m=/ui_ptoggle\(['"]([a-z]+)['"]\)/.exec(oc);if(!m)continue;
        var p=m[1],st=cfg.provs[p]||{};
        if(!st.on)continue;
        if(st.key&&String(st.key).length>=8)continue;
        b.textContent="Clé manquante";
        b.style.background="#fde68a";b.style.color="#7c2d12";b.style.borderColor="#f59e0b";
        b.title="Fournisseur activé mais aucune clé enregistrée : l'IA ne peut pas répondre tant que la clé est vide.";
      }
    }catch(e){}
  }
  function hookMiss(force){
    var card=document.getElementById("egmisscard");if(!card)return;
    var hd=card.querySelector(".cardh");
    if(hd&&hd.getAttribute("data-egx")!=="1"){
      hd.setAttribute("data-egx","1");
      var badge=hd.querySelector(".badge");
      var cnt=badge?badge.textContent:"";
      hd.innerHTML='Symboles à vérifier — écrits par l\'IA hors de la banque'+(cnt?' <span class="badge">'+cnt+'</span>':'');
      var p=document.createElement("p");p.className="mu";p.style.margin="0 0 8px";
      p.textContent="Ces symboles viennent de documents générés : l'IA les a écrits mais ils ne sont pas dans la banque de l'application. Ce ne sont pas des caractères manquants dans la police. Ajoute-les à la banque pour que le prompt les utilise correctement.";
      hd.parentNode.insertBefore(p,hd.nextSibling);
    }
    var rows=card.querySelectorAll(".sec");
    for(var i=0;i<rows.length;i++){
      var row=rows[i];
      if(row.getAttribute("data-egb")==="1")continue;
      var b=row.querySelector("b");if(!b)continue;
      var sym=b.textContent.trim();
      var btn=document.createElement("button");
      btn.className="btn sec sm";btn.style.marginLeft="8px";btn.textContent="Ajouter à la banque";
      (function(sym2){btn.onclick=function(){egBankAdd(sym2,"2BAC")}})(sym);
      var holder=row.querySelector("span");
      (holder||row).appendChild(btn);
      row.setAttribute("data-egb","1");
    }
  }
  function hookUpd(){
    try{
      window.egUpdRefresh=egUpdRefreshFix;
      if(typeof window.pgSet==="function"){
        var old=window.pgSet;
        window.pgSet=function(){
          var h=old.apply(this,arguments);
          if(typeof h==="string")setTimeout(function(){try{egUpdRefreshFix()}catch(e){};try{hookMiss()}catch(e){};try{hookProv()}catch(e){}},80);
          return h;
        };
      }
    }catch(e){}
  }
  function boot(){
    hookUpd();
    if(document.getElementById("egx-css"))return;
    var st=document.createElement("style");st.id="egx-css";st.textContent=CSS;document.head.appendChild(st);

    var fab=document.createElement("button");
    fab.id="egx-fab";
    fab.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h10l6 6v10H4z"/><path d="M14 4v6h6"/></svg><span>Examens</span>';
    fab.onclick=open;
    document.body.appendChild(fab);

    var root=document.createElement("div");root.id="egx";
    root.innerHTML='<div id="egx-hd"><b>Examens nationaux</b><button id="egx-x" aria-label="Fermer">×</button></div><div id="egx-bd"></div>';
    document.body.appendChild(root);
    root.querySelector("#egx-x").onclick=close;

    var rd=document.createElement("div");rd.id="egx-rd";
    rd.innerHTML='<div id="egx-rd-hd"><b></b><button data-a="dl">Garder</button><button data-a="x">Fermer</button></div><div id="egx-rd-bd"></div>';
    document.body.appendChild(rd);
    rd.querySelector('[data-a="x"]').onclick=function(){rd.classList.remove("on");rd.querySelector("#egx-rd-bd").innerHTML=""};

    /* le bouton ne doit pas couvrir un document ouvert */
    try{
      if(typeof window.render==="function"&&!window.__egxRenderWrapped){
        window.__egxRenderWrapped=1;var _r=window.render;
        window.render=function(){var v=_r.apply(this,arguments);try{var f=document.getElementById("egx-fab");
          if(f)f.style.display=(typeof PG!=="undefined"&&PG==="doc")?"none":"flex"}catch(e){}
          try{paintXimgs()}catch(e){}return v};
      }
    }catch(e){}

    /* état : filière, année, session */
    S.stream=S.stream||"fr";
    render();
  }

  var S={stream:"fr",year:null,session:"normale"};

  function yearsFor(stream){
    var ys={},i,r;
    for(i=0;i<CAT.length;i++){r=CAT[i];if(r.stream!==stream)continue;ys[r.year]=1}
    return Object.keys(ys).map(Number).sort(function(a,b){return b-a});
  }
  function row(stream,year,session){
    for(var i=0;i<CAT.length;i++){var r=CAT[i];
      if(r.stream===stream&&r.year===year&&r.session===session)return r}
    return null;
  }
  function srcLabel(s){
    if(s==="CNEE")return "Source : Ministère de l'Éducation nationale — CNEE (cnee.men.gov.ma)";
    if(s==="AdrarPhysic")return "Source : AdrarPhysic (adrarphysic.fr) — copie hébergée sur Google Drive";
    if(s==="book")return "Source : scan du livre « Examens nationaux PCF 2008-2024 », ELHAFYANI — pied de page de l'auteur";
    return "Source : aucune édition publiée";
  }
  function sessLabel(s){return s==="normale"?"Session normale":"Session de rattrapage"}

  function render(){
    var bd=document.getElementById("egx-bd");if(!bd)return;
    var ys=yearsFor(S.stream);
    if(S.year===null&&ys.length)S.year=ys[0];
    if(ys.indexOf(S.year)<0)S.year=ys[0]||null;
    var h="";
    h+='<div class="egx-lbl">Filière</div><div class="egx-row">'+
       '<div class="egx-chip'+(S.stream==="fr"?" on":"")+'" data-s="fr">Français</div>'+
       '<div class="egx-chip'+(S.stream==="ar"?" on":"")+'" data-s="ar">Arabe</div></div>';
    h+='<div class="egx-lbl">Année</div><div class="egx-row">';
    for(var i=0;i<ys.length;i++){
      h+='<div class="egx-chip'+(ys[i]===S.year?" on":"")+'" data-y="'+ys[i]+'">'+ys[i]+'</div>';
    }
    h+='</div>';
    h+='<div class="egx-lbl">Session</div><div class="egx-row">'+
       '<div class="egx-chip'+(S.session==="normale"?" on":"")+'" data-ss="normale">Normale</div>'+
       '<div class="egx-chip'+(S.session==="rattrapage"?" on":"")+'" data-ss="rattrapage">Rattrapage</div></div>';
    var r=row(S.stream,S.year,S.session);
    h+='<div class="egx-card" id="egx-card"></div>';
    h+='<div class="egx-src" style="margin-top:14px;line-height:1.5">Chaque épreuve s\'ouvre depuis la meilleure copie disponible ; la source d\'origine est indiquée sous chaque fiche. Après la première ouverture, l\'application en garde une copie sur le téléphone : elle reste lisible sans réseau.</div>'+
       '<div class="egx-src" id="egx-ver" style="margin-top:6px;opacity:.7">version…</div>';
    bd.innerHTML=h;
    bd.querySelectorAll("[data-s]").forEach(function(n){n.onclick=function(){S.stream=n.getAttribute("data-s");S.year=null;render()}});
    bd.querySelectorAll("[data-y]").forEach(function(n){n.onclick=function(){S.year=+n.getAttribute("data-y");render()}});
    bd.querySelectorAll("[data-ss]").forEach(function(n){n.onclick=function(){S.session=n.getAttribute("data-ss");render()}});
    paintCard(r);
    showVer();
  }

  var EGX_VER=null;
  function showVer(){
    var el=document.getElementById("egx-ver");if(!el)return;
    if(EGX_VER){el.textContent="version "+EGX_VER;return}
    fetch("build.json",{cache:"no-store"}).then(function(r){return r.json()}).then(function(j){
      EGX_VER=(j&&j.build)||"?";
      var e2=document.getElementById("egx-ver");if(e2)e2.textContent="version "+EGX_VER;
    }).catch(function(){el.textContent="version ?"});
  }
  function paintCard(r){
    var c=document.getElementById("egx-card");if(!c)return;
    if(!r){c.innerHTML='<h3>Aucune entrée</h3>';return}
    var h='<h3>'+S.year+' · '+sessLabel(S.session)+' · '+(S.stream==="fr"?"Français":"Arabe")+'</h3>';
    h+='<div class="egx-meta">Physique-chimie · 2e année Baccalauréat</div>';
    if(r.status==="not_published"||(!r.paper&&!r.key)){
      h+='<div class="egx-note">'+esc(r.dead)+'</div>';
      h+='<div class="egx-src">'+esc(srcLabel(r.source))+'</div>';
      c.innerHTML=h;return;
    }
    h+='<div class="egx-btns">';
    h+=r.paper?'<button class="egx-b" data-k="paper">Ouvrir le sujet</button>':'<button class="egx-b" disabled>Sujet non publié</button>';
    h+=r.key?'<button class="egx-b sec" data-k="key">Ouvrir le corrigé</button>':'<button class="egx-b sec" disabled>Corrigé non publié</button>';
    h+='</div>';
    if(aiEligible(r))h+='<div class="egx-btns" style="margin-top:10px"><button class="egx-b sec" data-k="aicor">Corriger avec l\'IA</button></div>';
    h+='<div class="egx-btns" style="margin-top:10px"><button class="egx-b sec" data-k="extract">Extraire un exercice</button></div>';
    h+='<div id="egx-msg"></div>';
    if(r.hosted)h+='<div class="egx-src" style="color:#14532d">'+esc(mirrorLabel(r))+'</div>';
    if(aiEligible(r))h+='<div class="egx-src" style="color:#7c2d12">corrigé généré par l\'IA — à vérifier, ce n\'est pas le corrigé officiel.</div>';
    h+='<div class="egx-src">'+esc(srcLabel(r.source))+(r.note?' · '+esc(r.note):'')+'</div>';
    c.innerHTML=h;
    c.querySelectorAll("[data-k]").forEach(function(b){
      var k=b.getAttribute("data-k");
      b.onclick=function(){ if(k==="extract")startExtract(r); else if(k==="aicor")aiCorrigeList(r); else openDoc(r,k); };
    });
    /* état du cache, sans bloquer l'affichage */
    ["paper","key"].forEach(function(k){
      if(!r[k])return;
      cacheHas(idOf(r,k)).then(function(has){
        if(!has)return;
        var b=c.querySelector('[data-k="'+k+'"]');
        if(b&&b.textContent.indexOf("gardé")<0)b.textContent+=" · gardé";
      });
    });
  }

  function currentRow(){return row(S.stream,S.year,S.session)}
  /* ---- un seul endroit pour la bibliothèque : changer cette ligne suffit ---- */
  var EGX_STORE="https://raw.githubusercontent.com/samirnassri01-gif/edugen-ai/main/archive/";
  function storeUrl(u){if(!u)return "";var n=String(u).split("?")[0].split("/").pop();return EGX_STORE+n}
  function mirrorLabel(r){
    if(r.mirrorKind==="clean"){
      if(r.mirrorKindKey==="scan-watermarked")return "Sujet : copie Moutamadris (texte d'origine). Corrigé : scan AdrarPhysic (filigrane). Les deux s'ouvrent même si le lien du Ministère ne répond pas.";
      return "Copie Moutamadris — texte d'origine (pas un scan). S'ouvre même si le lien du Ministère ne répond pas.";
    }
    if(r.mirrorKind==="scan-watermarked")return "Copie scannée — source AdrarPhysic (filigrane). S'ouvre même si le lien du Ministère ne répond pas.";
    return "Copie fournie par EduGen — s'ouvre même si la source ne répond pas.";
  }
  function hasKey(r){return !!(r&&r.key&&/^https?:/i.test(String(r.key)))}
  /* l'IA ne corrige que si aucun corrigé publié n'est servable : pas de copie chez nous,
     et soit rien de publié, soit un lien du Ministère qu'on ne peut pas servir. */
  function aiEligible(r){
    if(!r||!r.paper)return false;
    if(r.mirrorKey)return false;
    if(!hasKey(r))return true;
    return /cnee\.men\.gov\.ma/i.test(String(r.key));
  }
  function urlsFor(r,k){
    var out=[];
    var m=(k==="paper")?r.mirrorPaper:r.mirrorKey;
    if(m)out.push(storeUrl(m));
    if(r[k])out.push(r[k]);
    return out;
  }
  function idOf(r,k){return r.stream+"-"+r.year+"-"+r.session+"-"+k}
  function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}

  /* ---------- cache local (IndexedDB) ---------- */
  function db(){
    return new Promise(function(res,rej){
      var q=indexedDB.open("eg-exams",1);
      q.onupgradeneeded=function(){q.result.createObjectStore("files")};
      q.onsuccess=function(){res(q.result)};
      q.onerror=function(){rej(q.error)};
    });
  }
  function cacheGet(id){
    return db().then(function(d){return new Promise(function(res,rej){
      var t=d.transaction("files","readonly").objectStore("files").get(id);
      t.onsuccess=function(){res(t.result||null)};t.onerror=function(){rej(t.error)};
    })});
  }
  function cachePut(id,buf){
    return db().then(function(d){return new Promise(function(res,rej){
      var t=d.transaction("files","readwrite").objectStore("files").put(buf,id);
      t.onsuccess=function(){res(true)};t.onerror=function(){rej(t.error)};
    })});
  }
  function cacheHas(id){return cacheGet(id).then(function(v){return !!v}).catch(function(){return false})}

  /* ---------- récupération du fichier ---------- */
  function b64ToBuf(s){
    var bin=atob(s),n=bin.length,u=new Uint8Array(n);
    for(var i=0;i<n;i++)u[i]=bin.charCodeAt(i);
    return u.buffer;
  }
  function isPdf(b){
    try{var u=new Uint8Array(b);return u.length>4&&u[0]===0x25&&u[1]===0x50&&u[2]===0x44&&u[3]===0x46}catch(e){return false}
  }
  function toBuf(d){
    if(typeof d!=="string")return d;
    /* Capacitor renvoie tantôt du base64, tantôt une chaîne binaire : on prend ce qui donne un vrai PDF */
    try{var b=b64ToBuf(d);if(isPdf(b))return b}catch(e){}
    var n=d.length,u=new Uint8Array(n);
    for(var i=0;i<n;i++)u[i]=d.charCodeAt(i)&255;
    return u.buffer;
  }
  function failCard(body,r,opts){
    opts=opts||{};
    var msg=opts.msg||"Le fichier n'a pas pu être téléchargé — réessaie, ou ouvre-le dans le navigateur.";
    body.innerHTML='<div style="padding:18px">'+
      '<div style="background:#fff;border-radius:14px;padding:18px;box-shadow:0 2px 10px rgba(0,0,0,.18)">'+
        '<div style="font-weight:700;color:#111;font-size:16px;margin-bottom:4px">'+esc(r.year+" · "+sessLabel(r.session)+" · "+(S.stream==="fr"?"Français":"Arabe"))+'</div>'+
        '<div style="color:#555;font-size:13px;margin-bottom:10px">'+(opts.kind||"Sujet")+' · Physique-chimie · 2e année Baccalauréat</div>'+
        '<div style="color:#111;font-size:14px;line-height:1.5;margin-bottom:14px">'+esc(msg)+'</div>'+
        '<div style="color:#777;font-size:12px;margin-bottom:14px">'+esc(srcLabel(r.source))+'</div>'+
        '<div style="display:flex;gap:10px;flex-wrap:wrap">'+
          '<button class="egx-b sec" id="egx-retry">Réessayer</button>'+
          '<button class="egx-b" id="egx-open">Ouvrir dans le navigateur</button>'+
          '<button class="egx-b sec" id="egx-bk">Retour</button>'+
        '</div>'+
      '</div></div>';
    var rb=document.getElementById("egx-retry");if(rb&&opts.onRetry)rb.onclick=opts.onRetry;
    var ob=document.getElementById("egx-open");
    if(ob){ob.onclick=function(){var u=opts.url||(urlsFor(r,"paper")[0]||r.paper||"");if(u)window.open(u,"_blank")}}
    var bk=document.getElementById("egx-bk");
    if(bk)bk.onclick=opts.onBack||function(){document.getElementById("egx-rd").classList.remove("on")};
  }
  function egErr(kind,msg){var e=new Error(msg||kind);e.egKind=kind;return e}
  function fetchNative(url){
    var cap=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.CapacitorHttp;
    if(!cap)return Promise.reject(egErr("download","pas de transport natif"));
    return cap.get({url:url,responseType:"arraybuffer",connectTimeout:20000,readTimeout:60000}).then(function(r){
      if(!r||r.status<200||r.status>=300)throw egErr("download","HTTP "+(r&&r.status));
      var b=toBuf(r.data);
      if(!isPdf(b))throw egErr("damaged","octets reçus mais pas un PDF");
      return b;
    },function(e){throw egErr("download",String(e&&e.message||e))});
  }
  function fetchWeb(url){
    return fetch(url,{mode:"cors",cache:"no-store"}).then(function(r){
      if(!r.ok)throw egErr("download","HTTP "+r.status);
      return r.arrayBuffer().then(function(b){
        if(!isPdf(b))throw egErr("damaged","octets reçus mais pas un PDF");
        return b;
      });
    },function(e){throw egErr("download",String(e&&e.message||e))});
  }
  /* une copie, deux transports, une seconde chance : on ne renvoie que des octets qui commencent par %PDF- */
  function fetchBytes(url){
    var order=(window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.CapacitorHttp)?[fetchNative,fetchWeb]:[fetchWeb,fetchNative];
    function tryOnce(i){
      if(i>=order.length)return Promise.reject(egErr("download","aucun transport"));
      return order[i](url).then(function(b){
        if(isPdf(b))return b;
        throw egErr("damaged","octets reçus mais pas un PDF");
      }).catch(function(e){
        if(e&&e.egKind==="damaged")throw e;
        return tryOnce(i+1);
      });
    }
    return tryOnce(0).catch(function(e){
      if(e&&e.egKind==="damaged")throw e;
      return tryOnce(0); /* une seule seconde chance, puis on rend la main */
    });
  }

  /* ---------- lecteur PDF ---------- */
  function loadPdfJs(){
    if(window.pdfjsLib){
      if(!window.pdfjsLib.GlobalWorkerOptions.workerSrc||/^https?:/.test(window.pdfjsLib.GlobalWorkerOptions.workerSrc))
        window.pdfjsLib.GlobalWorkerOptions.workerSrc="pdfjs/pdf.worker.min.js";
      return Promise.resolve(window.pdfjsLib);
    }
    return new Promise(function(res,rej){
      var s=document.createElement("script");s.src="pdfjs/pdf.min.js";
      s.onload=function(){
        if(!window.pdfjsLib)return rej(new Error("pdfjs absent"));
        window.pdfjsLib.GlobalWorkerOptions.workerSrc="pdfjs/pdf.worker.min.js";
        res(window.pdfjsLib);
      };
      s.onerror=function(){rej(new Error("pdfjs introuvable"))};
      document.head.appendChild(s);
    });
  }

  function openDoc(r,k){
    var id=idOf(r,k),cands=urlsFor(r,k),url=cands[0]||"";
    var rd=document.getElementById("egx-rd");
    var title=r.year+" · "+sessLabel(r.session)+" · "+(k==="paper"?"Sujet":"Corrigé");
    rd.querySelector("#egx-rd-hd b").textContent=title;
    var body=rd.querySelector("#egx-rd-bd");
    body.innerHTML='<div class="egx-spin">Ouverture…</div>';
    rd.classList.add("on");
    var dlBtn=rd.querySelector('[data-a="dl"]');
    dlBtn.textContent="Garder";
    dlBtn.onclick=function(){
      cacheHas(id).then(function(has){
        if(has){dlBtn.textContent="Déjà gardé";return}
        body.querySelector(".egx-spin")&&0;
        dlBtn.textContent="…";
        cacheGet(id).then(function(v){ if(v)return true; return fetchBytes(url).then(function(b){return cachePut(id,b)}) })
          .then(function(){dlBtn.textContent="Gardé sur le téléphone";try{paintCard(currentRow())}catch(e){}})
          .catch(function(){dlBtn.textContent="Échec de la copie"});
      });
    };
    cacheGet(id).then(function(cached){
      if(cached)return cached;
      var i=0,lastErr=null;
      function attempt(){
        if(i>=cands.length)throw (lastErr||egErr("download","aucune copie accessible"));
        var u=cands[i++];
        return fetchBytes(u).catch(function(e){lastErr=e;return attempt()});
      }
      return attempt().then(function(b){cachePut(id,b).then(function(){try{paintCard(currentRow())}catch(e){}}).catch(function(){});return b});
    }).then(function(buf){
      return loadPdfJs().then(function(pdfjs){
        return pdfjs.getDocument({data:buf}).promise;
      }).then(function(doc){
        body.innerHTML="";
        var n=Math.min(doc.numPages,40);
        var seq=Promise.resolve();
        for(let p=1;p<=n;p++){
          seq=seq.then(function(){
            return doc.getPage(p).then(function(pg){
              var vp=pg.getViewport({scale:1});
              var scale=Math.min(2,(window.innerWidth-24)/vp.width);
              var v=pg.getViewport({scale:scale});
              var cv=document.createElement("canvas");
              cv.width=Math.floor(v.width);cv.height=Math.floor(v.height);
              body.appendChild(cv);
              return pg.render({canvasContext:cv.getContext("2d"),viewport:v}).promise;
            });
          });
        }
        return seq.then(function(){
          if(doc.numPages>n){
            var p=document.createElement("div");p.className="egx-spin";
            p.textContent="… "+(doc.numPages-n)+" pages de plus";
            body.appendChild(p);
          }
        });
      });
    }).catch(function(e){
      var damaged=(e&&e.egKind==="damaged");
      var msg=damaged?"Ce fichier est abîmé chez nous, on le remplace. En attendant, ouvre-le dans le navigateur.":"Le fichier n'a pas pu être téléchargé — réessaie, ou ouvre-le dans le navigateur.";
      body.innerHTML='<div style="padding:18px">'+
        '<div style="background:#fff;border-radius:14px;padding:18px;box-shadow:0 2px 10px rgba(0,0,0,.18)">'+
          '<div style="font-weight:700;color:#111;font-size:16px;margin-bottom:4px">'+esc(r.year+" · "+sessLabel(r.session)+" · "+(S.stream==="fr"?"Français":"Arabe"))+'</div>'+
          '<div style="color:#555;font-size:13px;margin-bottom:10px">'+(k==="paper"?"Sujet":"Corrigé")+' · Physique-chimie · 2e année Baccalauréat</div>'+
          '<div style="color:#111;font-size:14px;line-height:1.5;margin-bottom:14px">'+esc(msg)+'</div>'+
          '<div style="color:#777;font-size:12px;margin-bottom:14px">'+esc(srcLabel(r.source))+'</div>'+
          '<div style="display:flex;gap:10px;flex-wrap:wrap">'+
            '<button class="egx-b sec" id="egx-retry">Réessayer</button>'+
            '<button class="egx-b" id="egx-open">Ouvrir dans le navigateur</button>'+
          '</div>'+
        '</div></div>';
      var rb=document.getElementById("egx-retry");
      if(rb)rb.onclick=function(){openDoc(r,k)};
      var ob=document.getElementById("egx-open");
      if(ob)ob.onclick=function(){
        var target=(r[k]||url);
        try{window.open(target,"_blank")}catch(e){location.href=target}
      };
    });
  }


  /* ---------- extraction d'un exercice ---------- */
  /* un titre de PDF répété par la couche texte (« A A A ») redevient un seul titre */
  function tidyHead(h){
    h=String(h||"").replace(/\s+/g," ").trim();
    var rep=/^(exercice\s*(?:[0-9]{1,2}|[IVX]{1,5})\s*[:.\-–]?\s*)(?=exercice)/i,m2;
    while((m2=rep.exec(h))){h=h.slice(m2[1].length)}
    /* titre concaténé avec lui-même (« A A », « A A A ») : on garde un seul exemplaire */
    for(var k=8;k<=Math.floor(h.length/2);k++){
      var unit=h.slice(0,k);
      if(h.slice(k,2*k)!==unit)continue;
      var r=h;
      while(r.slice(k,2*k)===unit)r=r.slice(k);
      h=r;break;
    }
    /* le texte du PDF répète parfois le titre, la seconde fois tronqué : on coupe à la reprise */
    var w=h.split(/\s+/),cut=-1;
    for(var i2=0;i2<w.length&&cut<0;i2++){
      for(var L=3;i2+2*L<=w.length;L++){
        if(w.slice(i2,i2+L).join(" ")===w.slice(i2+L,i2+2*L).join(" ")){cut=i2+L;break}
      }
    }
    if(cut>0)h=w.slice(0,cut).join(" ");
    for(var k=0;k<3;k++){
      var n=h.length;
      if(n>10&&n%2===0&&h.slice(0,n/2)===h.slice(n/2)){h=h.slice(0,n/2).trim();continue}
      var m=h.match(/^(.{8,}?)\s\1$/);
      if(m){h=m[1].trim();continue}
      break;
    }
    return h;
  }
  function numOf(t){
    t=String(t||"").toUpperCase();
    if(/^[0-9]+$/.test(t))return +t;
    var map={I:1,V:5,X:10},n=0;
    for(var i=0;i<t.length;i++){var v=map[t[i]]||0,w=map[t[i+1]]||0;n+=(v<w)?-v:v}
    return n||0;
  }
  function splitExercises(text){
    var ls=String(text||"").split(/\n+/),out=[],cur=null;
    for(var i=0;i<ls.length;i++){
      var l=ls[i].trim();
      var m=/^exercice\s*([0-9]{1,2}|[IVX]{1,5})\s*[:.\-–]?\s*(.*)$/i.exec(l);
      if(m){
        if(cur)out.push(cur);
        cur={n:numOf(m[1]),head:l,body:[]};
      }else if(cur&&l)cur.body.push(l);
    }
    if(cur)out.push(cur);
    out=out.filter(function(x){return x.body.join(" ").replace(/\[\[[^\]]*\]\]/g,"").length>40});
    var by={};
    out.forEach(function(x){
      var L=x.body.join(" ").replace(/\[\[[^\]]*\]\]/g,"").length;
      var p=by[x.n];
      var PL=p?p.body.join(" ").replace(/\[\[[^\]]*\]\]/g,"").length:-1;
      if(!p||L>PL)by[x.n]=x;
    });
    return Object.keys(by).map(function(k){return by[k]}).sort(function(a,b){return a.n-b.n});
  }

  function linesOfPage(tc){
    var by={},lines=[];
    (tc.items||[]).forEach(function(it){
      if(!it.str||!it.str.trim())return;
      var y=Math.round((it.transform[5]||0)*2)/2;
      if(!by[y]){by[y]={y:y,x:it.transform[4],str:""};lines.push(by[y])}
      by[y].x=Math.min(by[y].x,it.transform[4]);
      by[y].str+=it.str+(it.hasEOL?" ":" ");
    });
    lines.sort(function(a,b){return b.y-a.y});
    return lines;
  }

  /* géométrie : colonnes et zones de figure (repérées par leur légende) */
  function pageGeom(lines,vp){
    var pw=vp.width,ph=vp.height,left=[],right=[];
    lines.forEach(function(l){(l.x<pw*0.5?left:right).push(l)});
    var twoCol=left.length>=6&&right.length>=6,gutter=pw*0.5,ambiguous=false;
    if(twoCol){
      var maxLeft=0,minRight=pw;
      left.forEach(function(l){maxLeft=Math.max(maxLeft,l.x)});
      right.forEach(function(l){minRight=Math.min(minRight,l.x)});
      if(minRight-maxLeft<14){ambiguous=true;twoCol=false}else gutter=(maxLeft+minRight)/2;
    }
    var bands=[];
    lines.forEach(function(l){
      if(!/^(figure|fig\.?|sch[eé]ma|graphe|document)\s*[0-9]+/i.test((l.str||"").trim()))return;
      var inRight=(l.x>=gutter),x0=inRight?gutter-6:14,x1=inRight?pw-14:gutter+6,top=ph-24;
      for(var j=0;j<lines.length;j++){
        var t2=(lines[j].str||"").trim();
        if(t2.length>45&&lines[j].y>l.y+8&&lines[j].y<top&&((lines[j].x>=gutter)===inRight))top=lines[j].y-8;
      }
      var capped=Math.min(top,l.y+230);
      bands.push({x0:x0,x1:x1,y0:l.y+4,y1:capped,right:inRight,caption:l.str.trim().slice(0,24),straddle:(capped>=ph-30)});
    });
    return {twoCol:twoCol,ambiguous:ambiguous,gutter:gutter,bands:bands,pw:pw,ph:ph};
  }
  function inBand(l,g){
    for(var i=0;i<g.bands.length;i++){var b=g.bands[i];
      if(l.y>=b.y0&&l.y<=b.y1&&((l.x>=g.gutter)===b.right))return true}
    return false;
  }
  function orderLines(lines,g){
    if(!g.twoCol)return lines.slice().sort(function(a,b){return b.y-a.y});
    var L=lines.filter(function(l){return l.x<g.gutter}).sort(function(a,b){return b.y-a.y});
    var R=lines.filter(function(l){return l.x>=g.gutter}).sort(function(a,b){return b.y-a.y});
    return L.concat(R);
  }
  function cropFigure(canvas,fig,vp,scale){
    var ph=vp.height, w=fig.x1-fig.x0, h=fig.y1-fig.y0;
    if(w<50||h<35)return null;
    var x=Math.max(0,fig.x0*scale), yTop=Math.max(0,(ph-fig.y1)*scale);
    var cw=Math.min(canvas.width-x,w*scale), chh=Math.min(canvas.height-yTop,h*scale);
    if(cw<60||chh<40)return null;
    var c=document.createElement("canvas");c.width=Math.round(cw);c.height=Math.round(chh);
    c.getContext("2d").drawImage(canvas,Math.round(x),Math.round(yTop),Math.round(cw),Math.round(chh),0,0,c.width,c.height);
    return c.toDataURL("image/png");
  }

  function startExtract(r){
    var rd=document.getElementById("egx-rd");
    rd.querySelector("#egx-rd-hd b").textContent=r.year+" · "+sessLabel(r.session)+" · Extraire un exercice";
    var body=rd.querySelector("#egx-rd-bd");
    body.innerHTML='<div class="egx-spin">Lecture du sujet…</div>';
    rd.classList.add("on");
    rd.querySelector('[data-a="dl"]').style.display="none";
    var id=idOf(r,"paper"),url=urlsFor(r,"paper")[0]||r.paper;
    cacheGet(id).then(function(c){return c||fetchBytes(url).then(function(b){cachePut(id,b).catch(function(){});return b})})
    .then(function(buf){return readPaper(buf)})
    .then(function(res){
      if(res.chars<400){return startOcr(r,res,body,rd);}
      var ex=splitExercises(res.text);
      if(!ex.length){
        body.innerHTML='<div style="padding:24px;color:#fff"><div class="egx-note">Aucun titre « Exercice N » reconnu dans ce sujet.</div><div style="margin-top:12px"><button class="egx-b sec" id="egx-bk">Retour</button></div></div>';
        document.getElementById("egx-bk").onclick=function(){rd.classList.remove("on")};return;
      }
      LASTPAPER=res;
      var h='<div style="padding:16px;color:#fff"><div style="font-weight:600;margin-bottom:10px">'+ex.length+' exercice(s) reconnu(s) — lequel veux-tu ?</div>';
      ex.forEach(function(x,i){
        x.img_only=!!res.dirty[x.n];
        var nf=(x.body.join("\n").match(/\[\[FIG:[0-9]+\]\]/g)||[]).length;
        h+='<div style="display:flex;gap:6px;margin-bottom:8px">'+
           '<button class="egx-b" data-i="'+i+'" style="flex:1;text-align:left">'+esc(tidyHead(x.head).slice(0,80))+
           (nf?' <span style="opacity:.7;font-size:12px">· '+nf+' figure'+(nf>1?'s':'')+'</span>':'')+
           (res.dirty[x.n]?' <span style="opacity:.7;font-size:12px">· image</span>':'')+'</button>'+
           (res.dirty[x.n]?'':'<button class="egx-b sec" data-add="'+i+'" style="width:88px">+ Série</button>')+
           '</div>';
      });
      h+='<div style="margin-top:12px"><button class="egx-b sec" id="egx-bk">Retour</button></div></div>';
      body.innerHTML=h;
      body.querySelectorAll("[data-i]").forEach(function(b){b.onclick=function(){buildExerciseDoc(r,ex[+b.getAttribute("data-i")])}});
      body.querySelectorAll("[data-add]").forEach(function(b){b.onclick=function(){addToSer(r,ex[+b.getAttribute("data-add")],body,b)}});
      serBar(body);
      document.getElementById("egx-bk").onclick=function(){rd.classList.remove("on")};
    }).catch(function(e){
      var dl=(e&&e.egKind==="damaged");
      failCard(body,r,{kind:"Extraire un exercice",msg:dl?"Ce fichier est abîmé chez nous, on le remplace. En attendant, ouvre-le dans le navigateur.":"Le fichier n'a pas pu être téléchargé — réessaie, ou ouvre-le dans le navigateur.",onRetry:function(){startExtract(r)},url:urlsFor(r,"paper")[0]||r.paper});
    });
  }

  /* ---------- OCR pour les sujets scannés ---------- */
  function loadTesseract(){
    if(window.Tesseract)return Promise.resolve(window.Tesseract);
    return new Promise(function(res,rej){
      var s=document.createElement("script");
      s.src="https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
      s.onload=function(){window.Tesseract?res(window.Tesseract):rej(new Error("moteur absent"))};
      s.onerror=function(){rej(new Error("moteur OCR indisponible (réseau)"))};
      document.head.appendChild(s);
    });
  }
  function ocrPaper(buf){
    var pdfjs=null,doc=null;
    return loadPdfJs().then(function(pj){pdfjs=pj;return pj.getDocument({data:buf}).promise}).then(function(d){
      doc=d;return loadTesseract();
    }).then(function(T){
      var lang=(S.stream==="ar")?"ara":"fra";
      return T.createWorker(lang).then(function(w){
        var pages=[],seq=Promise.resolve();
        for(let p=1;p<=Math.min(doc.numPages,8);p++){(function(p){
          seq=seq.then(function(){return doc.getPage(p)}).then(function(pg){
            var vp=pg.getViewport({scale:2}),cv=document.createElement("canvas");
            cv.width=Math.round(vp.width);cv.height=Math.round(vp.height);
            return pg.render({canvasContext:cv.getContext("2d"),viewport:vp}).promise.then(function(){
              var img=cv.toDataURL("image/jpeg",0.85);
              return w.recognize(img).then(function(r){
                pages.push({n:p,text:(r&&r.data&&r.data.text)||"",conf:(r&&r.data&&r.data.confidence)||0,img:img});
              });
            });
          });
        })(p)}
        return seq.then(function(){try{w.terminate()}catch(e){};return pages});
      });
    });
  }
  function startOcr(r,res,body,rd){
    if(S.stream==="ar"){
      body.innerHTML='<div style="padding:24px;color:#fff"><div class="egx-note">L\'édition arabe de cette épreuve n\'est pas publiée : il n\'y a pas de texte à lire ici.</div><div style="margin-top:12px"><button class="egx-b sec" id="egx-bk">Retour</button></div></div>';
      document.getElementById("egx-bk").onclick=function(){rd.classList.remove("on")};return;
    }
    body.innerHTML='<div class="egx-spin">Sujet scanné : lecture OCR en cours… (la première fois, le moteur se télécharge)</div>';
    var id=idOf(r,"paper"),url=urlsFor(r,"paper")[0]||r.paper;
    cacheGet(id).then(function(c){return c||fetchBytes(url).then(function(b){cachePut(id,b).catch(function(){});return b})})
    .then(function(buf){return ocrPaper(buf)})
    .then(function(pages){
      var conf=0,n=0;
      pages.forEach(function(p){conf+=p.conf;n++});
      conf=n?conf/n:0;
      var text=pages.map(function(p){return p.text}).join("\n");
      LASTPAPER={ocr:true,pages:pages,conf:conf,dirty:{},spans:{},figNeed:[],text:text};
      /* chaque exercice garde la page qui le porte (et sa propre confiance) */
      var seen={};
      pages.forEach(function(p){
        splitExercises(p.text).forEach(function(x){
          x.page=p.n;x.img=p.img;x.conf=p.conf||0;
          var prev=seen[x.n];
          if(!prev||x.body.join(" ").length>prev.body.join(" ").length)seen[x.n]=x;
        });
      });
      var ex=[];
      Object.keys(seen).forEach(function(k){ex.push(seen[k])});
      ex.sort(function(a,b){return a.n-b.n});
      if(!ex.length){
        body.innerHTML='<div style="padding:24px;color:#fff"><div class="egx-note">Aucun exercice reconnu par l\'OCR (confiance moyenne '+Math.round(conf)+'%). L\'épreuve reste lisible en image.</div><div style="margin-top:12px"><button class="egx-b sec" id="egx-bk">Retour</button></div></div>';
        document.getElementById("egx-bk").onclick=function(){rd.classList.remove("on")};return;
      }
      var h='<div style="padding:16px;color:#fff"><div style="font-weight:600;margin-bottom:6px">'+ex.length+' exercice(s) lus par OCR — confiance moyenne '+Math.round(conf)+'%</div>'+
            '<div style="font-size:12px;opacity:.75;margin-bottom:10px">Texte lu automatiquement, marqué « lu par OCR — à vérifier » : l\'image de la page reste jointe. Si la confiance est sous 60 % ou si le texte reconnu est trop incomplet, tu reçois l\'image de l\'exercice sans texte deviné.</div>';
      ex.forEach(function(x,i){
        h+='<button class="egx-b" data-i="'+i+'" style="display:block;width:100%;text-align:left;margin-bottom:8px">'+esc(x.head.slice(0,80))+
           ' <span style="opacity:.7;font-size:12px">· p.'+x.page+' · '+Math.round(x.conf)+'%'+(x.conf<60?' · image':'')+'</span></button>';
      });
      h+='<div style="margin-top:12px"><button class="egx-b sec" id="egx-bk">Retour</button></div></div>';
      body.innerHTML=h;
      body.querySelectorAll("[data-i]").forEach(function(b){b.onclick=function(){buildOcrDoc(r,ex[+b.getAttribute("data-i")])}});
      document.getElementById("egx-bk").onclick=function(){rd.classList.remove("on")};
    }).catch(function(e){
      failCard(body,r,{kind:"Extraire un exercice",msg:"La lecture automatique n'a pas abouti sur ce sujet. Tu peux l'ouvrir en image et le lire directement, ou réessayer.",onRetry:function(){startExtract(r)},url:urlsFor(r,"paper")[0]||r.paper});
    });
  }
  function buildOcrDoc(r,x){
    var P=LASTPAPER||{pages:[]};
    var title="Exercice "+x.n+" — "+S.year+" "+(S.session==="normale"?"(normale)":"(rattrapage)");
    var head=tidyHead(x.head).replace(/^exercice\s*[0-9]+\s*[:.\-–]?\s*/i,"Exercice "+x.n+" : ").trim();
    var srcLine="*Source : "+srcLabel(r.source).replace(/^\*?Source\s*:\s*/,"")+" — "+(S.stream==="fr"?"option française":"arabe")+", "+sessLabel(S.session)+" "+S.year+".*";
    var imgs={},n=0;
    var bodyText=x.body.filter(function(l){return !/^\[\[/.test(l)}).join("\n\n");
    var low=(x.conf||0)<60||String(bodyText).replace(/\s+/g,"").length<180;
    var md="> **lu par OCR — à vérifier** — "+(low?(String(bodyText).replace(/\s+/g,"").length<180?"texte reconnu trop incomplet ("+String(bodyText).replace(/\s+/g,"").length+" caractères) : l'exercice est donné en image, sans texte deviné.":"confiance faible ("+Math.round(x.conf||0)+" %) : l'exercice est donné en image, sans texte deviné."):"texte reconnu automatiquement, vérifie-le sur l'image de la page.")+"\n\n";
    md+="## "+head+"\n\n";
    if(!low)md+=bodyText+"\n\n";
    /* l'image de la page qui porte CET exercice, juste après le texte */
    var pg=null;
    (P.pages||[]).forEach(function(p){if(p.n===x.page)pg=p});
    if(!pg&&x.img)pg={img:x.img};
    if(pg&&pg.img){n++;imgs[n]=pg.img;md+="[XIMG "+n+"]\n\n"}
    md+="---\n\n"+srcLine;
    var d={id:"ex"+Date.now().toString(36),kind:"serie",title:title,md:md,dl:S.stream==="ar"?"ar":"fr",
           level:"2ème Bac",stream:"PC",ts:Date.now(),srcOrigin:"exams",exLabel:head};
    if(n)d.imgs=imgs;
    try{
      DB.unshift(d);store.set("docs",DB);
      if(typeof ui_open==="function"){ui_open(d.id)}else{CUR=d.id;PG="doc";EDIT=false;render()}
      document.getElementById("egx").classList.remove("on");
      document.getElementById("egx-rd").classList.remove("on");
    }catch(e){alert("Création impossible : "+e.message)}
  }

  /* ---------- série assemblée depuis les examens nationaux ---------- */
  var SER=[];
  function serKey(r,x){return r.year+"-"+r.session+"-"+r.stream+"-"+x.n}
  function inSer(r,x){for(var i=0;i<SER.length;i++){if(SER[i].k===serKey(r,x))return i}return -1}
  function serBar(body){
    var old=document.getElementById("egx-serbar");if(old)old.remove();
    if(!SER.length)return;
    var bar=document.createElement("div");bar.id="egx-serbar";
    bar.style.cssText="position:sticky;bottom:0;padding:10px;background:#0b1220;border-top:1px solid #223;display:flex;gap:10px;align-items:center;justify-content:space-between";
    bar.innerHTML='<div style="color:#fff;font-size:13px">'+SER.length+' exercice(s) dans la série</div>'+
      '<div><button class="egx-b" id="egx-sermake">Créer la série</button> <button class="egx-b sec" id="egx-serclr">Vider</button></div>';
    body.appendChild(bar);
    document.getElementById("egx-sermake").onclick=function(){buildSeries()};
    document.getElementById("egx-serclr").onclick=function(){SER=[];var b=document.getElementById("egx-serbar");if(b)b.remove()};
  }
  function addToSer(r,x,body,btn){
    var k=serKey(r,x);
    if(inSer(r,x)>=0){SER.splice(inSer(r,x),1);if(btn)btn.textContent="+ Série";}
    else{
      if(x.img_only){alert("Cet exercice est en image : il ne peut pas entrer dans une série en texte.");return}
      SER.push({k:k,year:r.year,session:r.session,stream:r.stream,source:r.source,n:x.n,head:x.head,body:x.body.slice(),page:x.page||1});
      if(btn)btn.textContent="Ajouté ✓";
    }
    serBar(body);
  }
  function buildSeries(){
    if(!SER.length)return;
    var md="> **série assemblée depuis les examens nationaux** — chaque exercice porte sa source (année, session, filière). Rien n'est inventé ici.\n\n";
    SER.forEach(function(it,i){
      var head=tidyHead(it.head).replace(/^exercice\s*(?:[0-9]{1,2}|[IVX]{1,5})(?:\s*(?:[IVX]{1,5}))?\s*[:.\-–]?\s*/i,"").trim();
      md+="## Exercice "+(i+1)+" : "+(head||("extrait "+(it.year)))+"\n\n";
      md+="*"+it.year+" · "+sessLabel(it.session)+" · "+(it.stream==="ar"?"arabe":"option française")+" · "+srcLabel(it.source).replace(/^\*?Source\s*:\s*/,"")+"*\n\n";
      var nfig=it.body.filter(function(l){return /^\[\[FIG:[0-9]+\]\]$/.test(l)}).length;
      md+=it.body.filter(function(l){return !/^\[\[/.test(l)}).join("\n\n");
      if(nfig)md+="\n\n*"+nfig+" figure"+(nfig>1?"s":"")+" dans l'épreuve d'origine — voir le sujet.*";
      md+="\n\n---\n\n";
    });
    var d={id:"se"+Date.now().toString(36),kind:"serie",title:"Série d'examens — "+SER.length+" exercices",md:md,dl:"fr",
           level:"2ème Bac",stream:"PC",ts:Date.now(),srcOrigin:"exams"};
    try{
      DB.unshift(d);store.set("docs",DB);
      if(typeof ui_open==="function"){ui_open(d.id)}else{CUR=d.id;PG="doc";EDIT=false;render()}
      document.getElementById("egx").classList.remove("on");
      document.getElementById("egx-rd").classList.remove("on");
    }catch(e){alert("Création impossible : "+e.message)}
  }

  /* ---------- corrigé généré par l'IA (épreuves sans corrigé publié) ---------- */
  function aiKeyReady(){
    try{
      if(typeof cfg==="undefined"||!cfg||!cfg.provs)return false;
      var o=cfg.order||[];
      for(var i=0;i<o.length;i++){var p=cfg.provs[o[i]];if(p&&p.on&&p.key)return true}
    }catch(e){}
    return false;
  }
  function aiCorrigeList(r){
    var rd=document.getElementById("egx-rd");
    if(!aiKeyReady()){
      var bd0=rd.querySelector("#egx-rd-bd");
      rd.querySelector("#egx-rd-hd b").textContent=r.year+" · "+sessLabel(r.session)+" · Corrigé IA";
      rd.classList.add("on");
      failCard(bd0,r,{kind:"Corrigé IA",msg:"Le corrigé par l'IA a besoin d'une clé API : ouvre Paramètres → Fournisseur d'IA, colle ta clé, puis reviens ici. Aucune clé n'est enregistrée sur ce téléphone pour le moment."});
      return;
    }
    rd.querySelector("#egx-rd-hd b").textContent=r.year+" · "+sessLabel(r.session)+" · Corrigé IA";
    var body=rd.querySelector("#egx-rd-bd");
    body.innerHTML='<div class="egx-spin">Lecture du sujet pour corriger…</div>';
    rd.classList.add("on");
    var id=idOf(r,"paper"),url=urlsFor(r,"paper")[0]||r.paper;
    cacheGet(id).then(function(c){return c||fetchBytes(url).then(function(b){cachePut(id,b).catch(function(){});return b})})
    .then(function(buf){
      return readPaper(buf).then(function(res){
        var ex=splitExercises(res.text);
        if(res.chars>=400&&ex.length)return {ex:ex};
        return ocrPaper(buf).then(function(pages){
          var seen={};
          pages.forEach(function(p){splitExercises(p.text).forEach(function(x){x.page=p.n;var pr=seen[x.n];if(!pr||x.body.join(" ").length>pr.body.join(" ").length)seen[x.n]=x})});
          var e2=[];Object.keys(seen).forEach(function(k){e2.push(seen[k])});e2.sort(function(a,b){return a.n-b.n});
          return {ex:e2};
        });
      });
    })
    .then(function(o){
      var ex=o.ex||[];
      if(!ex.length){
        body.innerHTML='<div style="padding:24px;color:#fff"><div class="egx-note">Aucun exercice reconnu dans ce sujet : je ne peux pas corriger sans énoncé.</div><div style="margin-top:12px"><button class="egx-b sec" id="egx-bk">Retour</button></div></div>';
        document.getElementById("egx-bk").onclick=function(){rd.classList.remove("on")};return;
      }
      var h='<div style="padding:16px;color:#fff"><div style="font-weight:600;margin-bottom:6px">Corrigé généré par l\'IA — choisis l\'exercice</div>'+
            '<div style="font-size:12px;opacity:.75;margin-bottom:10px">Ce n\'est pas le corrigé officiel : il est rédigé par l\'IA, marqué « corrigé généré par l\'IA », et tu peux le modifier comme tes autres documents.</div>';
      ex.forEach(function(x,i){h+='<button class="egx-b" data-i="'+i+'" style="display:block;width:100%;text-align:left;margin-bottom:8px">'+esc(x.head.slice(0,80))+'</button>'});
      h+='<div style="margin-top:12px"><button class="egx-b sec" id="egx-bk">Retour</button></div></div>';
      body.innerHTML=h;
      body.querySelectorAll("[data-i]").forEach(function(b){b.onclick=function(){aiCorrigeDoc(r,ex[+b.getAttribute("data-i")],body,rd)}});
      document.getElementById("egx-bk").onclick=function(){rd.classList.remove("on")};
    }).catch(function(e){
      var dl2=(e&&e.egKind==="damaged");
      failCard(body,r,{kind:"Corrigé IA",msg:dl2?"Ce fichier est abîmé chez nous, on le remplace. En attendant, ouvre-le dans le navigateur.":"Le fichier n'a pas pu être téléchargé — réessaie, ou ouvre-le dans le navigateur.",onRetry:function(){aiCorrigeList(r)},url:urlsFor(r,"paper")[0]||r.paper});
    });
  }
  function aiCorrigeDoc(r,x,body,rd){
    body.innerHTML='<div class="egx-spin">Rédaction du corrigé par l\'IA…</div>';
    var head=tidyHead(x.head).replace(/^exercice\s*[0-9]+\s*[:.\-–]?\s*/i,"Exercice "+x.n+" : ").trim();
    var enonce=x.body.filter(function(l){return !/^\[\[/.test(l)}).join("\n");
    var prompt="Rédige le corrigé complet de l'exercice ci-dessous, tiré de l'épreuve nationale de physique-chimie "+S.year+" ("+sessLabel(S.session)+", option française).\n"+
      "Règles :\n- Réponds uniquement en Markdown, en français.\n- Pour chaque question, garde son numéro et suis : Données, Inconnue, Formule, Application numérique, Résultat avec unité, Interprétation (ou deux phrases nettes pour une question qualitative).\n- N'invente aucune donnée absente de l'énoncé : si une valeur manque, écris « donnée manquante : … » en la nommant.\n- N'attribue rien au Ministère, ne cite aucun site, manuel ou URL.\n- Ne recopie pas l'énoncé en entier.\n\nÉnoncé :\n"+enonce.slice(0,6000);
    Promise.resolve().then(function(){return callAI(cfg,SYS,prompt)}).then(function(out){
      var srcLine="*Source de l'énoncé : "+srcLabel(r.source).replace(/^\*?Source\s*:\s*/,"")+" — option française, "+sessLabel(S.session)+" "+S.year+". Corrigé rédigé par l'IA, à vérifier.*";
      var md="> **corrigé généré par l'IA — à vérifier** : ce n'est pas le corrigé officiel, aucune réponse n'a été validée par un correcteur.\n\n## "+head+"\n\n"+String(out||"").trim()+"\n\n---\n\n"+srcLine;
      var d={id:"ai"+Date.now().toString(36),kind:"serie",title:"Corrigé IA — Exercice "+x.n+" — "+S.year+" "+(S.session==="normale"?"(normale)":"(rattrapage)"),md:md,dl:"fr",
             level:"2ème Bac",stream:"PC",ts:Date.now(),srcOrigin:"exams",exLabel:head,aiCorr:true};
      try{
        DB.unshift(d);store.set("docs",DB);
        if(typeof ui_open==="function"){ui_open(d.id)}else{CUR=d.id;PG="doc";EDIT=false;render()}
        document.getElementById("egx").classList.remove("on");
        rd.classList.remove("on");
      }catch(e){alert("Création impossible : "+e.message)}
    }).catch(function(e){
      body.innerHTML='<div style="padding:24px;color:#fff"><div class="egx-note">Corrigé impossible : '+esc(String(e&&e.message||e))+'</div><div style="margin-top:12px"><button class="egx-b sec" id="egx-bk">Retour</button></div></div>';
      document.getElementById("egx-bk").onclick=function(){rd.classList.remove("on")};
    });
  }

  var LASTPAPER=null;

  function pushSpan(map,n,page,y,right){
    var arr=map[n]||(map[n]=[]);
    for(var i=0;i<arr.length;i++){var e=arr[i];
      if(e.page===page&&e.right===right){e.yMin=Math.min(e.yMin,y);e.yMax=Math.max(e.yMax,y);return}}
    arr.push({page:page,right:right,yMin:y,yMax:y});
  }

  function readPaper(buf){
    var pdfjs=null;
    return loadPdfJs().then(function(pj){pdfjs=pj;return pj.getDocument({data:buf}).promise}).then(function(doc){
      var seq=Promise.resolve(),pages=[];
      for(let p=1;p<=doc.numPages;p++){(function(p){seq=seq.then(function(){
        return doc.getPage(p).then(function(pg){return pg.getTextContent().then(function(tc){
          var vp1=pg.getViewport({scale:1}),L=linesOfPage(tc),g=pageGeom(L,vp1);
          pages.push({n:p,lines:L,geom:g,ph:vp1.height,pw:vp1.width});
        })});
      })})(p)}
      return seq.then(function(){return {pages:pages,doc:doc}});
    }).then(function(res){
      var pages=res.pages,text="",spans={},figNeed=[],straddles=0,dirty={},cur=null;
      pages.forEach(function(pg){
        var g=pg.geom,seq=[];
        var yranges=g.bands.map(function(b){return [b.y0,b.y1]});
        orderLines(pg.lines,g).forEach(function(l){
          if(inBand(l,g))return;
          /* reste d'étiquette de figure ou de tableau : ligne très courte dans la bande d'une figure */
          var t3=(l.str||"").trim(), toks=t3.split(/\s+/);
          var debris=toks.length<=6&&toks.every(function(w){return w.replace(/[^0-9A-Za-zÀ-ÿ]/g,"").length<=3})&&/[A-Za-zÀ-ÿ]/.test(t3);
          if(debris&&yranges.some(function(r){return l.y>=r[0]-6&&l.y<=r[1]+6}))return;
          seq.push({t:"line",y:l.y,x:l.x,s:l.str,right:(l.x>=g.gutter)});
        });
        g.bands.forEach(function(b){seq.push({t:"fig",y:b.y1,b:b,right:b.right})});
        seq.sort(function(a,b){return b.y-a.y});
        seq.forEach(function(x){
          if(x.t==="fig"){
            if(x.b.straddle){straddles++;text+="[[FIGSTRADDLE]]\n";if(cur)dirty[cur]=1;return}
            figNeed.push({page:pg.n,band:x.b});text+="[[FIG:"+(figNeed.length-1)+"]]\n";return;
          }
          var s2=x.s.replace(/\s+/g," ").trim();
          if(!s2)return;
          text+=s2+"\n";
          var m=/^exercice\s*([0-9]{1,2})\s*[:.\-–]/i.exec(s2);
          if(m){cur=+m[1];pushSpan(spans,cur,pg.n,x.y,x.right);if(g.ambiguous)dirty[cur]=1}
          else if(cur)pushSpan(spans,cur,pg.n,x.y,x.right);
        });
      });
      window.__egPaper={doc:res.doc,pages:pages};
      var geoms=pages.map(function(pg){return {n:pg.n,geom:pg.geom}});
      return {text:text,figNeed:figNeed,spans:spans,dirty:dirty,straddles:straddles,geoms:geoms,
              chars:text.replace(/[\s\[\]FIGSTRADDLE:0-9]/g,"").length,pages:pages.length};
    });
  }

  function cropsFor(items){
    var P=window.__egPaper;if(!P)return Promise.resolve({});
    var byPage={};items.forEach(function(it,i){(byPage[it.page]=byPage[it.page]||[]).push({i:i,it:it})});
    var out={},seq=Promise.resolve();
    Object.keys(byPage).forEach(function(pn){
      seq=seq.then(function(){
        return P.doc.getPage(+pn).then(function(pg){
          var scale=2,vp=pg.getViewport({scale:scale});
          var cv=document.createElement("canvas");cv.width=Math.round(vp.width);cv.height=Math.round(vp.height);
          return pg.render({canvasContext:cv.getContext("2d"),viewport:vp}).promise.then(function(){
            byPage[pn].forEach(function(o){
              var img=cropFigure(cv,o.it.band||o.it,pg.getViewport({scale:1}),scale);
              if(img)out[o.i]=img;
            });
          });
        });
      });
    });
    return seq.then(function(){return out});
  }

  function buildExerciseDoc(r,x){
    var P=LASTPAPER||{figNeed:[],spans:{},dirty:{}};
    var title="Exercice "+x.n+" — "+S.year+" "+(S.session==="normale"?"(normale)":"(rattrapage)");
    var head=tidyHead(x.head).replace(/^exercice\s*[0-9]+\s*[:.\-–]?\s*/i,"Exercice "+x.n+" : ").trim();
    var srcLine="*Source : "+srcLabel(r.source).replace(/^\*?Source\s*:\s*/,"")+" — "+(S.stream==="fr"?"option française":"arabe")+", "+sessLabel(S.session)+" "+S.year+".*";
    var asImage=!!P.dirty[x.n];
    var md="> **"+(asImage?"image du sujet":"retypé depuis le PDF")+"** — "+
           (asImage?"cet exercice est donné en image : l'ordre des colonnes n'était pas sûr.":"vérifie les formules et les figures sur l'original.")+"\n\n";
    md+="## "+head+"\n\n";
    var imgs={},n=0,seq=Promise.resolve();

    function finish(){
      md+="---\n\n"+srcLine;
      var d={id:"ex"+Date.now().toString(36),kind:"serie",title:title,md:md,dl:S.stream==="ar"?"ar":"fr",
             level:"2ème Bac",stream:"PC",ts:Date.now(),srcOrigin:"exams",exLabel:head};
      if(n)d.imgs=imgs;
      try{
        DB.unshift(d);store.set("docs",DB);
        if(typeof ui_open==="function"){ui_open(d.id)}else{CUR=d.id;PG="doc";EDIT=false;render()}
        document.getElementById("egx").classList.remove("on");
        document.getElementById("egx-rd").classList.remove("on");
      }catch(e){alert("Création impossible : "+e.message)}
    }

    if(asImage){
      var sp=(P.spans[x.n]||[]);
      var items=sp.map(function(e){
        var g=null;
        (P.geoms||[]).forEach(function(pg){if(pg.n===e.page)g=pg.geom});
        var pw=g?g.pw:595, gutter=g?g.gutter:pw/2;
        return {page:e.page,band:{x0:e.right?gutter-6:14,x1:e.right?pw-14:gutter+6,y0:e.yMin-12,y1:e.yMax+22}};
      });
      return cropsFor(items).then(function(crops){
        items.forEach(function(it,i){if(crops[i]){n++;imgs[n]=crops[i];md+="[XIMG "+n+"]\n\n"}});
        finish();
      });
    }

    var figIdx=[];
    x.body.forEach(function(line){
      var m=/^\[\[FIG:([0-9]+)\]\]$/.exec(line);
      if(m){figIdx.push({line:line,idx:+m[1]});md+="[[FIG:"+m[1]+"]]\n\n";return}
      if(/^\[\[FIGSTRADDLE\]\]$/.test(line)){md+="*Figure à cheval sur deux pages — voir l'original.*\n\n";return}
      md+=line+"\n\n";
    });
    var items=figIdx.map(function(o){return P.figNeed[o.idx]}).filter(Boolean);
    return cropsFor(items).then(function(crops){
      window.__egLast={figIdx:figIdx.length,items:items.length,crops:Object.keys(crops).length,need:(P.figNeed||[]).length};
      /* on replace les figures dans l'ordre du texte */
      var rebuilt=md.split("\n\n"),k=0,out=[];
      rebuilt.forEach(function(par){
        var m=/^\[\[FIG:([0-9]+)\]\]$/.exec(par.trim());
        if(m){
          var img=crops[k++];
          if(img){n++;imgs[n]=img;out.push("[XIMG "+n+"]")}
          return;
        }
        out.push(par);
      });
      md=out.join("\n\n");
      finish();
    });
  }


  /* document issu d'un examen : pas de fausse « figure non reproduite », et le numéro du sujet est conservé */
  function fixExamDoc(d){
    try{
      var main=document.getElementById("main");if(!main)return;
      main.querySelectorAll(".figmiss").forEach(function(n){n.remove()});
      main.querySelectorAll("p,div").forEach(function(n){
        var t=(n.textContent||"").trim();
        if(/^\[?\s*Figure non reproduite\s*\]?$/.test(t)&&n.children.length<2)n.remove();
      });
      main.querySelectorAll("div,p").forEach(function(n){
        if(/^Question liée à une figure qui n'a pas pu être dessinée/.test((n.textContent||"").trim()))n.remove();
      });
      if(d.exLabel){
        var hs=main.querySelectorAll("h1,h2,h3,.h2,.sech");
        for(var i=0;i<hs.length;i++){
          var t=(hs[i].textContent||"").trim();
          if(/^exercice\s*[0-9]+/i.test(t)&&t!==d.exLabel){hs[i].textContent=d.exLabel;break}
        }
      }
    }catch(e){}
  }
  function paintXimgs(){
    try{
      if(typeof PG==="undefined"||PG!=="doc"||typeof CUR==="undefined")return;
      var d=(typeof DB!=="undefined"?DB:[]).find(function(x){return x.id===CUR});
      if(d&&d.srcOrigin==="exams")fixExamDoc(d);
      if(!d||!d.imgs)return;
      var main=document.getElementById("main");if(!main)return;
      var ps=main.querySelectorAll("p");
      for(var i=0;i<ps.length;i++){
        var t=(ps[i].textContent||"").trim();
        var m=/^\[XIMG (\d+)\]$/.exec(t);
        if(!m)continue;
        var src=d.imgs[+m[1]];if(!src)continue;
        var im=document.createElement("img");
        im.src=src;im.style.cssText="width:100%;max-width:100%;display:block;margin:10px 0;border-radius:6px";
        ps[i].replaceWith(im);
      }
      /* marqueur resté dans un autre conteneur : on le remplace sur place */
      if(/\[XIMG \d+\]/.test(main.innerHTML)){
        main.innerHTML=main.innerHTML.replace(/\[XIMG (\d+)\]/g,function(m,n){
          var src=d.imgs[+n];
          return src?'<img src="'+src+'" style="width:100%;max-width:100%;display:block;margin:10px 0;border-radius:6px" alt="figure">':m;
        });
      }
    }catch(e){}
  }

  function open(){var r=document.getElementById("egx");if(r){r.classList.add("on");render()}}
  function close(){var r=document.getElementById("egx");if(r)r.classList.remove("on")}

  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);
  else boot();
  window.__egExamsOpen=open;
  window.__egDirty=function(n){try{LASTPAPER.dirty[n]=1}catch(e){}};
})();
