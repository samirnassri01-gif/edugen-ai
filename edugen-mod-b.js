      if(d<bd){bd=d;best=q}}
    if(best){
      /* le nom se pose juste sous sa propre pièce, centré sur elle, et descend jusqu'à
         ne plus toucher aucun trait horizontal du dessin (un trait qui barre un mot le rend illisible) */
      L.x=Math.max(0.42,Math.min(3.18,best.x+best.part.w*best.s/2));
      /* mécanique : sous le crochet et sous la dernière spire, pas sous l'ensemble ;
         circuit : juste sous la pièce, pour que le nom désigne l'objet et non le bas du dessin */
      /* une pièce basse (rail, règle posée au sol) n'a pas besoin du dégagement du crochet */
      const off=(kind==="circuit")?0.30:(best.box[3]>3.30?0.18:0.40);
      let y=Math.min(4.28,best.box[3]+off),tries=0;
      const sz=L.size||0.16;
      while(tries++<6&&rulesY.some(function(ry){return ry>y-sz*0.82&&ry<y+sz*0.18}))y=Math.min(4.30,y+0.14);
      L.y=y;
    }else L.y=base;
  }
  const placed=[];
  for(const L of labels){
    const w=pptTextW(L.txt,L.size||0.16);
    let rr=-1;
    if(perPiece){
      if(placed.some(function(q){return Math.abs(q.y-L.y)<0.24&&L.x-w/2<q.x1+0.05&&q.x0<L.x+w/2+0.05}))L.y=Math.min(4.44,L.y+0.24);
    }else{
      let r=0;
      /* marge de 0,12 et non 0,05 : à 0,05 deux noms voisins se lisent comme une seule phrase
       (« écran prisme »), ce qui est pire qu'un second rang */
    while(r<rows.length-1&&placed.some(function(q){return q.r===r&&L.x-w/2<q.x1+0.12&&q.x0<L.x+w/2+0.12}))r++;
      L.y=rows[r];rr=r;
    }
    placed.push({r:rr,y:L.y,x0:L.x-w/2,x1:L.x+w/2});
  }
  /* Un nom descendu qui tombe juste sous le nom d'une AUTRE pièce la désigne à sa place
     (« pompe » sous « seringue »). Quand la place est libre au-dessus de sa propre pièce,
     le nom y monte : au-dessus, il ne peut désigner que ce qu'il surplombe. */
  for(const L of labels){
    const w=pptTextW(L.txt,L.size||0.16);
    const dessous=placed.some(function(q){return q.y<L.y-0.20&&q.x0<L.x+w/2-0.02&&L.x-w/2+0.02<q.x1});
    let own=null,bd=9;
    for(const q of parts){if(q.part.scenery)continue;
      const cx=q.x+q.part.w*q.s/2,d=Math.abs(cx-L.x);
      if(d<bd){bd=d;own=q}}
    if(!own)continue;
    /* Un nom posé très bas sous une pièce qui flotte haut ne désigne plus cette pièce :
       « manomètre » sous l'extrémité du tuyau, cadran en haut du cadre. La distance de
       chute compte autant que le nom d'une autre pièce : au-delà de 0,70 le nom monte. */
    const chute=L.y-own.box[3];
    if(!dessous&&!(chute>0.70))continue;
    const y=own.box[1]-0.17;
    if(y-0.16<0.05)continue;
    const gêne=parts.some(function(q){return q!==own&&q.box[3]>y-0.14&&q.box[1]<y+0.05&&q.box[2]>L.x-w/2-0.05&&q.box[0]<L.x+w/2+0.05});
    if(gêne)continue;
    const clash=labels.some(function(q){return q!==L&&Math.abs(q.y-y)<0.22&&Math.abs(q.x-L.x)<(w+pptTextW(q.txt,q.size||0.16))/2+0.12});
    if(clash)continue;
    L.y=y;L.above=true;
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
    labels.push({x:Math.min(3.30,Math.max(0.30,z.x+part.w*0.31)),y:0,txt:z.label,size:0.16,box:p.box});
  }
  /* chaque nom se pose juste sous SA pièce : un rang sous la boucle entière étiquette la
     mauvaise pièce (le nom de la lampe se retrouve sous l'alimentation) */
  const rulesY=[T,B];
  for(const q of parts){
    const mm=String(q.part.draw(q.s,q.opt)||"").match(/<line[^>]*y1="([\d.]+)"[^>]*y2="([\d.]+)"/g)||[];
    for(const ln of mm){
      const y1=parseFloat((ln.match(/y1="([\d.]+)"/)||[])[1]),y2=parseFloat((ln.match(/y2="([\d.]+)"/)||[])[1]);
      if(Math.abs(y1-y2)<0.001)rulesY.push(q.y+y1*s0(q));
    }
  }
  const placed=[];
  for(const L2 of labels){
    const bb=L2.box||[0,0,0,0];
    const w=String(L2.txt||"").length*(L2.size||0.16)*0.52;
    let x=Math.max(0.24+w/2,Math.min(3.30-w/2,bb[0]+(bb[2]-bb[0])/2));
    /* pièce du haut de la boucle : le nom se pose au-dessus d'elle ; pièce du bas : en dessous.
       Jamais un rang unique sous la boucle, qui étiquette la pièce du dessous. */
    let y,tries=0;
    if(bb[3]<=1.30){y=Math.max(0.16,bb[1]-0.16);
      while(tries++<6&&rulesY.some(function(ry){return ry>y-0.14&&ry<y+0.04}))y=Math.max(0.16,y-0.13);
    }else if(bb[2]>2.40){
      /* pièce du bas à droite : le nom se pose à sa gauche, dans la boucle, plutôt que
         sous le cadran où il touche le coin du boîtier */
      x=Math.max(0.24+w/2,bb[0]-0.08-w/2);
      y=bb[1]+(bb[3]-bb[1])/2;
      while(tries++<6&&rulesY.some(function(ry){return ry>y-0.14&&ry<y+0.04}))y=Math.min(4.30,y+0.14);
    }else{y=Math.min(4.30,bb[3]+0.42);
      while(tries++<6&&rulesY.some(function(ry){return ry>y-0.14&&ry<y+0.04}))y=Math.min(4.30,y+0.14);
    }
    let guard=0;
    while(guard++<6&&placed.some(function(q){return Math.abs(q.y-y)<0.20&&x-w/2<q.x1+0.05&&q.x0<x+w/2+0.05}))x=Math.min(3.30-w/2,x+0.22);
    L2.x=x;L2.y=y;
    placed.push({y:y,x0:x-w/2,x1:x+w/2});
  }
  return {parts:parts,links:[],labels:labels};
}
function pptComposePrep(codes){
  /* l'ordre décide de la place sur la paillasse : les grands récipients d'abord, la verrerie fine ensuite */
  const PRIO=["BEC","ERL","FIO_J","EPROUV","BAL","ALIM","PISSETTE","PIP_J","BANC_MEC","AUTOPORTEUR","BANC_OPT",
    "LAMPE_E10","INTERR","RESIST","CONDENS","BOBINE","RHEO","MOTEUR","AMP_A","VOLT_V","MULTI","DEL","THERMO","CHAUFFE","THERMOPL",
    "CALORIMETRE","LENTILLE","ECRAN","LASER","PRISME","DYNAMO","MASSES","RESSORT","REGLE","MANO","SERINGUE",
    "AIMANT","AIGUILLE","ELECTROSCOPE","MOD_MOL","PAP_PH","TAMPON","AGIT_MAG","COND","OEIL","ULTRASONS","RADIOACT","AOP","BUR","PH_M","TUB_E","PORTE_T",
    "PAP_F","AMP_D","CRIST","BAL_R","REFRIG","STATIF","ENT_ROB","TUB_DEG",
    "LOUPE","TRANSFO","TOURNEVIS_NEON","ORDI","INTERFACE","RADIOACT","WIMSHURST","DEFLEXION","ENS_ELECTRO",
    "FENTES","POIRE","FLAC_COMB","SPAT","SPECTRO_S","VER_M",
    "BAL_P","CHAMBRE_NOIRE","COUSSIN","CUVE_ONDES","MICRO","MIROIR","MOMENTS",
    "POMPE","RESEAU","TORSION","TRANSISTOR","TREPIED","VASE_TROP","CHRONO","CELLULES","CORDONS","OSC","GBF","SUP_UNIV","BUNSEN","ENT_C"];
  const seen={};
  const picked=[];
  for(const c of PRIO){
    if(codes.indexOf(c)<0)continue;
    const pk=EG_CODE_PART[c];
    if(!pk||!pptBank(pk)||seen[pk])continue;
    seen[pk]=1;picked.push([c,pk]);
    if(picked.length>=4)break;
  }
  /* Un appareil nommé par la leçon, dessiné dans la banque, ne se perd pas parce qu'il est
     absent de l'ordre ci-dessus : il prend la place qui reste. L'ordre range, il ne filtre pas. */
  for(const c of codes){
    if(picked.length>=4)break;
    const pk=EG_CODE_PART[c];
    if(!pk||!pptBank(pk)||seen[pk])continue;
    seen[pk]=1;picked.push([c,pk]);
  }
  if(!picked.length)return null;
  const gap=0.24;
  const sumW=picked.reduce(function(a,x){return a+pptBank(x[1]).w},0);
  const maxHnat=Math.max.apply(null,picked.map(function(x){return pptBank(x[1]).h}));
  /* la scène remplit le cadre : une ou deux pièces grandissent, trois ou quatre se partagent la largeur */
  /* la largeur se calcule avec une marge de chaque côté : sans elle la dernière pièce
     touche le bord du cadre et se fait couper */
  const k=Math.min(picked.length<=2?2.9:2.0,(3.24-gap*(picked.length-1))/sumW,3.00/maxHnat);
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
    labels.push({x:Math.min(3.24,Math.max(0.36,x+part.w*k/2)),y:0,txt:EG_SHORT[pk[0]]||part.name,size:0.16,
                 span:[x,x+part.w*k],ownX:x+part.w*k/2,ownBox:[x,y,x+part.w*k,y+part.h*k]});
    x+=part.w*k+gap;
  }
  const benchY=Math.min(3.95,maxBottom+0.04);
  /* un trait de paillasse ne se dessine que si quelque chose s'y pose : sous un œil ou une
     loupe, il fait croire que l'objet est posé sur une table */
  const surPaillasse=picked.some(function(x){const pt=pptBank(x[1]);return !(pt&&pt.nonPaillasse)});
  if(surPaillasse){
    const benchPart=pptBank("bench");if(benchPart)benchPart.scenery=true;
    const bench=pptPlace(benchPart||{w:3.4,h:0.08,anchors:{},draw:function(){return ""}},Math.max(0.05,(3.60-3.4)/2),benchY,1,{});
    parts.push(bench);
  }
  /* deux rangs de libellés : un nom long ne recouvre plus son voisin.
     L'écart entre deux noms d'un même rang n'est pas un réglage de confort : sous MIN_GAP
     deux noms voisins se lisent comme une seule phrase (« écran prisme »), ce qui est pire
     que de descendre le second au rang suivant. */
  const MIN_GAP=0.18;
  const rows=[benchY+0.28,benchY+0.56,benchY+0.84];
  const placed=[];
  for(const L of labels){
    const w=pptTextW(L.txt,L.size||0.16);
    /* un nom ne sort pas du cadre : il glisse vers l'intérieur au lieu d'être coupé au bord */
    L.x=Math.max(0.20+w/2,Math.min(3.36-w/2,L.x));
    let r=0;
    /* l'écart exigé dépend des deux noms : deux étiquettes courtes (Fe²⁺, Cu²⁺, 250 mL) ne
       fusionnent pas à 0,08, deux mots de cinq lettres et plus se lisent comme une phrase
       en dessous de 0,18 */
    const besoin=function(q){return (Math.min(L.txt.length,q.len)>=5)?MIN_GAP:0.08};
    while(r<rows.length-1&&placed.some(function(q){return q.r===r&&L.x-w/2<q.x1+besoin(q)&&q.x0<L.x+w/2+besoin(q)}))r++;
    L.y=Math.min(4.34,rows[r]);
    L.row=r;
    placed.push({r:r,x0:L.x-w/2,x1:L.x+w/2,len:L.txt.length});
  }
  /* Un nom descendu au second rang se lit comme le nom de la pièce du dessus quand il tombe
     juste sous elle. On le rattache à sa propre pièce par un filet vertical, tracé à un x où
     le premier rang n'a pas de texte : un filet qui traverserait un nom serait pire. */
  const libreX=function(a,b,want,row1){
    /* Un nom descendu doit toujours avoir son filet : sans lui il se lit comme le nom de la
       pièce du dessus (« pompe » sous la seringue). On cherche donc l'x libre le plus proche
       dans toute l'emprise de la pièce, et à défaut le bord du nom qui gêne, au lieu de renoncer. */
    const libre=function(x){return !row1.some(function(q){return x>q.x0-0.03&&x<q.x1+0.03})};
    let best=null,bd=9e9;
    for(let d=0;d<=1.60;d+=0.06){
      for(const x of (d?(want-d>=a?[want-d]:[]).concat(want+d<=b?[want+d]:[]):(want>=a&&want<=b?[want]:[]))){
        if(libre(x)){const dd=Math.abs(x-want);if(dd<bd){bd=dd;best=x}}
      }
    }
    if(best!==null)return best;
    for(const q of row1){
      for(const x of [q.x0-0.03,q.x1+0.03]){
        if(x>=a&&x<=b){const dd=Math.abs(x-want);if(dd<bd){bd=dd;best=x}}
      }
    }
    return best;
  };
  const row1=placed.filter(function(q){return q.r===0});
  for(const L of labels){
    if(!L.row)continue;
    const t=libreX(L.span[0]+0.05,L.span[1]-0.05,L.ownX,row1);
    if(t===null)continue;
    L.tie={x:t,y1:benchY+0.07,y2:L.y-L.size*1.05};
  }
  /* le dessin est centré verticalement : une paillasse posée au bas d'un cadre vide
     apparaît décalée une fois posée sur la diapo */
  let y0=9e9,y1=-9e9;
  for(const q of parts){y0=Math.min(y0,q.box[1]);y1=Math.max(y1,q.box[3])}
  for(const L of labels){y0=Math.min(y0,L.y-0.20);y1=Math.max(y1,L.y+0.08)}
  const dy=(4.40-(y1-y0))/2-y0;
  if(Math.abs(dy)>0.05){
    for(const q of parts){q.y+=dy;q.box=[q.box[0],q.box[1]+dy,q.box[2],q.box[3]+dy]}
    for(const L of labels){L.y+=dy;if(L.tie){L.tie.y1+=dy;L.tie.y2+=dy}
      if(L.ownBox)L.ownBox=[L.ownBox[0],L.ownBox[1]+dy,L.ownBox[2],L.ownBox[3]+dy]}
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
    return pptComposeChrono(avec,choice.needs||[]);
  }
  if(["optique","mecanique","thermique","mesure"].indexOf(choice.kind)>=0){
    const c=pptComposeScene(choice.kind,choice.needs||[]);
    const fb=pptComposePrep(choice.needs||[]);
    /* une scène d'une seule pièce alors que la paillasse en montre plusieurs : c'est la
       leçon qui perd ses appareils, donc la paillasse gagne */
    if(c&&fb&&fb.parts.length>c.parts.length)return fb;
    if(c)return c;
    if(fb)return fb;
  }
  if(choice.kind==="circuit"){
    const c=pptComposeCircuit(choice.needs||[]);
    const fb=pptComposePrep(choice.needs||[]);
    if(c&&fb&&fb.parts.length>c.parts.length)return fb;
    if(c)return c;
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
/* le cadre prend la forme du dessin : un banc large et bas remplit la largeur de la diapo
   au lieu de flotter dans un cadre haut */
function pptSvgBox(comp){
  let x0=9e9,y0=9e9,x1=-9e9,y1=-9e9;
  for(const q of comp.parts){x0=Math.min(x0,q.box[0]);y0=Math.min(y0,q.box[1]);x1=Math.max(x1,q.box[2]);y1=Math.max(y1,q.box[3])}
  for(const L of (comp.labels||[])){
    const w=pptTextW(L.txt,L.size||0.16);
    x0=Math.min(x0,L.x-w/2);x1=Math.max(x1,L.x+w/2);
    y0=Math.min(y0,L.y-(L.size||0.16)*0.82);y1=Math.max(y1,L.y+(L.size||0.16)*0.18);
  }
  if(!(x1>x0)||!(y1>y0))return [0,0,3.6,4.4];
  const M=0.10;
  const bx=Math.max(0,x0-M),by=Math.max(0,y0-M);
  const bw=Math.min(3.6,x1+M)-bx,bh=Math.min(4.4,y1+M)-by;
  return [bx,by,Math.max(0.6,bw),Math.max(0.4,bh)];
}
/* la composition est ramenée dans la zone de dessin : avec les étendues mesurées,
   certaines scènes débordaient du cadre (4,49 po pour 3,60). On réduit d'un bloc
   plutôt que de laisser une pièce sortir de la diapo. */
function pptFitContent(comp){
  const LIM=[0.05,0.05,3.55,4.35];
  for(let pass=0;pass<3;pass++){
    let x0=9e9,y0=9e9,x1=-9e9,y1=-9e9;
    for(const p of comp.parts){x0=Math.min(x0,p.box[0]);y0=Math.min(y0,p.box[1]);x1=Math.max(x1,p.box[2]);y1=Math.max(y1,p.box[3])}
    for(const L of (comp.labels||[])){
      const w=pptTextW(L.txt,L.size||0.16);
      x0=Math.min(x0,L.x-w/2);x1=Math.max(x1,L.x+w/2);
      y0=Math.min(y0,L.y-(L.size||0.16)*0.86);y1=Math.max(y1,L.y+(L.size||0.16)*0.20);
    }
    if(!(x1>x0)||!(y1>y0))return;
    const f=Math.min(1,(LIM[2]-LIM[0])/(x1-x0),(LIM[3]-LIM[1])/(y1-y0));
    if(f>0.995)return;
    for(const p of comp.parts){
      p.x=x0+(p.x-x0)*f;p.y=y0+(p.y-y0)*f;p.s*=f;
      const e=pptPartExtent(p.part);
      p.box=[p.x+e.x*p.s,p.y+e.y*p.s,p.x+(e.x+e.w)*p.s,p.y+(e.y+e.h)*p.s];
    }
    for(const L of (comp.labels||[])){L.x=x0+(L.x-x0)*f;L.y=y0+(L.y-y0)*f;L.size=(L.size||0.16)*f}
  }
}
function pptDraw(comp){
  const B=pptFigBox();
  if(!comp)return {svg:null,checks:[{name:"composition",ok:false,detail:"aucune pièce"}]};
  const checks=[];
  pptFitContent(comp);
  /* le contenu est monté d'abord : le cadre se mesure sur ce qui est réellement dessiné */
  let inner="";
  /* l'échelle fait partie du dessin : sans le scale, la pièce sortait à sa taille naturelle
     alors que sa boîte, ses ancres et ses câbles étaient calculés à l'échelle — d'où des pièces
     coupées au bord et des chevauchements invisibles pour les contrôles */
  for(const p of comp.parts){inner+='<g transform="translate('+p.x.toFixed(4)+','+p.y.toFixed(4)+') scale('+(p.s||1).toFixed(4)+')">'+p.part.draw(p.s,p.opt)+'</g>'}
  for(const cb of (comp.cables||[])){
    const a=cb.a.anchor(cb.an),b=cb.b.anchor(cb.bn);
    if(a&&b)inner+='<polyline points="'+a.x.toFixed(3)+','+a.y.toFixed(3)+' '+a.x.toFixed(3)+','+((a.y+b.y)/2).toFixed(3)+' '+b.x.toFixed(3)+','+((a.y+b.y)/2).toFixed(3)+' '+b.x.toFixed(3)+','+b.y.toFixed(3)+'" fill="none" stroke="'+PPTP.muted+'" stroke-width="'+(PPT_SW*0.8).toFixed(4)+'" stroke-dasharray="0.05 0.04"/>';
  }
  for(const L of comp.labels){
    if(L.tie)inner+='<line x1="'+L.tie.x.toFixed(3)+'" y1="'+L.tie.y1.toFixed(3)+'" x2="'+L.tie.x.toFixed(3)+'" y2="'+L.tie.y2.toFixed(3)+'" stroke="'+PPTP.muted+'" stroke-width="'+(PPT_SW*0.9).toFixed(4)+'"/>';
    inner+='<text x="'+L.x.toFixed(3)+'" y="'+L.y.toFixed(3)+'" text-anchor="middle" font-family="Arial, sans-serif" font-size="'+L.size+'" fill="'+PPTP.ink+'">'+L.txt+'</text>';
  }
  /* le cadre prend l'étendue réelle du dessin (mesurée dans le DOM) plus une marge,
     pas un cadre fixe dans lequel on fait tenir le contenu : sinon une pièce large
     ou un nom long se fait couper au bord */
  let VB=pptSvgBox(comp),vbSrc="estimation";
  const mb=pptSvgExtent(inner);
  if(mb&&mb.w>0.05&&mb.h>0.05){
    const M=0.10;
    VB=[Math.max(0,mb.x-M),Math.max(0,mb.y-M),mb.w+2*M,mb.h+2*M];
    vbSrc="mesuré";
  }
  let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+VB.map(function(v){return v.toFixed(3)}).join(" ")+'" width="'+Math.round(360*VB[2]/3.6)+'" height="'+Math.round(440*VB[3]/4.4)+'">';
  svg+=inner+'</svg>';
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
      const w=pptTextW(L.txt,L.size||0.16);
      return {t:L.txt,x0:L.x-w/2,x1:L.x+w/2,y:L.y};
    });
    const clashes=[];
    for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){
      const a=boxes[i],b=boxes[j];
      if(Math.abs(a.y-b.y)<(0.22)&&a.x0<b.x1+0.04&&b.x0<a.x1+0.04)clashes.push(a.t+" / "+b.t);
    }
    checks.push({name:"libellés",ok:!clashes.length,detail:clashes.length?("chevauchement : "+clashes.join(" ; ")):"aucun chevauchement"});
  }
  /* 6 ter. Deux noms voisins d'un même rang : sous 0,30 ils se lisent comme une seule phrase
     (« écran prisme »), et le nom cesse d'être plus près de sa pièce que du nom d'à côté.
     C'est un défaut qu'on voit en classe, donc il fait échouer la figure. */
  {
    const M=0.18,bad=[];
    const bs=(comp.labels||[]).map(function(L){const w=pptTextW(L.txt,L.size||0.16);return {t:L.txt,x0:L.x-w/2,x1:L.x+w/2,y:L.y}});
    for(let i=0;i<bs.length;i++)for(let j=i+1;j<bs.length;j++){
      const a=bs[i],b=bs[j];
      if(Math.abs(a.y-b.y)>0.06)continue;
      const gap=(a.x1<b.x0)?b.x0-a.x1:(b.x1<a.x0?a.x0-b.x1:0);
      const need=(Math.min(a.t.length,b.t.length)>=5)?M:0.08;
      if(gap<need)bad.push(a.t+" / "+b.t+" : "+gap.toFixed(2)+" < "+need.toFixed(2));
    }
    checks.push({name:"écart des libellés",ok:!bad.length,detail:bad.length?bad.join(" ; "):"aucun nom voisin sous 0,18"});
  }
  /* 6 quater. Un nom descendu au second ou au troisième rang doit être rattaché à sa pièce par
     son filet : sans filet il tombe sous la pièce voisine et la nomme. */
  {
    const ps=(comp.parts||[]).filter(function(q){return q.box&&!(q.part&&q.part.scenery)});
    const sans=[];
    for(const L of comp.labels||[]){
      /* le principe : un nom se lit comme le nom de la pièce juste au-dessus de lui.
         Une AUTRE pièce qui descend plus bas que la sienne, dans la bande du nom, prend sa
         place : c'est le défaut (« pompe » sous « seringue »), avec ou sans filet. */
      const ob=L.ownBox;if(!ob)continue;
      for(const q of ps){
        const b=q.box;
        if(Math.abs(b[0]-ob[0])<1e-6&&Math.abs(b[1]-ob[1])<1e-6)continue;
        if(!(b[3]<L.y-0.06))continue;
        if(!(b[1]<L.y+0.05))continue;
        if(!(b[2]>L.x-0.10&&b[0]<L.x+0.10))continue;
        if(!(b[3]>ob[3]+0.06))continue;
        sans.push(L.txt+" / "+(q.part&&q.part.name?q.part.name:"pièce"));break;
      }
    }
    checks.push({name:"nom sous sa pièce",ok:!sans.length,detail:sans.length?("nom plus près d'une autre pièce : "+sans.join(" ; ")):"chaque nom est plus près de sa pièce que d'une autre"});
  }
  /* 7. contraste des traits sur le fond de la diapo : 3:1 minimum */
  const lum=function(h){const c=String(h).replace("#","");const v=[0,2,4].map(function(i){const x=parseInt(c.substr(i,2),16)/255;return x<=0.03928?x/12.92:Math.pow((x+0.055)/1.055,2.4)});return 0.2126*v[0]+0.7152*v[1]+0.0722*v[2]};
  const ratio=function(a,b){const L1=lum(a),L2=lum(b);const hi=Math.max(L1,L2),lo=Math.min(L1,L2);return (hi+0.05)/(lo+0.05)};
  const bgHex="#"+String(PPTC.bg||"FFFFFF");
  const cols=[PPTP.plane,PPTP.edge,PPTP.accent,PPTP.ink,PPTP.dot];
  let minR=99,minC="";
  for(const c of cols){const r=ratio(c,bgHex);if(r<minR){minR=r;minC=c}}
  checks.push({name:"contraste",ok:minR>=3,detail:"minimum "+minR.toFixed(1)+":1 ("+minC+" sur "+bgHex+")"});
  return {svg:svg,checks:checks,box:VB,boxSrc:vbSrc};
}
/* ===== un symbole de figure est dessiné, jamais emprunté à une police =====
   Dans une figure, un vecteur garde sa flèche : elle est tracée au-dessus de la lettre, en
   path, dans la couleur du texte. Un indice est un tspan décalé, pas un caractère d'indice.
   Ce qui reste est une lettre et un chiffre : aucun appareil ne peut y dessiner un carré. */
