/* Vérificateur branché sur la banque CONSTANTES.json — PRÉPARÉ, NON BRANCHÉ à l'application. */
const fs = require("fs");
const path = require("path");

function loadBank(file){
  const b = JSON.parse(fs.readFileSync(file || path.join(__dirname, "CONSTANTES.json"), "utf8"));
  const bySym = {};
  for (const e of b.entrees){
    if (e.valeur === null) continue;
    (bySym[e.symbole] = bySym[e.symbole] || []).push(e);
  }
  return { bank: b, bySym };
}

function parseNum(s){
  s = String(s).replace(/\s/g, "").replace(/,/g, ".");
  const m = s.match(/^([0-9]*\.?[0-9]+)(?:[eE](-?[0-9]+)|[×xX]10\^?(-?[0-9]+))?/);
  if (!m) return NaN;
  const exp = (m[2] !== undefined) ? m[2] : m[3];
  return parseFloat(m[1]) * (exp !== undefined ? Math.pow(10, parseInt(exp, 10)) : 1);
}

const TOL = 0.001;

/* « M(Cl) » -> « Cl » ; « m p » -> « mp » */
function normSym(x){
  let s = String(x).trim().replace(/\s+/g, "");
  const m = s.match(/^M\(([A-Za-z]{1,2})\)$/);
  if (m) return m[1];
  return s;
}

/* Relève les « symbole = valeur » du texte et les compare à toutes les entrées de la banque
   portant ce symbole. Une valeur qui ne correspond à aucune entrée est signalée comme inconnue. */
function checkText(text, loaded){
  const { bySym } = loaded || loadBank();
  const t = String(text).replace(/\u00a0/g, " ");
  const issues = [], verifiees = [];
  const re = /([A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_()⁰¹²³⁴⁵⁶⁷⁸⁹\-]{0,18})\s*(?:=|:)\s*([0-9][0-9.,\s]*(?:[eE]-?[0-9]+|[×xX]\s*10\s*\^?\s*-?\s*[0-9]+)?)/g;
  let m;
  while ((m = re.exec(t)) !== null){
    const sym = normSym(m[1]);
    const cands = bySym[sym] || bySym[sym.replace(/_/g, "")] || null;
    if (!cands) continue;                      // symbole inconnu de la banque : ignoré ici
    const num = parseNum(m[2]);
    if (!isFinite(num)) continue;
    const hit = cands.some(c => Math.abs(num - c.valeur) / Math.abs(c.valeur) <= TOL
                     || (c.valeur_arrondie !== undefined && Math.abs(num - c.valeur_arrondie) <= 0.05));
    verifiees.push({ symbole: sym, lu: num, ok: hit });
    if (!hit) issues.push({ symbole: sym, lu: num,
      attendu: cands.map(c => c.valeur + " " + c.unite).join(" ou "),
      message: "valeur fausse : " + sym + " = " + num + " ; la banque donne " + cands.map(c => c.valeur + " " + c.unite).join(" ou ") });
  }
  return { ok: issues.length === 0, verifiees: verifiees.length, issues };
}

/* Signale toute constante nommée dans le texte qui n'existe pas dans la banque (à ajouter à la main). */
function missingSymbols(text, loaded){
  const { bySym } = loaded || loadBank();
  const t = String(text);
  const out = new Set();
  const re = /(m_[A-Za-z]|m_?p|m_?n|m_?e|N_?A|N_A)\s*(?:=|:)/g; let m;
  while ((m = re.exec(t)) !== null){ const s = m[1].replace(/\s/g, ""); if (!bySym[s]) out.add(s); }
  return [...out];
}

module.exports = { loadBank, checkText, missingSymbols, parseNum, normSym };
