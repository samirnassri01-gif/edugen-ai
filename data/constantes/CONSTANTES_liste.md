# Banque de constantes et de données — Physique-Chimie, programme marocain

Version 1.2 — 94 entrées — 24 décembre 2026.

## Règles
- Aucune valeur n'est inventée : chaque entrée porte sa source.
- Une constante absente de cette banque est ajoutée à la main après vérification, jamais devinée par le modèle.
- Tout énoncé qui utilise un volume de gaz doit nommer ses conditions ; le générateur prend la valeur correspondante (22,4 L/mol à 0 °C et 1 atm, 24 L/mol à 25 °C et 1 atm). Aucune valeur par défaut silencieuse.
- Les masses molaires portent deux valeurs : 'valeur' (CIAAW, exacte, pour le contrôle) et 'valeur_arrondie' (celle que le générateur écrit dans un énoncé).
- Le contrôle compare toujours à 'valeur' (tolérance 0,1 %) ; l'affichage utilise 'valeur_arrondie'.

## Sources
- NIST CODATA — physics.nist.gov/cuu/Constants/Table/allascii.txt
- CIAAW, Standard Atomic Weights 2024 — ciaaw.org/atomic-weights.htm
- IAEA Nuclear Data Services — nds.iaea.org/relnsd/v1/data (ground_states)
- Devoir surveillé N°2 — 2BIOF (control N2 S1), PDF 2 pages, 317 130 octets

## Constantes universelles — 19 entrées

| Symbole | Grandeur | Valeur | Unité | Source |
|---|---|---|---|---|
| m_p | masse du proton | 1.67262192595e-27 | kg | NIST CODATA |
| m_p | masse du proton (en u) | 1.00727646658 | u | NIST CODATA |
| m_p c² | énergie de masse du proton | 938.27208943 | MeV | NIST CODATA |
| m_n | masse du neutron | 1.67492750056e-27 | kg | NIST CODATA |
| m_n | masse du neutron (en u) | 1.00866491606 | u | NIST CODATA |
| m_n c² | énergie de masse du neutron | 939.56542194 | MeV | NIST CODATA |
| m_e | masse de l'électron | 9.1093837139e-31 | kg | NIST CODATA |
| m_e | masse de l'électron (en u) | 0.000548579909044 | u | NIST CODATA |
| m_e c² | énergie de masse de l'électron | 0.51099895069 | MeV | NIST CODATA |
| u | unité de masse atomique (en kg) | 1.66053906892e-27 | kg | NIST CODATA |
| u | unité de masse atomique (en MeV/c²) | 931.49410242 | MeV/c2 | NIST CODATA |
| N_A | nombre d'Avogadro | 6.02214076e+23 | mol-1 | NIST CODATA |
| e | charge élémentaire | 1.602176634e-19 | C | NIST CODATA |
| c | célérité de la lumière dans le vide | 299792458 | m/s | NIST CODATA |
| h | constante de Planck | 6.62607015e-34 | J.s | NIST CODATA |
| 1 eV | 1 électronvolt (en J) | 1.602176634e-19 | J | NIST CODATA |
| 1 MeV | 1 mégaélectronvolt (en J) | 1.602176634e-13 | J | NIST CODATA |
| R | constante des gaz parfaits | 8.314462618 | J.mol-1.K-1 | NIST CODATA |
| k_B | constante de Boltzmann | 1.380649e-23 | J/K | NIST CODATA |

Notes :
- u : valeur arrondie au programme : 931,5 MeV/c²
- N_A : valeur exacte depuis 2019 ; arrondi au programme : 6,02·10²³
- e : valeur exacte ; arrondi au programme : 1,6·10⁻¹⁹ C
- c : valeur exacte
- h : valeur exacte
- 1 eV : valeur exacte ; arrondi au programme : 1,6·10⁻¹⁹ J
- 1 MeV : arrondi au programme : 1,6·10⁻¹³ J
- R : hors programme marocain PC ; conservée pour les calculs de gaz si besoin
- k_B : hors programme marocain PC

## Volumes molaires — 2 entrées

| Symbole | Valeur | Unité | Conditions | Source |
|---|---|---|---|---|
| Vm | 22.4 | L/mol | conditions normales (0 °C, 1 atm) | convention des programmes de chimie (0 °C/1 atm = 22,4 L/mol ; 25 °C/1 atm = 24 L/mol) |
| Vm | 24 | L/mol | conditions habituelles du laboratoire (25 °C, 1 atm) | convention des programmes de chimie (0 °C/1 atm = 22,4 L/mol ; 25 °C/1 atm = 24 L/mol) |

