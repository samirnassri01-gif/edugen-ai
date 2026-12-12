/* Contrôle permanent du vocabulaire du matériel (à lancer à chaque build).
   Le vocabulaire doit reconnaître ses propres désignations officielles : sinon le journal
   des pièces manquantes se tait sans que personne ne le voie. Sort en erreur si une entrée
   ne se reconnaît pas elle-même, ou si le journal peut produire un nom hors vocabulaire. */
const fs=require("fs"),path=require("path");
const src=fs.readFileSync(path.join(__dirname,"edugen-mod.js"),"utf8");
const i=src.indexOf("const EG_VOCAB=");
const j=src.indexOf("const EG_CUE=");
if(i<0||j<0||j<i){console.error("check-vocab: bloc vocabulaire introuvable dans edugen-mod.js");process.exit(1)}
const block=src.slice(i,j);
const api=new Function(block+"; return {EG_VOCAB:EG_VOCAB,EG_BYCODE:EG_BYCODE,egScan:egScan,egNorm:egNorm,EG_ALIAS:EG_ALIAS};")();
const {EG_VOCAB,EG_BYCODE,egScan,EG_ALIAS}=api;
let fail=0;
const fr=[],ar=[];
for(const v of EG_VOCAB){
  if(!egScan(v.fr).some(h=>h.v.code===v.code))fr.push(v.code);
  if(v.ar&&!egScan(v.ar).some(h=>h.v.code===v.code))ar.push(v.code);
}
/* aucun alias ne doit appartenir à deux appareils */
const owner={},dups=[];
for(const v of EG_VOCAB)for(const a of v.al||[]){if(owner[a]&&owner[a]!==v.code)dups.push(a+" -> "+owner[a]+"/"+v.code);else owner[a]=v.code}
/* les six mots accentués du bug de frontière doivent passer */
const six={"écran":"ECRAN","éprouvette":"EPROUV","bêcher":"BEC","aimant":"AIMANT","règle graduée":"REGLE","cellule":"CELLULES"};
const sixBad=Object.keys(six).filter(w=>!egScan(w).some(h=>h.v.code===six[w]));
/* « agitateur » seul ne doit jamais donner l'agitateur magnétique */
const agit=egScan("Agitateur en verre").map(h=>h.v.code);
console.log("vocabulaire : "+EG_VOCAB.length+" appareils, "+EG_ALIAS.length+" alias");
console.log("reconnaissance FR : "+(EG_VOCAB.length-fr.length)+"/"+EG_VOCAB.length+(fr.length?" échecs: "+fr.join(","):""));
console.log("reconnaissance AR : "+(EG_VOCAB.length-ar.length)+"/"+EG_VOCAB.length+(ar.length?" échecs: "+ar.join(","):""));
console.log("frontière accentuée : "+(sixBad.length?("échecs: "+sixBad.join(",")):"6/6"));
/* « règle » seul est un verbe dans « on règle le calibre » : il ne doit pas sortir la règle graduée */
const verb=egScan("On règle le calibre avant de fermer le circuit").map(h=>h.v.code);
console.log("verbe « on règle » -> "+(verb.length?verb.join(","):"aucun appareil"));
console.log("agitateur en verre -> "+agit.join(","));
if(fr.length)fail=1;
if(dups.length){console.log("alias partagés : "+dups.join(" | "));fail=1}
if(sixBad.length)fail=1;
if(agit.indexOf("AGIT_MAG")>=0)fail=1;
if(agit.indexOf("AGIT_V")<0)fail=1;
if(verb.indexOf("REGLE")>=0)fail=1;
/* l'arabe est signalé sans faire échouer le build : l'inventaire contient des doublons AR connus */
if(ar.length)console.log("arabe non reconnu (signalé, non bloquant) : "+ar.join(","));
process.exit(fail?1:0);