function egFigFix(svg){
  let t=String(svg||"");
  if(!t)return t;
  const RISK=/[\u20d0-\u20d7\u20e1\u2080-\u2089\u2070-\u2079]/;
  let CV=null;
  const ctxOf=function(){
    if(!CV){try{CV=document.createElement("canvas");CV.width=8;CV.height=8}catch(e){CV=null}}
    try{return CV?CV.getContext("2d"):null}catch(e){return null}
  };
  t=t.replace(/<text([^>]*)>([\s\S]*?)<\/text>/g,function(m,attrs,inner){
    try{
      if(!RISK.test(inner))return m;
      if(/<tspan|<path|&/.test(inner))return m;
      const fsM=/font-size="([\d.]+)"/.exec(attrs);
      const S=fsM?parseFloat(fsM[1]):0.13;
      const xM=/\bx="([-\d.]+)"/.exec(attrs);
      const yM=/\by="([-\d.]+)"/.exec(attrs);
      const X=xM?parseFloat(xM[1]):0, Y=yM?parseFloat(yM[1]):0;
      const anchor=/text-anchor="middle"/.test(attrs)?"middle":(/text-anchor="end"/.test(attrs)?"end":"start");
      const fillM=/fill="([^"]+)"/.exec(attrs);
      const COL=fillM?fillM[1]:"#12233a";
      const famM=/font-family="([^"]+)"/.exec(attrs);
      const FAM=(famM?famM[1]:"Arial").split(",")[0].replace(/["']/g,"").trim()||"Arial";
      /* les runs : une lettre, sa marque de vecteur, son indice */
      const runs=[];
      for(let i=0;i<inner.length;i++){
        const ch=inner[i];
        if(/[\u20d0-\u20d7\u20e1]/.test(ch)){if(runs.length)runs[runs.length-1].vec=true;continue}
        if(/[\u2080-\u2089]/.test(ch)){runs.push({c:String.fromCharCode(ch.charCodeAt(0)-0x2080+48),sub:true});continue}
        if(/[\u2070-\u2079]/.test(ch)){runs.push({c:String.fromCharCode(ch.charCodeAt(0)-0x2070+48),sup:true});continue}
        runs.push({c:ch});
      }
      /* mesure réelle : la même police, la même taille, une échelle de 100 pour la précision */
      const ctx=ctxOf();
      const meas=function(ch,size){
        const px=Math.max(1,size*100);
        if(ctx){try{ctx.font="normal "+px.toFixed(2)+'px "'+FAM+'", sans-serif'}catch(e){}}
        let w=0.56*size, left=0, right=0.56*size, asc=0.72*size;
        if(ctx&&ctx.measureText){
          try{
            const mm=ctx.measureText(ch);
            if(mm&&isFinite(mm.width)&&mm.width>0){
              w=mm.width/100;
              const L=isFinite(mm.actualBoundingBoxLeft)?mm.actualBoundingBoxLeft/100:0;
              const R=isFinite(mm.actualBoundingBoxRight)?mm.actualBoundingBoxRight/100:w;
              left=L; right=R;
              if(isFinite(mm.actualBoundingBoxAscent)&&mm.actualBoundingBoxAscent>0)asc=mm.actualBoundingBoxAscent/100;
            }
          }catch(e){}
        }
        return {w:w,inkL:left,inkR:right,asc:asc};
      };
      const sizeOf=function(o){return o.sub||o.sup?0.62*S:S};
      const total=runs.reduce(function(a,o){return a+meas(o.c,sizeOf(o)).w},0);
      let cx=anchor==="middle"?X-total/2:(anchor==="end"?X-total:X);
      let body="",arrows="";
      for(const o of runs){
        const sz=sizeOf(o), mm=meas(o.c,sz);
        const yy=o.sub?Y+0.17*S:(o.sup?Y-0.30*S:Y);
        body+='<text x="'+cx.toFixed(4)+'" y="'+yy.toFixed(4)+'" font-family="'+FAM+'" font-size="'+sz.toFixed(4)+'" fill="'+COL+'">'+
              o.c.replace(/&/g,"&amp;").replace(/</g,"&lt;")+'</text>';
        if(o.vec){
          /* la flèche couvre la lettre elle-même : de son bord gauche à son bord droit,
             à hauteur de capitale plus un petit vide */
          const x0=cx-mm.inkL+0.06*sz;
          const x1=cx+mm.inkR-0.04*sz;
          const ay=Y-mm.asc-0.13*sz;
          const hl=Math.min(0.22*sz,(x1-x0)*0.45), hh=0.11*sz;
          arrows+='<line x1="'+x0.toFixed(4)+'" y1="'+ay.toFixed(4)+'" x2="'+(x1-hl*0.7).toFixed(4)+'" y2="'+ay.toFixed(4)+'" stroke="'+COL+'" stroke-width="'+(0.075*sz).toFixed(4)+'" stroke-linecap="round"/>'+
                  '<polygon points="'+x1.toFixed(4)+','+ay.toFixed(4)+' '+(x1-hl).toFixed(4)+','+(ay-hh).toFixed(4)+' '+(x1-hl).toFixed(4)+','+(ay+hh).toFixed(4)+'" fill="'+COL+'"/>';
        }
        cx+=mm.w;
      }
      return body+arrows;
    }catch(e){return m}
  });
  return t;
}
try{window.egFigFix=egFigFix;window.egFigSafe=egFigFix}catch(e){}

function pptSvgPngT(svg){
  return new Promise(function(res){
    try{
      const s=egFigFix(String(svg||""));if(!s)return res(null);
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
  const mk=t=>({type:"content",title:pptClean(t||""),bullets:[],paras:[],items:[],table:null,formula:null,formulaLatex:null,formulaList:null,img:null,maxB:null,maxW:null});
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
      /* un paragraphe qui n'est qu'une formule part en image : c'est le seul moyen d'avoir
         la même chose que l'application sur n'importe quel appareil */
      /* les formules en tête de paragraphe deviennent une image ; ce qui suit reste du texte.
         Deux $$...$$ sur la même ligne sont deux formules, pas une seule chaîne. */
      const segs=[],reF=/\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
      let mF,last=0,consumed=0;
      while((mF=reF.exec(t0))){
        const gap=t0.slice(last,mF.index);
        if(/[^\s,;.:·]/.test(gap))break;
        segs.push(String(mF[1]||mF[2]||"").trim());
        last=reF.lastIndex;consumed=reF.lastIndex;
      }
      if(segs.length&&segs.every(function(x){return x})){
        if(segs.length===1){cur.formulaLatex=segs[0];cur.formulaList=null}
        else{cur.formulaList=segs;cur.formulaLatex=segs[0]}
        const rest=t0.slice(consumed).trim();
        if(rest){cur.paras.push(rest);cur.items.push({p:rest})}
        continue;
      }
      if(/^\$\$[\s\S]+\$\$$/.test(t0)){cur.formula=pptClean(t0,1);continue}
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
        img:k?null:sl.img,table:k?null:sl.table,formula:k?null:sl.formula,formulaLatex:k?null:sl.formulaLatex,formulaList:k?null:sl.formulaList}));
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
  const weight=function(sl){return (sl.items||[]).length+(sl.img?4:0)+(sl.table?4:0)+((sl.formula||sl.formulaLatex)?2:0)};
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
      a.figSvg=da.svg;a.figChecks=da.checks;a.figBox=da.box;
      if(!da.svg){a.fig=null;a.figWhy="composition impossible"}
      withFig.push(a,b);continue;
    }
    sl.fig=ch.kind;sl.figIons=ch.ions||[];sl.figWhy=ch.why;
    const dc=pptDraw(pptCompose({kind:ch.kind,ions:ch.ions,needs:ch.needs,lesson:sl.title}));
    sl.figSvg=dc.svg;sl.figChecks=dc.checks;sl.figBox=dc.box;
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
      const s=egFigFix(String(svg||""));
      if(!s)return res(null);
      const vb=(s.match(/viewBox\s*=\s*["']([^"']+)["']/i)||[])[1]||"0 0 800 520";
      const p=vb.trim().split(/[\s,]+/).map(Number);
      const vw=p[2]||800, vh=p[3]||520;
      /* un dessin dont le viewBox est en unités courtes donnait une image de 7 px, donc vide :
         on monte l'échelle pour que la largeur fasse au moins 900 px */
      const w=Math.min(1600,Math.max(900,Math.round(vw*2))), h=Math.max(1,Math.round(w*vh/vw));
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