Notes :
- Vm : usage : gaz mesurés dans les conditions normales
- Vm : usage : conditions du laboratoire, celles de la plupart des énoncés

## Masses molaires — 22 entrées

| Symbole | Élément | Valeur CIAAW (g/mol) | Valeur d'énoncé | Source |
|---|---|---|---|---|
| H | hydrogène | 1.008 | 1 | CIAAW 2024 |
| He | hélium | 4.002602 | 4 | CIAAW 2024 |
| C | carbone | 12.011 | 12 | CIAAW 2024 |
| N | azote | 14.007 | 14 | CIAAW 2024 |
| O | oxygène | 15.999 | 16 | CIAAW 2024 |
| Na | sodium | 22.98976928 | 23 | CIAAW 2024 |
| P | phosphore | 30.973761998 | 31 | CIAAW 2024 |
| S | soufre | 32.06 | 32 | CIAAW 2024 |
| Cl | chlore | 35.45 | 35.5 | CIAAW 2024 |
| K | potassium | 39.0983 | 39 | CIAAW 2024 |
| Fe | fer | 55.845 | 56 | CIAAW 2024 |
| Cu | cuivre | 63.546 | 63.5 | CIAAW 2024 |
| Zn | zinc | 65.38 | 65.5 | CIAAW 2024 |
| Al | aluminium | 26.9815384 | 27 | CIAAW 2024 |
| I | iode | 126.90447 | 127 | CIAAW 2024 |
| Cs | césium | 132.90545196 | 133 | CIAAW 2024 |
| Ba | baryum | 137.327 | 137 | CIAAW 2024 |
| Kr | krypton | 83.798 | 84 | CIAAW 2024 |
| Pb | plomb | 207.2 | 207 | CIAAW 2024 |
| Th | thorium | 232.0377 | 232 | CIAAW 2024 |
| U | uranium | 238.02891 | 238 | CIAAW 2024 |
| Ra | masse molaire du radium | — | — | CIAAW 2024 |

Notes :
- Pb : masse atomique standard sous forme d'intervalle [206,14 ; 207,94] ; 207,2 = valeur conventionnelle
- Ra : pas de masse atomique standard (aucun isotope stable) : à ne jamais faire deviner au modèle

## Données nucléaires — 10 entrées

| Symbole | Grandeur | Valeur | Unité | Source |
|---|---|---|---|---|
| Th-230 | période radioactive du Th-230 (Z=Th) | 75584 | ans | IAEA NDS |
| Ra-226 | période radioactive du Ra-226 (Z=Ra) | 1600 | ans | IAEA NDS |
| Pb-209 | période radioactive du Pb-209 (Z=Pb) | 3.234 | heures | IAEA NDS |
| Pb-210 | période radioactive du Pb-210 (Z=Pb) | 22.20 | ans | IAEA NDS |
| C-14 | période radioactive du C-14 (Z=C) | 5700 | ans | IAEA NDS |
| I-131 | période radioactive du I-131 (Z=I) | 8.0252 | jours | IAEA NDS |
| Cs-137 | période radioactive du Cs-137 (Z=Cs) | 30.08 | ans | IAEA NDS |
| U-235 | période radioactive du U-235 (Z=U) | 7.04e8 | ans | IAEA NDS |
| U-238 | période radioactive du U-238 (Z=U) | 4.468e9 | ans | IAEA NDS |
| Pb-209 | période radioactive du plomb 209 (valeur de son énoncé) | 3.25 | heures | Devoir 2BIOF |

Notes :
- Pb-209 : son énoncé donne t½ = 3,25 h ; les deux valeurs sont dans la banque

## Valeurs relevées dans ses énoncés — 41 entrées

### Devoir surveillé N°2 — 2BIOF (20 entrées)

