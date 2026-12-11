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
  s+=L(302,104,370,104,1.6)+L(302,118,370,118,1.6);   /* écran du pH-mètre : aucune valeur affichée */
  s+='<path d="M292 132 L292 294 L196 294 L196 286" fill="none" stroke="'+S+'" stroke-width="2"/>';
  s+='<circle cx="196" cy="283" r="3.4" fill="'+S+'"/>';
  s+=T(250,282,"sonde",'end',13);
  s+=badge(100,40,1)+badge(78,300,2)+badge(206,262,3)+badge(120,296,4);
  s+='</svg>';
  return s;
}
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
    return String(t==null?"":t)
      .replace(/([^\n])([ \t]+)(\d{1,2}\.\d{1,2})[ \t]+(?=[A-Z\u00c0-\u00dd])/g,"$1\n$3 ")
      .replace(/([^\n#*])([ \t]+)(\*{0,2}(?:Exercice|Activit[e\u00e9])[ \t]*\d+\*{0,2}[ \t]*:?)/g,"$1\n\n$3")
      .replace(/([^\n#*])([ \t]+)(\*{0,2}Partie[ \t]*(?:\d+|[IVX]+)[ \t]*:)/g,"$1\n\n$3");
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
      var hasCurve=/\[Figure[^\]]*courbe/i.test(src);
      if(!hasCurve&&/courbe/i.test(src)&&/figure\s*\d|figure\s*ci-/i.test(src)){
        var bl=src.split(/\n{2,}/);
        for(var bi=0;bi<bl.length;bi++){
          if(/figure\s*\d|figure\s*ci-/i.test(bl[bi])&&/courbe/i.test(bl[bi])){
            bl.splice(bi+1,0,"[Figure : courbe pH = f(V_B) au cours du dosage]");
            src=bl.join("\n\n");break;
          }
        }
      }
      t=ensureFigs2(src);
    }catch(e){t=md}
    try{t=figEnsure(t)}catch(e){}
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
  }catch(e){}
  return out;
}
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
/* (b) import reproductible : température 0 et un seul modèle pour toute la durée d'un import */
window.__egImport=0;window.__egImportModel=null;window.__egImportModels=[];
if(typeof httpPost==="function"){
  var _httpPost=httpPost;
  httpPost=function(url,headers,body){
    try{
      if(window.__egImport&&body&&typeof body==="object"){
        if(Object.prototype.hasOwnProperty.call(body,"temperature"))body.temperature=0;
        if(body.generationConfig&&Object.prototype.hasOwnProperty.call(body.generationConfig,"temperature"))body.generationConfig.temperature=0;
        var mdl=(body.model&&String(body.model))||null;
        if(!mdl){
          var m=/models\/([^:\/]+)/.exec(String(url||""));
          if(m)mdl=decodeURIComponent(m[1]);
        }
        if(mdl){
          if(window.__egImportModels.indexOf(mdl)<0)window.__egImportModels.push(mdl);
          if(!window.__egImportModel)window.__egImportModel=mdl;
        }
      }
    }catch(e){}
    return _httpPost.apply(this,arguments);
  };
}
/* (c) un seuil de détection qui rate laisse une trace exploitable : page + valeur mesurée */
window.__egEqMiss=[];
try{
  if(!window.EQERR)window.EQERR=[];
}catch(e){}
/* ---------- 5g. figures du PDF source : découpées, jamais redessinées ---------- */
function egFigBelow(ctx,cv,vp,ln,medFs){
  try{
    var sc=vp.scale||1;
    /* y de la ligne en pixels canvas */
    var yPx=null;
    try{var t=vp.transform;yPx=cv.height-(ln.y*sc)}catch(e){}
    if(yPx===null||!isFinite(yPx))return null;
    var top=Math.max(0,Math.round(yPx+0.35*medFs*sc));
    var lim=Math.min(cv.height-2,Math.round(top+0.55*cv.height));
    var x0=Math.max(0,Math.round(0.04*cv.width)),x1=Math.min(cv.width,Math.round(0.98*cv.width));
    var data=null;
    try{data=ctx.getImageData(x0,top,x1-x0,Math.max(1,lim-top)).data}catch(e){return null}
    var W=x1-x0;
    var rows=[];
    for(var y=0;y<lim-top;y++){
      var c=0;
      for(var x=0;x<W;x+=2){var k=(y*W+x)*4;if(data[k]<200||data[k+1]<200||data[k+2]<200)c++}
      rows.push(c/(W/2));
    }
    /* première bande d'encre significative, qui s'arrête sur du blanc */
    var i=0;while(i<rows.length&&rows[i]<0.004)i++;
    if(i>=rows.length)return null;
    var start=i,blank=0,end=-1;
    for(var j=i;j<rows.length;j++){
      if(rows[j]<0.004){blank++;if(blank>=12){end=j-blank;break}}
      else blank=0;
    }
    if(end<0)end=rows.length-1;
    var hPx=end-start+1;
    if(hPx<0.09*cv.height)return null;              /* trop petit : c'est une ligne de texte ou un symbole */
    if(hPx>0.62*cv.height)return null;              /* pleine page : ce n'est pas une figure */
    /* bbox horizontale de l'encre dans la bande */
    var bx0=W,bx1=-1;
    for(var yy=start;yy<=end;yy++){
      for(var xx=0;xx<W;xx+=2){
        var kk=(yy*W+xx)*4;
        if(data[kk]<200||data[kk+1]<200||data[kk+2]<200){if(xx<bx0)bx0=xx;if(xx>bx1)bx1=xx}
      }
    }
    if(bx1<=bx0)return null;
    var pad=6;
    var px0=Math.max(0,x0+bx0-pad),py0=Math.max(0,top+start-pad);
    var pw=Math.min(cv.width-px0,(bx1-bx0)+2*pad),ph=Math.min(cv.height-py0,hPx+2*pad);
    if(pw<40||ph<40)return null;
    /* b = 0 : l'image n'est pas alignée sur la ligne de base, elle forme son propre bloc */
    return {px:[px0,py0,pw,ph],x:px0/sc,w:pw/sc,h:ph/sc,b:0,fs:medFs,ch:ph,fig:1,pg:(window.__egPdfPage||0),vph:cv.height,vpw:cv.width,sc:sc};
  }catch(e){return null}
}
window.__egFigBelow=egFigBelow;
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
    var r=await _ptc.apply(this,arguments);
    try{
      var txt=String((r&&r.text)||"");
      var cr=(r&&r.crops)||[];
      var figs=cr.filter(function(c){return c&&c.fig});
      if(figs.length){try{await egFigDesc(buf,cr)}catch(e){}}
      for(var i=0;i<cr.length;i++){
        var c=cr[i];if(!c||!c.fig)continue;
        var tok="\u27E6eq"+i+"\u27E7";
        if(txt.indexOf(tok)<0)continue;
        var d=String(c.desc||"").replace(/[\u27E6\u27E7\[\]\r\n]+/g," ").replace(/\s+/g," ").trim();
        if(!d)d="figure page "+(c.pg||"");
        txt=txt.replace(tok,tok+"\u27E6fig"+i+":"+d+"\u27E7");
      }
      /* PDF sans couche texte : le dire, au lieu de rendre un import vide */
      var letters=txt.replace(/[^0-9A-Za-z\u00C0-\u024F]/g,"").length;
      if(r&&r.pages>0&&letters<40){
        window.__egScanPdf=1;
        try{alert("Ce PDF n'a pas de couche texte (document scanné).\nL'import ne peut pas en extraire le texte : utilisez un PDF texte, ou passez le scan par un OCR avant l'import.")}catch(e){}
      }
      r.text=txt;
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

if(typeof pdfEqScanLine==="function"){
  var _eqScan=pdfEqScanLine;
  pdfEqScanLine=function(ctx,cv,vp,ln,medFs){
    var cuts=_eqScan.apply(this,arguments)||[];
    try{
      var f=egFigBelow(ctx,cv,vp,ln,medFs);
      if(f)cuts=cuts.concat([f]);
    }catch(e){}
    return cuts;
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