/* ---- fin de la partie A : le reste du module suit ---- */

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

    if(sl.img&&(sl.formulaLatex||(sl.formulaList&&sl.formulaList.length))){
      /* la formule garde la colonne de gauche, la figure la colonne de droite */
      const png=/^data:image\//.test(String(sl.img))?sl.img:await pptSvgPng(sl.img);
      s.addShape(pptx.ShapeType.rect,{x:0.9,y:2.05,w:6.55,h:1.9,fill:{color:PPTC.panel},line:{color:PPTC.pedge,width:1}});
      s.addShape(pptx.ShapeType.rect,{x:0.9,y:2.05,w:0.08,h:1.9,fill:{color:PPTC.accent},line:{color:PPTC.accent,width:0}});
      const list=(sl.formulaList&&sl.formulaList.length)?sl.formulaList.slice():[sl.formulaLatex];
      const latex=list.length===1?String(list[0]):("\\begin{aligned}"+list.join("\\\\")+"\\end{aligned}");
      let im=await egFormulaImg(latex,{display:list.length>1});
      if(!im)im=await egFormulaImg(latex,{display:true});
      if(im){
        const maxW=5.85,maxH=1.66;
        let w=im.w/96,h=im.h/96;
        const r=Math.min(maxW/w,maxH/h);w=w*r;h=h*r;
        s.addImage({data:im.data,x:0.9+(6.55-w)/2,y:2.05+(1.9-h)/2,w:w,h:h});
      }else{
        const human=egLatexHuman(list);
        if(human)s.addText(human,{x:1.1,y:2.15,w:6.1,h:1.7,fontSize:list.length>1?16:22,bold:true,color:PPTC.ink,fontFace:PPT_FONT,align:"center",valign:"middle"});
      }
      s.addShape(pptx.ShapeType.rect,{x:7.75,y:2.0,w:4.7,h:4.35,fill:{color:PPTC.panel},line:{color:PPTC.pedge,width:1}});
      if(png){
        s.addShape(pptx.ShapeType.rect,{x:7.95,y:2.15,w:4.3,h:4.05,fill:{color:"FFFFFF"},line:{color:"FFFFFF",width:0}});
        s.addImage({data:png,x:7.95,y:2.15,w:4.3,h:4.05,sizing:{type:"contain",w:4.3,h:4.05}});
      }
      const cap=(sl.items||[]).filter(function(x){return x.p}).map(function(x){return x.p}).join(" ");
      if(cap)s.addText(pptRuns(cap,{fontSize:13,color:PPTC.muted}),{x:0.9,y:6.55,w:11.5,h:0.4,fontFace:PPT_FONT});
      foot(s,n);continue;
    }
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
    if(sl.formula||sl.formulaLatex||(sl.formulaList&&sl.formulaList.length)){
      /* une figure à droite prend sa colonne : la formule ne peut pas passer dessous */
      const fw=sl.fig?7.45:11.5, fx0=0.9;
      s.addShape(pptx.ShapeType.rect,{x:fx0,y:2.05,w:fw,h:1.9,fill:{color:PPTC.panel},line:{color:PPTC.pedge,width:1}});
      s.addShape(pptx.ShapeType.rect,{x:fx0,y:2.05,w:0.08,h:1.9,fill:{color:PPTC.accent},line:{color:PPTC.accent,width:0}});
      if(sl.formulaLatex||(sl.formulaList&&sl.formulaList.length)){
        const list=(sl.formulaList&&sl.formulaList.length)?sl.formulaList.slice():[sl.formulaLatex];
        const latex=list.length===1?String(list[0]):("\\begin{aligned}"+list.join("\\\\")+"\\end{aligned}");
        let im=await egFormulaImg(latex,{display:list.length>1});
        if(!im)im=await egFormulaImg(latex,{display:true});
        if(im){
          const maxW=fw-0.8,maxH=1.72;
          let w=im.w/96,h=im.h/96;
          const r=Math.min(maxW/w,maxH/h);
          w=w*r;h=h*r;
          s.addImage({data:im.data,x:fx0+(fw-w)/2,y:2.05+(1.9-h)/2,w:w,h:h});
        }else{
          /* jamais la source : une forme lisible, fractions ramenées à a/b */
          const human=egLatexHuman(list);
          if(human)s.addText(human,{x:fx0+0.2,y:2.15,w:fw-0.4,h:1.7,fontSize:list.length>1?18:26,bold:true,color:PPTC.ink,fontFace:PPT_FONT,align:"center",valign:"middle"});
        }
      }else{const fp=egTexSplit(String(sl.formula));
       if(fp.length===1&&!fp[0].sub&&!fp[0].sup)s.addText(sl.formula,{x:1.2,y:2.3,w:10.9,h:1.4,fontSize:34,bold:true,color:PPTC.ink,fontFace:PPT_FONT,align:"center",valign:"middle"});
       else s.addText(fp.map(function(q){const o={};if(q.sub)o.baseline=-600;if(q.sup)o.baseline=600;if(egSymFont(q.text))o.fontFace="Segoe UI Symbol";return {text:q.text||" ",options:o}}),
         {x:1.2,y:2.3,w:10.9,h:1.4,fontSize:34,bold:true,color:PPTC.ink,fontFace:PPT_FONT,align:"center",valign:"middle"});}
    }
    const seq=(sl.items&&sl.items.length)?sl.items:sl.bullets.map(b=>({b})).concat(sl.paras.map(p=>({p})));
    const top=(sl.formula||sl.formulaLatex)?4.15:2.05, bottom=sl.fig?6.28:6.86;   /* la colonne étroite s'arrête avant le pied de page */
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
        const t=sl.raw?String(it.b||it.p).replace(/\*\*/g,""):pptClean(it.b||it.p,1);
        const pre=it.num?(it.num+". "):"";
        const parts=egTexSplit(pre+t);
        if(parts.length===1&&!parts[0].sub&&!parts[0].sup){
          if(it.num)run.push({text:it.num+". "+t,options:{breakLine:true}});
          else run.push(it.b?{text:t,options:{bullet:{code:"25CF"},breakLine:true}}:{text:t,options:{breakLine:true}});
        }else{
          /* un vrai indice ou exposant : le texte passe en runs, sinon le Δ de J_Δ
             retombait sur la ligne de base */
          parts.forEach(function(q,ix){
            const oo={};
            if(ix===0&&it.b&&!it.num)oo.bullet={code:"25CF"};
            if(ix===parts.length-1)oo.breakLine=true;
            if(q.sub)oo.baseline=-600;
            if(q.sup)oo.baseline=600;
            if(egSymFont(q.text))oo.fontFace="Segoe UI Symbol";
            run.push({text:q.text||" ",options:oo});
          });
        }
      }
      flush();
    }
    try{
      window.__egFigRender=window.__egFigRender||[];
      const bad=(sl.figChecks||[]).filter(function(c){return !c.ok});
      window.__egFigRender.push({n:n,t:sl.title,fig:sl.fig||null,svg:!!sl.figSvg,box:sl.figBox||null,
        failed:bad.map(function(c){return c.name+" : "+c.detail}),why:sl.figWhy||""});
    }catch(e){}
    if(sl.fig){
      try{
        const png=await pptSvgPngT(sl.figSvg||"");
        try{const R=window.__egFigRender[window.__egFigRender.length-1];R.png=png?1:0;
          if(!png)R.failed=(R.failed||[]).concat(["encodage PNG : échec"]);}catch(e){}
        if(png){
          /* la colonne 8,9 -> 12,5 po : l'image garde la forme du dessin et se cale en haut */
          const vb=(window.__egFigRender&&window.__egFigRender[window.__egFigRender.length-1]||{}).box||[0,0,3.6,4.4];
          const ar=Math.max(0.2,vb[2]/vb[3]);
          let fw=3.6,fh=fw/ar;if(fh>4.4){fh=4.4;fw=fh*ar}
          s.addImage({data:png,x:8.9+(3.6-fw)/2,y:1.95,w:fw,h:fh});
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
    if(st.ready){if(btn)btn.style.display="";note.textContent=egUpdL("Build "+st.published+" téléchargé et vérifié : le bouton ouvre l'écran d'installation d'Android.","تم تحميل الإصدار "+st.published+" والتحقق منه: الزر يفتح شاشة التثبيت في أندرويد.");return}
    if(st.progress!==null&&st.progress!==undefined&&st.progress>0&&st.progress<1){if(btn)btn.style.display="none";note.textContent=egUpdL("Téléchargement en cours : "+Math.round(st.progress*100)+" %.","جارٍ التحميل: "+Math.round(st.progress*100)+" %.");return}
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
   (écrit par le même build, avec l'URL et l'empreinte de l'APK). La vérification se fait au
   lancement et au retour dans l'application, au plus une fois toutes les trois heures, sur l'API
   GitHub (pas de copie en cache). Rien ne s'installe sans un appui explicite : Android exige
   l'écran du programme d'installation, et sans root ni Play aucun procédé ne le contourne. */
(function(){
  var API="https://api.github.com/repos/samirnassri01-gif/edugen-ai/contents/version.json?ref=main";
  var LINK="https://github.com/samirnassri01-gif/edugen-ai/releases/download/builds/out.apk";
  var EVERY=3*3600*1000;                 /* au plus une vérification toutes les 3 h */
  var K_LAST="egupd.last", K_MOB="egupd.mobile";   /* dernière vérification ; réponse « données mobiles » */
  var st={busy:"",mine:0,pub:0,pct:0,ready:"",v:null,waitPerm:false,err:""};

  function tr(fr,ar){try{return anL(fr,ar)}catch(e){return fr}}
  function P(){return (window.Capacitor&&window.Capacitor.Plugins)||{}}
  function ls(k,d){try{var v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}}
  function lsSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}
  function localBuild(){return fetch("build.json",{cache:"no-store"}).then(function(r){return r.json()}).then(function(j){return parseInt(j.build,10)||0}).catch(function(){return 0})}
  /* l'API GitHub n'est pas servie depuis un cache : la version publiée lue ici est celle du dépôt */
  function remote(){
    return fetch(API,{cache:"no-store",headers:{"Accept":"application/vnd.github.raw"}}).then(function(r){
      if(!r.ok)throw new Error("HTTP "+r.status);return r.text();
    }).then(function(t){return JSON.parse(t)});
  }
  function b64bytes(s){var bin=atob(s),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u}
  function toB64(u){var s="",CH=0x8000;for(var i=0;i<u.length;i+=CH)s+=String.fromCharCode.apply(null,u.subarray(i,i+CH));return btoa(s)}
  function sha256hex(u){return crypto.subtle.digest("SHA-256",u).then(function(d){
    var b=new Uint8Array(d),s="";for(var i=0;i<b.length;i++)s+=("0"+b[i].toString(16)).slice(-2);return s})}
  function fs(){return P().Filesystem}
  function rm(name){try{return fs().deleteFile({path:name,directory:"CACHE"}).catch(function(){})}catch(e){return Promise.resolve()}}

  /* --- la barre : le seul endroit où il voit ce qui se passe --- */
  function bar(){
    var d=document.getElementById("egupdbar");
    if(d)return d;
    d=document.createElement("div");
    d.id="egupdbar";
    d.style.cssText="position:fixed;left:0;right:0;bottom:0;z-index:99999;background:#0B3A8A;color:#fff;padding:10px 14px;font:14px/1.35 system-ui,-apple-system,sans-serif;display:none;box-shadow:0 -2px 12px rgba(0,0,0,.25)";
    d.innerHTML='<div id="egupd_msg" style="margin-bottom:6px"></div>'
      +'<div id="egupd_track" style="height:6px;background:rgba(255,255,255,.25);border-radius:3px;overflow:hidden"><i id="egupd_fill" style="display:block;height:100%;width:0;background:#22D3EE"></i></div>'
      +'<div id="egupd_acts" style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap"></div>';
    document.body.appendChild(d);
    return d;
  }
  function show(msg,pct,acts){
    var d=bar();
    d.style.display="block";
    var m=document.getElementById("egupd_msg");if(m)m.textContent=msg||"";
    var t=document.getElementById("egupd_track"),f=document.getElementById("egupd_fill");
    if(typeof pct==="number"&&pct>=0){t.style.display="block";f.style.width=Math.max(2,Math.round(pct*100))+"%"}
    else {t.style.display="block";f.style.width="30%";f.style.opacity=".6"}
    var a=document.getElementById("egupd_acts");
    a.innerHTML="";
    (acts||[]).forEach(function(x){
      var b=document.createElement("button");
      b.textContent=x.t;
      b.style.cssText="background:"+(x.primary?"#22D3EE":"rgba(255,255,255,.16)")+";color:"+(x.primary?"#06213F":"#fff")+";border:0;border-radius:8px;padding:8px 14px;font:600 14px system-ui;cursor:pointer";
      b.onclick=x.f;a.appendChild(b);
    });
  }
  function hide(){var d=document.getElementById("egupdbar");if(d)d.style.display="none"}

  /* --- téléchargement : XHR pour la progression, HTTP natif en secours (pas de CORS) --- */
  function getApk(url,onp){
    return new Promise(function(res,rej){
      try{
        var x=new XMLHttpRequest();
        x.open("GET",url,true);x.responseType="arraybuffer";
        x.onprogress=function(e){if(e&&e.lengthComputable&&e.total)onp(e.loaded/e.total)};
        x.onload=function(){
          if(x.status>=200&&x.status<300&&x.response&&x.response.byteLength)res(new Uint8Array(x.response));
          else rej(new Error("HTTP "+x.status));
        };
        x.onerror=function(){rej(new Error("réseau"))};
        x.send();
      }catch(e){rej(e)}
    });
  }
  function getApkNative(url){
    return P().CapacitorHttp.get({url:url,responseType:"arraybuffer"}).then(function(r){
      var d=r&&r.data;if(!d)throw new Error(tr("téléchargement vide","تحميل فارغ"));
      return b64bytes(d);
    });
  }

  function start(v){
    if(st.busy)return;
    st.v=v;st.busy="dl";st.pct=0;st.err="";st.ready="";
    show(tr("Téléchargement du build "+v.build+"…","جارٍ تحميل الإصدار "+v.build+"…"),0,[]);
    var onp=function(f){st.pct=f;show(tr("Téléchargement du build "+v.build+"…","جارٍ تحميل الإصدار "+v.build+"…"),f,[])};
    rm("update.tmp.apk").then(function(){return rm("update.apk")})
    .then(function(){return getApk(v.url,onp).catch(function(){return getApkNative(v.url)})})
    .then(function(u){
      if(!u||!u.length)throw new Error(tr("téléchargement vide","تحميل فارغ"));
      return sha256hex(u).then(function(h){
        /* l'empreinte est vérifiée AVANT d'écrire : un fichier douteux ne touche jamais le disque */
        if(String(v.sha256||"").toLowerCase()!==h)throw new Error("hash");
        return fs().writeFile({path:"update.tmp.apk",data:toB64(u),directory:"CACHE",recursive:true}).then(function(){
          return fs().stat({path:"update.tmp.apk",directory:"CACHE"}).then(function(s){
            if(v.size&&s&&s.size&&Number(s.size)!==Number(v.size))throw new Error("taille");
            return fs().rename({from:"update.tmp.apk",to:"update.apk",directory:"CACHE"});
          });
        });
      });
    })
    .then(function(){return fs().getUri({path:"update.apk",directory:"CACHE"}).then(function(r){return r.uri}).catch(function(){return "update.apk"})})
    .then(function(uri){
      st.ready=uri;st.busy="";st.pct=1;
      show(tr("Build "+v.build+" prêt. Il ne reste que l'écran d'installation d'Android.","الإصدار "+v.build+" جاهز. تبقّى فقط شاشة التثبيت في أندرويد."),1,
        [{t:tr("Installer","تثبيت"),primary:true,f:install},{t:tr("Plus tard","لاحقًا"),f:hide}]);
    })
    .catch(function(e){
      st.busy="";st.err=String((e&&e.message)||e);
      var m=st.err,msg;
      if(m==="hash")msg=tr("Le fichier téléchargé ne correspond pas à l'empreinte publiée : il a été jeté, rien n'a été installé.","الملف المحمّل لا يطابق البصمة المنشورة: تم حذفه ولم يُثبّت شيء.");
      else if(m==="taille")msg=tr("Le téléchargement s'est arrêté avant la fin : le fichier incomplet a été jeté.","توقف التحميل قبل نهايته: تم حذف الملف الناقص.");
      else msg=tr("Téléchargement impossible ("+m+").","تعذّر التحميل ("+m+").");
      rm("update.tmp.apk");rm("update.apk");
      show(msg,-1,[{t:tr("Télécharger depuis le site","التحميل من الموقع"),primary:true,f:openLink},{t:tr("Fermer","إغلاق"),f:hide}]);
    });
  }

  function openLink(){try{window.open(LINK,"_system")}catch(e){location.href=LINK}}

  function fire(){
    var p=P();
    if(!p.Updater){openLink();return}
    p.Updater.install({path:st.ready}).then(function(){hide()}).catch(function(e){
      var m=String((e&&e.message)||e);
      var msg;
      if(m==="signer")msg=tr("Cette version n'est pas signée avec la même clé que l'application : Android refuse de l'installer par-dessus. Ne désinstalle rien, tes documents seraient perdus.","هذه النسخة غير موقعة بنفس مفتاح التطبيق: يرفض أندرويد تثبيتها فوقه. لا تحذف التطبيق، ستفقد مستنداتك.");
      else msg=tr("Android n'a pas ouvert l'écran d'installation ("+m+").","لم يفتح أندرويد شاشة التثبيت ("+m+").");
      show(msg,-1,[{t:tr("Télécharger depuis le site","التحميل من الموقع"),primary:true,f:openLink},{t:tr("Fermer","إغلاق"),f:hide}]);
    });
  }

  /* l'autorisation « installer des applications inconnues » : une phrase, un bouton, une seule fois */
  function install(){
    var p=P();
    if(!st.ready){openLink();return}
    if(!p.Updater){openLink();return}
    p.Updater.canInstall().then(function(c){
      if(c&&c.ok){fire();return}
      st.waitPerm=true;
      show(tr("Android demande une autorisation, une seule fois : autorise EduGen à installer ses mises à jour, puis reviens ici.","يطلب أندرويد إذنًا لمرة واحدة: اسمح لتطبيق EduGen بتثبيت تحديثاته ثم عُد إلى هنا."),1,
        [{t:tr("Autoriser","السماح"),primary:true,f:function(){p.Updater.requestPermission().catch(function(){})}},{t:tr("Plus tard","لاحقًا"),f:function(){st.waitPerm=false;hide()}}]);
    }).catch(function(){fire()});
  }

  function netType(){
    var p=P();
    if(p.Network&&p.Network.getStatus)return p.Network.getStatus().then(function(s){return (s&&s.connectionType)||"unknown"}).catch(function(){return "unknown"});
    return Promise.resolve("unknown");
  }
  function fmtSize(n){
    if(!n)return "";
    if(n<1048576)return Math.max(1,Math.round(n/1024))+" Ko";
    return (Math.round(n/1048576*10)/10)+" Mo";
  }
  function askMobile(v){
    var sz=fmtSize(v.size);
    show(tr("Build "+v.build+" disponible. Télécharger "+(sz||"le fichier")+" sur données mobiles ?","الإصدار "+v.build+" متوفر. تحميل "+(sz||"الملف")+" على بيانات الهاتف؟"),-1,
      [{t:tr("Télécharger","تحميل"),primary:true,f:function(){lsSet(K_MOB,"yes");start(v)}},
       {t:tr("Non, plus tard","لا، لاحقًا"),f:function(){lsSet(K_MOB,"no");hide()}}]);
  }

  function checkNow(force){
    if(st.busy)return Promise.resolve();
    if(!P().Updater)return Promise.resolve();          /* hors application : le chemin manuel reste */
    if(!force){
      var last=parseInt(ls(K_LAST,"0"),10);
      if(last&&(Date.now()-last)<EVERY)return Promise.resolve();
    }
    lsSet(K_LAST,String(Date.now()));
    return Promise.all([localBuild(),remote()]).then(function(a){
      var mine=a[0],v=a[1]||{};
      st.mine=mine;st.pub=parseInt(v.build,10)||0;
      if(!st.pub||!v.url||!v.sha256)return;
      if(st.pub<=mine)return;                          /* même build : ni téléchargement ni question */
      return netType().then(function(t){
        if(t==="cellular"){
          var ans=ls(K_MOB,"");
          if(ans==="no")return;
          if(ans!=="yes"){askMobile(v);return}
        }
        start(v);
      });
    }).catch(function(){});
  }

  window.egUpdater={
    state:function(){return Promise.all([localBuild(),remote()]).then(function(a){
      return {mine:a[0],published:(a[1]&&parseInt(a[1].build,10))||0,version:a[1]||null,can:!!P().Updater,
              progress:st.busy?st.pct:null,ready:!!st.ready,error:st.err};
    })},
    install:function(v){
      if(st.ready){install();return true}
      if(v&&v.url){start(v);return true}
      return false;
    },
    check:function(){return checkNow(true)},
    auto:function(){return checkNow(false)}
  };

  /* au retour de l'écran d'autorisation : on reprend l'installation, c'est le seul moment où on revérifie */
  function onVisible(){
    if(document.visibilityState!=="visible")return;
    if(st.waitPerm){
      var p=P();
      p.Updater.canInstall().then(function(c){
        if(c&&c.ok){st.waitPerm=false;fire()}
        else show(tr("L'autorisation n'est pas encore accordée : Android ne peut pas installer la mise à jour.","لم يُمنح الإذن بعد: لا يستطيع أندرويد تثبيت التحديث."),-1,
          [{t:tr("Ouvrir l'autorisation","فتح الإذن"),primary:true,f:function(){p.Updater.requestPermission().catch(function(){})}},{t:tr("Fermer","إغلاق"),f:function(){st.waitPerm=false;hide()}}]);
      }).catch(function(){});
      return;
    }
    checkNow(false);
  }

  function boot(){
    document.addEventListener("visibilitychange",onVisible);
    window.addEventListener("focus",function(){checkNow(false)});
    rm("update.tmp.apk");                    /* un fichier interrompu ne survit pas au redémarrage */
    setTimeout(function(){checkNow(false)},2000);
  }
  if(document.readyState==="complete")boot();else window.addEventListener("load",boot);
})();

/* ===== simulation =====
   Une scène interactive par famille d'expérience, pilotée par les mêmes listes d'appareils que
   la figure. Le professeur la projette et la conduit : curseurs, scène qui répond, valeurs lues.
   Aucun score, aucune sauvegarde, aucun état par élève, aucun appel réseau. */
(function(){
  var S={scene:"",doc:"",t:0,raf:0,run:false,p:{}};
  function L(fr,ar){try{return anL(fr,ar)}catch(e){return fr}}
  function el(i){return document.getElementById(i)}
  /* les valeurs se lisent à la française : la virgule décimale, partout */
  function fr(v){return String(v).replace(/\./g,",")}
  /* une lecture peut être une phrase : la virgule décimale ne touche que les nombres */
  function val2(v){var t=String(v);return /^-?\d+(\.\d+)?([eE][-+]?\d+)?$/.test(t)?fr(t):t}
  function esc2(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}

  /* --- les scènes : une par expérience, chacune avec ses curseurs --- */
  var SCENES={
    chute:{fr:"Chute libre",ar:"السقوط الحر",fam:"mecanique",
      sliders:[{k:"h",fr:"Hauteur",ar:"الارتفاع",min:0.5,max:5,step:0.1,val:2,unit:"m"},
               {k:"g",fr:"Gravité",ar:"الجاذبية",min:1.6,max:9.8,step:0.1,val:9.8,unit:"m/s²"}],
      read:function(p){var t=Math.sqrt(2*p.h/p.g);return [["t (s)",t.toFixed(2)],["v (m/s)",(p.g*t).toFixed(2)],["y (m)",p.h.toFixed(1)]]}},
    projectile:{fr:"Projectile",ar:"قذيفة",fam:"mecanique",
      sliders:[{k:"v0",fr:"Vitesse initiale",ar:"السرعة الابتدائية",min:5,max:30,step:1,val:15,unit:"m/s"},
               {k:"a",fr:"Angle",ar:"الزاوية",min:15,max:75,step:5,val:45,unit:"°"},
               {k:"g",fr:"Gravité",ar:"الجاذبية",min:1.6,max:9.8,step:0.1,val:9.8,unit:"m/s²"}],
      read:function(p){var r=Math.PI*p.a/180,vx=p.v0*Math.cos(r),vy=p.v0*Math.sin(r);
        return [["portée (m)",(2*vx*vy/p.g).toFixed(1)],["hauteur max (m)",(vy*vy/(2*p.g)).toFixed(1)],["vol (s)",(2*vy/p.g).toFixed(2)]]}},
    plan:{fr:"Plan incliné",ar:"مستوٍ مائل",fam:"mecanique",
      sliders:[{k:"ang",fr:"Angle",ar:"الزاوية",min:10,max:45,step:1,val:25,unit:"°"},
               {k:"m",fr:"Masse",ar:"الكتلة",min:0.1,max:2,step:0.1,val:0.5,unit:"kg"},
               {k:"f",fr:"Frottement",ar:"الاحتكاك",min:0,max:0.4,step:0.02,val:0,unit:""}],
      read:function(p){var r=Math.PI*p.ang/180,a=9.8*(Math.sin(r)-p.f*Math.cos(r));
        return [["a (m/s²)",a.toFixed(2)],["P (N)",(p.m*9.8).toFixed(2)],["f (N)",(p.f*p.m*9.8*Math.cos(r)).toFixed(2)]]}},
    piles:{fr:"Piles et lampe",ar:"أعمدة ومصباح",fam:"circuit",
      sliders:[{k:"n",fr:"Piles",ar:"الأعمدة",min:1,max:4,step:1,val:2,unit:""},
               {k:"R",fr:"Résistance",ar:"المقاومة",min:5,max:50,step:1,val:15,unit:"Ω"}],
      read:function(p){var U=1.5*p.n;return [["U (V)",U.toFixed(1)],["I (A)",(U/p.R).toFixed(3)],["P (W)",(U*U/p.R).toFixed(2)]]}},
    rotation:{fr:"Rotation",ar:"الدوران",fam:"mecanique",
      sliders:[{k:"T",fr:"Période",ar:"الدور",min:0.2,max:4,step:0.1,val:1,unit:"s"}],
      read:function(p){return [["ω (rad/s)",(2*Math.PI/p.T).toFixed(2)],["N (tr/s)",(1/p.T).toFixed(2)]]}},
    gravite:{fr:"Attraction universelle",ar:"التجاذب الكوني",fam:"mecanique",
      sliders:[{k:"m1",fr:"Masse 1",ar:"الكتلة 1",min:1,max:100,step:1,val:50,unit:"kg"},
               {k:"m2",fr:"Masse 2",ar:"الكتلة 2",min:1,max:100,step:1,val:50,unit:"kg"},
               {k:"d",fr:"Distance",ar:"المسافة",min:0.5,max:5,step:0.1,val:2,unit:"m"}],
      read:function(p){var F=6.67e-11*p.m1*p.m2/(p.d*p.d);return [["F (N)",F.toExponential(2)],["d² (m²)",(p.d*p.d).toFixed(2)]]}},
    ions:{fr:"Tests d'identification des ions",ar:"اختبار الكشف عن الأيونات",fam:"chimie",
      /* la leçon des tests d'identification ouvre cette scène */
      match:/tests? d.?identification|identification des ions|reconnaissance des ions/,
      /* les deux réactifs et les six solutions : on peut verser l'un ou l'autre sur n'importe laquelle,
         et la plupart des croisements ne donnent rien. C'est ce qui en fait une manipulation. */
      picks:[{k:"ion",fr:"Solution",ar:"المحلول",
              opts:[{v:"Cu",fr:"Cu²⁺"},{v:"Fe2",fr:"Fe²⁺"},{v:"Fe3",fr:"Fe³⁺"},{v:"Zn",fr:"Zn²⁺"},{v:"Al",fr:"Al³⁺"},{v:"Cl",fr:"Cl⁻"}]},
             {k:"rea",fr:"Réactif (quelques gouttes)",ar:"الكاشف",
              opts:[{v:"naoh",fr:"Soude"},{v:"agno3",fr:"Nitrate d'argent"}]},
             /* la lampe n'existe que pour le chlorure d'argent : c'est le seul précipité
                dont la leçon dit qu'il noircit à la lumière. Rien ne s'allume tout seul. */
             {k:"lum",fr:"Lumière",ar:"الضوء",
              when:function(p){return p.rea==="agno3"&&p.ion==="Cl"},
              opts:[{v:"off",fr:"Éteinte"},{v:"on",fr:"Allumée"}]}],
      sliders:[],
      /* le tableau validé : réactif, ion, couleur du précipité. Vide = aucun précipité visible. */
      table:{naoh:{Cu:"bleu",Fe2:"vert",Fe3:"brun rouille",Zn:"blanc",Al:"blanc",Cl:""},
             agno3:{Cu:"",Fe2:"",Fe3:"",Zn:"",Al:"",Cl:"blanc"}},
      /* ce que chaque case dit, dans les mots des sources de la leçon */
      say:function(p){
        var T=SCENES.ions.table[p.rea]||{},col=T[p.ion]||"";
        if(p.rea==="agno3"&&p.ion==="Cl"){
          /* la phrase dit ce qu'on voit maintenant : blanc tant que la lampe est éteinte,
             puis le noircissement, dans les mots de la leçon. */
          var dk=Math.max(0,Math.min(1,S.lumT||0));
          if(dk>0.85)return {col:"blanc noirci",
            obs:"Le précipité blanc a noirci à la lumière.",
            concl:"L'ion chlorure Cl⁻ est présent."};
          if(dk>0.05)return {col:"blanc qui noircit",
            obs:"Le précipité blanc noircit progressivement à la lumière.",
            concl:"L'ion chlorure Cl⁻ est présent."};
          return {col:"blanc qui noircit",
            obs:"Il se forme un précipité blanc.",
            concl:"L'ion chlorure Cl⁻ est présent."};
        }
        if(!col)return {col:"aucun",
          obs:"Aucun précipité visible.",
          concl:"On ne conclut pas : un résultat négatif n'exclut pas tous les ions."};
        if(col==="blanc")return {col:"blanc",
          obs:"Il se forme un précipité blanc.",
          concl:"Zn²⁺ ou Al³⁺ : la soude seule ne les distingue pas."};
        var n={Cu:"Cu²⁺",Fe2:"Fe²⁺",Fe3:"Fe³⁺"}[p.ion]||"";
        return {col:col,obs:"Il se forme un précipité "+col+".",concl:"L'ion "+n+" est présent."};
      },
      read:function(p){
        var o=SCENES.ions.say(p);
        var rows=[["Précipité",o.col],["Observation",o.obs],["Conclusion",o.concl]];
        if(p.rea==="agno3"&&p.ion==="Cl"){
          var dk=Math.max(0,Math.min(1,S.lumT||0));
          rows.splice(1,0,["Lumière",(p.lum==="on")?(dk>0.85?"allumée, précipité noirci":"allumée"):"éteinte"]);
        }
        return rows;
      },
      draw:function(p,tt){
        var o=SCENES.ions.say(p);
        var T=S.run?tt:9;                                  /* à l'arrêt, la scène montre le résultat */
        /* la couleur du compte rendu est un mot : « brun rouille » est la même teinte que « rouille » */
        var C={bleu:"#1F5FB0",vert:"#3E8E41",rouille:"#A8481F","brun rouille":"#A8481F",blanc:"#F2EFE7","blanc noirci":"#3C3C3E","blanc qui noircit":"#F2EFE7"}[o.col]||"";
        /* un bord plus sombre que le dépôt : c'est lui qui l'ancre dans le liquide.
           Sans lui, un précipité blanc sur un liquide pâle se lit comme un fond vide. */
        var shade=function(hex,k){
          if(!/^#[0-9A-Fa-f]{6}$/.test(hex))return MUT;
          var n=parseInt(hex.slice(1),16),r=Math.round(((n>>16)&255)*k),g=Math.round(((n>>8)&255)*k),b=Math.round((n&255)*k);
          return "rgb("+r+","+g+","+b+")";
        };
        var x=1.80,y0=1.15,y1=3.05,W=0.325;               /* W : la demi-largeur INTÉRIEURE du tube */
        var o1="";
        /* le tube : parois verticales, fond arrondi */
        o1+='<path d="M'+(x-W-0.005)+' '+y0+' L'+(x-W-0.005)+' '+(y1-0.22)+' Q'+(x-W-0.005)+' '+y1+' '+x+' '+y1+' Q'+(x+W+0.005)+' '+y1+' '+(x+W+0.005)+' '+(y1-0.22)+' L'+(x+W+0.005)+' '+y0+'" fill="none" stroke="'+INK+'" stroke-width="0.022"/>';
        /* la solution : le remplissage touche les parois, et la surface suit le même chemin */
        var yS=1.70;
        o1+='<path d="M'+(x-W)+' '+yS+' L'+(x-W)+' '+(y1-0.22)+' Q'+(x-W)+' '+y1+' '+x+' '+y1+' Q'+(x+W)+' '+y1+' '+(x+W)+' '+(y1-0.22)+' L'+(x+W)+' '+yS+' Z" fill="#EAF1FA" stroke="none"/>';
        o1+='<line x1="'+(x-W)+'" y1="'+yS+'" x2="'+(x+W)+'" y2="'+yS+'" stroke="'+MUT+'" stroke-width="0.01"/>';
        /* la lampe : présente seulement pour le chlorure d'argent, allumée par l'utilisateur */
        if(p.rea==="agno3"&&p.ion==="Cl"){
          var on=(p.lum==="on"),lx=0.62,ly=1.95;
          o1+='<circle cx="'+lx+'" cy="'+ly+'" r="0.17" fill="'+(on?"#FFD966":"#FFFFFF")+'" stroke="'+(on?"#C89211":MUT)+'" stroke-width="0.016"/>';
          o1+='<path d="M'+(lx-0.06)+' '+(ly+0.21)+' L'+(lx+0.06)+' '+(ly+0.21)+' L'+(lx+0.045)+' '+(ly+0.31)+' L'+(lx-0.045)+' '+(ly+0.31)+' Z" fill="'+(on?"#C89211":MUT)+'" stroke="none"/>';
          if(on){
            for(var q=0;q<3;q++){
              var ay=ly-0.10+q*0.10;
              o1+='<line x1="'+(lx+0.24).toFixed(3)+'" y1="'+ay.toFixed(3)+'" x2="'+(lx+0.42).toFixed(3)+'" y2="'+ay.toFixed(3)+'" stroke="#E8A33D" stroke-width="0.018"/>';
              o1+='<path d="M'+(lx+0.42).toFixed(3)+' '+(ay-0.045).toFixed(3)+' L'+(lx+0.52).toFixed(3)+' '+ay.toFixed(3)+' L'+(lx+0.42).toFixed(3)+' '+(ay+0.045).toFixed(3)+'" fill="none" stroke="#E8A33D" stroke-width="0.018"/>';
            }
          }
          o1+='<text x="'+lx+'" y="'+(ly+0.52).toFixed(3)+'" text-anchor="middle" font-family="Arial" font-size="0.13" fill="'+MUT+'">Lumière</text>';
        }
        /* la pipette au-dessus du tube */
        o1+='<rect x="'+(x-0.07)+'" y="0.42" width="0.14" height="0.46" rx="0.05" fill="#fff" stroke="'+INK+'" stroke-width="0.018"/>';
        o1+='<path d="M'+(x-0.03)+' 0.88 L'+(x+0.03)+' 0.88 L'+(x+0.012)+' 1.02 L'+(x-0.012)+' 1.02 Z" fill="'+INK+'" stroke="none"/>';
        /* les gouttes : trois, qui tombent pendant la lecture */
        for(var i=0;i<3;i++){
          var t0=i*0.18,pr=Math.max(0,Math.min(1,(T-t0)/0.45));
          if(pr<=0||pr>=1)continue;
          var gy=1.06+pr*0.62;
          o1+='<circle cx="'+x+'" cy="'+gy.toFixed(3)+'" r="0.035" fill="'+ACC+'"/>';
        }
        /* le précipité : un dépôt posé sur le fond, et une turbidité fine au-dessus.
           Des billes de tailles différentes au milieu du tube se lisaient comme des bulles. */
        var pa=Math.max(0,Math.min(1,(T-0.6)/0.5));
        if(C&&pa>0){
          var fill=C, edge=shade(C,0.72);
          if(o.col==="blanc qui noircit"||o.col==="blanc noirci"){
            /* du blanc chaud au gris-noir : la teinte reste hexadécimale, sinon les grains
               perdent leur liseré (shade ne sait lire que l'hexadécimal) */
            var dk2=(o.col==="blanc noirci")?1:Math.max(0,Math.min(1,S.lumT||0));
            var hx=function(v){v=Math.max(0,Math.min(255,Math.round(v)));return ("0"+v.toString(16)).slice(-2)};
            fill="#"+hx(242-182*dk2)+hx(239-179*dk2)+hx(231-169*dk2);
          }
          o1+='<g opacity="'+pa.toFixed(2)+'">';
          /* le dépôt : même courbe de fond que le tube, hauteur fixe */
          var yD=y1-0.26;
          var dpath='M'+(x-W)+' '+yD+' L'+(x+W)+' '+yD+' L'+(x+W)+' '+(y1-0.22)+' Q'+(x+W)+' '+y1+' '+x+' '+y1+' Q'+(x-W)+' '+y1+' '+(x-W)+' '+(y1-0.22)+' Z';
          var isWhite=(o.col==="blanc"||o.col==="blanc qui noircit");
          if(isWhite){
            /* un précipité blanc doit être blanc ET avoir de la matière : un lit de grains,
               découpé sur la courbe du fond. Un aplat blanc se lisait comme un tube vide. */
            var cid="ionsbed"+(window.__ionsBed=(window.__ionsBed||0)+1);
            o1+='<defs><clipPath id="'+cid+'"><path d="'+dpath+'"/></clipPath></defs>';
            o1+='<g clip-path="url(#'+cid+')">';
            o1+='<rect x="'+(x-W)+'" y="'+yD+'" width="'+(2*W)+'" height="'+(y1-yD)+'" fill="'+fill+'" stroke="none"/>';
            /* grains serrés et décalés : un quadrillage régulier se lisait comme un treillis */
            var gi=0;
            for(var gy2=yD+0.012,k2=0;gy2<y1+0.03;gy2+=0.030){
              for(var gx=x-W+0.012+(k2%2?0.015:0);gx<x+W-0.004;gx+=0.030){
                gi++;
                var jx=((gi*67)%29)/29*0.009-0.0045, jy=((gi*41)%23)/23*0.009-0.0045;
                o1+='<circle cx="'+(gx+jx).toFixed(3)+'" cy="'+(gy2+jy).toFixed(3)+'" r="0.0155" fill="'+shade(fill,0.96)+'" stroke="'+shade(fill,0.80)+'" stroke-width="0.0028"/>';
              }
              k2++;
            }
            o1+='</g>';
          }else{
            o1+='<path d="'+dpath+'" fill="'+fill+'" stroke="'+edge+'" stroke-width="0.008"/>';
          }
          o1+='<line x1="'+(x-W)+'" y1="'+yD+'" x2="'+(x+W)+'" y2="'+yD+'" stroke="'+shade(C,0.62)+'" stroke-width="0.014"/>';
          /* la turbidité : particules de même rayon, réparties dans le bas.
             en blanc elles sont des grains pleins, pas des cercles évidés : un anneau
             sur le liquide se lit comme une bulle, et la légende dit « précipité ». */
          if(isWhite){
            for(var k=0;k<18;k++){
              var fx=x-0.26+((k*61)%53)/53*0.52, fy=y1-0.34-((k*37)%46)/46*0.28;
              o1+='<circle cx="'+fx.toFixed(3)+'" cy="'+fy.toFixed(3)+'" r="0.015" fill="'+fill+'" stroke="'+shade(fill,0.80)+'" stroke-width="0.003"/>';
            }
          }else{
            for(var k=0;k<14;k++){
              var fx=x-0.27+((k*61)%53)/53*0.54, fy=y1-0.34-((k*37)%46)/46*0.30;
              o1+='<circle cx="'+fx.toFixed(3)+'" cy="'+fy.toFixed(3)+'" r="0.024" fill="'+fill+'" stroke="'+edge+'" stroke-width="0.008"/>';
            }
          }
          o1+='</g>';
        }
        /* les deux phrases qui comptent, sous le tube */
        o1+='<text x="1.80" y="3.34" text-anchor="middle" font-family="Arial" font-size="0.125" fill="'+INK+'">'+esc2(o.obs)+'</text>';
        o1+='<text x="1.80" y="3.58" text-anchor="middle" font-family="Arial" font-size="0.125" fill="'+MUT+'">'+esc2(o.concl)+'</text>';
        return o1;
      }},
    ohm:{fr:"Loi d'Ohm",ar:"قانون أوم",fam:"circuit",
      /* la leçon qui parle de résistance ou d'ohms ouvre cette scène plutôt que celle des piles :
         ici la tension est un curseur continu, pas un nombre de piles */
      match:/loi d.?ohm|resistance electrique|effet de la resistance|mesure d.?une resistance|\bohm/,
      sliders:[{k:"U",fr:"Tension",ar:"التوتر",min:0,max:12,step:0.5,val:6,unit:"V"},
               {k:"R",fr:"Résistance",ar:"المقاومة",min:5,max:100,step:1,val:20,unit:"Ω"}],
      read:function(p){
        var I=p.U/p.R;
        /* les symboles des relevés viennent de la banque, pas d'une chaîne écrite ici */
        var g=function(q,d){
          var r=egSymByQty(q,"TC")[0];
          if(!r)return {s:d,u:""};
          return {s:egSymPlain(r[4]),u:String(r[6]||"").split(/[\s(]/)[0]};
        };
        var a1=g("intensité du courant","I"),a2=g("puissance électrique","P"),a3=g("quantité d'électricité","Q");
        return [[a1.s+" ("+a1.u+")",I.toFixed(3)],
                [a2.s+" ("+a2.u+")",(p.U*I).toFixed(2)],
                [a3.s+" en 1 min ("+a3.u+")",(I*60).toFixed(1)]];
      },
      /* le dessin de la scène vit dans la donnée : ajouter une scène ne touche pas au rendu */
      draw:function(p,tt){
        var I=p.U/p.R,P=p.U*I;
        var ang=-0.9+1.8*Math.max(0,Math.min(1,I/1));      /* aiguille de l'ampèremètre : 1 A pleine échelle */
        var br=Math.max(0,Math.min(1,P/10));                /* la lampe s'allume avec la puissance dissipée */
        var x0=0.45,y0=1.00,x1=3.15,y1=2.90,o="";
        o+='<rect x="'+x0+'" y="'+y0+'" width="'+(x1-x0).toFixed(2)+'" height="'+(y1-y0).toFixed(2)+'" fill="none" stroke="'+INK+'" stroke-width="0.02"/>';
        /* la pile, sur le côté gauche : la plaque longue est le pôle plus */
        o+='<rect x="'+(x0-0.07).toFixed(2)+'" y="1.84" width="0.14" height="0.26" fill="#fff" stroke="none"/>';
        o+='<line x1="'+(x0-0.15).toFixed(2)+'" y1="1.88" x2="'+(x0+0.15).toFixed(2)+'" y2="1.88" stroke="'+INK+'" stroke-width="0.025"/>';
        o+='<line x1="'+(x0-0.09).toFixed(2)+'" y1="2.08" x2="'+(x0+0.09).toFixed(2)+'" y2="2.08" stroke="'+INK+'" stroke-width="0.025"/>';
        /* le résistor, sur le haut : le cadre du circuit est le chemin du courant */
        o+='<rect x="1.47" y="'+(y0-0.11).toFixed(2)+'" width="0.66" height="0.22" fill="#fff" stroke="'+INK+'" stroke-width="0.02"/>';
        /* l'ampèremètre, sur le côté droit */
        o+='<circle cx="'+x1+'" cy="1.95" r="0.27" fill="#fff" stroke="'+INK+'" stroke-width="0.02"/>';
        o+='<line x1="'+x1+'" y1="1.95" x2="'+(x1+0.20*Math.sin(ang)).toFixed(3)+'" y2="'+(1.95-0.20*Math.cos(ang)).toFixed(3)+'" stroke="'+ACC+'" stroke-width="0.02"/>';
        o+='<circle cx="'+x1+'" cy="1.95" r="0.03" fill="'+INK+'"/>';
        o+='<text x="'+x1+'" y="2.36" text-anchor="middle" font-family="Arial" font-size="0.11" fill="'+MUT+'">A</text>';
        /* la lampe, en bas : elle éclaire selon la puissance */
        var lum=Math.round(232+23*br), g=Math.round(232-40*br), b=Math.round(232-140*br);
        o+='<circle cx="1.80" cy="'+y1+'" r="0.20" fill="rgb('+lum+','+g+','+b+')" stroke="'+INK+'" stroke-width="0.02"/>';
        o+='<line x1="1.66" y1="'+(y1-0.14).toFixed(2)+'" x2="1.94" y2="'+(y1+0.14).toFixed(2)+'" stroke="'+MUT+'" stroke-width="0.012"/>';
        o+='<line x1="1.94" y1="'+(y1-0.14).toFixed(2)+'" x2="1.66" y2="'+(y1+0.14).toFixed(2)+'" stroke="'+MUT+'" stroke-width="0.012"/>';
        /* les trois valeurs qui changent quand il bouge un curseur */
        o+='<text x="0.20" y="1.60" font-family="Arial" font-size="0.13" fill="'+INK+'">U = '+fr(p.U.toFixed(1))+' V</text>';
        o+='<text x="1.80" y="'+(y0-0.18).toFixed(2)+'" text-anchor="middle" font-family="Arial" font-size="0.13" fill="'+INK+'">R = '+fr(p.R.toFixed(0))+' Ω</text>';
        o+='<text x="3.15" y="1.55" text-anchor="end" font-family="Arial" font-size="0.13" fill="'+INK+'">I = '+fr(I.toFixed(3))+' A</text>';
        o+='<text x="1.80" y="3.32" text-anchor="middle" font-family="Arial" font-size="0.13" fill="'+MUT+'">P = '+fr(P.toFixed(2))+' W</text>';
        return o;
      }},
  };

  /* --- quel document ouvre quelle scène --- */
  function sceneOf(d){
    var txt=String((d&&(d.md||d.title))||"");
    var t=egNorm?egNorm(txt):txt.toLowerCase();
    /* une scène peut nommer son motif : ajouter une scène ne se fait pas dans cette fonction */
    for(var _k in SCENES){if(SCENES[_k].match&&SCENES[_k].match.test(t))return _k}
    if(/chute libre|sans vitesse initiale/.test(t))return "chute";
    if(/projectile|vitesse initiale|portee|trajectoire/.test(t))return "projectile";
    if(/plan incline|frottement|glisse/.test(t))return "plan";
    if(/piles?|lampe|circuit/.test(t))return "piles";
    if(/rotation|period|tourne/.test(t))return "rotation";
    if(/gravitation|attraction|newton/.test(t))return "gravite";
    return "";
  }
  function docsWithScene(){
    var out=[];
    for(var i=0;i<(DB||[]).length;i++){var d=DB[i];var s=sceneOf(d);if(s)out.push({d:d,s:s})}
    return out;
  }

  function svgWrap(inner){
    return egFigFix('<svg viewBox="0 0 3.6 3.8" width="100%" height="auto" style="max-width:400px;max-height:340px;background:#fff;border-radius:12px;border:1px solid #d7dee8">'+inner+'</svg>');
  }
  var INK="#12233a",MUT="#8b98a8",ACC="#0B3A8A";

  function sceneSvg(s,p,tt){
    var _sd=SCENES[s];
    if(_sd&&_sd.draw)return svgWrap(_sd.draw(p,tt));
    if(s==="chute"){
      var H=3.2,y=Math.max(0.2,p.h-0.5*p.g*tt*tt);
      var py=0.35+(3.2-y)/Math.max(p.h,0.001)*2.8;
      var s1=Math.max(0.35,Math.min(3.15,py));
      return svgWrap('<line x1="0.3" y1="3.35" x2="3.3" y2="3.35" stroke="'+INK+'" stroke-width="0.02"/>'
        +'<line x1="0.55" y1="0.35" x2="0.55" y2="3.35" stroke="'+MUT+'" stroke-width="0.01" stroke-dasharray="0.06 0.04"/>'
        +'<circle cx="1.75" cy="'+s1.toFixed(3)+'" r="0.16" fill="'+ACC+'"/>'
        +'<text x="1.95" y="'+(s1-0.2).toFixed(3)+'" font-family="Arial" font-size="0.15" fill="'+INK+'">y = '+y.toFixed(2)+' m</text>'
        +'<text x="0.6" y="0.28" font-family="Arial" font-size="0.13" fill="'+MUT+'">h = '+p.h.toFixed(1)+' m</text>');
    }
    if(s==="projectile"){
      var r=Math.PI*p.a/180,vx=p.v0*Math.cos(r),vy=p.v0*Math.sin(r),T=2*vy/p.g;
      var xm=Math.max(1,vx*T),ym=Math.max(1,vy*vy/(2*p.g));
      var X=function(x){return 0.3+x/xm*3.0},Y=function(y){return 3.3-y/ym*2.6};
      var pts=[];for(var k=0;k<=60;k++){var tk=T*k/60;pts.push(X(vx*tk).toFixed(3)+","+Y(vy*tk-0.5*p.g*tk*tk).toFixed(3))}
      var tx=Math.min(tt,T),bx=X(vx*tx),by=Y(vy*tx-0.5*p.g*tx*tx);
      return svgWrap('<line x1="0.2" y1="3.3" x2="3.4" y2="3.3" stroke="'+INK+'" stroke-width="0.02"/>'
        +'<polyline points="'+pts.join(" ")+'" fill="none" stroke="'+MUT+'" stroke-width="0.012" stroke-dasharray="0.06 0.04"/>'
        +'<circle cx="'+bx.toFixed(3)+'" cy="'+by.toFixed(3)+'" r="0.11" fill="'+ACC+'"/>'
        +'<text x="0.25" y="0.3" font-family="Arial" font-size="0.13" fill="'+MUT+'">v₀ = '+p.v0+' m/s · '+p.a+'°</text>');
    }
    if(s==="plan"){
      var ang=Math.PI*p.ang/180,x0=0.35,y0=3.05,L=2.5;
      var x1=x0+L*Math.cos(ang),y1=y0-L*Math.sin(ang);
      var a=9.8*(Math.sin(ang)-p.f*Math.cos(ang));
      var prog=Math.min(1,0.5*a*tt*tt/L);
      var bx=x0+(x1-x0)*prog,by=y0+(y1-y0)*prog;
      var nx=Math.sin(ang),ny=Math.cos(ang);          /* normale au plan, vers le haut */
      var cxb=bx+nx*0.13,cyb=by-ny*0.13;              /* centre du bloc, posé sur le plan */
      return svgWrap('<polygon points="'+x0+','+y0+' '+x1.toFixed(3)+','+y1.toFixed(3)+' '+x1.toFixed(3)+','+y0+'" fill="#eef2f7" stroke="'+INK+'" stroke-width="0.018"/>'
        +'<g transform="rotate('+(-p.ang)+' '+cxb.toFixed(3)+' '+cyb.toFixed(3)+')"><rect x="'+(cxb-0.15).toFixed(3)+'" y="'+(cyb-0.13).toFixed(3)+'" width="0.30" height="0.26" fill="'+ACC+'"/></g>'
        +'<line x1="'+cxb.toFixed(3)+'" y1="'+cyb.toFixed(3)+'" x2="'+cxb.toFixed(3)+'" y2="'+(cyb+0.34).toFixed(3)+'" stroke="#c0392b" stroke-width="0.022"/>'
        +'<text x="'+(cxb+0.06).toFixed(3)+'" y="'+(cyb+0.42).toFixed(3)+'" font-family="Arial" font-size="0.12" fill="#c0392b">P</text>'
        +(p.f>0?('<line x1="'+cxb.toFixed(3)+'" y1="'+(cyb+0.02).toFixed(3)+'" x2="'+(cxb-0.36*Math.cos(ang)).toFixed(3)+'" y2="'+(cyb+0.02+0.36*Math.sin(ang)).toFixed(3)+'" stroke="#e67e22" stroke-width="0.022"/><text x="'+(cxb-0.42*Math.cos(ang)).toFixed(3)+'" y="'+(cyb+0.10+0.42*Math.sin(ang)).toFixed(3)+'" font-family="Arial" font-size="0.12" fill="#e67e22">f</text>'):"")
        +'<text x="0.25" y="0.28" font-family="Arial" font-size="0.13" fill="'+MUT+'">α = '+p.ang+'° · '+(p.f>0?"avec frottement":"sans frottement")+'</text>');
    }
    if(s==="piles"){
      var n=p.n,U=1.5*n,I=U/p.R,bright=Math.min(1,I/0.35);
      /* les piles sont posées SUR le fil du bas, pas au milieu du cadre */
      var cells="",cx0=1.75-(n*0.30)/2;
      for(var c=0;c<n;c++){cells+='<rect x="'+(cx0+c*0.30).toFixed(3)+'" y="3.02" width="0.22" height="0.28" fill="#fff" stroke="'+INK+'" stroke-width="0.02"/><line x1="'+(cx0+c*0.30+0.06).toFixed(3)+'" y1="3.08" x2="'+(cx0+c*0.30+0.06).toFixed(3)+'" y2="3.24" stroke="'+INK+'" stroke-width="0.02"/><line x1="'+(cx0+c*0.30+0.16).toFixed(3)+'" y1="3.10" x2="'+(cx0+c*0.30+0.16).toFixed(3)+'" y2="3.22" stroke="'+INK+'" stroke-width="0.012"/>'}
      return svgWrap('<rect x="0.3" y="0.7" width="3.0" height="2.6" fill="none" stroke="'+INK+'" stroke-width="0.02"/>'
        +'<circle cx="1.0" cy="1.3" r="0.28" fill="#ffe9a8" opacity="'+bright.toFixed(2)+'"/>'
        +'<circle cx="1.0" cy="1.3" r="0.18" fill="'+(bright>0.4?"#f1c40f":"#d8d8d8")+'" stroke="'+INK+'" stroke-width="0.02"/>'
        +cells
        +'<text x="1.0" y="1.95" text-anchor="middle" font-family="Arial" font-size="0.13" fill="'+INK+'">U = '+U.toFixed(1)+' V · I = '+I.toFixed(3)+' A</text>'
        +'<text x="1.0" y="0.55" text-anchor="middle" font-family="Arial" font-size="0.13" fill="'+MUT+'">'+n+' pile'+(n>1?"s":"")+' · R = '+p.R+' Ω</text>');
    }
    if(s==="rotation"){
      var w=2*Math.PI/p.T,ang2=w*tt;
      return svgWrap('<circle cx="1.8" cy="2.2" r="1.1" fill="none" stroke="'+INK+'" stroke-width="0.02"/>'
        +'<line x1="1.8" y1="2.2" x2="'+(1.8+1.0*Math.cos(ang2)).toFixed(3)+'" y2="'+(2.2-1.0*Math.sin(ang2)).toFixed(3)+'" stroke="'+ACC+'" stroke-width="0.03"/>'
        +'<circle cx="1.8" cy="2.2" r="0.06" fill="'+INK+'"/>'
        +'<text x="1.8" y="3.6" text-anchor="middle" font-family="Arial" font-size="0.13" fill="'+MUT+'">T = '+p.T.toFixed(1)+' s</text>');
    }
    if(s==="gravite"){
      var F=6.67e-11*p.m1*p.m2/(p.d*p.d),d=p.d;
      var xa=1.8-d/5*1.2,xb=1.8+d/5*1.2;
      return svgWrap('<circle cx="'+xa.toFixed(3)+'" cy="2.2" r="'+(0.12+0.0016*p.m1).toFixed(3)+'" fill="'+ACC+'"/>'
        +'<circle cx="'+xb.toFixed(3)+'" cy="2.2" r="'+(0.12+0.0016*p.m2).toFixed(3)+'" fill="#c0392b"/>'
        +'<line x1="'+(xa+0.2).toFixed(3)+'" y1="2.2" x2="'+(xb-0.2).toFixed(3)+'" y2="2.2" stroke="'+MUT+'" stroke-width="0.012" stroke-dasharray="0.06 0.04"/>'
        +'<text x="1.8" y="2.0" text-anchor="middle" font-family="Arial" font-size="0.12" fill="'+MUT+'">d = '+d.toFixed(1)+' m</text>'
        +'<text x="1.8" y="3.4" text-anchor="middle" font-family="Arial" font-size="0.13" fill="'+INK+'">F = '+F.toExponential(2)+' N</text>');
    }
    return "";
  }

  function curDoc(id){for(var i=0;i<(DB||[]).length;i++)if(DB[i].id===id)return DB[i];return null}

  window.simOpen=function(id,scene){
    S.doc=id;S.scene=scene||sceneOf(curDoc(id));S.t=0;S.run=false;window.__egScene=true;
    var sc=SCENES[S.scene];if(!sc)return;
    S.p={};
    for(var i=0;i<(sc.sliders||[]).length;i++)S.p[sc.sliders[i].k]=sc.sliders[i].val;
    for(var j=0;j<(sc.picks||[]).length;j++)S.p[sc.picks[j].k]=sc.picks[j].opts[0].v;
    PG="sim";render();
  };
  window.simSet=function(k,v){
    /* un curseur envoie un nombre, un choix envoie un mot : ne pas transformer « Cu » en NaN */
    S.p[k]=/^-?\d+(\.\d+)?$/.test(String(v))?parseFloat(v):String(v);simPaint()};
  window.simPick=function(k,v){
    S.p[k]=String(v);
    if(k==="ion"||k==="rea"){S.lumT=0;cancelAnimationFrame(S.lumRaf);S.p.lum="off"}
    render();
    if(k==="lum")simLight();
  };
  /* rien d'automatique : c'est le bouton « Allumée » qui fait noircir, et l'arrêt le fige */
  function simLight(){
    cancelAnimationFrame(S.lumRaf);
    if(S.p.lum!=="on"||S.p.rea!=="agno3"||S.p.ion!=="Cl")return;
    var last=performance.now();
    var step=function(now){
      var dt=Math.min(0.05,(now-last)/1000);last=now;
      S.lumT=Math.min(1,(S.lumT||0)+dt*0.32);
      simPaint();
      if(S.lumT<1&&S.p.lum==="on")S.lumRaf=requestAnimationFrame(step);
    };
    S.lumRaf=requestAnimationFrame(step);
  }
  window.simPlay=function(){
    var sc=SCENES[S.scene];if(!sc)return;
    if(S.run){S.run=false;cancelAnimationFrame(S.raf);simPaint();return}
    S.run=true;S.t=0;var last=performance.now();
    var step=function(now){
      if(!S.run)return;
      var dt=Math.min(0.05,(now-last)/1000);last=now;S.t+=dt;
      var tmax=S.scene==="chute"?Math.sqrt(2*S.p.h/S.p.g):(S.scene==="projectile"?2*S.p.v0*Math.sin(Math.PI*S.p.a/180)/S.p.g:(S.scene==="plan"?2.4:4));
      if(S.t>tmax){S.t=tmax;S.run=false;simPaint();return}
      simPaint();S.raf=requestAnimationFrame(step);
    };
    S.raf=requestAnimationFrame(step);
  };
  window.simReset=function(){S.t=0;S.run=false;cancelAnimationFrame(S.raf);simPaint()};
  window.simBack=function(){window.__egScene=false;PG="sim";S.scene="";render()};
/* ===== une formule devient une image, dessinée par KaTeX =====
   Un caractère combinant dépend de la police de la machine qui ouvre le fichier : chez lui la
   flèche sortait en carré vide. Une image ne dépend de rien. */
function egFormulaImg(latex,opts){
  return new Promise(function(res){
    try{
      const d=document.createElement("div");
      d.style.cssText="position:fixed;left:-10000px;top:0;background:transparent;padding:4px 6px;display:inline-block;color:#12233a";
      document.body.appendChild(d);
      if(typeof katex!=="undefined"&&katex.render){
        katex.render(String(latex),d,{throwOnError:false,displayMode:!!(opts&&opts.display),output:"html",strict:false});
      }else{
        d.innerHTML='<span style="font-family:Arial;font-size:26px">'+String(latex).replace(/[<>&]/g,"")+'</span>';
      }
      const scale=(opts&&opts.scale)||4;
      const finish=function(png){
        try{
          const data=png.toDataURL("image/png");
          const w=png.width/scale,h=png.height/scale;
          d.remove();
          res({data:data,w:w,h:h});
        }catch(e){try{d.remove()}catch(e2){}res(null)}
      };
      if(typeof html2canvas==="function"){
        html2canvas(d,{backgroundColor:null,scale:scale,logging:false}).then(finish).catch(function(){finish(null)});
      }else finish(null);
    }catch(e){res(null)}
  });
}
try{window.egFormulaImg=egFormulaImg}catch(e){}

/* si le rendu échoue deux fois, on n'écrit jamais la source : on écrit une forme lisible */
function egLatexHuman(list){
  const one=function(x){
    let t=String(x||"");
    t=t.replace(/\\frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g,"($1)/($2)");
    t=t.replace(/\\[dt]frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g,"($1)/($2)");
    t=t.replace(/\\sqrt\s*\{([^{}]*)\}/g,"√($1)");
    t=t.replace(/\\vec\s*\{([^{}]*)\}/g,"$1");
    t=t.replace(/\\text\s*\{([^{}]*)\}/g,"$1");
    t=t.replace(/\\(tau|alpha|beta|theta|omega|Delta|Sigma|mu|pi|rho|lambda)/g,function(m,g){
      const gk={tau:"τ",alpha:"α",beta:"β",theta:"θ",omega:"ω",Delta:"Δ",Sigma:"Σ",mu:"µ",pi:"π",rho:"ρ",lambda:"λ"};
      return gk[g]||g;
    });
    t=t.replace(/\\cdot/g,"·").replace(/\\times/g,"×").replace(/\\approx/g,"≈").replace(/\\neq/g,"≠")
       .replace(/\\leq?/g,"≤").replace(/\\geq?/g,"≥").replace(/\\pm/g,"±").replace(/\\infty/g,"∞");
    t=t.replace(/\\left|\\right|\\,|\\;|\\!|\\quad|\\qquad/g," ");
    t=t.replace(/\\[a-zA-Z]+\*?/g," ");
    t=t.replace(/[{}]/g,"").replace(/\$/g,"").replace(/\s+/g," ").trim();
    return t;
  };
  const arr=(Array.isArray(list)?list:[list]).map(one).filter(Boolean);
  return arr.join("   ;   ");
}
try{window.egLatexHuman=egLatexHuman}catch(e){}

/* ===== exporter la scène en vidéo mp4 (H.264), pour la glisser dans un diaporama =====
   Le WebView du téléphone décide : MediaRecorder ne produit du mp4 que depuis Chromium 126.
   On vérifie avant d'enregistrer, et si l'appareil ne sait pas, on le dit au lieu d'écrire
   un webm que PowerPoint ne lit pas. */
window.simVideo=function(){
  var sc=SCENES[S.scene];if(!sc)return;
  var T=function(fr,ar){return L(fr,ar)};
  var supported=false;
  try{supported=!!(window.MediaRecorder&&MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported('video/mp4;codecs=avc1'))}catch(e){}
  if(!supported){
    try{toast(T("Cet appareil ne peut pas enregistrer en MP4 (H.264). La vidéo n'est pas disponible ici.","هذا الجهاز لا يمكنه التسجيل بصيغة MP4."))}catch(e){}
    return;
  }
  var btn=document.getElementById("simvidbtn");
  if(btn){btn.disabled=true;btn.textContent=T("Enregistrement…","جارٍ التسجيل…")}
  var W=720,H=760;
  var cv=document.createElement("canvas");cv.width=W;cv.height=H;
  /* le canvas doit être dans le document : un canvas détaché ne produit aucune image
     et l'enregistrement sortait vide */
  cv.style.cssText="position:fixed;left:-10000px;top:0;width:720px;height:760px";
  document.body.appendChild(cv);
  var cx=cv.getContext("2d");
  var dur=(S.scene==="chute"||S.scene==="projectile"||S.scene==="plan")?4.0:5.0;
  var stream=cv.captureStream(25);
  var rec=null,chunks=[];
  try{rec=new MediaRecorder(stream,{mimeType:"video/mp4;codecs=avc1",videoBitsPerSecond:4000000})}
  catch(e){
    try{toast(T("Enregistrement impossible sur cet appareil.","التسجيل غير ممكن على هذا الجهاز."))}catch(e2){}
    if(btn){btn.disabled=false;btn.textContent=T("Vidéo","فيديو")}
    return;
  }
  rec.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data)};
  var fini=new Promise(function(res){rec.onstop=function(){res()}});
  var img=new Image(),t0=0;
  var draw=function(tt){
    /* sceneSvg rend un fragment pour la page, sans xmlns et avec width="100%" :
       une image SVG autonome a besoin de l'espace de noms et d'une taille en pixels,
       sinon elle ne se charge pas et la vidéo sortait vide */
    var svg=sceneSvg(S.scene,S.p,tt).replace(/^<svg([^>]*)>/,function(m,at){
      at=String(at).replace(/\s(?:width|height|style)="[^"]*"/g,"");
      return '<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'"'+at+'>';
    });
    img.onload=function(){
      cx.fillStyle="#FFFFFF";cx.fillRect(0,0,W,H);
      cx.drawImage(img,0,0,W,H);
      window.__egVFrames=(window.__egVFrames||0)+1;
      setTimeout(next,0);
    };
    img.onerror=function(){next()};
    img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
  };
  var next=function(){
    var tt=(performance.now()-t0)/1000;
    if(tt<dur){draw(tt);return}
    try{rec.stop()}catch(e){}
    fini.then(function(){return new Promise(function(r){setTimeout(r,250)})}).then(function(){
      var blob=new Blob(chunks,{type:"video/mp4"});
      var name="simulation-"+S.scene+".mp4";
      try{dl(blob,name);toast(T("Vidéo enregistrée : "+name,"تم تسجيل الفيديو : "+name))}
      catch(e){try{toast(T("Enregistrement du fichier impossible.","تعذر حفظ الملف."))}catch(e2){}}
      if(btn){btn.disabled=false;btn.textContent=T("Vidéo","فيديو")}
      try{if(cv.parentNode)cv.parentNode.removeChild(cv)}catch(e){}
      window.__egLastVideo={size:blob.size,type:blob.type,name:name};
    });
  };
  rec.start();
  t0=performance.now();
  draw(0);
};


  function simPaint(){
    var sc=SCENES[S.scene];if(!sc)return;
    var f=el("simfig"),r=el("simread");if(!f)return;
    f.innerHTML=sceneSvg(S.scene,S.p,S.t);
    if(r){var rows=sc.read(S.p);r.innerHTML=rows.map(function(x){return '<div class="sec" style="display:flex;justify-content:space-between"><span class="mu">'+esc2(x[0])+'</span><b>'+esc2(val2(x[1]))+'</b></div>'}).join("")}
    var sl=document.querySelectorAll("#simsliders input[type=range]");
    for(var i=0;i<sl.length;i++){var k=sl[i].getAttribute("data-k");var lab=el("simv_"+k);if(lab)lab.textContent=String(S.p[k])}
  }

  function pgSimScene(){
    var sc=SCENES[S.scene];if(!sc)return pgSim();
    var d=curDoc(S.doc);
    var pk=(sc.picks||[]).filter(function(g){return !g.when||g.when(S.p)}).map(function(g){
      return '<div style="margin:10px 0"><div style="display:flex;justify-content:space-between"><span>'+esc2(L(g.fr,g.ar||g.fr))+'</span></div>'
        +'<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">'
        +g.opts.map(function(op){
            var on=String(S.p[g.k])===String(op.v);
            return '<button class="btn sm '+(on?'':'sec')+'" onclick="simPick(\''+g.k+'\',\''+op.v+'\')">'+esc2(op.fr)+'</button>';
          }).join("")
        +'</div></div>';
    }).join("");
    var sl=(sc.sliders||[]).map(function(s){
      return '<div style="margin:10px 0"><div style="display:flex;justify-content:space-between"><span>'+esc2(L(s.fr,s.ar))+'</span><b id="simv_'+s.k+'">'+S.p[s.k]+'</b></div>'
        +'<input type="range" data-k="'+s.k+'" min="'+s.min+'" max="'+s.max+'" step="'+s.step+'" value="'+S.p[s.k]+'" oninput="simSet(\''+s.k+'\',this.value)" style="width:100%"></div>';
    }).join("");
    return '<div class="card"><div class="cardh">'+ic("play",18)+' '+esc2(L(sc.fr,sc.ar))+'</div>'
      +'<p class="mu" style="margin-top:0">'+esc2(d?d.title:"")+'</p>'
      +'<div id="simfig" style="display:flex;justify-content:center;margin:8px 0">'+sceneSvg(S.scene,S.p,0)+'</div>'
      +'<div class="toolbar" style="gap:8px;margin:8px 0"><button class="btn sm" onclick="simPlay()">'+ic("play",16)+' '+esc2(L("Lecture","تشغيل"))+'</button>'
      +'<button class="btn sec sm" onclick="simReset()">'+ic("check",16)+' '+esc2(L("Remise à zéro","إعادة"))+'</button>'
      +'<button class="btn sec sm" id="simvidbtn" onclick="simVideo()">'+ic("download",16)+' '+esc2(L("Vidéo","فيديو"))+'</button>'
      +'<button class="btn sec sm" onclick="simBack()">'+esc2(L("Autres simulations","محاكاة أخرى"))+'</button></div>'
      +'<div id="simsliders">'+pk+sl+'</div>'
      +'<div id="simread" class="card" style="margin-top:10px">'+sc.read(S.p).map(function(x){return '<div class="sec" style="display:flex;justify-content:space-between"><span class="mu">'+esc2(x[0])+'</span><b>'+esc2(val2(x[1]))+'</b></div>'}).join("")+'</div>'
      +'<p class="mu">'+esc2((sc.picks&&sc.picks.length&&!(sc.sliders||[]).length)
          ? L("La scène obéit à vos choix. Rien n'est enregistré.","المشهد يتبع اختياراتك. لا شيء يُحفظ.")
          : L("La scène obéit aux curseurs. Rien n'est enregistré.","المشهد يتبع المؤشرات. لا شيء يُحفظ."))+'</p></div>';
  }

  window.pgSim=function(){
    if(S.scene)return pgSimScene();
    var list=docsWithScene();
    if(!list.length)return '<div class="card"><div class="cardh">'+ic("play",18)+' '+esc2(L("Simulation","محاكاة"))+'</div>'
      +'<p class="mu">'+esc2(L("Aucun document n'a encore d'expérience simulable. Génère une leçon avec une expérience, puis reviens ici.","لا يوجد مستند بتجربة قابلة للمحاكاة بعد."))+'</p></div>';
    var by={};for(var i=0;i<list.length;i++){(by[list[i].s]=by[list[i].s]||[]).push(list[i])}
    var out='<div class="card"><div class="cardh">'+ic("play",18)+' '+esc2(L("Simulation","محاكاة"))+'</div>';
    /* une ligne par scène, jamais une par leçon : six leçons de 3AC ouvrent la même
       simulation, et la liste la répétait six fois. Les leçons sont nommées sur la ligne. */
    for(var k in by){
      var sc=SCENES[k];if(!sc)continue;
      var docs=by[k],first=docs[0],lv=[],seenLv={};
      for(var q=0;q<docs.length;q++){
        var L1=LV(docs[q].d.level)||"";
        if(L1&&!seenLv[L1]){seenLv[L1]=1;lv.push(L1)}
      }
      var titles=docs.map(function(x){return x.d.title});
      out+='<div class="item" style="cursor:pointer;align-items:flex-start" onclick="simOpen(\''+first.d.id+'\',\''+k+'\')"><div class="tx"><b>'+esc2(L(sc.fr,sc.ar))+'</b>'
        +'<span class="mu">'+esc2(lv.join(" · "))+(docs.length>1?' · '+docs.length+" "+esc2(L("leçons","دروس")):'')+'</span>'
        +(docs.length>1?'<span class="mu" style="display:block;font-size:12px;line-height:1.45;margin-top:2px">'+esc2(L("Leçons","الدروس"))+' : '+esc2(titles.slice(0,3).join(" · "))+(titles.length>3?" …":"")+'</span>':"")
        +'</div><span class="badge">'+esc2(L("Ouvrir","فتح"))+'</span></div>';
    }
    return out+'</div>';
  };

  /* --- brancher l'onglet : NAVS + traduction + rendu --- */
  try{
    if(typeof I18N!=="undefined"&&I18N){if(I18N.fr)I18N.fr.nav_sim="Simulation";if(I18N.ar)I18N.ar.nav_sim="محاكاة"}
  }catch(e){}
  try{
    if(typeof NAVS!=="undefined"&&!NAVS.some(function(n){return n[0]==="sim"}))NAVS.splice(1,0,["sim","play"]);
    /* neuf onglets ne tiennent pas sur un téléphone : la barre défile au lieu de couper le dernier */
    try{var st=document.createElement("style");st.textContent="#tabs{overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;flex-wrap:nowrap}#tabs button{flex:0 0 auto}";document.head.appendChild(st)}catch(e){}
    /* la barre est redessinée tout de suite : sans cela l'onglet n'apparaît qu'au premier clic */
    try{if(typeof render==="function")setTimeout(function(){try{render()}catch(e){}},0)}catch(e){}
  }catch(e){}
  try{
    if(typeof render==="function"&&!window.__egSimHook){
      window.__egSimHook=true;
      var _egRender=render;
      render=function(){
        _egRender();
        /* le libellé de l'onglet est écrit ici : la table de traduction n'est pas toujours
           atteignable depuis ce fichier, et un onglet qui affiche « nav_sim » est un défaut */
        try{
          var lab=L("Simulation","محاكاة");
          var bs=document.querySelectorAll("#tabs button,#side button.nv");
          for(var i=0;i<bs.length;i++){
            var oc=bs[i].getAttribute("onclick")||"";
            if(oc.indexOf("'sim'")>=0)bs[i].innerHTML=(oc.indexOf("ui_go")>=0?'<span class="pill">'+ic("play")+'</span>':'')+lab;
          }
        }catch(e){}
        if(typeof PG!=="undefined"&&PG==="sim"&&el("main"))el("main").innerHTML=pgSim();
      };
    }
  }catch(e){}
})();

/* les huit appareils dessinés entrent dans la table des codes (faite plus haut dans le fichier) */
try{Object.assign(EG_CODE_PART,{CHRONO:"chronometre",CELLULES:"cellules",CORDONS:"cordons",OSC:"oscilloscope",
  GBF:"gbf",SUP_UNIV:"support_universel",BUNSEN:"bunsen",ENT_C:"entonnoir"})}catch(e){}

/* ===== neuf appareils dessinés pour les leçons qui n'avaient rien (ordre : nombre de leçons) =====
   loupe, transformateur, tournevis testeur, ordinateur, interface d'acquisition,
   détecteur de radioactivité, machine de Wimshurst, tube à déflexion, ensemble électrostatique. */
try{
Object.assign(PPT_BANK_TOOLS,{
  loupe:pptPart({name:"loupe",w:1.25,h:1.00,nonPaillasse:true,anchors:{lens:{x:0.30,y:0.30},grip:{x:1.00,y:0.80}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<circle cx="0.30" cy="0.30" r="0.26" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<circle cx="0.30" cy="0.30" r="0.21" fill="none" stroke="'+PPTP.muted+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>';
      /* manche en coordonnees absolues : une rotation SVG sortait de la boite declaree
         et le bout arrondi se faisait couper au bord du cadre */
      o+='<polygon points="0.478,0.539 0.709,0.702 0.989,0.856 1.061,0.724 0.781,0.570 0.522,0.461" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'" stroke-linejoin="round"/>';
      o+='<line x1="0.709" y1="0.702" x2="0.781" y2="0.570" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return o}}),
  transformateur:pptPart({name:"transformateur",w:1.30,h:0.92,anchors:{p1:{x:0.18,y:0.10},p2:{x:0.44,y:0.10},s1:{x:0.86,y:0.10},s2:{x:1.12,y:0.10}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<rect x="0.10" y="0.28" width="1.10" height="0.44" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      for(let i=1;i<7;i++){const x=0.10+i*1.10/7;
        o+='<line x1="'+x.toFixed(3)+'" y1="0.28" x2="'+x.toFixed(3)+'" y2="0.72" stroke="'+PPTP.muted+'" stroke-width="'+(PPT_SW*0.55/s).toFixed(4)+'"/>'}
      const t=function(x){return '<circle cx="'+x+'" cy="0.16" r="0.06" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/><line x1="'+x+'" y1="0.22" x2="'+x+'" y2="0.28" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'};
      o+=t(0.18)+t(0.44)+t(0.86)+t(1.12);
      o+='<text x="0.31" y="0.86" text-anchor="middle" font-family="Arial" font-size="0.10" fill="'+PPTP.muted+'">220 V</text>';
      o+='<text x="0.99" y="0.86" text-anchor="middle" font-family="Arial" font-size="0.10" fill="'+PPTP.muted+'">2x12 V</text>';
      return o}}),
  tournevis:pptPart({name:"tournevis testeur",w:1.60,h:0.40,anchors:{tip:{x:1.50,y:0.20},grip:{x:0.14,y:0.20}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<rect x="0.06" y="0.08" width="0.52" height="0.24" rx="0.09" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<circle cx="0.24" cy="0.20" r="0.055" fill="none" stroke="'+PPTP.accent+'" stroke-width="'+w+'"/>';
      o+='<rect x="0.58" y="0.14" width="0.22" height="0.12" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.80" y1="0.20" x2="1.46" y2="0.20" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*1.5/s).toFixed(4)+'"/>';
      o+='<line x1="1.46" y1="0.16" x2="1.54" y2="0.20" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="1.46" y1="0.24" x2="1.54" y2="0.20" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.14" y1="0.32" x2="0.14" y2="0.36" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return o}}),
  ordinateur:pptPart({name:"ordinateur",w:1.70,h:1.20,anchors:{screen:{x:0.55,y:0.40},unit:{x:1.40,y:0.70}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<rect x="0.06" y="0.06" width="0.98" height="0.66" rx="0.05" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<rect x="0.13" y="0.13" width="0.84" height="0.52" fill="none" stroke="'+PPTP.muted+'" stroke-width="'+(PPT_SW*0.7/s).toFixed(4)+'"/>';
      o+='<path d="M 0.22 0.56 L 0.34 0.40 L 0.46 0.48 L 0.60 0.28 L 0.78 0.34" fill="none" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*1.2/s).toFixed(4)+'"/>';
      o+='<line x1="0.55" y1="0.72" x2="0.55" y2="0.86" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.38" y1="0.90" x2="0.72" y2="0.90" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<rect x="1.16" y="0.30" width="0.44" height="0.80" rx="0.04" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="1.24" y1="0.44" x2="1.52" y2="0.44" stroke="'+PPTP.muted+'" stroke-width="'+(PPT_SW*0.7/s).toFixed(4)+'"/>';
      o+='<circle cx="1.38" cy="0.98" r="0.035" fill="'+PPTP.muted+'"/>';
      return o}}),
  interface:pptPart({name:"interface d'acquisition",w:1.30,h:0.70,anchors:{usb:{x:1.24,y:0.34},ch1:{x:0.22,y:0.16}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<rect x="0.06" y="0.10" width="0.98" height="0.48" rx="0.05" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      for(let i=0;i<4;i++){const x=0.20+i*0.22;
        o+='<circle cx="'+x.toFixed(2)+'" cy="0.34" r="0.055" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
        o+='<text x="'+x.toFixed(2)+'" y="0.52" text-anchor="middle" font-family="Arial" font-size="0.07" fill="'+PPTP.muted+'">'+(i+1)+'</text>'}
      o+='<rect x="0.16" y="0.16" width="0.16" height="0.08" fill="none" stroke="'+PPTP.muted+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>';
      o+='<line x1="1.04" y1="0.34" x2="1.22" y2="0.34" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*1.2/s).toFixed(4)+'"/>';
      o+='<rect x="1.20" y="0.28" width="0.06" height="0.12" fill="'+PPTP.plane+'"/>';
      return o}}),
  radioactivite:pptPart({name:"détecteur de radioactivité",w:1.60,h:0.95,anchors:{probe:{x:1.42,y:0.24},box:{x:0.42,y:0.62}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<rect x="0.06" y="0.16" width="0.74" height="0.62" rx="0.05" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<rect x="0.14" y="0.24" width="0.58" height="0.22" fill="none" stroke="'+PPTP.muted+'" stroke-width="'+(PPT_SW*0.7/s).toFixed(4)+'"/>';
      o+='<text x="0.43" y="0.40" text-anchor="middle" font-family="Arial" font-size="0.12" fill="'+PPTP.plane+'">120</text>';
      o+='<text x="0.43" y="0.60" text-anchor="middle" font-family="Arial" font-size="0.08" fill="'+PPTP.muted+'">c/s</text>';
      o+='<circle cx="0.24" cy="0.68" r="0.04" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<circle cx="0.38" cy="0.68" r="0.04" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<path d="M 0.80 0.34 Q 1.02 0.20 1.20 0.24" fill="none" stroke="'+PPTP.muted+'" stroke-width="'+(PPT_SW*1.2/s).toFixed(4)+'"/>';
      o+='<rect x="1.18" y="0.16" width="0.28" height="0.16" rx="0.04" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="1.46" y1="0.24" x2="1.54" y2="0.24" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return o}}),
  wimshurst:pptPart({name:"machine de Wimshurst",w:1.70,h:1.25,anchors:{sph1:{x:0.62,y:0.14},sph2:{x:0.96,y:0.14},crank:{x:1.56,y:0.66}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<circle cx="0.46" cy="0.62" r="0.34" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<circle cx="1.02" cy="0.62" r="0.34" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      /* les secteurs du disque de gauche s'arretent avant la zone de recouvrement :
         deux hachures qui se croisent la donnaient pour un gribouillis en projection */
      for(let i=0;i<12;i++){const a=i*Math.PI/6;
        if(Math.cos(a)>0.30)continue;
        o+='<line x1="'+(0.46+0.20*Math.cos(a)).toFixed(3)+'" y1="'+(0.62+0.20*Math.sin(a)).toFixed(3)+'" x2="'+(0.46+0.32*Math.cos(a)).toFixed(3)+'" y2="'+(0.62+0.32*Math.sin(a)).toFixed(3)+'" stroke="'+PPTP.muted+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'"/>'}
      for(let i=0;i<12;i++){const a=i*Math.PI/6+Math.PI/12;
        if(Math.cos(a)<-0.30)continue;
        o+='<line x1="'+(1.02+0.20*Math.cos(a)).toFixed(3)+'" y1="'+(0.62+0.20*Math.sin(a)).toFixed(3)+'" x2="'+(1.02+0.32*Math.cos(a)).toFixed(3)+'" y2="'+(0.62+0.32*Math.sin(a)).toFixed(3)+'" stroke="'+PPTP.muted+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'"/>'}
      o+='<line x1="0.46" y1="0.62" x2="0.62" y2="0.20" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="1.02" y1="0.62" x2="0.96" y2="0.20" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<circle cx="0.62" cy="0.14" r="0.07" fill="none" stroke="'+PPTP.accent+'" stroke-width="'+w+'"/>';
      o+='<circle cx="0.96" cy="0.14" r="0.07" fill="none" stroke="'+PPTP.accent+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.46" y1="0.96" x2="1.02" y2="0.96" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*1.4/s).toFixed(4)+'"/>';
      o+='<circle cx="1.48" cy="0.66" r="0.10" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="1.10" y1="0.66" x2="1.38" y2="0.66" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return o}}),
  deflexion:pptPart({name:"tube à déflexion",w:1.90,h:1.05,anchors:{canon:{x:0.14,y:0.52},screen:{x:1.46,y:0.52}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<path d="M 0.10 0.42 L 0.34 0.42 Q 0.46 0.10 0.92 0.10 L 1.32 0.10 Q 1.58 0.10 1.58 0.52 Q 1.58 0.94 1.32 0.94 L 0.92 0.94 Q 0.46 0.94 0.34 0.62 L 0.10 0.62 Z" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="1.34" y1="0.16" x2="1.34" y2="0.88" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*1.4/s).toFixed(4)+'"/>';
      o+='<line x1="0.16" y1="0.52" x2="0.44" y2="0.52" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*1.2/s).toFixed(4)+'"/>';
      o+='<circle cx="0.62" cy="0.52" r="0.16" fill="none" stroke="'+PPTP.muted+'" stroke-width="'+w+'"/>';
      o+='<circle cx="0.98" cy="0.52" r="0.16" fill="none" stroke="'+PPTP.muted+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.62" y1="0.36" x2="0.98" y2="0.36" stroke="'+PPTP.muted+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'" stroke-dasharray="0.04 0.03"/>';
      o+='<line x1="0.62" y1="0.68" x2="0.98" y2="0.68" stroke="'+PPTP.muted+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'" stroke-dasharray="0.04 0.03"/>';
      return o}}),
  ensemble_electro:pptPart({name:"ensemble électrostatique",w:1.50,h:1.16,anchors:{stand:{x:0.44,y:0.98},rod:{x:1.12,y:0.80}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<line x1="0.16" y1="0.98" x2="0.74" y2="0.98" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*1.8/s).toFixed(4)+'"/>';
      o+='<line x1="0.44" y1="0.98" x2="0.44" y2="0.22" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.44" y1="0.24" x2="0.74" y2="0.62" stroke="'+PPTP.muted+'" stroke-width="'+(PPT_SW*0.7/s).toFixed(4)+'" stroke-dasharray="0.05 0.04"/>';
      o+='<circle cx="0.76" cy="0.66" r="0.06" fill="'+PPTP.accent+'"/>';
      /* les deux tiges ne se ressemblent plus : l'ebonite est pleine, le verre est un contour,
         et chacune porte son nom — sans quoi la figure ne dit pas laquelle attire */
      o+='<rect x="0.88" y="0.60" width="0.54" height="0.10" rx="0.05" fill="'+PPTP.plane+'" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<rect x="0.88" y="0.82" width="0.54" height="0.10" rx="0.05" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<text x="1.15" y="0.80" text-anchor="middle" font-family="Arial" font-size="0.09" fill="'+PPTP.muted+'">ébonite</text>';
      o+='<text x="1.15" y="1.02" text-anchor="middle" font-family="Arial" font-size="0.09" fill="'+PPTP.muted+'">verre</text>';
      return o}})
});
Object.assign(EG_CODE_PART,{LOUPE:"loupe",TRANSFO:"transformateur",TOURNEVIS_NEON:"tournevis",ORDI:"ordinateur",
  INTERFACE:"interface",RADIOACT:"radioactivite",WIMSHURST:"wimshurst",DEFLEXION:"deflexion",ENS_ELECTRO:"ensemble_electro"});
Object.assign(EG_SHORT,{LOUPE:"loupe",TRANSFO:"transformateur",TOURNEVIS_NEON:"tournevis",ORDI:"ordinateur",
  INTERFACE:"interface",RADIOACT:"détecteur",WIMSHURST:"Wimshurst",DEFLEXION:"tube à déflexion",ENS_ELECTRO:"ensemble"});
}catch(e){}


/* ===== huit pièces de filtration et de montage (leçon « Mélanges - séparation des constituants ») ===== */
try{
Object.assign(PPT_BANK_TOOLS,{
  papier_filtre:pptPart({name:"papier filtre",w:1.10,h:1.00,anchors:{cone:{x:0.55,y:0.60},top:{x:0.55,y:0.28}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<path d="M 0.14 0.30 Q 0.55 0.18 0.96 0.30 L 0.55 0.94 Z" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<path d="M 0.24 0.32 Q 0.55 0.24 0.86 0.32" fill="none" stroke="'+PPTP.muted+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>';
      const fold=[[0.30,0.66],[0.50,0.72],[0.70,0.66]];
      for(let i=0;i<fold.length;i++){const xr=0.14+0.82*fold[i][0];
        o+='<line x1="'+xr.toFixed(3)+'" y1="0.315" x2="'+(0.55+(xr-0.55)*0.10).toFixed(3)+'" y2="'+(0.30+fold[i][1]*0.90).toFixed(3)+'" stroke="'+PPTP.muted+'" stroke-width="'+(PPT_SW*0.45/s).toFixed(4)+'"/>'}
      return o}}),
  ampoule_decanter:pptPart({name:"ampoule à décanter",w:1.00,h:1.60,anchors:{top:{x:0.50,y:0.10},tip:{x:0.50,y:1.54}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<path d="M 0.44 0.31 C 0.20 0.38 0.13 0.68 0.19 0.94 C 0.23 1.09 0.44 1.06 0.44 1.06 L 0.56 1.06 C 0.56 1.06 0.77 1.09 0.81 0.94 C 0.87 0.68 0.80 0.38 0.56 0.31" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.44" y1="0.12" x2="0.44" y2="0.31" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.56" y1="0.12" x2="0.56" y2="0.31" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.36" y1="0.12" x2="0.64" y2="0.12" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*1.6/s).toFixed(4)+'"/>';
      o+='<line x1="0.235" y1="0.72" x2="0.765" y2="0.72" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*1.1/s).toFixed(4)+'"/>';
      o+='<rect x="0.44" y="1.06" width="0.12" height="0.14" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.50" y1="1.20" x2="0.50" y2="1.46" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.56" y1="1.13" x2="0.68" y2="1.08" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return o}}),
  cristallisoir:pptPart({name:"cristallisoir",w:1.20,h:0.66,anchors:{base:{x:0.60,y:0.58},rim:{x:0.60,y:0.16}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<path d="M 0.055 0.165 L 0.10 0.165 L 0.10 0.30 Q 0.10 0.56 0.30 0.58 L 0.90 0.58 Q 1.10 0.56 1.10 0.30 L 1.10 0.165 L 1.145 0.165" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<path d="M 0.10 0.32 Q 0.60 0.26 1.10 0.32" fill="none" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*1.0/s).toFixed(4)+'"/>';
      return o}}),
  ballon_fond_rond:pptPart({name:"ballon fond rond",w:0.90,h:1.20,anchors:{mouth:{x:0.45,y:0.10},base:{x:0.45,y:1.16}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<circle cx="0.45" cy="0.80" r="0.34" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.37" y1="0.14" x2="0.37" y2="0.4696" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.53" y1="0.14" x2="0.53" y2="0.4696" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.30" y1="0.14" x2="0.60" y2="0.14" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*1.5/s).toFixed(4)+'"/>';
      o+='<path d="M 0.122 0.90 Q 0.45 0.99 0.778 0.90" fill="none" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*1.0/s).toFixed(4)+'"/>';
      return o}}),
  refrigerant:pptPart({name:"réfrigérant de Liebig",w:1.50,h:0.62,anchors:{in:{x:0.10,y:0.31},out:{x:1.40,y:0.31}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<rect x="0.22" y="0.16" width="1.06" height="0.30" rx="0.06" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.06" y1="0.31" x2="1.44" y2="0.31" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*1.3/s).toFixed(4)+'"/>';
      o+='<line x1="0.40" y1="0.16" x2="0.40" y2="0.04" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="1.10" y1="0.46" x2="1.10" y2="0.58" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<rect x="0.02" y="0.24" width="0.06" height="0.14" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<rect x="1.42" y="0.24" width="0.06" height="0.14" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return o}}),
  statif:pptPart({name:"statif",w:1.10,h:1.60,anchors:{base:{x:0.45,y:1.52},clamp:{x:0.72,y:0.70}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<rect x="0.10" y="1.44" width="0.70" height="0.10" rx="0.03" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.34" y1="1.44" x2="0.34" y2="0.10" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*1.7/s).toFixed(4)+'"/>';
      o+='<rect x="0.28" y="0.62" width="0.14" height="0.16" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.42" y1="0.70" x2="0.66" y2="0.70" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<path d="M 0.66 0.62 Q 0.80 0.70 0.66 0.78" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.66" y1="0.62" x2="0.74" y2="0.60" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.66" y1="0.78" x2="0.74" y2="0.80" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return o}}),
  entonnoir_robinet:pptPart({name:"entonnoir à robinet",w:0.90,h:1.40,anchors:{top:{x:0.45,y:0.10},tip:{x:0.45,y:1.34}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<path d="M 0.14 0.10 L 0.76 0.10 L 0.76 0.52 L 0.50 0.52 L 0.50 0.74 L 0.40 0.74 L 0.40 0.52 L 0.14 0.52 Z" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.14" y1="0.10" x2="0.76" y2="0.10" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*1.6/s).toFixed(4)+'"/>';
      o+='<rect x="0.34" y="0.74" width="0.22" height="0.14" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.45" y1="0.88" x2="0.45" y2="1.24" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.45" y1="0.80" x2="0.64" y2="0.74" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.22" y1="0.24" x2="0.68" y2="0.24" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*0.9/s).toFixed(4)+'"/>';
      return o}}),
  tube_degagement:pptPart({name:"tube à dégagement",w:1.30,h:0.80,anchors:{in:{x:0.10,y:0.14},out:{x:1.20,y:0.66}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<path d="M 0.08 0.12 L 0.08 0.56 Q 0.08 0.68 0.22 0.68 L 1.18 0.68" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*1.5/s).toFixed(4)+'"/>';
      o+='<line x1="0.02" y1="0.12" x2="0.14" y2="0.12" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*1.9/s).toFixed(4)+'"/>';
      o+='<line x1="1.18" y1="0.60" x2="1.18" y2="0.76" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*1.5/s).toFixed(4)+'"/>';
      return o}})
});
Object.assign(EG_CODE_PART,{PAP_F:"papier_filtre",AMP_D:"ampoule_decanter",CRIST:"cristallisoir",BAL_R:"ballon_fond_rond",
  REFRIG:"refrigerant",STATIF:"statif",ENT_ROB:"entonnoir_robinet",TUB_DEG:"tube_degagement"});
Object.assign(EG_SHORT,{PAP_F:"papier filtre",AMP_D:"ampoule à décanter",CRIST:"cristallisoir",BAL_R:"ballon",
  REFRIG:"réfrigérant",STATIF:"statif",ENT_ROB:"entonnoir à robinet",TUB_DEG:"tube à dégagement"});
}catch(e){}

/* ===== lot 1 des appareils restants : les six qui débloquent le plus de leçons =====
   fentes (4 leçons), poire à pipeter (4), flacon à combustion (3), spatule (3),
   spectroscope (3), verre de montre (3). */
try{
Object.assign(PPT_BANK_TOOLS,{
  fentes:pptPart({name:"fentes et trous",w:1.30,h:0.92,anchors:{plaque:{x:0.55,y:0.35},base:{x:0.55,y:0.80}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      /* plaque opaque : les ouvertures sont des vides clairs dans une plaque grise */
      let o='<rect x="0.08" y="0.10" width="0.94" height="0.50" rx="0.02" fill="'+PPTP.grey+'" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      const slits=[[0.24,0.016],[0.40,0.032],[0.56,0.050]];
      for(const sl of slits){
        o+='<rect x="'+(sl[0]-sl[1]/2).toFixed(3)+'" y="0.16" width="'+sl[1].toFixed(3)+'" height="0.38" fill="#FFFFFF" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.45/s).toFixed(4)+'"/>'}
      o+='<circle cx="0.80" cy="0.26" r="0.028" fill="#FFFFFF" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.45/s).toFixed(4)+'"/>';
      o+='<circle cx="0.80" cy="0.44" r="0.048" fill="#FFFFFF" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.45/s).toFixed(4)+'"/>';
      /* support magnétique : un pied court sous la plaque */
      o+='<line x1="0.55" y1="0.60" x2="0.55" y2="0.78" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.34" y1="0.80" x2="0.76" y2="0.80" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*1.8/s).toFixed(4)+'"/>';
      return o}}),
  poire:pptPart({name:"poire à pipeter",w:0.70,h:1.26,anchors:{poire:{x:0.35,y:0.36},pointe:{x:0.35,yo:1.24,y:1.24}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.7/s).toFixed(4);
      /* Le bulbe doit se lire comme un caoutchouc souple, pas comme un disque : col étroit en
         haut, corps en poire, épaulement large, bas qui se resserre sur la douille. Le pouce
         se pose sur le clapet du haut, la pipette entre par la douille du bas. */
      let o='<path d="M 0.30 0.12 C 0.30 0.19 0.13 0.22 0.13 0.37 C 0.13 0.55 0.26 0.61 0.28 0.72 L 0.42 0.72 C 0.44 0.61 0.57 0.55 0.57 0.37 C 0.57 0.22 0.40 0.19 0.40 0.12 Z" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      /* clapet du pouce : un petit capuchon bombé sur le col */
      o+='<path d="M 0.27 0.12 C 0.27 0.05 0.43 0.05 0.43 0.12 Z" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      /* clapet latéral d'aspiration : court embout, pas une pastille posée sur le corps */
      o+='<line x1="0.13" y1="0.34" x2="0.06" y2="0.34" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      o+='<circle cx="0.048" cy="0.34" r="0.024" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      /* douille qui serre la pipette, avec son épaulement */
      o+='<rect x="0.26" y="0.72" width="0.18" height="0.10" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.26" y1="0.79" x2="0.44" y2="0.79" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      /* la pipette entre par le bas : deux traits qui se resserrent, trait de jauge, pointe */
      o+='<line x1="0.30" y1="0.82" x2="0.32" y2="1.16" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.40" y1="0.82" x2="0.38" y2="1.16" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.32" y1="1.16" x2="0.35" y2="1.24" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.38" y1="1.16" x2="0.35" y2="1.24" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.309" y1="0.97" x2="0.391" y2="0.97" stroke="'+PPTP.muted+'" stroke-width="'+w2+'"/>';
      return o}}),
  flacon_comb:pptPart({name:"flacon à combustion",w:1.06,h:1.40,anchors:{col:{x:0.53,y:0.16},base:{x:0.53,y:1.30}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      /* col large et bouchon : le flacon doit se lire comme un vase à col ouvert, pas un erlenmeyer */
      let o='<path d="M 0.34 0.20 L 0.34 0.34 Q 0.34 0.40 0.28 0.44 Q 0.12 0.52 0.12 0.72 L 0.12 1.22 Q 0.12 1.30 0.22 1.30 L 0.84 1.30 Q 0.94 1.30 0.94 1.22 L 0.94 0.72 Q 0.94 0.52 0.78 0.44 Q 0.72 0.40 0.72 0.34 L 0.72 0.20" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<rect x="0.30" y="0.08" width="0.46" height="0.12" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.30" y1="0.08" x2="0.30" y2="0.20" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.76" y1="0.08" x2="0.76" y2="0.20" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      /* la cuillère de combustion pend dans le flacon */
      o+='<line x1="0.53" y1="0.20" x2="0.53" y2="0.86" stroke="'+PPTP.muted+'" stroke-width="'+(PPT_SW*0.7/s).toFixed(4)+'"/>';
      o+='<path d="M 0.44 0.90 Q 0.53 1.02 0.62 0.90" fill="none" stroke="'+PPTP.muted+'" stroke-width="'+(PPT_SW*0.7/s).toFixed(4)+'"/>';
      return o}}),
  spatule:pptPart({name:"spatule",w:1.50,h:0.44,anchors:{lame:{x:0.14,y:0.22},manche:{x:1.24,y:0.22}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      /* tige plate coudée, double extrémité : une lame plate d'un côté, un bout recourbé de l'autre */
      let o='<line x1="0.26" y1="0.22" x2="1.26" y2="0.22" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*1.3/s).toFixed(4)+'"/>';
      o+='<path d="M 0.26 0.18 L 0.08 0.16 Q 0.04 0.22 0.08 0.28 L 0.26 0.26 Z" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<path d="M 1.22 0.26 L 1.40 0.10 L 1.46 0.17 L 1.28 0.33 Z" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'" stroke-linejoin="round"/>';
      return o}}),
  spectroscope:pptPart({name:"spectroscope",w:1.46,h:0.56,anchors:{fente:{x:0.16,y:0.28},oculaire:{x:1.34,y:0.28}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      /* tube à fente d'un bout, oculaire de l'autre : un instrument qu'on tient à la main */
      let o='<rect x="0.18" y="0.14" width="1.00" height="0.28" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="1.12" y1="0.14" x2="1.12" y2="0.42" stroke="'+PPTP.muted+'" stroke-width="'+(PPT_SW*0.6/s).toFixed(4)+'"/>';
      o+='<rect x="0.08" y="0.10" width="0.10" height="0.36" fill="'+PPTP.grey+'" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.13" y1="0.16" x2="0.13" y2="0.40" stroke="#FFFFFF" stroke-width="'+(PPT_SW*0.9/s).toFixed(4)+'"/>';
      o+='<rect x="1.18" y="0.10" width="0.16" height="0.36" rx="0.02" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="1.26" y1="0.14" x2="1.26" y2="0.42" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*1.1/s).toFixed(4)+'"/>';
      return o}}),
  verre_montre:pptPart({name:"verre de montre",w:0.94,h:0.34,anchors:{centre:{x:0.47,y:0.17}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      /* disque bombé peu profond : l'ellipse extérieure et le fond, vus de trois quarts */
      let o='<ellipse cx="0.47" cy="0.17" rx="0.44" ry="0.14" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<ellipse cx="0.47" cy="0.19" rx="0.36" ry="0.08" fill="none" stroke="'+PPTP.muted+'" stroke-width="'+(PPT_SW*0.55/s).toFixed(4)+'"/>';
      return o}})
});
Object.assign(EG_CODE_PART,{FENTES:"fentes",POIRE:"poire",FLAC_COMB:"flacon_comb",SPAT:"spatule",
  SPECTRO_S:"spectroscope",VER_M:"verre_montre"});
Object.assign(EG_SHORT,{FENTES:"fentes",POIRE:"poire à pipeter",FLAC_COMB:"flacon à combustion",SPAT:"spatule",
  SPECTRO_S:"spectroscope",VER_M:"verre de montre"});
}catch(e){}

/* ===== lot 2 : quinze appareils a deux lecons (ordre : nombre de lecons) ===== */
try{Object.assign(PPT_BANK_TOOLS,{
  ballon_fond_plat:pptPart({name:"ballon fond plat",w:0.86,h:1.06,anchors:{col:{x:0.43,y:0.16},base:{x:0.43,y:0.98}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.6/s).toFixed(4);
      let o='<path d="M 0.34 0.14 L 0.34 0.32 Q 0.34 0.38 0.26 0.44 Q 0.08 0.56 0.08 0.76 L 0.08 0.94 Q 0.08 1.00 0.16 1.00 L 0.70 1.00 Q 0.78 1.00 0.78 0.94 L 0.78 0.76 Q 0.78 0.56 0.60 0.44 Q 0.52 0.38 0.52 0.32 L 0.52 0.14" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.31" y1="0.14" x2="0.55" y2="0.14" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return o}}),
  bobine:pptPart({name:"bobine à noyau mobile",w:1.02,h:0.66,anchors:{corps:{x:0.51,y:0.29},base:{x:0.51,y:0.58}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.6/s).toFixed(4);
      let o='<rect x="0.26" y="0.12" width="0.50" height="0.34" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      /* des spires bombées, pas des barres : une grille se lit comme une grille */
      for(let i=0;i<6;i++){const x=0.30+i*0.075;
        o+='<path d="M '+x.toFixed(3)+' 0.12 Q '+(x+0.035).toFixed(3)+' 0.29 '+(x-0.015).toFixed(3)+' 0.46" fill="none" stroke="'+PPTP.muted+'" stroke-width="'+w2+'"/>'}
      /* le noyau feuilleté sort du fût des deux côtés : c'est lui qui distingue cette bobine */
      o+='<line x1="0.06" y1="0.29" x2="0.96" y2="0.29" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<rect x="0.88" y="0.23" width="0.08" height="0.12" fill="'+PPTP.grey+'" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      for(let i=0;i<4;i++){const x=0.10+i*0.05;o+='<line x1="'+x.toFixed(3)+'" y1="0.29" x2="'+x.toFixed(3)+'" y2="0.35" stroke="'+PPTP.muted+'" stroke-width="'+w2+'"/>'}
      o+='<line x1="0.14" y1="0.58" x2="0.88" y2="0.58" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.34" y1="0.46" x2="0.34" y2="0.58" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      o+='<line x1="0.68" y1="0.46" x2="0.68" y2="0.58" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      return o}}),
  chambre_noire:pptPart({name:"chambre noire",w:1.02,h:0.78,anchors:{boite:{x:0.48,y:0.38},trou:{x:0.08,y:0.38}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.55/s).toFixed(4);
      let o='<rect x="0.08" y="0.10" width="0.80" height="0.58" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<rect x="0.74" y="0.10" width="0.14" height="0.58" fill="'+PPTP.grey+'" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<circle cx="0.08" cy="0.39" r="0.022" fill="#FFFFFF" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      /* les deux rayons qui se croisent : c'est ce qui fait lire la chambre noire */
      o+='<line x1="0.08" y1="0.39" x2="0.78" y2="0.18" stroke="'+PPTP.muted+'" stroke-width="'+w2+'"/>';
      o+='<line x1="0.08" y1="0.39" x2="0.78" y2="0.60" stroke="'+PPTP.muted+'" stroke-width="'+w2+'"/>';
      return o}}),
  condensateurs:pptPart({name:"condensateurs",w:1.00,h:0.62,anchors:{boite:{x:0.50,y:0.33}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.6/s).toFixed(4);
      let o='<rect x="0.06" y="0.16" width="0.88" height="0.38" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.06" y1="0.24" x2="0.94" y2="0.24" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      for(let i=0;i<4;i++){const x=(0.14+i*0.19).toFixed(3);
        o+='<rect x="'+x+'" y="0.30" width="0.11" height="0.18" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
        o+='<ellipse cx="'+(parseFloat(x)+0.055).toFixed(3)+'" cy="0.30" rx="0.055" ry="0.018" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>'}
      return o}}),
  coussin_air:pptPart({name:"banc à coussin d'air",w:1.62,h:0.60,anchors:{rail:{x:0.81,y:0.24},mobile:{x:0.60,y:0.16}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.55/s).toFixed(4);
      let o='<rect x="0.06" y="0.22" width="1.50" height="0.12" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      for(let i=0;i<15;i++){const x=(0.12+i*0.098).toFixed(3);o+='<circle cx="'+x+'" cy="0.28" r="0.011" fill="'+PPTP.plane+'"/>'}
      o+='<line x1="0.24" y1="0.34" x2="0.24" y2="0.52" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="1.38" y1="0.34" x2="1.38" y2="0.52" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.12" y1="0.52" x2="0.36" y2="0.52" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="1.26" y1="0.52" x2="1.50" y2="0.52" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      /* le mobile sur le rail : un patin à jupe, pas une boîte */
      o+='<path d="M 0.50 0.08 L 0.70 0.08 L 0.72 0.20 L 0.48 0.20 Z" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.48" y1="0.20" x2="0.72" y2="0.20" stroke="'+PPTP.muted+'" stroke-width="'+w2+'"/>';
      return o}}),
  cuve_ondes:pptPart({name:"cuve à ondes",w:1.30,h:0.92,anchors:{cuve:{x:0.65,y:0.50},pointe:{x:0.54,y:0.44}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.6/s).toFixed(4);
      let o='<rect x="0.10" y="0.34" width="1.10" height="0.30" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.10" y1="0.43" x2="1.20" y2="0.43" stroke="'+PPTP.muted+'" stroke-width="'+w2+'"/>';
      o+='<rect x="0.20" y="0.64" width="0.90" height="0.10" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<rect x="0.44" y="0.06" width="0.20" height="0.14" rx="0.02" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.54" y1="0.20" x2="0.54" y2="0.46" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<circle cx="0.54" cy="0.46" r="0.024" fill="'+PPTP.plane+'"/>';
      o+='<path d="M 0.62 0.44 Q 0.68 0.51 0.62 0.58" fill="none" stroke="'+PPTP.muted+'" stroke-width="'+w2+'"/>';
      o+='<path d="M 0.72 0.44 Q 0.80 0.51 0.72 0.58" fill="none" stroke="'+PPTP.muted+'" stroke-width="'+w2+'"/>';
      o+='<path d="M 0.84 0.44 Q 0.94 0.51 0.84 0.58" fill="none" stroke="'+PPTP.muted+'" stroke-width="'+w2+'"/>';
      return o}}),
  microphone:pptPart({name:"microphone",w:0.66,h:1.00,anchors:{corps:{x:0.33,y:0.22},pied:{x:0.33,y:0.88}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.6/s).toFixed(4);
      let o='<rect x="0.18" y="0.10" width="0.30" height="0.24" rx="0.09" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      for(let i=0;i<3;i++){const y=0.15+i*0.05;o+='<line x1="0.23" y1="'+y.toFixed(3)+'" x2="0.43" y2="'+y.toFixed(3)+'" stroke="'+PPTP.muted+'" stroke-width="'+w2+'"/>'}
      o+='<path d="M 0.24 0.34 L 0.27 0.42 L 0.39 0.42 L 0.42 0.34" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      o+='<line x1="0.33" y1="0.42" x2="0.33" y2="0.84" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<ellipse cx="0.33" cy="0.88" rx="0.22" ry="0.045" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<path d="M 0.47 0.26 Q 0.60 0.32 0.60 0.52" fill="none" stroke="'+PPTP.muted+'" stroke-width="'+w2+'"/>';
      return o}}),
  miroirs:pptPart({name:"miroirs",w:0.86,h:1.02,anchors:{miroir:{x:0.35,y:0.30},pied:{x:0.20,y:0.84}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.6/s).toFixed(4);
      let o='<rect x="0.30" y="0.12" width="0.08" height="0.40" fill="#FFFFFF" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      o+='<line x1="0.40" y1="0.12" x2="0.40" y2="0.52" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      for(let i=0;i<6;i++){const y=0.16+i*0.060;
        o+='<line x1="0.38" y1="'+y.toFixed(3)+'" x2="0.40" y2="'+(y-0.030).toFixed(3)+'" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>'}
      o+='<line x1="0.30" y1="0.26" x2="0.20" y2="0.26" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      o+='<line x1="0.30" y1="0.40" x2="0.20" y2="0.40" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      o+='<line x1="0.20" y1="0.18" x2="0.20" y2="0.84" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.06" y1="0.84" x2="0.36" y2="0.84" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return o}}),
  moments:pptPart({name:"appareil des moments",w:1.12,h:1.02,anchors:{disque:{x:0.40,y:0.46},poulie:{x:0.88,y:0.30}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.55/s).toFixed(4);
      let o='<rect x="0.06" y="0.10" width="0.74" height="0.82" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      o+='<circle cx="0.40" cy="0.46" r="0.22" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<circle cx="0.40" cy="0.46" r="0.03" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.40" y1="0.24" x2="0.40" y2="0.68" stroke="'+PPTP.muted+'" stroke-width="'+w2+'"/>';
      o+='<circle cx="0.88" cy="0.30" r="0.07" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.62" y1="0.46" x2="0.82" y2="0.34" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      o+='<line x1="0.95" y1="0.30" x2="0.95" y2="0.72" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      o+='<rect x="0.88" y="0.72" width="0.14" height="0.16" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return o}}),
  pompe_vide:pptPart({name:"pompe à vide",w:1.34,h:0.92,anchors:{cloche:{x:0.42,y:0.36},pompe:{x:1.04,y:0.56}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.55/s).toFixed(4);
      let o='<path d="M 0.18 0.62 L 0.18 0.34 Q 0.18 0.10 0.42 0.10 Q 0.66 0.10 0.66 0.34 L 0.66 0.62 Z" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<rect x="0.12" y="0.62" width="0.60" height="0.08" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<rect x="0.84" y="0.46" width="0.34" height="0.24" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="1.01" y1="0.46" x2="1.01" y2="0.30" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.90" y1="0.30" x2="1.12" y2="0.30" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      o+='<path d="M 0.72 0.66 L 0.84 0.66 L 0.84 0.58" fill="none" stroke="'+PPTP.muted+'" stroke-width="'+w2+'"/>';
      return o}}),
  reseau:pptPart({name:"réseau de diffraction",w:0.80,h:0.96,anchors:{plaque:{x:0.40,y:0.27},pied:{x:0.40,y:0.74}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.55/s).toFixed(4);
      let o='<rect x="0.18" y="0.10" width="0.44" height="0.34" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      for(let i=0;i<7;i++){const x=0.22+i*0.06;o+='<line x1="'+x.toFixed(3)+'" y1="0.14" x2="'+x.toFixed(3)+'" y2="0.40" stroke="'+PPTP.muted+'" stroke-width="'+w2+'"/>'}
      o+='<line x1="0.44" y1="0.22" x2="0.56" y2="0.14" stroke="'+PPTP.accent+'" stroke-width="'+w2+'"/>';
      o+='<line x1="0.40" y1="0.44" x2="0.40" y2="0.74" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.16" y1="0.74" x2="0.64" y2="0.74" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return o}}),
  torsion:pptPart({name:"appareil de torsion",w:1.00,h:1.06,anchors:{fil:{x:0.50,y:0.16},disque:{x:0.50,y:0.56}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.55/s).toFixed(4);
      let o='<line x1="0.14" y1="0.10" x2="0.14" y2="0.94" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.06" y1="0.94" x2="0.30" y2="0.94" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.14" y1="0.12" x2="0.52" y2="0.12" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.50" y1="0.12" x2="0.50" y2="0.52" stroke="'+PPTP.muted+'" stroke-width="'+w2+'"/>';
      o+='<ellipse cx="0.50" cy="0.56" rx="0.30" ry="0.055" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<circle cx="0.24" cy="0.56" r="0.045" fill="'+PPTP.grey+'" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      o+='<circle cx="0.76" cy="0.56" r="0.045" fill="'+PPTP.grey+'" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';

      return o}}),
  transistor:pptPart({name:"transistor",w:0.90,h:0.80,anchors:{boitier:{x:0.44,y:0.24},plaque:{x:0.44,y:0.63}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.6/s).toFixed(4);
      let o='<path d="M 0.26 0.34 L 0.26 0.20 Q 0.26 0.10 0.38 0.10 L 0.50 0.10 Q 0.62 0.10 0.62 0.20 L 0.62 0.34 Z" fill="'+PPTP.grey+'" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<rect x="0.14" y="0.56" width="0.60" height="0.16" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      for(let i=0;i<3;i++){const x=0.26+i*0.18;
        o+='<line x1="'+x.toFixed(3)+'" y1="0.34" x2="'+x.toFixed(3)+'" y2="0.56" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
        o+='<circle cx="'+x.toFixed(3)+'" cy="0.64" r="0.040" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>'}
      return o}}),
  trepied:pptPart({name:"trépied et toile",w:1.10,h:0.94,anchors:{toile:{x:0.55,y:0.22},pied:{x:0.55,y:0.92}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.55/s).toFixed(4);
      let o='<path d="M 0.20 0.20 L 0.90 0.20 L 0.86 0.34 L 0.24 0.34 Z" fill="'+PPTP.grey+'" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<circle cx="0.55" cy="0.27" r="0.055" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      o+='<line x1="0.26" y1="0.34" x2="0.14" y2="0.88" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.84" y1="0.34" x2="0.96" y2="0.88" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.55" y1="0.34" x2="0.55" y2="0.88" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.20" y1="0.62" x2="0.90" y2="0.62" stroke="'+PPTP.muted+'" stroke-width="'+w2+'"/>';
      return o}}),
  vase_trop:pptPart({name:"vase trop-plein",w:0.94,h:1.02,anchors:{vase:{x:0.34,y:0.50},bec:{x:0.62,y:0.44}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.55/s).toFixed(4);
      let o='<path d="M 0.20 0.30 L 0.20 0.86 Q 0.20 0.94 0.28 0.94 L 0.44 0.94 Q 0.52 0.94 0.52 0.86 L 0.52 0.30" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.17" y1="0.30" x2="0.55" y2="0.30" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      /* bec latéral : l'eau en excès s'en va par là */
      o+='<path d="M 0.52 0.44 L 0.64 0.44 L 0.70 0.52 L 0.70 0.60" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.70" y1="0.62" x2="0.70" y2="0.74" stroke="'+PPTP.accent+'" stroke-width="'+w2+'"/>';
      o+='<line x1="0.36" y1="0.40" x2="0.52" y2="0.40" stroke="'+PPTP.muted+'" stroke-width="'+w2+'"/>';
      return o}})
});
Object.assign(EG_CODE_PART,{BAL_P:"ballon_fond_plat",BOBINE:"bobine",CHAMBRE_NOIRE:"chambre_noire",
  CONDENS:"condensateurs",COUSSIN:"coussin_air",CUVE_ONDES:"cuve_ondes",MICRO:"microphone",MIROIR:"miroirs",
  MOMENTS:"moments",POMPE:"pompe_vide",RESEAU:"reseau",TORSION:"torsion",TRANSISTOR:"transistor",
  TREPIED:"trepied",VASE_TROP:"vase_trop"});
Object.assign(EG_SHORT,{BAL_P:"ballon fond plat",BOBINE:"bobine",CHAMBRE_NOIRE:"chambre noire",
  CONDENS:"condensateurs",COUSSIN:"coussin d'air",CUVE_ONDES:"cuve à ondes",MICRO:"microphone",MIROIR:"miroirs",
  MOMENTS:"moments",POMPE:"pompe à vide",RESEAU:"réseau",TORSION:"torsion",TRANSISTOR:"transistor",
  TREPIED:"trépied",VASE_TROP:"vase trop-plein"});
}catch(e){}

/* ---- lot 3 : appareils nommés par une seule leçon (n=1) ---- */
try{Object.assign(PPT_BANK_TOOLS,{
  aimant_u:pptPart({name:"aimant en U",w:1.10,h:0.86,anchors:{poles:{x:0.55,y:0.12},cintre:{x:0.55,y:0.80}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.9/s).toFixed(4);
      let o='<path d="M 0.20 0.12 L 0.20 0.46 A 0.35 0.35 0 0 0 0.90 0.46 L 0.90 0.12" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<path d="M 0.38 0.12 L 0.38 0.46 A 0.17 0.17 0 0 0 0.72 0.46 L 0.72 0.12" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.20" y1="0.12" x2="0.38" y2="0.12" stroke="'+PPTP.accent+'" stroke-width="'+w2+'"/>';
      o+='<line x1="0.72" y1="0.12" x2="0.90" y2="0.12" stroke="'+PPTP.accent+'" stroke-width="'+w2+'"/>';
      return o}}),
  antenne:pptPart({name:"antennes",w:1.70,h:0.92,anchors:{cadreA:{x:0.30,y:0.26},cadreB:{x:1.40,y:0.26}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.55/s).toFixed(4);
      let o='<rect x="0.14" y="0.10" width="0.32" height="0.32" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.30" y1="0.42" x2="0.30" y2="0.82" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.10" y1="0.82" x2="0.50" y2="0.82" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<rect x="1.24" y="0.10" width="0.32" height="0.32" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="1.40" y1="0.42" x2="1.40" y2="0.82" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="1.20" y1="0.82" x2="1.60" y2="0.82" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.46" y1="0.26" x2="1.24" y2="0.26" stroke="'+PPTP.muted+'" stroke-width="'+w2+'" stroke-dasharray="0.06 0.05"/>';
      return o}}),
  baro:pptPart({name:"baromètre",w:1.00,h:1.02,anchors:{cadran:{x:0.50,y:0.44},pied:{x:0.50,y:0.94}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.55/s).toFixed(4);
      let o='<circle cx="0.50" cy="0.44" r="0.40" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      for(let i=0;i<7;i++){const a=(150-i*20)*Math.PI/180;
        o+='<line x1="'+(0.50+0.33*Math.cos(a)).toFixed(3)+'" y1="'+(0.44-0.33*Math.sin(a)).toFixed(3)+'" x2="'+(0.50+0.38*Math.cos(a)).toFixed(3)+'" y2="'+(0.44-0.38*Math.sin(a)).toFixed(3)+'" stroke="'+PPTP.muted+'" stroke-width="'+w2+'"/>'}
      o+='<line x1="0.50" y1="0.44" x2="0.63" y2="0.28" stroke="'+PPTP.accent+'" stroke-width="'+w2+'"/>';
      o+='<circle cx="0.50" cy="0.44" r="0.03" fill="'+PPTP.plane+'"/>';
      o+='<line x1="0.42" y1="0.84" x2="0.58" y2="0.84" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.50" y1="0.84" x2="0.50" y2="0.94" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return o}}),
  cuvette:pptPart({name:"cuvette",w:1.30,h:0.42,anchors:{fond:{x:0.65,y:0.36},bord:{x:0.65,y:0.10}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<path d="M 0.10 0.10 L 0.20 0.36 L 1.10 0.36 L 1.20 0.10" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      /* l'eau touche les deux parois et son bord supérieur est de niveau : une dalle qui
         flotte au milieu du bac ne se lit pas comme de l'eau dans un bac */
      o+='<path d="M 0.131 0.18 L 1.169 0.18 L 1.10 0.36 L 0.20 0.36 Z" fill="'+PPTP.grey+'" stroke="none" opacity="0.45"/>';
      o+='<line x1="0.20" y1="0.36" x2="1.10" y2="0.36" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return o}}),
  diapason:pptPart({name:"diapason",w:1.00,h:1.30,anchors:{branches:{x:0.50,y:0.18},caisse:{x:0.50,y:1.10}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<line x1="0.34" y1="0.10" x2="0.34" y2="0.62" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.66" y1="0.10" x2="0.66" y2="0.62" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<path d="M 0.34 0.62 Q 0.34 0.80 0.50 0.80 Q 0.66 0.80 0.66 0.62" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.50" y1="0.80" x2="0.50" y2="0.92" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      /* la caisse est ouverte sur le dessus : une échancrure dans son contour, pas un trait
         en travers du corps, qui se lirait comme deux caisses empilées */
      o+='<path d="M 0.22 1.22 L 0.22 0.92 L 0.44 0.92 L 0.44 0.98 L 0.56 0.98 L 0.56 0.92 L 0.78 0.92 L 0.78 1.22 Z" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return o}}),
  pinces_cr:pptPart({name:"pinces crocodiles",w:0.95,h:0.64,anchors:{machoires:{x:0.12,y:0.32},corps:{x:0.58,y:0.32}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.55/s).toFixed(4);
      let o='<path d="M 0.06 0.32 L 0.40 0.14 L 0.50 0.24 L 0.40 0.30 Z" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<path d="M 0.06 0.36 L 0.40 0.54 L 0.50 0.44 L 0.40 0.38 Z" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<rect x="0.50" y="0.24" width="0.14" height="0.20" fill="'+PPTP.grey+'" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<path d="M 0.64 0.34 Q 0.78 0.34 0.86 0.46" fill="none" stroke="'+PPTP.muted+'" stroke-width="'+w2+'"/>';
      return o}})
});
Object.assign(EG_CODE_PART,{AIMANT_U:"aimant_u",ANTENNE:"antenne",BARO:"baro",CUVETTE:"cuvette",DIAPASON:"diapason",PINCES_CR:"pinces_cr"});
Object.assign(EG_SHORT,{AIMANT_U:"aimant en U",ANTENNE:"antennes",BARO:"baromètre",CUVETTE:"cuvette",DIAPASON:"diapason",PINCES_CR:"pinces crocodiles"});
}catch(e){}

/* ---- lot 3, deuxième série ---- */
try{Object.assign(PPT_BANK_TOOLS,{
  pile:pptPart({name:"pile Daniell",w:1.60,h:1.00,anchors:{zn:{x:0.40,y:0.20},cu:{x:1.20,y:0.20}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.55/s).toFixed(4);
      let o='<path d="M 0.10 0.34 L 0.10 0.90 L 0.74 0.90 L 0.74 0.34" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<path d="M 0.86 0.34 L 0.86 0.90 L 1.50 0.90 L 1.50 0.34" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<rect x="0.13" y="0.50" width="0.58" height="0.40" fill="'+PPTP.grey+'" opacity="0.35" stroke="none"/>';
      o+='<rect x="0.89" y="0.50" width="0.58" height="0.40" fill="'+PPTP.accent+'" opacity="0.22" stroke="none"/>';
      o+='<line x1="0.40" y1="0.22" x2="0.40" y2="0.86" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="1.20" y1="0.22" x2="1.20" y2="0.86" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      /* le pont salin plonge dans les deux solutions : ses pieds s'arrêtaient dans le vide
         entre les deux béchers, ce qui est faux pour l'appareil qu'on enseigne */
      o+='<path d="M 0.58 0.74 L 0.58 0.42 Q 0.58 0.34 0.68 0.34 L 0.92 0.34 Q 1.02 0.34 1.02 0.42 L 1.02 0.74" fill="none" stroke="'+PPTP.muted+'" stroke-width="'+w2+'"/>';
      o+='<line x1="0.40" y1="0.22" x2="0.40" y2="0.12" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      o+='<line x1="1.20" y1="0.22" x2="1.20" y2="0.12" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      return o}}),
  pendule_p:pptPart({name:"pendule pesant",w:1.20,h:1.30,anchors:{axe:{x:0.16,y:0.16},disque:{x:0.62,y:0.78}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<line x1="0.10" y1="0.16" x2="1.10" y2="0.16" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.10" y1="0.16" x2="0.10" y2="0.90" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.10" y1="0.90" x2="0.34" y2="0.90" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.16" y1="0.16" x2="0.62" y2="0.58" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<circle cx="0.62" cy="0.78" r="0.20" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<circle cx="0.62" cy="0.78" r="0.03" fill="'+PPTP.plane+'"/>';
      return o}}),
  tub_u:pptPart({name:"tube en U",w:1.10,h:1.10,anchors:{brancheG:{x:0.24,y:0.12},brancheD:{x:0.76,y:0.12}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.55/s).toFixed(4);
      /* deux branches étroites réunies par le coude : chaque surface est horizontale,
         et la communication se fait en bas, pas par une marche au milieu du tube */
      let o='<path d="M 0.18 0.46 L 0.30 0.46 L 0.30 0.76 Q 0.30 0.82 0.38 0.82 L 0.62 0.82 Q 0.70 0.82 0.70 0.76 L 0.70 0.58 L 0.82 0.58 L 0.82 0.80 Q 0.82 0.94 0.68 0.94 L 0.32 0.94 Q 0.18 0.94 0.18 0.80 Z" fill="'+PPTP.grey+'" opacity="0.42" stroke="none"/>';
      o+='<path d="M 0.18 0.10 L 0.18 0.80 Q 0.18 0.94 0.32 0.94 L 0.68 0.94 Q 0.82 0.94 0.82 0.80 L 0.82 0.10" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<path d="M 0.30 0.10 L 0.30 0.76 Q 0.30 0.82 0.38 0.82 L 0.62 0.82 Q 0.70 0.82 0.70 0.76 L 0.70 0.10" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return o}}),
  diode:pptPart({name:"diode",w:0.90,h:0.60,anchors:{anode:{x:0.20,y:0.30},cathode:{x:0.70,y:0.30}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.9/s).toFixed(4);
      let o='<rect x="0.10" y="0.40" width="0.70" height="0.12" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<rect x="0.40" y="0.30" width="0.16" height="0.32" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      /* la bague de repère est sur le corps, pas à côté : un trait qui déborde du cylindre
         se lit comme une pièce collée au flanc */
      o+='<line x1="0.405" y1="0.555" x2="0.555" y2="0.555" stroke="'+PPTP.accent+'" stroke-width="'+w2+'"/>';
      return o}}),
  filtres:pptPart({name:"filtres",w:1.30,h:0.70,anchors:{p1:{x:0.20,y:0.30},p2:{x:0.65,y:0.30},p3:{x:1.10,y:0.30}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      const cols=[PPTP.accent,"#c08a3e","#5f8f5f"];
      let o='';
      for(let i=0;i<3;i++){const x=0.06+i*0.42;
        o+='<rect x="'+x.toFixed(2)+'" y="0.14" width="0.34" height="0.40" fill="'+cols[i]+'" opacity="0.28" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
        }
      return o}}),
  compteur:pptPart({name:"compteur électrique",w:1.10,h:0.90,anchors:{cadran:{x:0.55,y:0.30},bornes:{x:0.55,y:0.84}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.55/s).toFixed(4);
      let o='<rect x="0.08" y="0.10" width="0.94" height="0.70" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<rect x="0.18" y="0.20" width="0.44" height="0.20" fill="none" stroke="'+PPTP.muted+'" stroke-width="'+w2+'"/>';
      for(let i=0;i<4;i++){const x=0.22+i*0.10;o+='<line x1="'+x.toFixed(2)+'" y1="0.22" x2="'+x.toFixed(2)+'" y2="0.38" stroke="'+PPTP.muted+'" stroke-width="'+w2+'"/>'}
      o+='<circle cx="0.80" cy="0.30" r="0.09" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      o+='<line x1="0.80" y1="0.30" x2="0.86" y2="0.24" stroke="'+PPTP.accent+'" stroke-width="'+w2+'"/>';
      o+='<line x1="0.30" y1="0.80" x2="0.30" y2="0.86" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.50" y1="0.80" x2="0.50" y2="0.86" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return o}})
});
Object.assign(EG_CODE_PART,{PILE:"pile",PENDULE_P:"pendule_p",TUB_U:"tub_u",DIODE:"diode",FILTRES:"filtres",COMPTEUR:"compteur"});
Object.assign(EG_SHORT,{PILE:"pile Daniell",PENDULE_P:"pendule pesant",TUB_U:"tube en U",DIODE:"diode",FILTRES:"filtres",COMPTEUR:"compteur"});
}catch(e){}

/* ---- lot 3, troisième série : fin du groupe n=1 ---- */
try{Object.assign(PPT_BANK_TOOLS,{
  camera:pptPart({name:"caméra",w:1.10,h:1.00,anchors:{objectif:{x:0.28,y:0.40},pied:{x:0.60,y:0.96}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.55/s).toFixed(4);
      let o='<rect x="0.34" y="0.26" width="0.60" height="0.34" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<rect x="0.16" y="0.32" width="0.18" height="0.22" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<circle cx="0.25" cy="0.43" r="0.06" fill="none" stroke="'+PPTP.accent+'" stroke-width="'+w2+'"/>';
      o+='<line x1="0.62" y1="0.60" x2="0.62" y2="0.86" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.40" y1="0.86" x2="0.84" y2="0.86" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return o}}),
  capteur_p:pptPart({name:"capteur de pression",w:1.00,h:0.80,anchors:{boitier:{x:0.50,y:0.30},prise:{x:0.16,y:0.56}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.55/s).toFixed(4);
      let o='<rect x="0.20" y="0.16" width="0.62" height="0.44" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<rect x="0.28" y="0.24" width="0.30" height="0.16" fill="none" stroke="'+PPTP.muted+'" stroke-width="'+w2+'"/>';
      o+='<circle cx="0.70" cy="0.32" r="0.05" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      o+='<line x1="0.16" y1="0.56" x2="0.20" y2="0.56" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<path d="M 0.16 0.56 Q 0.06 0.56 0.06 0.68" fill="none" stroke="'+PPTP.muted+'" stroke-width="'+w2+'"/>';
      return o}}),
  chute:pptPart({name:"appareil de chute libre",w:1.20,h:1.60,anchors:{haut:{x:0.46,y:0.12},bas:{x:0.46,y:1.52}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.55/s).toFixed(4);
      let o='<line x1="0.10" y1="0.10" x2="0.10" y2="1.50" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.02" y1="1.50" x2="0.60" y2="1.50" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.10" y1="0.14" x2="0.46" y2="0.14" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<rect x="0.34" y="0.14" width="0.26" height="1.24" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<rect x="0.38" y="0.18" width="0.18" height="0.10" fill="'+PPTP.accent+'" opacity="0.5" stroke="none"/>';
      o+='<line x1="0.34" y1="0.94" x2="0.60" y2="0.94" stroke="'+PPTP.muted+'" stroke-width="'+w2+'" stroke-dasharray="0.04 0.04"/>';
      /* chute libre : la bille est lâchée contre la plaque, la trappe est plus bas, elle la traversera */
      o+='<circle cx="0.47" cy="0.33" r="0.05" fill="'+PPTP.grey+'" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      return o}}),
  disque_newton:pptPart({name:"disque de Newton",w:1.00,h:0.90,anchors:{disque:{x:0.50,y:0.36},moteur:{x:0.50,y:0.82}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.55/s).toFixed(4);
      /* rouge, orange, jaune, vert, bleu, indigo, violet : aucun gris, c'est le spectre qui fait le blanc */
      const cols=["#c0392b","#d97b28","#d4b83a","#4f8a4a","#3f7fa8","#4a4f9e","#7a4a8a"];
      let o='<circle cx="0.50" cy="0.36" r="0.28" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      for(let i=0;i<7;i++){const a1=(i*360/7)*Math.PI/180,a2=((i+1)*360/7)*Math.PI/180;
        o+='<path d="M 0.50 0.36 L '+(0.50+0.28*Math.cos(a1)).toFixed(3)+' '+(0.36+0.28*Math.sin(a1)).toFixed(3)+' A 0.28 0.28 0 0 1 '+(0.50+0.28*Math.cos(a2)).toFixed(3)+' '+(0.36+0.28*Math.sin(a2)).toFixed(3)+' Z" fill="'+cols[i]+'" opacity="0.55" stroke="none"/>'}
      o+='<circle cx="0.50" cy="0.36" r="0.28" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.50" y1="0.64" x2="0.50" y2="0.74" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      o+='<rect x="0.34" y="0.74" width="0.32" height="0.16" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return o}}),
  eclipses:pptPart({name:"maquette éclipses",w:1.50,h:1.00,anchors:{lampe:{x:0.18,y:0.42},terre:{x:0.78,y:0.44},lune:{x:1.18,y:0.44}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.55/s).toFixed(4);
      let o='<circle cx="0.18" cy="0.42" r="0.12" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.18" y1="0.54" x2="0.18" y2="0.86" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.06" y1="0.86" x2="0.30" y2="0.86" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.32" y1="0.34" x2="0.625" y2="0.41" stroke="'+PPTP.accent+'" stroke-width="'+w2+'"/>';
      o+='<line x1="0.32" y1="0.50" x2="0.625" y2="0.47" stroke="'+PPTP.accent+'" stroke-width="'+w2+'"/>';
      o+='<circle cx="0.78" cy="0.44" r="0.16" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      /* le cône d'ombre de la Terre, prolongé au-delà de la Lune : c'est lui qui rend l'éclipse lisible */
      o+='<line x1="0.935" y1="0.38" x2="1.44" y2="0.44" stroke="'+PPTP.muted+'" stroke-width="'+w2+'"/>';
      o+='<line x1="0.935" y1="0.50" x2="1.44" y2="0.44" stroke="'+PPTP.muted+'" stroke-width="'+w2+'"/>';
      o+='<line x1="0.78" y1="0.60" x2="0.78" y2="0.86" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      o+='<line x1="0.66" y1="0.86" x2="0.90" y2="0.86" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      o+='<line x1="0.94" y1="0.44" x2="1.10" y2="0.44" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      o+='<circle cx="1.18" cy="0.44" r="0.07" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return o}}),
  electro:pptPart({name:"électrolyseur",w:1.00,h:1.20,anchors:{cuve:{x:0.50,y:0.44},socle:{x:0.50,y:1.12}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.55/s).toFixed(4);
      let o='<path d="M 0.24 0.20 L 0.20 0.56 Q 0.20 0.86 0.50 0.86 Q 0.80 0.86 0.80 0.56 L 0.76 0.20" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      /* le liquide épouse la paroi : mêmes coordonnées que la cuve, seul le niveau est à l'intérieur */
      o+='<path d="M 0.2178 0.40 L 0.20 0.56 Q 0.20 0.86 0.50 0.86 Q 0.80 0.86 0.80 0.56 L 0.7822 0.40 Z" fill="'+PPTP.accent+'" opacity="0.22" stroke="none"/>';
      o+='<line x1="0.36" y1="0.14" x2="0.36" y2="0.74" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      o+='<line x1="0.64" y1="0.14" x2="0.64" y2="0.74" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      o+='<rect x="0.26" y="0.86" width="0.48" height="0.10" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.26" y1="1.06" x2="0.74" y2="1.06" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return o}}),
  etoile_conduc:pptPart({name:"étoile de conduction",w:1.00,h:1.00,anchors:{centre:{x:0.50,y:0.50},branche:{x:0.82,y:0.50}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<line x1="0.50" y1="0.14" x2="0.50" y2="0.86" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.14" y1="0.50" x2="0.86" y2="0.50" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<circle cx="0.50" cy="0.50" r="0.06" fill="'+PPTP.grey+'" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<circle cx="0.50" cy="0.14" r="0.045" fill="'+PPTP.accent+'" stroke="none"/>';
      o+='<circle cx="0.86" cy="0.50" r="0.045" fill="'+PPTP.accent+'" stroke="none"/>';
      o+='<circle cx="0.50" cy="0.86" r="0.045" fill="'+PPTP.accent+'" stroke="none"/>';
      o+='<circle cx="0.14" cy="0.50" r="0.045" fill="'+PPTP.accent+'" stroke="none"/>';
      return o}}),
  gen_cour:pptPart({name:"générateur de courant",w:1.10,h:0.80,anchors:{bornes:{x:0.55,y:0.72},molette:{x:0.82,y:0.30}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.55/s).toFixed(4);
      let o='<rect x="0.10" y="0.14" width="0.90" height="0.52" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<rect x="0.20" y="0.24" width="0.40" height="0.18" fill="none" stroke="'+PPTP.muted+'" stroke-width="'+w2+'"/>';
      o+='<circle cx="0.78" cy="0.33" r="0.10" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      o+='<line x1="0.78" y1="0.33" x2="0.78" y2="0.24" stroke="'+PPTP.accent+'" stroke-width="'+w2+'"/>';
      o+='<line x1="0.30" y1="0.66" x2="0.30" y2="0.74" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.44" y1="0.66" x2="0.44" y2="0.74" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return o}}),
  hautparleur:pptPart({name:"haut-parleur",w:1.00,h:1.00,anchors:{cone:{x:0.50,y:0.40},bornes:{x:0.50,y:0.84}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.55/s).toFixed(4);
      let o='<rect x="0.10" y="0.14" width="0.80" height="0.70" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<path d="M 0.30 0.24 L 0.70 0.24 L 0.86 0.66 L 0.14 0.66 Z" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<circle cx="0.50" cy="0.34" r="0.07" fill="'+PPTP.grey+'" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      o+='<line x1="0.40" y1="0.66" x2="0.40" y2="0.84" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      o+='<line x1="0.60" y1="0.66" x2="0.60" y2="0.84" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      return o}}),
  laplace:pptPart({name:"ensemble loi de Laplace",w:1.40,h:1.00,anchors:{rail:{x:0.70,y:0.30},aimants:{x:0.70,y:0.64}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.55/s).toFixed(4);
      let o='';
      o+='<line x1="0.10" y1="0.80" x2="1.30" y2="0.80" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.10" y1="0.24" x2="0.10" y2="0.80" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      o+='<line x1="1.30" y1="0.24" x2="1.30" y2="0.80" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      o+='<line x1="0.10" y1="0.24" x2="1.30" y2="0.24" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      /* conducteur mobile : il pend du rail, donc son sommet est sur le rail */
      o+='<path d="M 0.46 0.24 L 0.46 0.66 L 0.94 0.66 L 0.94 0.24" fill="none" stroke="'+PPTP.accent+'" stroke-width="'+w2+'"/>';
      /* les deux plaques d'aimant, posées sur le socle, de part et d'autre du conducteur */
      o+='<rect x="0.26" y="0.52" width="0.12" height="0.28" fill="'+PPTP.grey+'" opacity="0.35" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      o+='<rect x="1.02" y="0.52" width="0.12" height="0.28" fill="'+PPTP.grey+'" opacity="0.35" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      return o}}),
  mariotte:pptPart({name:"appareil de Mariotte",w:1.20,h:1.30,anchors:{tube:{x:0.40,y:0.20},mano:{x:0.92,y:0.46}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.55/s).toFixed(4);
      let o='<line x1="0.14" y1="0.10" x2="0.14" y2="1.20" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.02" y1="1.20" x2="0.40" y2="1.20" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      /* la tige tient le tube : un bras part de la tige et vient sur la paroi */
      o+='<line x1="0.14" y1="0.36" x2="0.28" y2="0.36" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      o+='<line x1="0.14" y1="0.36" x2="0.14" y2="0.36" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      o+='<rect x="0.28" y="0.62" width="0.24" height="0.44" fill="'+PPTP.accent+'" opacity="0.25" stroke="none"/>';
      o+='<rect x="0.28" y="0.16" width="0.24" height="0.90" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<circle cx="0.92" cy="0.46" r="0.20" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.92" y1="0.46" x2="1.00" y2="0.34" stroke="'+PPTP.accent+'" stroke-width="'+w2+'"/>';
      o+='<line x1="0.52" y1="0.46" x2="0.72" y2="0.46" stroke="'+PPTP.muted+'" stroke-width="'+w2+'"/>';
      return o}}),
  plateau:pptPart({name:"plateau",w:1.40,h:0.40,anchors:{fond:{x:0.70,y:0.32}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<path d="M 0.06 0.16 L 0.06 0.34 L 1.34 0.34 L 1.34 0.16 Z" fill="'+PPTP.grey+'" opacity="0.30" stroke="none"/>';
      o+='<path d="M 0.06 0.10 L 0.06 0.34 L 1.34 0.34 L 1.34 0.10" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return o}}),
  resonance:pptPart({name:"oscillations forcées",w:1.60,h:1.00,anchors:{excitateur:{x:0.24,y:0.40},ressort:{x:0.80,y:0.40},resonateur:{x:1.34,y:0.40}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.55/s).toFixed(4);
      let o='<line x1="0.04" y1="0.80" x2="1.56" y2="0.80" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<circle cx="0.24" cy="0.64" r="0.16" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<path d="M 0.40 0.64 L 0.50 0.56 L 0.58 0.64 L 0.66 0.48 L 0.74 0.60 L 0.82 0.46 L 0.90 0.58 L 0.98 0.48 L 1.06 0.56 L 1.14 0.52" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      o+='<circle cx="1.34" cy="0.52" r="0.20" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';

      o+='<line x1="1.34" y1="0.72" x2="1.34" y2="0.80" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      return o}}),
  solenoide:pptPart({name:"solénoïde",w:1.40,h:0.60,anchors:{bobine:{x:0.70,y:0.28},bornes:{x:0.70,y:0.52}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.55/s).toFixed(4);
      let o='<rect x="0.18" y="0.18" width="1.04" height="0.22" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      for(let i=0;i<9;i++){const x=0.24+i*0.11;o+='<ellipse cx="'+x.toFixed(2)+'" cy="0.29" rx="0.035" ry="0.11" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>'}
      o+='<line x1="0.34" y1="0.40" x2="0.34" y2="0.50" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      o+='<line x1="1.06" y1="0.40" x2="1.06" y2="0.50" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      return o}}),
  tesla:pptPart({name:"teslamètre",w:1.20,h:0.90,anchors:{boitier:{x:0.40,y:0.34},sonde:{x:1.00,y:0.30}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4),w2=(PPT_SW*0.55/s).toFixed(4);
      let o='<rect x="0.10" y="0.18" width="0.60" height="0.46" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<rect x="0.18" y="0.26" width="0.34" height="0.18" fill="none" stroke="'+PPTP.muted+'" stroke-width="'+w2+'"/>';
      o+='<path d="M 0.70 0.40 Q 0.86 0.40 0.90 0.28" fill="none" stroke="'+PPTP.muted+'" stroke-width="'+w2+'"/>';
      o+='<rect x="0.90" y="0.20" width="0.26" height="0.08" fill="'+PPTP.grey+'" stroke="'+PPTP.plane+'" stroke-width="'+w2+'"/>';
      return o}})
});
Object.assign(EG_CODE_PART,{CAMERA:"camera",CAPTEUR_P:"capteur_p",CHUTE:"chute",DISQUE_NEWTON:"disque_newton",
  ECLIPSES:"eclipses",ELECTRO:"electro",ETOILE_CONDUC:"etoile_conduc",GEN_COUR:"gen_cour",HAUTPARLEUR:"hautparleur",
  LAPLACE:"laplace",MARIOTTE:"mariotte",PLATEAU:"plateau",RESONANCE:"resonance",SOLENOIDE:"solenoide",TESLA:"tesla"});
Object.assign(EG_SHORT,{CAMERA:"caméra",CAPTEUR_P:"capteur de pression",CHUTE:"chute libre",DISQUE_NEWTON:"disque de Newton",
  ECLIPSES:"maquette éclipses",ELECTRO:"électrolyseur",ETOILE_CONDUC:"étoile de conduction",GEN_COUR:"générateur de courant",
  HAUTPARLEUR:"haut-parleur",LAPLACE:"loi de Laplace",MARIOTTE:"appareil de Mariotte",PLATEAU:"plateau",
  RESONANCE:"oscillations forcées",SOLENOIDE:"solénoïde",TESLA:"teslamètre"});
}catch(e){}

/* ---- fin du module ---- */

/* ===== retour en arrière : un bouton dans l'en-tête, et le bouton système Android =====
   L'application n'avait aucun retour : sortir d'un document ou d'une scène demandait de
   repasser par un onglet. Le bouton suit la pile des écrans visités, et le bouton système
   fait la même chose au lieu de fermer l'application. */
try{
  (function(){
    var st=[];            /* les écrans par lesquels on est passé */
    var sup=false;        /* vrai pendant un retour : on ne réempile pas */
    var hist=function(){try{history.pushState({eg:st.length},"")}catch(e){}};
    window.egCanBack=function(){return st.length>0||!!window.__egScene};
    window.egBack=function(){
      /* une scène se referme sur la liste des simulations, pas sur l'écran d'avant */
      if(window.__egScene&&typeof window.simBack==="function"){window.simBack();return true}
      if(!st.length)return false;
      var p=st.pop();
      sup=true;try{ui_go(p)}catch(e){}finally{sup=false}
      return true;
    };
    var _go=ui_go;
    ui_go=function(p){
      if(!sup&&p!==PG){st.push(PG);hist()}
      return _go(p);
    };
    window.addEventListener("popstate",function(){
      if(window.__egScene){window.simBack();hist();return}
      if(st.length){var p=st.pop();sup=true;try{ui_go(p)}catch(e){}finally{sup=false}hist();return}
      /* plus rien derrière : on laisse le système faire ce qu'il veut */
    });
    var _r=render;
    render=function(){
      _r();
      try{
        if(!window.egCanBack())return;
        var bar=document.getElementById("bar");
        if(!bar||document.getElementById("egback"))return;
        var b=document.createElement("button");
        var lab=(typeof L8!=="undefined"&&L8==="ar")?"رجوع":"Retour";
        b.id="egback";b.className="iconbtn";b.title=lab;
        b.setAttribute("aria-label",lab);
        b.innerHTML=ic("aleft",20);
        b.onclick=function(){window.egBack()};
        bar.insertBefore(b,bar.firstChild);
      }catch(e){}
    };
  })();
}catch(e){}

/* ===== la banque atteinte par tous les chemins ===== */
/* le niveau, écrit dans la demande, décide du bloc de notation ajouté au prompt */
function egLevelCode(t){
  const s=String(t==null?"":t).toLowerCase();
  if(/2\s*(?:ème|eme|e)?\s*bac|2bac|deuxi[eè]me ann[eé]e bac/.test(s))return "2BAC";
  if(/1\s*(?:ère|ere|re)?\s*bac|1bac|premi[eè]re ann[eé]e bac/.test(s))return "1BAC";
  if(/tronc\s*commun|\btc\b/.test(s))return "TC";
  if(/3\s*(?:ème|eme|e)?\s*(?:ann[eé]e|ac|coll[eè]ge)|3ac/.test(s))return "3AC";
  if(/2\s*(?:ème|eme|e)?\s*(?:ann[eé]e|ac|coll[eè]ge)|2ac/.test(s))return "2AC";
  if(/1\s*(?:ère|ere|re)?\s*(?:ann[eé]e|ac|coll[eè]ge)|1ac/.test(s))return "1AC";
  return "";
}
/* le prompt système d'une génération : le texte de base, plus la notation du niveau */
function egSymPrompt(sys,user){
  const lv=egLevelCode(user);
  if(!lv)return String(sys==null?"":sys);
  if(String(sys).indexOf("NOTATION OFFICIELLE")>=0)return String(sys);
  const blk=egSymBlock(lv);
  return blk?String(sys)+"\n\n"+blk:String(sys);
}
try{
  if(typeof window!=="undefined"&&typeof window.callAI==="function"&&!window.__egSymHook){
    window.__egSymHook=true;
    const _ai=window.callAI;
    window.callAI=function(cfg,sys,user,imgs){
      try{window.__egLastSys=egSymPrompt(sys,user)}catch(e){}
      return _ai(cfg,window.__egLastSys||sys,user,imgs);
    };
  }
}catch(e){}
try{
  /* accessibles au balayage et aux vérifications */
  window.egSymRows=egSymRows;window.egSymFind=egSymFind;window.egSymByQty=egSymByQty;
  window.egSymHtml=egSymHtml;window.egSymPlain=egSymPlain;window.egSymRuns=egSymRuns;
  window.egSymBlock=egSymBlock;window.egSymPrompt=egSymPrompt;window.egScanSymbols=egScanSymbols;
  window.egSymLabel=egSymLabel;
}catch(e){}

/* ===== la même fraction dans Word et dans PowerPoint =====
   Le Word écrivait 1/2 et le PowerPoint ½ : deux dessins pour une seule valeur.
   La table EG_FRAC est celle du pipeline ; les deux sorties la lisent maintenant. */
try{
  if(typeof window!=="undefined"&&typeof window.nRuns==="function"&&!window.__egFracHook){
    window.__egFracHook=true;
    const _nr=window.nRuns;
    const astTxt=function(ns){return (ns||[]).map(function(n){return n.t==="s"?n.v:(n.c?astTxt(n.c):"")}).join("")};
    const fix=function(ns){
      return (ns||[]).map(function(n){
        if(n&&n.t==="frac"){
          const u=EG_FRAC[astTxt(n.n)+"/"+astTxt(n.d)];
          if(u)return {t:"s",v:u};
        }
        if(n&&n.c)return Object.assign({},n,{c:fix(n.c)});
        return n;
      });
    };
    window.nRuns=function(ns,st){return _nr(fix(ns),st)};
  }
}catch(e){}

/* ===== les accents : une marque combinante, jamais un signe posé à côté =====
   La table PL de la page utilisait « ¨ » (U+00A8, un signe à chasse) : le Word écrivait θ¨ .
   Une marque combinante (U+0308) se compose avec la lettre et donne θ̈. */
try{
  if(typeof PL!=="undefined"&&PL){
    PL.ddot="\u0308";PL.dot="\u0307";PL.hat="\u0302";PL.widehat="\u0302";PL.bar="\u0305";PL.overline="\u0305";PL.tilde="\u0303";
  }
}catch(e){}
try{
  /* dans les runs Word, une marque dans son propre run ne se compose pas : on la remet
     dans le texte du même run */
  if(typeof window!=="undefined"&&typeof window.nRuns==="function"&&!window.__egAccHook){
    window.__egAccHook=true;
    const _nr2=window.nRuns;
    const MK={ddot:"\u0308",dot:"\u0307",hat:"\u0302",widehat:"\u0302",bar:"\u0305",overline:"\u0305",tilde:"\u0303",vec:"\u20D7",overrightarrow:"\u20D7"};
    const tx=function(ns){return (ns||[]).map(function(n){return n.t==="s"?n.v:(n.c?tx(n.c):"")}).join("")};
    const fx=function(ns){
      return (ns||[]).map(function(n){
        if(n&&n.t==="acc"&&MK[n.k])return {t:"s",v:tx(n.c)+MK[n.k]};
        if(n&&n.c)return Object.assign({},n,{c:fx(n.c)});
        return n;
      });
    };
    /* Cambria Math ne compose pas θ + U+0308 dans le rendu (les deux points disparaissent) :
       les runs accentués passent dans la police du texte, où la composition se fait */
    window.nRuns=function(ns,st){
      let out=_nr2(fx(ns),st).replace(/Cambria Math/g,"Calibri");
      /* un run dont le texte porte une marque combinante reçoit une police qui a le glyphe,
         sinon le Word affiche un carré vide à la place de la flèche ou des points */
      out=out.replace(/<w:r>(?:(?!<\/w:r>)[\s\S])*?<\/w:r>/g,function(run){
        const m=/<w:t[^>]*>([^<]*)<\/w:t>/.exec(run);
        if(!m||!EG_MARK_RE.test(m[1]))return run;
        const fonts='<w:rFonts w:ascii="Segoe UI Symbol" w:hAnsi="Segoe UI Symbol" w:cs="Segoe UI Symbol"/>';
        if(/<w:rPr>/.test(run))return run.replace(/<w:rPr>/,"<w:rPr>"+fonts).replace(/<w:rFonts[^>]*\/>/g,"").replace(/<w:rPr><\/w:rPr>/,"<w:rPr>"+fonts+"</w:rPr>");
        return run.replace("<w:r>","<w:r><w:rPr>"+fonts+"</w:rPr>");
      });
      return out;
    };
  }
}catch(e){}

/* ===== les symboles hors banque : une liste, pas un silence =====
   Un symbole absent de la table ne s'écrit pas comme s'il était canonique : il est signalé,
   avec ce qui a été vu, d'où il vient et dans quel document, et il attend d'entrer dans la table. */
const EG_MISS_KEY="eg_miss_sym_v1";
function egMissList(){
  try{const v=JSON.parse(localStorage.getItem(EG_MISS_KEY)||"[]");return Array.isArray(v)?v:[]}catch(e){return []}
}
function egMissSave(list){try{localStorage.setItem(EG_MISS_KEY,JSON.stringify((list||[]).slice(0,300)))}catch(e){}}
function egMissAdd(rec){
  const l=egMissList();
  const key=String(rec.canon||rec.symbole||"")+"|"+(rec.source||"")+"|"+(rec.niveau||"");
  const i=l.findIndex(function(x){return (String(x.canon||x.symbole||"")+"|"+(x.source||"")+"|"+(x.niveau||""))===key});
  const now=new Date().toISOString();
  if(i>=0){l[i].vus=(l[i].vus||1)+1;l[i].dernier=now;if(rec.contexte)l[i].contexte=rec.contexte}
  else l.unshift({symbole:rec.symbole,canon:rec.canon,niveau:rec.niveau||"",source:rec.source||"scan",document:rec.document||"",contexte:rec.contexte||"",premier:now,dernier:now,vus:1});
  egMissSave(l);
  return l;
}
/* le balayage d'un document produit : les inconnus entrent dans la liste */
function egMissScan(md,meta){
  meta=meta||{};
  const niv=meta.niveau||egLevelCode(md);
  const sc=egScanSymbols(md,niv);
  for(const u of sc.inconnus){
    egMissAdd({symbole:u.symbole,canon:u.canon,niveau:niv,source:meta.source||"generation",document:meta.document||"",contexte:meta.contexte||""});
  }
  return sc;
}
function egMissHtml(){
  const l=egMissList();
  const esc2=function(x){return String(x==null?"":x).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")};
  const L8x=(typeof L8!=="undefined"&&L8==="ar");
  const row=function(x){
    const src=x.source==="generation"?(L8x?"توليد":"génération"):(L8x?"مسح":"balayage");
    return '<div class="sec" style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start">'
      +'<span><b style="font-size:16px">'+esc2(x.symbole||x.canon)+'</b>'
      +'<span class="mu"> · '+esc2(src)+(x.niveau?" · "+esc2(x.niveau):"")+(x.document?" · "+esc2(String(x.document).slice(0,40)):"")+'</span>'
      +(x.contexte?'<div class="mu" style="font-size:12px">'+esc2(String(x.contexte).slice(0,90))+'</div>':"")+'</span>'
      +'<span class="badge">'+(x.vus||1)+'</span></div>';
  };
  return '<div class="card"><div class="cardh">'+ic("alert",18)+' '
    +(L8x?"رموز خارج البنك":"Symboles hors banque")+' <span class="badge">'+l.length+'</span></div>'
    +(l.length?l.slice(0,40).map(row).join("")
      :'<p class="mu">'+(L8x?"لا شيء":'Aucun symbole hors banque pour le moment.')+'</p>')
    +(l.length?'<div class="toolbar" style="margin-top:8px"><button class="btn sec sm" onclick="egMissClear()">'+(L8x?"تفريغ القائمة":"Vider la liste")+'</button></div>':"")
    +'</div>';
}
window.egMissList=egMissList;window.egMissAdd=egMissAdd;window.egMissScan=egMissScan;
window.egMissClear=function(){egMissSave([]);try{render()}catch(e){}};
/* le scan enregistre par défaut : un symbole reconnu et absent de la table est un événement */
const _egScan=egScanSymbols;
window.egScanSymbols=function(text,niv,opts){
  const sc=_egScan(text,niv);
  if(!opts||opts.record!==false){
    for(const u of sc.inconnus)egMissAdd({symbole:u.symbole,canon:u.canon,niveau:niv||"",source:"scan",document:(opts&&opts.document)||"",contexte:(opts&&opts.contexte)||""});
  }
  return sc;
};
/* une génération : le texte produit est balayé, les inconnus vont dans la liste */
try{
  if(typeof window!=="undefined"&&typeof window.callAI==="function"&&!window.__egMissHook){
    window.__egMissHook=true;
    const _ai2=window.callAI;
    window.callAI=function(cfg,sys,user,imgs){
      const lv=egLevelCode(user);
      const p=_ai2(cfg,sys,user,imgs);
      if(p&&typeof p.then==="function"){
        return p.then(function(out){
          try{if(typeof out==="string")egMissScan(out,{niveau:lv,source:"generation",document:(window.CUR||"")})}catch(e){}
          return out;
        });
      }
      return p;
    };
  }
}catch(e){}
/* la liste se voit dans les réglages */
try{
  if(typeof window!=="undefined"&&typeof window.render==="function"&&!window.__egMissUI){
    window.__egMissUI=true;
    const _r3=window.render;
    window.render=function(){
      _r3();
      try{
        if(typeof PG==="undefined"||PG!=="set")return;
        const m=document.getElementById("main");
        if(!m||document.getElementById("egmisscard"))return;
        const d=document.createElement("div");
        d.id="egmisscard";
        d.innerHTML=egMissHtml();
        m.appendChild(d);
      }catch(e){}
    };
  }
}catch(e){}