| Symbole | Grandeur | Valeur | Unité | Source |
|---|---|---|---|---|
| a0 | activité initiale de l'échantillon de plomb 209 | 1500000 | Bq | Devoir 2BIOF |
| t½ | demi-vie du plomb 209 dans son énoncé | 3.25 | h | Devoir 2BIOF |
| m(²⁷₁₃Al) | masse du noyau d'aluminium 27 | 26.9744 | u | Devoir 2BIOF |
| m(⁴₂He) | masse du noyau d'hélium 4 | 4.0015 | u | Devoir 2BIOF |
| m(³⁰₁₅P) | masse du noyau de phosphore 30 | 29.97006 | u | Devoir 2BIOF |
| m(¹₀n) | masse du neutron dans son tableau | 1.00866 | u | Devoir 2BIOF |
| m(¹₁p) | masse du proton dans son tableau (notée ¹₁P) | 1.00728 | u | Devoir 2BIOF |
| N_A | nombre d'Avogadro dans son énoncé | 6.02e+23 | mol-1 | Devoir 2BIOF |
| 1 u | équivalent énergétique de l'unité de masse dans son énoncé | 931.5 | MeV/c2 | Devoir 2BIOF |
| 1 MeV | équivalent en joules dans son énoncé | 1.6e-13 | J | Devoir 2BIOF |
| m(⁹¹ₐKr) | masse du noyau de krypton 91 | 90.92345 | u | Devoir 2BIOF |
| 92p+144n | somme des masses des constituants (diagramme) | 221619.5 | MeV | Devoir 2BIOF |
| ²³⁵U+n | niveau d'énergie du système (diagramme) | 219835.01 | MeV | Devoir 2BIOF |
| ¹⁴²Ba+⁹¹Kr+bn | niveau d'énergie des produits (diagramme) | 219708.93 | MeV | Devoir 2BIOF |
| N | nombre de noyaux de radium dans l'échantillon | 4.3e+25 | noyaux | Devoir 2BIOF |
| V1 | volume de solution d'iodure de potassium | 60 | mL | Devoir 2BIOF |
| C1 | concentration de la solution d'iodure de potassium | 0.5 | mol/L | Devoir 2BIOF |
| V2 | volume de solution de peroxodisulfate | 40 | mL | Devoir 2BIOF |
| θ1 | température du bécher A | 25 | °C | Devoir 2BIOF |
| θ2 | température du bécher B | 80 | °C | Devoir 2BIOF |

- m(¹₀n) : cohérent avec la valeur NIST
- m(¹₁p) : cohérent avec la valeur NIST ; notation ¹₁P à signaler

### Contrôle N°2 — 3AC, 1er semestre (21 entrées)

| Symbole | Grandeur | Valeur | Unité | Source |
|---|---|---|---|---|
| pH | pH de la solution à diluer (exercice 1, question 3.a) | 2 | sans unité | Contrôle 3AC |
| pH | pH proposé après dilution (proposition 1) | 2 | sans unité | Contrôle 3AC |
| pH | pH proposé après dilution (proposition 2) | 4 | sans unité | Contrôle 3AC |
| pH | pH proposé après dilution (proposition 3) | 8 | sans unité | Contrôle 3AC |
| pH | pH de la solution à qualifier (exercice 1, question 3.b) | 6 | sans unité | Contrôle 3AC |
| pH | borne acide de l'échelle de pH (exercice 1, question 4) | 0 | sans unité | Contrôle 3AC |
| pH | pH neutre de l'échelle (exercice 1, question 4) | 7 | sans unité | Contrôle 3AC |
| pH | borne basique de l'échelle de pH (exercice 1, question 4) | 14 | sans unité | Contrôle 3AC |
| pH(A) | pH de la solution A (tableau de l'exercice 2) | 8.4 | sans unité | Contrôle 3AC |
| pH(B) | pH de la solution B (tableau de l'exercice 2) | 7 | sans unité | Contrôle 3AC |
| pH(C) | pH de la solution C (tableau de l'exercice 2) | 5.6 | sans unité | Contrôle 3AC |
| pH(D) | pH de la solution D (tableau de l'exercice 2) | 8.52 | sans unité | Contrôle 3AC |
| pH(E) | pH de la solution E (tableau de l'exercice 2) | 13.02 | sans unité | Contrôle 3AC |
| pH(F) | pH de la solution F (tableau de l'exercice 2) | 2.5 | sans unité | Contrôle 3AC |
| pH(G) | pH de la solution G (tableau de l'exercice 2) | 7 | sans unité | Contrôle 3AC |
| pH(H) | pH de la solution H (tableau de l'exercice 2) | 6.1 | sans unité | Contrôle 3AC |
| pH(A) | pH attribué à la solution A dans la question 4 (incohérent avec le tableau) | 13.1 | sans unité | Contrôle 3AC |
| pH | pH proposé après dilution (proposition 1 de la question 4) | 13.1 | sans unité | Contrôle 3AC |
| pH | pH proposé après dilution (proposition 2 de la question 4) | 5.8 | sans unité | Contrôle 3AC |
| pH | pH proposé après dilution (proposition 3 de la question 4) = réponse retenue | 10.5 | sans unité | Contrôle 3AC |
| barème | total du contrôle | 20 | points | Contrôle 3AC |

- pH(A) : sa feuille écrit « la solution A de pH=13.1 » alors que le tableau donne A = 8,4 et E = 13,02 : la question visait la solution E ; valeur conservée telle qu'écrite, écart signalé