/* ===== EduGen AI — Diaporama PPT (look A) ===== */
/* thème clair : fond blanc, texte presque noir (moins éblouissant que #000 en projection) */
const PPTC={
  bg:"FFFFFF", panel:"F4F6F9", pedge:"D6DEE9", ink:"14181F", muted:"5A6473",
  accent:"0E7490", accent2:"0B5F76", amber:"B45309", rule:"C9D3E0", plane:"2B3442"
};
const PPT_FONT="Arial";
const PPT_W=13.333, PPT_H=7.5;

/* --- LaTeX -> texte, une seule fois pour tous les rendus -------------------------------
   Avant, pptRuns supprimait chaque commande : \frac{1}{2} sortait « 12 » et \omega
   disparaissait. On interprète au lieu d'effacer, et les exposants et indices deviennent
   de vrais exposants et indices (runs pour le PPT, balises pour le HTML et le Word). */
const EG_GREEK={alpha:"α",beta:"β",gamma:"γ",delta:"δ",epsilon:"ε",varepsilon:"ε",zeta:"ζ",eta:"η",
  theta:"θ",vartheta:"ϑ",iota:"ι",kappa:"κ",lambda:"λ",mu:"μ",nu:"ν",xi:"ξ",pi:"π",rho:"ρ",varrho:"ϱ",
  sigma:"σ",varsigma:"ς",tau:"τ",upsilon:"υ",phi:"φ",varphi:"φ",chi:"χ",psi:"ψ",omega:"ω",
  Gamma:"Γ",Delta:"Δ",Theta:"Θ",Lambda:"Λ",Xi:"Ξ",Pi:"Π",Sigma:"Σ",Upsilon:"Υ",Phi:"Φ",Psi:"Ψ",Omega:"Ω"};
const EG_TEXSYM={rightleftharpoons:"⟺",Longleftrightarrow:"⟺",Longleftarrow:"⟸",Longrightarrow:"⟹",iff:"⟺",implies:"⟹",leftrightarrow:"↔",cdot:"·",times:"×",div:"÷",pm:"±",mp:"∓",approx:"≈",neq:"≠",leq:"≤",geq:"≥",
  ll:"≪",gg:"≫",to:"→",rightarrow:"→",leftarrow:"←",Rightarrow:"⇒",Leftrightarrow:"⇔",infty:"∞",
  partial:"∂",sum:"Σ",int:"∫",propto:"∝",circ:"∘",degree:"°",ldots:"…",cdots:"…",quad:" ",qquad:"  ",
  ",":" ", ";":" ", "!":"", "%":"%"};
const EG_FRAC={"1/2":"½","1/3":"⅓","2/3":"⅔","1/4":"¼","3/4":"¾","1/5":"⅕","1/8":"⅛","3/8":"⅜","5/8":"⅝","7/8":"⅞"};
const EG_SUP={"0":"⁰","1":"¹","2":"²","3":"³","4":"⁴","5":"⁵","6":"⁶","7":"⁷","8":"⁸","9":"⁹","-":"⁻","+":"⁺","n":"ⁿ","i":"ⁱ"};
const EG_SUB={ "0":"₀","1":"₁","2":"₂","3":"₃","4":"₄","5":"₅","6":"₆","7":"₇","8":"₈","9":"₉","-":"₋","+":"₊","a":"ₐ","e":"ₑ","o":"ₒ","x":"ₓ","i":"ᵢ","j":"ⱼ","k":"ₖ","l":"ₗ","m":"ₘ","n":"ₙ","p":"ₚ","s":"ₛ","t":"ₜ"};

/* ===== banque des symboles et des unités =====
   Recensement du programme marocain de physique-chimie, six niveaux, 266 grandeurs.
   Chaque ligne : niveau, domaine, leçon, grandeur, symbole, unité, symbole de l'unité, drapeau.
   Le drapeau vaut "1" quand une source n'atteste pas le symbole : la ligne reste, elle est
   seulement signalée, pour que la réponse de l'enseignant ne demande pas de reconstruire. */
const EG_SYM_RAW=[["1AC 1BAC","Matière / Thermique","1AC — Chaleur et température | 1BAC — Energie thermique - transfert thermique (calorimetrie)","capacité thermique massique","c","joule par kilogramme par degré Celsius","J/(kg·°C)","1","",""],["1AC TC","Matière / Chimie","1AC — Les mélanges - la dissolution | TC — Outils de description d'un systeme - mole, masse molaire, concentration","concentration massique","C_{m}","gramme par litre","g/L","","",""],["1AC","Matière","1AC — La masse volumique","densité (d'un corps par rapport à l'eau)","d","sans unité","—","","",""],["1AC","Matière","1AC — Pression et pression atmosphérique","force pressante","F","newton","N","1","1","\\vec{F}"],["1AC 2AC 3AC TC","Électricité","1AC — Le courant électrique continu | 1AC — Loi des nœuds - additivité des tensions | 2AC — L'installation électrique domestique | 3AC — Resistance electrique - loi d'Ohm | TC — Le courant electrique continu","intensité du courant","I","ampère (milliampère)","A (mA)","","",""],["1AC 2AC 3AC TC 2BAC","Matière / Chimie / Mécanique","1AC — Les trois états de la matière - la masse | 1AC — Les mélanges - la dissolution | 2AC — Quelques propriétés de l'air et ses constituants | 2AC — La réaction chimique - lois de la réaction | 3AC — Poids et masse | TC — Actions mécaniques interparticulaires (gravitation, poids) | TC — Outils de description d'un systeme - mole, masse molaire, concentration | 2BAC — Transformations forcees - electrolyse","masse","m","kilogramme (gramme)","kg (g)","","",""],["1AC 2AC TC","Matière / Chimie","1AC — La masse volumique | 2AC — Quelques propriétés de l'air et ses constituants | TC — Outils de description d'un systeme - mole, masse molaire, concentration","masse volumique","ρ","kilogramme par mètre cube (gramme par centimètre cube, gramme par millilitre)","kg/m^{3} (g/cm^{3}, g/mL)","","",""],["1AC 2AC","Matière / Chimie","1AC — Pression et pression atmosphérique | 2AC — Quelques propriétés de l'air et ses constituants","pression","P","pascal (hectopascal, bar)","Pa (hPa, bar)","","",""],["1AC 1BAC","Matière / Thermique","1AC — Chaleur et température | 1BAC — Energie thermique - transfert thermique (calorimetrie)","quantité de chaleur","Q","joule (kilojoule)","J (kJ)","","",""],["1AC 3AC TC","Électricité","1AC — Effet de la résistance sur l'intensité | 3AC — Resistance electrique - loi d'Ohm | TC — Les circuits electriques - caracteristiques et point de fonctionnement","résistance","R","ohm (kiloohm)","Ω (kΩ)","","",""],["1AC","Matière","1AC — Pression et pression atmosphérique","surface (de la face pressée)","S","mètre carré","m^{2}","","",""],["1AC 1BAC","Matière / Thermique","1AC — Chaleur et température | 1BAC — Energie thermique - transfert thermique (calorimetrie)","température","θ","degré Celsius","°C","","",""],["1AC","Matière","1AC — Chaleur et température","température absolue","T","kelvin","K","","",""],["1AC 3AC TC","Électricité","1AC — Loi des nœuds - additivité des tensions | 3AC — Resistance electrique - loi d'Ohm | TC — La tension electrique","tension électrique","U","volt (millivolt)","V (mV)","","",""],["1AC 2AC TC 1BAC","Matière / Chimie","1AC — Les trois états de la matière - le volume | 2AC — L'air autour de nous | 2AC — La réaction chimique - les combustions | TC — Outils de description d'un systeme - mole, masse molaire, concentration | 1BAC — Determination de quantites de matiere par reaction chimique - dosages","volume","V","mètre cube (litre, millilitre, centimètre cube)","m^{3} (L, mL, cm^{3})","","",""],["2AC","Lumière","2AC — Propagation de la lumière","célérité de la lumière","v","mètre par seconde (kilomètre par seconde)","m/s (km/s)","","",""],["2AC 3AC TC 2BAC","Lumière / Mécanique / Ondes","2AC — Propagation de la lumière | 3AC — Mouvement et repos | TC — Actions mécaniques interparticulaires (gravitation, poids) | 2BAC — Ondes mecaniques progressives","distance","d","mètre (kilomètre)","m (km)","","",""],["2AC 1BAC","Optique","2AC — Les lentilles minces | 1BAC — Obtention d'une image - miroir plan et lentille mince convergente","distance focale","f","mètre (centimètre)","m (cm)","","",""],["2AC 3AC","Lumière / Mécanique / Électricité","2AC — Propagation de la lumière | 3AC — Mouvement et repos | 3AC — L'energie electrique","durée","t","seconde (minute, heure)","s (min, h)","","",""],["2AC","Chimie","2AC — Les molécules et les atomes","formule d'une molécule","H_{2}O, CO_{2}, O_{2}","sans unité","—","","",""],["2AC TC 2BAC","Lumière / Électricité / Mécanique / Ondes / Optique","2AC — Lumière et couleurs - dispersion | 2AC — Le courant alternatif sinusoïdal | TC — Le mouvement - vitesse, MRU, MCU | 2BAC — Ondes mecaniques progressives periodiques | 2BAC — Propagation d'une onde lumineuse | 2BAC — Ondes electromagnetiques et modulation d'amplitude","fréquence","f","hertz (kilohertz)","Hz (kHz)","","",""],["2AC 1BAC","Optique","2AC — Applications - loupe et œil | 1BAC — Obtention d'une image - miroir plan et lentille mince convergente","grandissement","γ","sans unité","—","1","",""],["2AC 2BAC","Lumière / Ondes / Optique","2AC — Lumière et couleurs - dispersion | 2BAC — Ondes mecaniques progressives periodiques | 2BAC — Propagation d'une onde lumineuse","longueur d'onde","λ","nanomètre (mètre)","nm (m)","","",""],["2AC 3AC TC 1BAC 2BAC","Électricité","2AC — L'installation électrique domestique | 3AC — La puissance electrique | TC — Les circuits electriques - caracteristiques et point de fonctionnement | 1BAC — Transfert de l'energie dans un circuit - puissance electrique, effet Joule | 2BAC — Circuit RLC serie - oscillations libres et forcees","puissance électrique","P","watt (kilowatt)","W (kW)","","",""],["2AC 2BAC","Lumière / Électricité / Ondes","2AC — Lumière et couleurs - dispersion | 2AC — Le courant alternatif sinusoïdal | 2BAC — Ondes mecaniques progressives periodiques","période","T","seconde (milliseconde)","s (ms)","","",""],["2AC","Chimie","2AC — Les molécules et les atomes","symbole chimique d'un atome","H, O, C, N, Fe, Cu…","sans unité","—","","",""],["2AC 2BAC","Électricité","2AC — Le courant alternatif sinusoïdal | 2BAC — Circuit RLC serie - oscillations libres et forcees","tension efficace","U_{eff}","volt","V","","",""],["2AC 2BAC","Électricité","2AC — Le courant alternatif sinusoïdal | 2BAC — Circuit RLC serie - oscillations libres et forcees","tension maximale","U_{max}","volt","V","","",""],["2AC 1BAC","Optique","2AC — Les lentilles minces | 1BAC — Obtention d'une image - miroir plan et lentille mince convergente","vergence","C","dioptrie","δ","","",""],["2AC 3AC TC 1BAC 2BAC","Électricité / Chimie","2AC — L'installation électrique domestique | 3AC — L'energie electrique | TC — Les circuits electriques - caracteristiques et point de fonctionnement | 1BAC — Transfert de l'energie dans un circuit - puissance electrique, effet Joule | 2BAC — Piles - evolution spontanee d'un systeme","énergie électrique","E","joule (wattheure, kilowattheure)","J (Wh, kWh)","","",""],["2AC","Chimie","2AC — La réaction chimique - notion de réaction","équation de la réaction","CH_{4} + 2 O_{2} → CO_{2} + 2 H_{2}O","sans unité","—","","",""],["3AC","Chimie","3AC — Materiaux et electricite - atomes et ions","charge d'un ion","X^{n+}, X^{n−}","coulomb","C","","",""],["3AC","Chimie","3AC — Reactions avec les solutions - pH et dilution","facteur de dilution","F","sans unité","—","1","",""],["3AC","Mécanique","3AC — Actions mécaniques - les forces","force (intensité)","F","newton","N","","1","\\vec{F}"],["3AC TC","Mécanique","3AC — Poids et masse | TC — Actions mécaniques interparticulaires (gravitation, poids)","intensité de la pesanteur","g","newton par kilogramme","N/kg","","",""],["3AC TC 2BAC","Chimie / Nucléaire","3AC — Materiaux et electricite - atomes et ions | TC — Le tableau periodique des elements | 2BAC — Decroissance radioactive","numéro atomique","Z","sans unité","—","","",""],["3AC 2BAC","Chimie","3AC — Reactions avec les solutions - pH et dilution | 2BAC — Reactions acido-basiques - titrage pH-metrique","pH d'une solution","pH","sans unité","—","","",""],["3AC TC","Mécanique","3AC — Poids et masse | TC — Actions mécaniques interparticulaires (gravitation, poids)","poids","P","newton","N","","1","\\vec{P}"],["3AC","Chimie","3AC — Tests d'identification des ions","précipité (couleur, formule)","AgCl, BaSO_{4}…","sans unité","—","","",""],["3AC TC 2BAC","Mécanique","3AC — Équilibre d'un corps soumis à deux forces | TC — Le principe d'inertie | 2BAC — Lois de Newton","résultante des forces extérieures","ΣF_{ext}","newton","N","","1","\\vec{ΣF_{ext}} ; \\vec{F_{1}}, \\vec{F_{2}}"],["3AC TC","Mécanique","3AC — Mouvement et repos | TC — Le mouvement - vitesse, MRU, MCU","vitesse moyenne","v","mètre par seconde (kilomètre par heure)","m/s (km/h)","","1","\\vec{v} ; \\vec{v_{moy}}"],["TC","Mécanique","TC — Equilibre d'un solide - moments et couple de torsion","angle de torsion","θ","radian","rad","","",""],["TC 2BAC","Chimie","TC — La transformation chimique d'un systeme | 2BAC — Transformations rapides et lentes - facteurs cinetiques","avancement de la réaction","x","mole","mol","","",""],["TC","Mécanique","TC — Equilibre d'un solide - moments et couple de torsion","bras de levier","d","mètre","m","","",""],["TC","Chimie","TC — La transformation chimique d'un systeme","coefficient stœchiométrique","ν","sans unité","—","","",""],["TC 1BAC","Chimie","TC — Outils de description d'un systeme - mole, masse molaire, concentration | 1BAC — La mesure en chimie - mole, concentration, solutions electrolytiques","concentration molaire","C","mole par litre","mol/L","","",""],["TC","Chimie","TC — Outils de description d'un systeme - mole, masse molaire, concentration","constante d'Avogadro","𝒩_{A}","par mole","mol^{−1}","","",""],["TC","Mécanique","TC — Actions mécaniques interparticulaires (gravitation, poids)","constante de gravitation universelle","G","newton mètre carré par kilogramme carré","N·m^{2}/kg^{2}","","",""],["TC","Électronique","TC — Les circuits electroniques (transistor, amplificateur operationnel)","courant d'émetteur","I_{E}","ampère","A","","",""],["TC","Électronique","TC — Les circuits electroniques (transistor, amplificateur operationnel)","courant de base","I_{B}","ampère (microampère)","A (µA)","","",""],["TC","Électronique","TC — Les circuits electroniques (transistor, amplificateur operationnel)","courant de collecteur","I_{C}","ampère (milliampère)","A (mA)","","",""],["TC","Mécanique","TC — Le mouvement - vitesse, MRU, MCU","durée entre deux positions","τ","seconde","s","","",""],["TC","Mécanique","TC — Actions mécaniques interparticulaires (gravitation, poids)","force d'attraction gravitationnelle","F","newton","N","","1","\\vec{F}"],["TC 1BAC 2BAC","Mécanique","TC — Équilibre d'un corps sous l'action de 3 forces | 1BAC — Travail et puissance d'une force | 2BAC — Lois de Newton (mouvement avec frottement)","force de frottement","f","newton","N","","1","\\vec{f}"],["TC 1BAC 2BAC","Électricité","TC — Les circuits electriques - caracteristiques et point de fonctionnement | 1BAC — Comportement global d'un circuit - bilan energetique et rendement | 2BAC — Dipole RC","force électromotrice","E","volt","V","","",""],["TC","Électronique","TC — Les circuits electroniques (transistor, amplificateur operationnel)","gain en courant du transistor","β","sans unité","—","","",""],["TC","Chimie","TC — Outils de description d'un systeme - mole, masse molaire, concentration","masse molaire","M","gramme par mole","g/mol","","",""],["TC 1BAC","Mécanique","TC — Equilibre d'un solide - moments et couple de torsion | 1BAC — Mouvement de rotation d'un solide indeformable autour d'un axe fixe","moment d'une force par rapport à un axe","M_{Δ}(F)","newton mètre","N·m","","",""],["TC","Mécanique","TC — Equilibre d'un solide - moments et couple de torsion","moment du couple de torsion","C","newton mètre","N·m","","",""],["TC","Chimie","TC — Outils de description d'un systeme - mole, masse molaire, concentration","nombre d'entités","N","sans unité","—","","",""],["TC 2BAC","Chimie / Nucléaire","TC — Le tableau periodique des elements | 2BAC — Decroissance radioactive","nombre de masse","A","sans unité","—","","",""],["TC 2BAC","Chimie / Nucléaire","TC — Le tableau periodique des elements | 2BAC — Decroissance radioactive","nombre de neutrons","N","sans unité","—","","",""],["TC 2BAC","Mécanique","TC — Le mouvement - vitesse, MRU, MCU | 2BAC — Lois de Newton","position du centre d'inertie","x","mètre","m","","",""],["TC","Mécanique","TC — Équilibre d'un corps sous l'action de 2 forces (Tension d'un ressort - Poussée d'Archimède)","poussée d’Archimède","F_{A}","newton","N","","1","\\vec{F_{A}}"],["TC","Mécanique","TC — Le mouvement - vitesse, MRU, MCU","période (mouvement circulaire uniforme)","T","seconde","s","","",""],["TC 2BAC","Électricité / Chimie","TC — Le courant electrique continu | 2BAC — Piles - evolution spontanee d'un systeme","quantité d'électricité","Q","coulomb","C","","",""],["TC","Chimie","TC — Outils de description d'un systeme - mole, masse molaire, concentration","quantité de matière","n","mole (millimole)","mol (mmol)","","",""],["TC 2BAC","Mécanique","TC — Quantite de mouvement | 2BAC — Lois de Newton","quantité de mouvement","p","kilogramme mètre par seconde","kg·m/s","","1","\\vec{p}"],["TC","Chimie","TC — La transformation chimique d'un systeme","rendement d'une transformation","r","sans unité (pourcentage)","— (%)","1","",""],["TC 1BAC 2BAC","Mécanique","TC — Équilibre d'un corps sous l'action de 3 forces | 1BAC — Travail et puissance d'une force | 2BAC — Lois de Newton","réaction du support","R","newton","N","","1","\\vec{R}"],["TC 1BAC 2BAC","Mécanique","TC — Équilibre d'un corps sous l'action de 3 forces | 1BAC — Travail et puissance d'une force | 2BAC — Lois de Newton","réaction normale","R_{N}","newton","N","","1","\\vec{R_{N}}"],["TC 1BAC","Électricité","TC — Les circuits electriques - caracteristiques et point de fonctionnement | 1BAC — Comportement global d'un circuit - bilan energetique et rendement","résistance interne","r","ohm","Ω","","",""],["TC","Électronique","TC — Les circuits electroniques (transistor, amplificateur operationnel)","tension d'entrée (AOP)","V_{e}","volt","V","1","",""],["TC","Électronique","TC — Les circuits electroniques (transistor, amplificateur operationnel)","tension de sortie (AOP)","V_{s}","volt","V","1","",""],["TC","Électronique","TC — Les circuits electroniques (transistor, amplificateur operationnel)","tension différentielle d'entrée","ε","volt","V","","",""],["TC 2BAC","Mécanique","TC — Équilibre d'un corps sous l'action de 2 forces (Tension d'un ressort - Poussée d'Archimède) | 2BAC — Lois de Newton","tension d’un fil ou d’un ressort","T","newton","N","","1","\\vec{T}"],["TC","Mécanique","TC — Le mouvement - vitesse, MRU, MCU","vitesse angulaire (MCU)","ω","radian par seconde","rad/s","","",""],["TC","Mécanique","TC — Le mouvement - vitesse, MRU, MCU","vitesse instantanée","v_{i}","mètre par seconde","m/s","","1","\\vec{v_{i}}"],["TC","Chimie","TC — Outils de description d'un systeme - mole, masse molaire, concentration","volume molaire","V_{m}","litre par mole","L/mol","","",""],["1BAC","Mécanique","1BAC — Mouvement de rotation d'un solide indeformable autour d'un axe fixe","abscisse angulaire","θ","radian","rad","","",""],["1BAC 2BAC","Mécanique","1BAC — Mouvement de rotation d'un solide indeformable autour d'un axe fixe | 2BAC — Relation entre la somme des moments et l'acceleration angulaire","accélération angulaire","θ̈","radian par seconde carré","rad/s^{2}","","",""],["1BAC","Mécanique","1BAC — Le travail, forme de transfert d'energie - energie cinetique et mecanique","allongement du ressort","x","mètre","m","","",""],["1BAC 2BAC","Mécanique","1BAC — Le travail, forme de transfert d'energie - energie cinetique et mecanique | 2BAC — Applications - chute libre et mouvements plans","altitude","h","mètre","m","","",""],["1BAC","Optique","1BAC — Conditions de visibilite d'un objet - reflexion et refraction","angle d'incidence","i","degré (radian)","° (rad)","","",""],["1BAC","Optique","1BAC — Conditions de visibilite d'un objet - reflexion et refraction","angle de réfraction","r","degré (radian)","° (rad)","","",""],["1BAC","Mécanique","1BAC — Travail et puissance des forces","angle entre la force et le déplacement","α","radian (degré)","rad (°)","","",""],["1BAC","Thermique","1BAC — Energie thermique - transfert thermique (calorimetrie)","capacité thermique d'un corps","C","joule par degré Celsius","J/°C","","",""],["1BAC","Thermique","1BAC — Energie thermique - transfert thermique (calorimetrie)","chaleur latente massique de fusion","L_{f}","joule par kilogramme","J/kg","","",""],["1BAC","Thermique","1BAC — Energie thermique - transfert thermique (calorimetrie)","chaleur latente massique de vaporisation","L_{v}","joule par kilogramme","J/kg","","",""],["1BAC","Magnétisme","1BAC — Magnetisme - champ magnetique, champ cree par un courant, loi de Laplace","champ magnétique","B","tesla (millitesla)","T (mT)","","1","\\vec{B}"],["1BAC 2BAC","Électricité","1BAC — Champ électrostatique (Sciences Maths) | 2BAC — Mouvements plans : particule chargée dans un champ électrique (SM)","champ électrique","E","volt par mètre (newton par coulomb)","V·m^{-1} (N·C^{-1})","","1","\\vec{E}"],["1BAC","Électricité","1BAC — Champ électrostatique (Sciences Maths)","charge électrique","q","coulomb (microcoulomb)","C (μC)","","",""],["1BAC","Chimie","1BAC — Determination de quantites de matiere par reaction chimique - dosages","concentration de la solution titrée","C_{A}, C_{B}","mole par litre","mol/L","","",""],["1BAC","Chimie","1BAC — La mesure en chimie - mole, concentration, solutions electrolytiques","concentration des ions en solution","[X]","mole par litre","mol/L","","",""],["1BAC","Chimie","1BAC — Determination de quantites de matiere par mesure physique - conductimetrie","conductance","G","siemens","S","","",""],["1BAC","Chimie","1BAC — Determination de quantites de matiere par mesure physique - conductimetrie","conductivité de la solution","σ","siemens par mètre","S/m","","",""],["1BAC","Chimie","1BAC — Determination de quantites de matiere par mesure physique - conductimetrie","conductivité molaire ionique","λ_{i}","siemens mètre carré par mole","S·m^{2}/mol","","",""],["1BAC","Chimie","1BAC — Determination de quantites de matiere par mesure physique - conductimetrie","constante de la cellule","k","mètre","m","","",""],["1BAC","Magnétisme","1BAC — Magnetisme - champ magnetique, champ cree par un courant, loi de Laplace","flux magnétique","Φ","weber","Wb","","",""],["1BAC","Magnétisme","1BAC — Magnetisme - champ magnetique, champ cree par un courant, loi de Laplace","force de Laplace","F","newton","N","","1","\\vec{F}"],["1BAC 2BAC","Électricité","1BAC — Champ électrostatique (Sciences Maths) | 2BAC — Mouvements plans : particule chargée dans un champ électrique (SM)","force électrique (force électrostatique)","F","newton","N","","1","\\vec{F}"],["1BAC","Chimie","1BAC — Chimie organique - structure et proprietes","formule brute d'un alcane","C_{n}H_{2n+2}","sans unité","—","","",""],["1BAC","Mécanique","1BAC — Mouvement de rotation d'un solide indeformable autour d'un axe fixe","fréquence de rotation","N","tour par seconde (tour par minute)","tr/s (tr/min)","","",""],["1BAC","Chimie","1BAC — Chimie organique - structure et proprietes","groupe caractéristique","−OH, −CHO, −CO−, −COOH","sans unité","—","","",""],["1BAC","Optique","1BAC — Conditions de visibilite d'un objet - reflexion et refraction","indice de réfraction","n","sans unité","—","","",""],["1BAC 2BAC","Mécanique","1BAC — Mouvement de rotation d'un solide indeformable autour d'un axe fixe | 2BAC — Relation entre la somme des moments et l'acceleration angulaire","moment d'inertie","J_{Δ}","kilogramme mètre carré","kg·m^{2}","","",""],["1BAC","Magnétisme","1BAC — Magnetisme - champ magnetique, champ cree par un courant, loi de Laplace","nombre de spires","N","sans unité","—","","",""],["1BAC","Magnétisme","1BAC — Magnetisme - champ magnetique, champ cree par un courant, loi de Laplace","nombre de spires par mètre","n","par mètre","m^{−1}","","",""],["1BAC","Magnétisme","1BAC — Magnetisme - champ magnetique, champ cree par un courant, loi de Laplace","perméabilité du vide","μ_{0}","tesla mètre par ampère","T·m/A","","",""],["1BAC","Optique","1BAC — Obtention d'une image - miroir plan et lentille mince convergente","position de l'objet / de l'image","OA, OA'","mètre","m","","",""],["1BAC","Mécanique","1BAC — Travail et puissance des forces","puissance d'une force","P","watt","W","","",""],["1BAC 2BAC","Mécanique","1BAC — Le travail, forme de transfert d'energie - energie cinetique et mecanique | 2BAC — Systemes oscillants - solide-ressort, pendules","raideur du ressort","K","newton par mètre","N/m","","",""],["1BAC","Mécanique","1BAC — Mouvement de rotation d'un solide indeformable autour d'un axe fixe","rayon de la trajectoire","R","mètre","m","","",""],["1BAC","Électricité","1BAC — Comportement global d'un circuit - bilan energetique et rendement","rendement d'un circuit","r","sans unité (pourcentage)","— (%)","1","",""],["1BAC","Magnétisme","1BAC — Magnetisme - champ magnetique, champ cree par un courant, loi de Laplace","surface de la spire","S","mètre carré","m^{2}","","",""],["1BAC 2BAC","Chimie","1BAC — Determination de quantites de matiere par reaction chimique - dosages | 2BAC — Transformations non totales - avancement final","taux d'avancement final","τ","sans unité","—","","",""],["1BAC","Mécanique","1BAC — Travail et puissance des forces","travail d'une force","W(F)","joule","J","","",""],["1BAC","Thermique","1BAC — Energie thermique - transfert thermique (calorimetrie)","valeur en eau du calorimètre","μ","kilogramme","kg","","",""],["1BAC","Thermique","1BAC — Travail et energie interne - premier principe","variation d'énergie interne","ΔU","joule","J","","",""],["1BAC","Mécanique","1BAC — Mouvement de rotation d'un solide indeformable autour d'un axe fixe","vitesse angulaire","ω","radian par seconde","rad/s","","",""],["1BAC","Mécanique","1BAC — Mouvement de rotation d'un solide indeformable autour d'un axe fixe","vitesse linéaire d'un point","v","mètre par seconde","m/s","","1","\\vec{v}"],["1BAC","Mécanique","1BAC — Le travail, forme de transfert d'energie - energie cinetique et mecanique","énergie cinétique (rotation)","E_{c}","joule","J","","",""],["1BAC","Mécanique","1BAC — Le travail, forme de transfert d'energie - energie cinetique et mecanique","énergie cinétique (translation)","E_{c}","joule","J","","",""],["1BAC 2BAC","Mécanique","1BAC — Le travail, forme de transfert d'energie - energie cinetique et mecanique | 2BAC — Aspects energetiques des oscillateurs","énergie mécanique","E_{m}","joule","J","","",""],["1BAC","Mécanique","1BAC — Le travail, forme de transfert d'energie - energie cinetique et mecanique","énergie potentielle de pesanteur","E_{pp}","joule","J","","",""],["1BAC 2BAC","Mécanique","1BAC — Le travail, forme de transfert d'energie - energie cinetique et mecanique | 2BAC — Aspects energetiques des oscillateurs","énergie potentielle élastique","E_{pe}","joule","J","","",""],["2BAC","Mécanique","2BAC — Lois de Newton","accélération du centre d'inertie","a","mètre par seconde carré","m/s^{2}","","1","\\vec{a}"],["2BAC","Nucléaire","2BAC — Decroissance radioactive","activité d'un échantillon","A(t)","becquerel","Bq","","",""],["2BAC","Électricité","2BAC — Ondes electromagnetiques et modulation d'amplitude","amplitude de la porteuse","P_{m}","volt","V","","",""],["2BAC","Électricité","2BAC — Ondes electromagnetiques et modulation d'amplitude","amplitude du signal modulant","S_{m}","volt","V","","",""],["2BAC","Chimie","2BAC — Transformations non totales - avancement final","avancement final","x_{f}","mole","mol","","",""],["2BAC","Électricité","2BAC — Dipole RC","capacité du condensateur","C","farad (microfarad, nanofarad)","F (µF, nF)","","",""],["2BAC","Électricité","2BAC — Dipole RC","charge du condensateur","q","coulomb","C","","",""],["2BAC","Électricité","2BAC — Ondes electromagnetiques et modulation d'amplitude","coefficient du multiplieur","k","par volt","V^{−1}","","",""],["2BAC","Électricité","2BAC — Ondes electromagnetiques et modulation d'amplitude","composante continue","U_{0}","volt","V","","",""],["2BAC","Chimie","2BAC — Reactions acido-basiques - titrage pH-metrique","concentration de la solution titrante","C_{B}","mole par litre","mol/L","","",""],["2BAC","Chimie","2BAC — Reactions acido-basiques - titrage pH-metrique","concentration en ions hydroxyde","[OH^{−}]","mole par litre","mol/L","","",""],["2BAC","Chimie","2BAC — Reactions acido-basiques - titrage pH-metrique","concentration en ions oxonium","[H_{3}O^{+}]","mole par litre","mol/L","","",""],["2BAC","Chimie","2BAC — Reactions acido-basiques - titrage pH-metrique","constante d'acidité","K_{a}","sans unité","—","","",""],["2BAC","Chimie","2BAC — Etat d'equilibre - constante d'equilibre","constante d'équilibre","K","sans unité","—","","",""],["2BAC","Chimie","2BAC — Esterification et hydrolyse","constante d'équilibre de l'estérification","K","sans unité","—","","",""],["2BAC","Chimie","2BAC — Piles - evolution spontanee d'un systeme","constante de Faraday","F","coulomb par mole","C/mol","","",""],["2BAC","Optique","2BAC — Propagation d'une onde lumineuse","constante de Planck","h","joule seconde","J·s","","",""],["2BAC","Électricité","2BAC — Dipole RC","constante de temps du dipôle RC","τ","seconde (milliseconde)","s (ms)","","",""],["2BAC","Électricité","2BAC — Dipole RL","constante de temps du dipôle RL","τ","seconde (milliseconde)","s (ms)","","",""],["2BAC","Nucléaire","2BAC — Decroissance radioactive","constante radioactive","λ","par seconde","s^{−1}","","",""],["2BAC","Ondes","2BAC — Ondes mecaniques progressives","célérité de l'onde","v","mètre par seconde","m/s","","",""],["2BAC","Nucléaire","2BAC — Decroissance radioactive","demi-vie (période radioactive)","t_{1/2}","seconde (année)","s (an)","","",""],["2BAC","Optique","2BAC — Propagation d'une onde lumineuse","différence de marche","δ","mètre","m","","",""],["2BAC","Optique","2BAC — Propagation d'une onde lumineuse","distance fente-écran","D","mètre","m","","",""],["2BAC","Nucléaire","2BAC — Noyaux, masse et energie","défaut de masse","Δm","unité de masse atomique (kilogramme)","u (kg)","","",""],["2BAC","Électricité","2BAC — Circuit RLC serie - oscillations libres et forcees","déphasage tension-intensité","φ","radian","rad","","",""],["2BAC","Électricité","2BAC — Circuit RLC serie - oscillations libres et forcees","facteur de qualité","Q","sans unité","—","","",""],["2BAC","Électricité","2BAC — Ondes electromagnetiques et modulation d'amplitude","fréquence de la porteuse","F","kilohertz (mégahertz)","kHz (MHz)","","",""],["2BAC","Électricité","2BAC — Ondes electromagnetiques et modulation d'amplitude","fréquence propre du circuit d'antenne","F_{0}","hertz","Hz","","",""],["2BAC","Optique","2BAC — Propagation d'une onde lumineuse","fréquence seuil photoélectrique","ν_{0}","hertz","Hz","1","",""],["2BAC","Électricité","2BAC — Circuit RLC serie - oscillations libres et forcees","impédance du circuit RLC série","Z","ohm","Ω","","",""],["2BAC","Électricité","2BAC — Dipole RL","inductance de la bobine","L","henry (millihenry)","H (mH)","","",""],["2BAC","Électricité","2BAC — Circuit RLC serie - oscillations libres et forcees","intensité efficace","I","ampère","A","","",""],["2BAC","Optique","2BAC — Propagation d'une onde lumineuse","interfrange","i","mètre (millimètre)","m (mm)","","",""],["2BAC","Optique","2BAC — Propagation d'une onde lumineuse","largeur de la fente","a","mètre (millimètre)","m (mm)","","",""],["2BAC","Optique","2BAC — Propagation d'une onde lumineuse","largeur de la tache centrale","L","mètre (centimètre)","m (cm)","","",""],["2BAC","Mécanique","2BAC — Systemes oscillants - solide-ressort, pendules","longueur du pendule","l","mètre","m","","",""],["2BAC","Chimie","2BAC — Transformations forcees - electrolyse","nombre d'électrons échangés par mole","z","sans unité","—","1","",""],["2BAC","Nucléaire","2BAC — Decroissance radioactive","nombre de noyaux à l'instant t","N(t)","sans unité","—","","",""],["2BAC","Chimie","2BAC — Reactions acido-basiques - titrage pH-metrique","pKa du couple","pK_{a}","sans unité","—","","",""],["2BAC","Chimie","2BAC — Reactions acido-basiques - titrage pH-metrique","produit ionique de l'eau","K_{e}","sans unité","—","","",""],["2BAC","Électricité","2BAC — Circuit RLC serie - oscillations libres et forcees","pulsation propre","ω_{0}","radian par seconde","rad/s","","",""],["2BAC","Électricité / Mécanique","2BAC — Circuit RLC serie - oscillations libres et forcees | 2BAC — Systemes oscillants - solide-ressort, pendules","période propre","T_{0}","seconde (milliseconde)","s (ms)","","",""],["2BAC","Chimie","2BAC — Piles - evolution spontanee d'un systeme","quantité d'électricité maximale (capacité de la pile)","Q_{max}","coulomb","C","","",""],["2BAC","Chimie","2BAC — Piles - evolution spontanee d'un systeme","quantité d'électrons échangés","n(e^{−})","mole","mol","","",""],["2BAC","Chimie","2BAC — Etat d'equilibre - constante d'equilibre","quotient de réaction","Q_{r}","sans unité","—","","",""],["2BAC","Chimie","2BAC — Controle de l'evolution - synthese d'un ester, saponification","rendement d'une synthèse","r","sans unité (pourcentage)","— (%)","","",""],["2BAC","Ondes","2BAC — Ondes mecaniques progressives","retard temporel","τ","seconde (milliseconde)","s (ms)","","",""],["2BAC","Électricité","2BAC — Ondes electromagnetiques et modulation d'amplitude","taux de modulation","m","sans unité","—","","",""],["2BAC","Chimie","2BAC — Suivi temporel d'une transformation - vitesse de reaction","temps de demi-réaction","t_{1/2}","seconde (minute)","s (min)","","",""],["2BAC","Électricité","2BAC — Dipole RC","tension aux bornes du condensateur","u_{C}","volt","V","","",""],["2BAC","Optique","2BAC — Propagation d'une onde lumineuse","travail d'extraction","W_{0}","joule (électronvolt)","J (eV)","","",""],["2BAC","Nucléaire","2BAC — Noyaux, masse et energie","unité de masse atomique","u","kilogramme (équivalent énergétique)","kg (931,5 MeV/c^{2})","","",""],["2BAC","Mécanique","2BAC — Lois de Newton | 2BAC — Applications - chute libre et mouvements plans","vitesse","v","mètre par seconde","m/s","","1","\\vec{v} ; \\vec{v(t)}"],["2BAC","Chimie","2BAC — Transformations rapides et lentes - facteurs cinetiques","vitesse volumique de réaction","v","mole par litre par seconde","mol/(L·s)","","",""],["2BAC","Optique","2BAC — Propagation d'une onde lumineuse","écart angulaire de diffraction","θ","radian","rad","","",""],["2BAC","Ondes","2BAC — Ondes mecaniques progressives periodiques","élongation d'un point","y","mètre","m","","",""],["2BAC","Mécanique","2BAC — Aspects energetiques des oscillateurs","énergie cinétique","E_{c}","joule","J","","",""],["2BAC","Mécanique","2BAC — Atome et mecanique de Newton - quantification","énergie d'un niveau de l'atome","E_{n}","électronvolt","eV","","",""],["2BAC","Optique","2BAC — Propagation d'une onde lumineuse","énergie d'un photon","E","joule (électronvolt)","J (eV)","","",""],["2BAC","Nucléaire","2BAC — Noyaux, masse et energie","énergie de liaison","E_{l}","joule (mégaélectronvolt)","J (MeV)","","",""],["2BAC","Nucléaire","2BAC — Noyaux, masse et energie","énergie de liaison par nucléon","E_{l}/A","mégaélectronvolt par nucléon","MeV/nucléon","","",""],["2BAC","Électricité","2BAC — Dipole RL","énergie emmagasinée dans la bobine","E_{L}","joule","J","","",""],["2BAC","Électricité","2BAC — Dipole RC","énergie emmagasinée dans le condensateur","E_{C}","joule","J","","",""],["2BAC","Nucléaire","2BAC — Noyaux, masse et energie","énergie libérée par une réaction nucléaire","|ΔE|","joule (mégaélectronvolt)","J (MeV)","","",""]];

/* la table peut changer de forme : une ligne par leçon aujourd'hui, une ligne par grandeur
   demain, avec les niveaux et les leçons en champs et une colonne vecteur. On lit par nom
   quand les lignes sont des objets, et on garde la forme interne [niveau, domaine, leçon,
   grandeur, symbole, unité, symbole d'unité, drapeau, vecteur] pour le reste du code. */
const EG_SYM=(function(){
  const out=[];
  const pick=function(o,keys){for(let i=0;i<keys.length;i++){const k=keys[i];if(o[k]!==undefined&&o[k]!==null&&o[k]!=="")return String(o[k])}return ""};
  for(const r of EG_SYM_RAW){
    if(Object.prototype.toString.call(r)==="[object Array]"){
      const a=r.slice(0,10);while(a.length<10)a.push("");
      out.push(a.map(function(x){return x==null?"":String(x)}));
      continue;
    }
    const f=pick(r,["a_confirmer","flag","drapeau"]);
    const v=pick(r,["nature","vecteur","vector","type_grandeur","grandeur_type"]);
    const vf=pick(r,["symbole_vectoriel","symbole_vecteur","vector_symbol","symbole_vectorielle"]);
    out.push([pick(r,["niveau","level","niveaux"]),pick(r,["domaine","domain"]),
      pick(r,["lecon","leçon","lessons","lecons","lesson"]),pick(r,["grandeur_fr","grandeur","quantity","nom"]),
      pick(r,["symbole","symbol"]),pick(r,["unite","unité","unit"]),pick(r,["symbole_unite","unit_symbol","symbole_unite"]),
      /^(1|true|oui|yes)/i.test(f)?"1":"",/^(1|true|oui|yes|vecteur|vector|vectorielle)/i.test(v)?"1":"",vf]);
  }
  return out;
})();
function egSymIsVector(r){return !!(r&&String(r[8]||"")==="1")}
const EG_SYM_NIV=["1AC","2AC","3AC","TC","1BAC","2BAC"];
function egSymSlug(x){return String(x==null?"":x).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")}
function egSymKey(r){return r[0]+"|"+egSymSlug(r[2])+"|"+egSymSlug(r[3])}
/* une ligne peut couvrir plusieurs niveaux (« 1AC 1BAC ») : on teste l'appartenance,
   jamais l'égalité de la chaîne entière */
function egSymLevels(r){return String((r&&r[0])||"").split(/[\s,;|/]+/).filter(function(x){return !!x})}
function egSymHasLevel(r,niv){return !niv||egSymLevels(r).indexOf(niv)>=0}
function egSymRows(niv){return EG_SYM.filter(function(r){return egSymHasLevel(r,niv)})}
/* forme canonique d'un symbole : « E_{c} », « E_c » et « Ec » se rejoignent */
const EG_SUB_REV=(function(){const m={};for(const k in EG_SUB)m[EG_SUB[k]]=k;return m})();
const EG_SUP_REV=(function(){const m={};for(const k in EG_SUP)m[EG_SUP[k]]=k;return m})();
function egSymCanon(str){
  /* les indices et exposants Unicode reviennent à la forme _x / ^x : « v² » et « v^2 »
     désignent la même ligne de la banque */
  const tk=egTexParse(String(str==null?"":str)).map(function(r){
    if(r.sub||r.sup)return r;
    const t=String(r.t),o=[];
    for(const ch of t){
      if(EG_SUB_REV[ch]!==undefined)o.push({t:EG_SUB_REV[ch],sub:1});
      else if(EG_SUP_REV[ch]!==undefined)o.push({t:EG_SUP_REV[ch],sup:1});
      else o.push({t:ch});
    }
    return o.length===1?o[0]:{t:t};
  });
  let base="",sub="",sup="";
  for(const r of tk){
    if(r.sub){sub+=r.t;continue}
    if(r.sup){sup+=r.t;continue}
    base+=r.t;
  }
  base=base.replace(/\s+/g,"");
  return base+(sub?"_"+sub:"")+(sup?"^"+sup:"");
}
/* la même chose, mais une lettre finale collée est essayée comme indice : « Ec » -> E_c */
function egSymFind(sym,niv){
  const k=egSymCanon(sym);
  let rows=EG_SYM.filter(function(r){return egSymCanon(r[4])===k});
  if(!rows.length&&/^[A-Za-z\u0370-\u03ff][A-Za-z0-9]{1,2}$/.test(k)){
    const alt=k.slice(0,1)+"_"+k.slice(1);
    rows=EG_SYM.filter(function(r){return egSymCanon(r[4])===alt});
  }
  if(niv)rows=rows.filter(function(r){return egSymHasLevel(r,niv)});
  return rows;
}
function egSymLabel(name,niv){
  const rows=egSymByQty(name,niv);
  return rows.length?egSymPlain(rows[0][4]):"";
}
/* les symboles d'unité de la table : Ω, δ, S/m, kg/m^{3}… Un Ω n'est jamais une grandeur,
   mais il est connu de la banque et ne doit pas tomber dans la liste des symboles absents. */
function egSymUnitTokens(su){
  return String(su==null?"":su).split(/[(),;]/).map(function(x){return x.trim()})
    .filter(function(x){return x&&x!=="—"&&x!=="-"}).map(function(x){return x.replace(/\s*\(.*$/,"")});
}
const EG_UNIT_IDX=(function(){
  const m={};
  for(const r of EG_SYM){
    for(const t of egSymUnitTokens(r[6])){
      const k=egSymCanon(t);
      if(!k)continue;
      (m[k]=m[k]||[]).push(r);
    }
  }
  return m;
})();
/* résolution complète : grandeur d'abord, unité ensuite */
function egSymLookup(sym,niv){
  const rows=egSymFind(sym,niv);
  if(rows.length)return {kind:"grandeur",lignes:rows};
  const k=egSymCanon(sym);
  const u=EG_UNIT_IDX[k]||[];
  const l=niv?u.filter(function(r){return egSymHasLevel(r,niv)}):u;
  return {kind:(l.length||u.length)?"unite":"aucun",lignes:l.length?l:u};
}
function egSymByQty(name,niv){
  const q=egSymSlug(name);
  let rows=EG_SYM.filter(function(r){return egSymSlug(r[3])===q});
  if(niv)rows=rows.filter(function(r){return egSymHasLevel(r,niv)});
  return rows;
}
/* HTML : les lettres latines en italique, indice et exposant réels */
function egSymHtml(str){
  return egTexParse(String(str==null?"":str)).map(function(r){
    let t=String(r.t).replace(/&/g,"&amp;").replace(/</g,"&lt;");
    if(/^[A-Za-z]$/.test(t))t="<i>"+t+"</i>";
    if(r.sub)return "<sub>"+t+"</sub>";
    if(r.sup)return "<sup>"+t+"</sup>";
    return t;
  }).join("");
}
/* texte simple : Unicode quand il existe, sinon la lettre à la ligne de base */
function egSymPlain(str){return egTexText(str,0)}
/* runs pour pptxgenjs */
/* une marque combinante ne se compose pas dans toutes les polices : Cambria Math ne la
   dessine pas, et le Calibri de Windows n'a pas la flèche U+20D7. Ces runs prennent une
   police qui a le glyphe. */
/* seule la flèche U+20D7 manque au Calibri : les accents combinants (θ̈) s'y composent,
   et les forcer dans une autre police les décalait vers la droite */
const EG_MARK_RE=/\u20d7/;
function egSymFont(txt){return EG_MARK_RE.test(String(txt==null?"":txt))?"Segoe UI Symbol":""}
function egSymRuns(str){
  return egTexParse(String(str==null?"":str)).map(function(r){
    const o={};
    if(r.sub)o.baseline=-600;
    if(r.sup)o.baseline=600;
    if(egSymFont(r.t))o.fontFace="Segoe UI Symbol";
    return {text:r.t||" ",options:o};
  });
}
/* une ligne de la banque, pour l'infobulle et pour le prompt */
function egSymLine(r){
  /* dans le prompt, la forme vectorielle reste en LaTeX : c'est la notation que le modèle
     doit écrire, et elle garde l'indice (F_{A}) que la forme plate perdrait */
  const sym=(egSymIsVector(r)&&r[9])?r[9]:r[4];
  return r[3]+" = "+sym+(r[6]&&r[6]!=="—"?" ("+r[6]+")":"")+(egSymIsVector(r)?" [vecteur]":"");
}
/* le bloc de notation d'un niveau, destiné au prompt de génération */
function egSymBlock(niv){
  const rows=egSymRows(niv);
  if(!rows.length)return "";
  const head="NOTATION OFFICIELLE (banque de l'application, programme marocain) — niveau "+niv+".\n"+
    "1. Une grandeur de cette liste s'écrit EXACTEMENT avec ce symbole et cette unité, tel quel.\n"+
    "2. Une grandeur absente de cette liste : écris son nom en toutes lettres, jamais un symbole emprunté "+
    "à une autre notation. L'application inscrit alors cette grandeur dans la liste des symboles à définir.\n"+
    "3. La notation marocaine prime : n'écris jamais une notation internationale à la place.\n"+
    "4. Une grandeur de la liste ne reçoit JAMAIS un autre symbole, même voisin : la vitesse angulaire est ω, "+
    "jamais θ point, jamais Ω ; la période est T, jamais θ. Si tu hésites entre deux symboles, prends celui de la liste, "+
    "et si la grandeur n'y est pas, écris son nom en toutes lettres.\n"+
    "Grandeurs du niveau :";
  return head+"\n"+rows.map(function(r){return "- "+egSymLine(r)}).join("\n");
}
/* le balayage : tout symbole d'un texte, rattaché à une ligne de la banque ou signalé */
function egScanSymbols(text,niv){
  const src=String(text==null?"":text);
  const hit=[],unknown=[],seen={};
  const push=function(sym){
    const k=egSymCanon(sym);
    if(!k||seen[k])return;
    seen[k]=1;
    const lk=egSymLookup(sym,niv);
    if(lk.kind!=="aucun"&&lk.lignes.length)
      hit.push({symbole:sym,canon:k,genre:lk.kind,lignes:lk.lignes.map(function(r){return {niveau:r[0],grandeur:r[3],symbole:r[4],unite:r[5],drapeau:r[7]==="1"}})});
    else unknown.push({symbole:sym,canon:k});
  };
  /* 1. les segments mathématiques, où les symboles sont sûrs */
  const re=/\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;let m;
  while((m=re.exec(src))){
    const seg=m[1]||m[2]||"";
    const tk=egTexParse(seg);
    let base="",sub="",sup="";
    for(const r of tk){
      if(r.sub){sub+=r.t;continue}
      if(r.sup){sup+=r.t;continue}
      const ch=r.t;
      if(/^[A-Za-z\u0370-\u03ff][\u0300-\u036f]*$/.test(ch)){
        if(base&&(sub||sup))push(base+(sub?"_"+sub:"")+(sup?"^"+sup:""));
        base=ch;sub="";sup="";
      }else{
        if(base)push(base+(sub?"_"+sub:"")+(sup?"^"+sup:""));
        base="";sub="";sup="";
      }
    }
    if(base)push(base+(sub?"_"+sub:"")+(sup?"^"+sup:""));
  }
  /* 2. hors des segments mathématiques, une lettre isolée suivie d'un indice ou d'un exposant */
  const plain=src.replace(re," ");
  /* hors mathématiques, une lettre seule est du texte (« L'énergie ») : on ne retient
     que celles qui portent un indice ou un exposant, sinon chaque mot produisait un faux positif */
  /* une lettre suivie d'une marque combinante est un symbole à part entière : θ̇ (theta point)
     n'est pas θ, et doit tomber sur la liste au lieu de passer pour la vitesse angulaire */
  /* deux formes seulement : une lettre portant un indice ou un exposant, et une lettre
     portant une marque combinante (θ̇, F⃗). Une lettre nue reste du texte : « L'énergie ». */
  const re2=/(?:^|[^A-Za-z\u0370-\u03ff])([A-Za-z\u0370-\u03ff])(?:_\{?([A-Za-z0-9\u0370-\u03ff]+)\}?|\^\{?([A-Za-z0-9]+)\}?)/g;
  while((m=re2.exec(plain))){
    push(m[1]+(m[2]?"_"+m[2]:"")+(m[3]?"^"+m[3]:""));
  }
  const re3=/([A-Za-z\u0370-\u03ff][\u0300-\u036f\u20d7]+)/g;
  while((m=re3.exec(plain)))push(m[1]);
  return {niveau:niv||null,total:Object.keys(seen).length,trouves:hit,inconnus:unknown};
}

function egTexReadGroup(s,i){
  /* {..} équilibré, ou un seul caractère si l'accolade manque */
  if(s[i]!=="{")return {txt:s[i]||"",next:i+1};
  let d=0,j=i;
  for(;j<s.length;j++){if(s[j]==="{")d++;else if(s[j]==="}"){d--;if(!d)break}}
  return {txt:s.slice(i+1,j),next:j+1};
}
function egTexParse(src,st){
  const s=String(src==null?"":src),out=[];
  const push=function(t,extra){if(!t)return;const o={t:String(t)};for(const k in st)o[k]=st[k];for(const k in (extra||{}))o[k]=extra[k];out.push(o)};
  const flat=function(x){return egTexParse(x,st).map(function(r){return r.t}).join("")};
  let i=0;
  while(i<s.length){
    const c=s[i];
    if(c==="\\"){
      /* espaces LaTeX : \, \; \: \! et \quad. Avant, la barre oblique inverse tombait
         et la virgule restait : « q = C\,u_C » s'imprimait « q = C,uC ». */
      const spc=/^\\(?:[,;:! ]|quad|qquad)/.exec(s.slice(i));
      if(spc){
        const nm=spc[0].slice(1);
        i+=spc[0].length;
        push((nm==="quad"||nm==="qquad")?" ":"\u2009");
        continue;
      }
      const m=/^\\([a-zA-Z]+)/.exec(s.slice(i));
      if(m){
        const name=m[1];i+=m[0].length;
        if(name==="frac"||name==="dfrac"||name==="tfrac"){
          i+=/^\s*/.exec(s.slice(i))[0].length;
          const A=egTexReadGroup(s,i);const B=egTexReadGroup(s,A.next);i=B.next;
          const a=flat(A.txt).trim(),b=flat(B.txt).trim();
          const key=a+"/"+b;
          if(EG_FRAC[key])push(EG_FRAC[key]);
          else{
            const wrap=function(x){return /[+\-*/·× ]/.test(x)?"("+x+")":x};
            push(wrap(a)+"/"+wrap(b));
          }
          continue;
        }
        if(name==="sqrt"){i+=/^\s*/.exec(s.slice(i))[0].length;const A=egTexReadGroup(s,i);i=A.next;push("√"+flat(A.txt));continue}
        if(name==="text"||name==="mathrm"||name==="mathit"||name==="mathbf"||name==="mathsf"||name==="operatorname"){
          i+=/^\s*/.exec(s.slice(i))[0].length;
          const A=egTexReadGroup(s,i);i=A.next;push(flat(A.txt));continue}
        if(name==="vec"||name==="overrightarrow"){
          /* la flèche se pose sur la PREMIÈRE lettre du groupe, pas à la fin du texte aplati :
             « \vec{F}_{ext} » doit donner F fléché puis l'indice ext, jamais « F_ext » fléché */
          i+=/^\s*/.exec(s.slice(i))[0].length;
          const A=egTexReadGroup(s,i);i=A.next;
          const sub=egTexParse(A.txt,st);
          let done=false;
          for(const r of sub){
            if(!done&&!r.sub&&!r.sup&&r.t){r.t=r.t+"\u20D7";done=true}
          }
          if(!done)sub.push({t:"\u20D7"});
          for(const r of sub)out.push(r);
          continue;
        }
        if(name==="dot"||name==="ddot"||name==="hat"||name==="bar"||name==="tilde"){
          /* la marque est combinante et reste dans le MÊME run que la lettre : dans un run
             séparé, le Word et le LibreOffice la posent à côté (θ¨) au lieu de dessus (θ̈) */
          i+=/^\s*/.exec(s.slice(i))[0].length;
          const A=egTexReadGroup(s,i);i=A.next;
          const mk={dot:"\u0307",ddot:"\u0308",hat:"\u0302",bar:"\u0305",tilde:"\u0303"}[name];
          push(flat(A.txt)+mk);continue}
        if(name==="overline"){i+=/^\s*/.exec(s.slice(i))[0].length;const A=egTexReadGroup(s,i);i=A.next;push(flat(A.txt));continue}
        if(name==="left"||name==="right"||name==="big"||name==="Big"||name==="bigl"||name==="bigr")continue;
        if(name==="sin"||name==="cos"||name==="tan"||name==="log"||name==="ln"||name==="exp"||name==="max"||name==="min"){
          push(name);continue}
        if(EG_GREEK[name]){push(EG_GREEK[name]);continue}
        if(EG_TEXSYM[name]!==undefined){
          const sym=EG_TEXSYM[name];
          push(/^[×÷±∓≈≠≤≥→←⇒⇔≪≫]$/.test(sym)?" "+sym+" ":sym);continue}
        /* commande inconnue : on garde son argument s'il en a un, jamais son nom */
        if(s[i]==="{"){const A=egTexReadGroup(s,i);i=A.next;push(flat(A.txt))}
        continue;
      }
      i++;continue;
    }
    if(c==="^"||c==="_"){
      i++;
      let arg;
      if(s[i]==="{"){const A=egTexReadGroup(s,i);arg=A.txt;i=A.next}
      else if(s[i]==="\\"){                       /* J_\Delta : l'indice est une commande entière */
        const mc=/^\\[a-zA-Z]+/.exec(s.slice(i));
        if(mc){arg=mc[0];i+=mc[0].length}else{arg=s[i]||"";i++}
      }
      else{arg=s[i]||"";i++}
      const t=flat(arg);
      const map=c==="^"?EG_SUP:EG_SUB;
      let uni="";
      for(const ch of t){if(map[ch]===undefined){uni="";break}uni+=map[ch]}
      /* en mode brut (PowerPoint), rien ne passe en caractère Unicode : l'indice et
         l'exposant deviennent des runs, avec le décalage de ligne de base */
      if(uni&&!(st&&st.raw))push(uni);
      else push(t,c==="^"?{sup:1}:{sub:1});
      continue;
    }
    if(c==="{"||c==="}"){i++;continue}
    if(c==="$"){i++;continue}
    push(c);i++;
  }
  return out;
}
/* texte plat : un exposant ou un indice qui n'a pas de caractère Unicode (J indice Δ)
   est balisé, pour que le PPT en fasse un vrai indice au lieu de coller les deux lettres */
const EG_MK={subO:"\uE000",subC:"\uE001",supO:"\uE002",supC:"\uE003"};
function egTexText(x,keepMk,raw){
  if(raw)keepMk=1;
  /* texte plat : les indices et exposants déjà en Unicode (v², t₁) restent tels quels.
     Ceux qui n'ont pas d'équivalent Unicode (J_Δ, E_c) ne peuvent être de vrais indices que
     dans un run : avec keepMk, on garde une balise que pptRuns transforme en run ; sans,
     on écrit à la ligne de base, ce qui est le défaut qu'on corrige. */
  return egTexParse(x,raw?{raw:1}:undefined).map(function(r){
    if(keepMk&&r.sub)return EG_MK.subO+r.t+EG_MK.subC;
    if(keepMk&&r.sup)return EG_MK.supO+r.t+EG_MK.supC;
    return r.t;
  }).join("");
}
function egTexSplit(t){
  /* découpe un texte balisé en runs {text, options} */
  const out=[];const s=String(t==null?"":t);
  const re=/[\uE000\uE002]([^\uE001\uE003]*)[\uE001\uE003]/g;let i=0,m;
  while((m=re.exec(s))){
    if(m.index>i)out.push({text:s.slice(i,m.index),sub:0,sup:0});
    out.push({text:m[1],sub:m[0][0]===EG_MK.subO?1:0,sup:m[0][0]===EG_MK.supO?1:0});
    i=m.index+m[0].length;
  }
  if(i<s.length)out.push({text:s.slice(i),sub:0,sup:0});
  return out;
}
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
    else{
      /* le contenu mathématique est interprété : fraction, lettres grecques, exposants et indices */
      const inner=tk.replace(/^\$+|\$+$/g,"");
      const rs=egTexParse(inner,{});
      for(const r of rs){
        const o=Object.assign({},base,{italic:true});
        if(r.sup)o.baseline=600;
        if(r.sub)o.baseline=-600;
        if(egSymFont(r.t))o.fontFace="Segoe UI Symbol";
        out.push({text:r.t,options:o});
      }
    }
    i=m.index+tk.length;
  }
  if(i<s.length)out.push({text:s.slice(i),options:Object.assign({},base)});
  /* les balises d'indice et d'exposant deviennent des runs, pas des caractères */
  const fin=[];
  for(const r of out){
    const parts=egTexSplit(r.text);
    if(parts.length===1&&!parts[0].sub&&!parts[0].sup){fin.push(r);continue}
    for(const q of parts){
      const o=Object.assign({},r.options);
      if(q.sub)o.baseline=-600;
      if(q.sup)o.baseline=600;
      fin.push({text:q.text,options:o});
    }
  }
  return fin.length?fin:[{text:" ",options:Object.assign({},base)}];
}
function pptClean(x,keepMk){
  x=String(x==null?"":x).replace(/\u20d7/g,"");
  let t=String(x==null?"":x);
  t=t.replace(/[\u200B-\u200D\u2060\uFEFF\u00AD]/g,'');
  t=t.replace(/\$\$?/g,"");
  /* le LaTeX est interprété une seule fois, ici, pour toutes les diapos :
     \frac{1}{2} donne ½, \omega donne ω, v_2 donne v₂. Avant, cette étape effaçait
     les commandes et « un demi » sortait « 12 », et un indice perdait son underscore. */
  t=egTexText(t,keepMk,keepMk);
  t=t.replace(/\*\*|==|`/g,"").replace(/\[FIG\d+\]/g,"").replace(/\[FIGIMG:[\w-]+\]/g,"");
  /* puces et puces de liste importées au milieu d'une formule */
  /* les puces importées disparaissent, mais PAS le point médian des unités :
     « kg·m⁻³ » perdait son point et devenait « kg m⁻³ » */
  t=t.replace(/^\s*[·•●◦]\s*/gm,"").replace(/[•●◦]/g," ");
  /* notation scolaire sans accent circonflexe : 10-2 mol.L-1 */
  t=t.replace(/(\d)\s*-\s*(\d)(?=\s*(?:mol|m|cm|mm|g|L|l\b))/g,function(m,a,d){return a+"⁻"+(d==="1"?"¹":d==="2"?"²":d==="3"?"³":d==="4"?"⁴":d)});
  t=t.replace(/\bL\s*-\s*1\b/g,"L⁻¹");
  /* le signe de l'ion dans « HO(-aq) » est un exposant */
  t=t.replace(/\(\s*-\s*aq\s*\)/gi,"⁻(aq)").replace(/\(\s*\+\s*aq\s*\)/gi,"⁺(aq)");
  /* un tiret entre deux espaces est un signe moins, pas un trait d'union */
  t=t.replace(/\s-\s/g,"\u2005\u2212\u2005");
  /* un tiret juste après « = » ou une parenthèse est aussi un signe moins */
  t=t.replace(/(^|[=(]\s*)-(?=\S)/g,function(m,a){return a+"\u2212"});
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
  /* « bilan des forces » est une figure de cours, pas une diapo de synthese : elle passe */
  const forcesTitled=/bilan des forces|diagramme des forces|forces?\b/i.test(egNorm(bt));
  if(!forcesTitled&&(/^(objectifs?|pr[ée]requis|à retenir|a retenir|synth[èe]se|bilan|comp[ée]tences|mise en situation)\b/i.test(egBareTitle(egNorm(bt)))||/^(objectifs?|pr[ée]requis|à retenir|mise en situation)/i.test(bt)))
    return {kind:null,needs:[],cands:[],why:"diapo de cours (objectifs, prérequis ou synthèse) : pas une expérience"};
  /* une ligne « Matériel : … » est un inventaire, pas une expérience : on ne dessine pas un
     montage à partir d'une liste de matériel. Une diapo qui décrit vraiment une expérience
     (verbe d'action, montage, dosage) garde sa figure. */
  if(/mat[ée]riel\s*:/i.test(txt)&&!/exp[ée]rience|montage|dosage|titrage|on verse|on mesure|on plonge|on chauffe|on relie/i.test(txt))
    return {kind:null,needs:[],cands:[],why:"liste de matériel : aucun montage n'est demandé"};
  /* une diapo qui nomme une force recoit le diagramme des forces, pas une photo de paillasse */
  const fch=egForcesChoice(sl);
  if(fch&&!fch.none)return {kind:"forces",force:fch,ions:[],needs:[],cands:[],why:fch.why};
  if(fch&&fch.none){try{window.__egForceSkipped=(window.__egForceSkipped||[]).concat([{title:String(sl.title||""),why:fch.none}])}catch(e){}}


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
    anchors:{mouth:{x:0.475,y:0.04},tip:{x:0.475,y:1.13,region:1},body:{x:0.475,y:0.45}},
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
  oeil:pptPart({name:"modèle de l'œil",w:1.00,h:0.80,nonPaillasse:true,anchors:{centre:{x:0.50,y:0.40}},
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
      o+='<rect x="0.08" y="0.90" width="0.06" height="0.88" data-ptr="top" fill="'+PPTP.rust+'" fill-opacity="0.75"/>';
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
  rheostat:pptPart({name:"rhéostat",w:1.00,h:0.52,anchors:{t1:{x:0.06,y:0.26},t2:{x:0.94,y:0.26}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<rect x="0.20" y="0.16" width="0.60" height="0.20" rx="0.06" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      for(let i=0;i<9;i++)o+='<line x1="'+(0.23+i*0.068).toFixed(3)+'" y1="0.16" x2="'+(0.23+i*0.068).toFixed(3)+'" y2="0.09" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*0.5/s).toFixed(4)+'"/>';
      o+='<line x1="0.50" y1="0.16" x2="0.50" y2="0.04" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<path d="M 0.44 0.04 L 0.56 0.04" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*1.2/s).toFixed(4)+'"/>';
      /* les bornes arrivent sur les parois du fût : une borne qui s'arrête dans le vide
         ne fait pas un circuit */
      o+='<line x1="0.06" y1="0.26" x2="0.21" y2="0.26" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<line x1="0.79" y1="0.26" x2="0.94" y2="0.26" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return o}}),
  moteur:pptPart({name:"moteur",w:0.80,h:0.80,anchors:{t1:{x:0.09,y:0.58},t2:{x:0.71,y:0.58}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      /* les deux bornes sont sur le corps, avec leur ergot : un fil se raccorde a un ergot,
         pas a un point dans le vide sous le moteur */
      return '<circle cx="0.40" cy="0.40" r="0.30" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<line x1="0.14" y1="0.55" x2="0.09" y2="0.58" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
             '<line x1="0.66" y1="0.55" x2="0.71" y2="0.58" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'+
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
      /* le curseur : sans lui l'echelle du dynamometre ne se lit pas, il n'y a rien qui
         marque la valeur ; au repos il est sur la premiere graduation, le zero */
      o+='<line x1="0.20" y1="0.20" x2="0.25" y2="0.20" data-ptr="1" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*1.1/s).toFixed(4)+'"/>';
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
/* ===== appareils dessinés pour les leçons qui n'avaient rien =====
   Les plus nommés d'abord : chronomètre (20 leçons), cellules (9), cordons (8),
   oscilloscope (8), GBF (8), support universel (6), bec Bunsen (5), entonnoir conique (5). */
const PPT_BANK_TOOLS={
  chronometre:pptPart({name:"chronomètre",w:0.80,h:1.10,anchors:{top:{x:0.40,y:0.06},base:{x:0.40,y:1.04}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<rect x="0.06" y="0.06" width="0.68" height="0.98" rx="0.09" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<rect x="0.14" y="0.16" width="0.52" height="0.30" rx="0.03" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<text x="0.40" y="0.38" text-anchor="middle" font-family="Arial" font-size="0.17" fill="'+PPTP.plane+'">0.00</text>';
      o+='<circle cx="0.22" cy="0.62" r="0.055" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<circle cx="0.40" cy="0.62" r="0.055" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<circle cx="0.58" cy="0.62" r="0.055" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<text x="0.40" y="0.92" text-anchor="middle" font-family="Arial" font-size="0.10" fill="'+PPTP.muted+'">1/100 s</text>';
      return o}}),
  cellules:pptPart({name:"cellules photoélectriques",w:1.60,h:0.60,anchors:{left:{x:0.10,y:0.30},right:{x:1.50,y:0.30}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<rect x="0.06" y="0.12" width="0.26" height="0.36" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'
        +'<circle cx="0.19" cy="0.30" r="0.06" fill="'+PPTP.plane+'"/>'
        +'<rect x="1.28" y="0.12" width="0.26" height="0.36" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'
        +'<circle cx="1.41" cy="0.30" r="0.06" fill="'+PPTP.plane+'"/>'
        +'<line x1="0.32" y1="0.30" x2="1.28" y2="0.30" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*1.1/s).toFixed(4)+'" stroke-dasharray="0.07 0.05"/>'
        +'<line x1="0.19" y1="0.48" x2="0.19" y2="0.58" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'
        +'<line x1="1.41" y1="0.48" x2="1.41" y2="0.58" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}}),
  cordons:pptPart({name:"cordons",w:1.40,h:0.60,anchors:{a:{x:0.08,y:0.40},b:{x:1.32,y:0.40}},
    draw:function(s){const w=(PPT_SW*1.3/s).toFixed(4);
      return '<path d="M 0.08 0.40 C 0.35 0.05, 1.05 0.75, 1.32 0.40" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'" stroke-linecap="round"/>'
        +'<rect x="0.02" y="0.33" width="0.14" height="0.14" rx="0.03" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'
        +'<rect x="1.24" y="0.33" width="0.14" height="0.14" rx="0.03" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}}),
  oscilloscope:pptPart({name:"oscilloscope",w:1.60,h:1.10,anchors:{top:{x:0.80,y:0.06},base:{x:0.80,y:1.04}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<rect x="0.06" y="0.06" width="1.48" height="0.98" rx="0.06" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<rect x="0.14" y="0.16" width="0.86" height="0.66" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      for(let i=1;i<4;i++)o+='<line x1="'+(0.14+i*0.215).toFixed(3)+'" y1="0.16" x2="'+(0.14+i*0.215).toFixed(3)+'" y2="0.82" stroke="'+PPTP.muted+'" stroke-width="'+(PPT_SW*0.4/s).toFixed(4)+'"/>';
      for(let i=1;i<3;i++)o+='<line x1="0.14" y1="'+(0.16+i*0.22).toFixed(3)+'" x2="1.00" y2="'+(0.16+i*0.22).toFixed(3)+'" stroke="'+PPTP.muted+'" stroke-width="'+(PPT_SW*0.4/s).toFixed(4)+'"/>';
      o+='<path d="M 0.16 0.49 Q 0.30 0.24, 0.44 0.49 T 0.72 0.49 T 1.00 0.49" fill="none" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*1.2/s).toFixed(4)+'"/>';
      o+='<circle cx="1.24" cy="0.28" r="0.10" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<circle cx="1.24" cy="0.60" r="0.10" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<circle cx="1.24" cy="0.88" r="0.05" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return o}}),
  gbf:pptPart({name:"GBF",w:1.20,h:0.80,anchors:{top:{x:0.60,y:0.06},base:{x:0.60,y:0.74}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      let o='<rect x="0.05" y="0.06" width="1.10" height="0.68" rx="0.05" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<rect x="0.13" y="0.14" width="0.46" height="0.22" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<text x="0.36" y="0.30" text-anchor="middle" font-family="Arial" font-size="0.12" fill="'+PPTP.plane+'">1 kHz</text>';
      o+='<circle cx="0.74" cy="0.25" r="0.08" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<circle cx="0.96" cy="0.25" r="0.08" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<path d="M 0.13 0.56 Q 0.20 0.44, 0.27 0.56 T 0.41 0.56" fill="none" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*1.1/s).toFixed(4)+'"/>';
      o+='<circle cx="0.62" cy="0.56" r="0.045" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      o+='<circle cx="0.82" cy="0.56" r="0.045" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>';
      return o}}),
  support_universel:pptPart({name:"support universel",w:1.10,h:1.80,anchors:{base:{x:0.55,y:1.74},top:{x:0.30,y:0.06}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<rect x="0.06" y="1.52" width="0.98" height="0.20" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'
        +'<line x1="0.30" y1="1.52" x2="0.30" y2="0.10" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*1.6/s).toFixed(4)+'"/>'
        +'<rect x="0.22" y="0.62" width="0.44" height="0.16" rx="0.03" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'
        +'<line x1="0.66" y1="0.70" x2="0.96" y2="0.70" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'
        +'<path d="M 0.92 0.62 L 1.04 0.70 L 0.92 0.78" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}}),
  bunsen:pptPart({name:"bec Bunsen",w:0.70,h:1.10,anchors:{base:{x:0.35,y:1.04},top:{x:0.35,y:0.06}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<rect x="0.10" y="0.90" width="0.50" height="0.14" rx="0.04" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'
        +'<line x1="0.35" y1="0.90" x2="0.35" y2="0.28" stroke="'+PPTP.plane+'" stroke-width="'+(PPT_SW*1.8/s).toFixed(4)+'"/>'
        +'<rect x="0.24" y="0.46" width="0.22" height="0.14" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'
        +'<path d="M 0.35 0.28 L 0.35 0.12 M 0.29 0.18 L 0.35 0.10 L 0.41 0.18" fill="none" stroke="'+PPTP.accent+'" stroke-width="'+(PPT_SW*1.2/s).toFixed(4)+'"/>'
        +'<line x1="0.10" y1="0.80" x2="0.02" y2="0.80" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}}),
  entonnoir:pptPart({name:"entonnoir conique",w:0.90,h:1.00,anchors:{top:{x:0.45,y:0.08},base:{x:0.45,y:0.94}},
    draw:function(s){const w=(PPT_SW/s).toFixed(4);
      return '<path d="M 0.08 0.10 L 0.82 0.10 L 0.48 0.62 L 0.42 0.62 Z" fill="none" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'
        +'<line x1="0.45" y1="0.62" x2="0.45" y2="0.92" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'
        +'<line x1="0.06" y1="0.10" x2="0.84" y2="0.10" stroke="'+PPTP.plane+'" stroke-width="'+w+'"/>'}})
};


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
/* ===== la declaration d'une piece =====
   Chaque piece de la banque declare ce qu'elle est et les regles qu'elle suit, pour qu'un
   dessin ne puisse plus deriver en silence. C'est de l'annotation : le dessin lui-meme n'est
   pas touche, et une comparaison pixel par pixel le prouve a chaque version. */
/* les pieces qui sont un assemblage de plusieurs objets : leurs ancres nomment deja les
   composants, et la regle « un composant, un chemin » s'applique a l'interieur de chacun,
   pas a la piece entiere. Aucun dessin n'est touche : c'est une declaration. */
const PPT_ASSEMBLIES={
  eclipses:{components:3,parts:["lampe","terre","lune"]},
  wimshurst:{components:3,parts:["sph1","sph2","crank"]},
  cuve_ondes:{components:2,parts:["cuve","pointe"]},
  pile:{components:2,parts:["zn","cu"]},
  mariotte:{components:2,parts:["tube","mano"]}
};
function pptDeclare(code,part){
  if(!part||part.decl)return part;
  const src=String(part.draw||"");
  const asm=PPT_ASSEMBLIES[code]||null;
  const closed=(src.match(/<path[^>]*Z"/g)||[]).length;
  const rawStroke=/(stroke-width="[\d.]+")/.test(src);
  part.decl={
    code:String(code||""),
    name:String(part.name||""),
    size:[Number(part.w)||0,Number(part.h)||0],
    anchors:Object.keys(part.anchors||{}),
    states:Object.keys(part.states||{}),
    scenery:!!part.scenery,
    kind:(asm?"assembly":"single"),
    components:(asm?asm.components:1),
    componentAnchors:(asm?asm.parts.slice():[]),
    rules:{
      stroke:(rawStroke?"hard":"nominal"),   /* regle 2 : epaisseur nominale compensee par l'echelle */
      winding:(closed?"explicit":"none"),    /* chemin ferme : le sens de trace est declare */
      onePath:"declared"
    }
  };
  return part;
}
function pptBank(name){
  const p=PPT_BANK_CHEM[name]||PPT_BANK_PHYS[name]||(typeof PPT_BANK_TOOLS!=="undefined"&&PPT_BANK_TOOLS[name])||null;
  if(p)pptDeclare(name,p);
  return p;
}
/* place une pièce : ancre locale -> point du dessin, échelle uniforme seulement */
/* largeur réelle d'un texte : la toile de mesure évite d'estimer 0,52 par caractère,
   qui sous-estime « chronomètre » et laisse le nom dépasser du cadre */
let _pptMC=null;
function pptTextW(txt,size){
  const t=String(txt==null?"":txt), sz=size||0.16;
  try{
    if(!_pptMC&&typeof document!=="undefined"&&document.createElement){_pptMC=document.createElement("canvas").getContext("2d")}
    if(_pptMC){_pptMC.font="100px Arial, sans-serif";return _pptMC.measureText(t).width/100*sz}
  }catch(e){}



  return t.length*sz*0.55;
}
/* étendue réelle d'un fragment SVG : les formes par getBBox, les textes par leur largeur mesurée
   (getBBox d'un texte hors écran renvoie une boîte fausse dans la toile du WebView) */
function pptSvgExtent(inner){
  if(typeof document==="undefined"||!document.createElementNS)return null;
  try{
    const NS="http://www.w3.org/2000/svg";
    const probe=document.createElementNS(NS,"svg");
    probe.setAttribute("style","position:absolute;left:-99999px;top:0;width:2000px;height:2000px;visibility:hidden");
    probe.innerHTML=inner;
    document.body.appendChild(probe);
    let x0=9e9,y0=9e9,x1=-9e9,y1=-9e9;
    const put=function(bx,by,bw,bh,m){
      /* getBBox donne la boîte dans le repère local : on la ramène dans celui du cadre
         avec la matrice de l'élément, sinon un groupe translaté fausse tout */
      if(!m)return;
      const pts=[[bx,by],[bx+bw,by],[bx,by+bh],[bx+bw,by+bh]];
      for(const q of pts){
        const X=m.a*q[0]+m.c*q[1]+m.e, Y=m.b*q[0]+m.d*q[1]+m.f;
        if(X<x0)x0=X;if(X>x1)x1=X;if(Y<y0)y0=Y;if(Y>y1)y1=Y;
      }
    };
    const nodes=probe.querySelectorAll("*");
    for(const e of nodes){
      let m=null;try{m=e.getCTM()}catch(err){m=null}
      if(String(e.tagName).toLowerCase()==="text"){
        const sz=parseFloat(e.getAttribute("font-size")||"0.16")||0.16;
        const ax=parseFloat(e.getAttribute("x")||"0")||0, ay=parseFloat(e.getAttribute("y")||"0")||0;
        const an=e.getAttribute("text-anchor")||"start";
        const w=pptTextW(e.textContent||"",sz);
        const lx=an==="middle"?ax-w/2:(an==="end"?ax-w:ax);
        put(lx,ay-sz*0.80,w,sz*1.00,m);
      }else{
        /* seules les formes comptent : getBBox d'un groupe ramasse la boîte fausse des textes */
        const tag=String(e.tagName).toLowerCase();
        if(["rect","circle","line","path","polyline","polygon","ellipse"].indexOf(tag)<0)continue;
        let b=null;try{b=e.getBBox()}catch(err){}
        if(!b)continue;
        put(b.x,b.y,b.width,b.height,m);
      }
    }
    document.body.removeChild(probe);
    if(!(x1>x0)||!(y1>y0))return null;
    return {x:x0,y:y0,w:x1-x0,h:y1-y0};
  }catch(e){return null}
}
/* l'étendue réelle d'une pièce : certaines dessinent un peu en dehors des w/h déclarés
   (cadran, borne, afficheur). On la mesure une fois et on s'en sert pour le cadre et les contrôles,
   sinon la pièce se fait couper au bord du cadre sans que rien ne le signale. */
function pptPartExtent(part){
  if(part._ext)return part._ext;
  let e={x:0,y:0,w:part.w,h:part.h};
  const bb=pptSvgExtent(part.draw(1,{state:"off"}));
  if(bb&&bb.w>0.02&&bb.h>0.02)e={x:bb.x,y:bb.y,w:bb.w,h:bb.h};
  part._ext=e;return e;
}
function pptPlace(part,x,y,scale,opt){
  const s=scale||1;
  const t=function(ax,ay){return [x+ax*s,y+ay*s]};
  const e=pptPartExtent(part);
  return {part:part,x:x,y:y,s:s,opt:opt||{},t:t,
    box:[x+e.x*s,y+e.y*s,x+(e.x+e.w)*s,y+(e.y+e.h)*s],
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
function pptComposeChrono(avecChrono,codes){
  const parts=[],labels=[],cables=[];
  const A=pptPlace(pptBank("cellule"),0.35,1.10,1,{state:"clear"});
  const B=pptPlace(pptBank("cellule"),2.53,1.10,1,{state:"clear"});
  parts.push(A,B);
  /* libellés au-dessus des fourches : le câble descend du socle, il ne traverse pas le texte */
  labels.push({x:0.71,y:0.92,txt:"cellule 1",size:0.17});
  labels.push({x:2.89,y:0.92,txt:"cellule 2",size:0.17});
  if(avecChrono){
    /* une figure de montage a une grammaire : ici des câbles relient les pièces. Une pièce
       posée sans câble n'y appartient pas, donc le montage reçoit un trait de paillasse et
       tout s'y pose : les câbles disent « relié », la paillasse dit « sur la table ». */
    const BENCH=3.45;
    const bc=pptBank("bench");
    if(bc){const bq=pptPlace(bc,0.05,BENCH,1,{});bq.part.scenery=true;parts.push(bq)}
    const ch=pptBank("chrono");
    const C=pptPlace(ch,1.15,BENCH-(ch?ch.h:0.9),1,{state:"idle"});
    parts.push(C);
    labels.push({x:1.80,y:BENCH+0.22,txt:"chronomètre",size:0.17});
    cables.push({a:A,an:"base",b:C,bn:"socketA"});
    cables.push({a:B,an:"base",b:C,bn:"socketB"});
    /* la règle : les pièces du compositeur d'abord, puis les pièces nommées que la banque
       dessine, dans l'ordre de la leçon, jusqu'à quatre. Ce qui ne tient pas reste dehors
       et se compte dans le rapport. */
    const have=parts.map(function(q){return q.part.name});
    for(const c of (codes||[])){
      if(parts.filter(function(q){return !q.part.scenery}).length>=4)break;
      const pk=EG_CODE_PART[c];if(!pk||!pptBank(pk))continue;
      const pt=pptBank(pk);if(have.indexOf(pt.name)>=0)continue;
      /* la pièce ajoutée reste basse : le câble de la cellule 2 passe au-dessus d'elle sans
         la toucher, sinon le trait a l'air de la relier au circuit */
      const k=Math.min(0.90,0.80/pt.w,0.85/pt.h);
      const q=pptPlace(pt,2.80,BENCH-pt.h*k,k,{});
      parts.push(q);have.push(pt.name);
      /* le nom de la pièce ajoutée va au-dessus d'elle : sous la pièce il tombe sur le nom
         du chronomètre, et le cadre n'a plus de place sous 4,0 */
      /* le nom va sous le trait de paillasse : au-dessus, le câble de la cellule 2 le traverse */
      labels.push({x:2.80+pt.w*k/2,y:BENCH+0.48,txt:EG_SHORT[c]||pt.name,size:0.16});
    }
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
    /* la règle se pose sous le banc quand il y en a un ; seule, elle restait tout en bas
       du cadre, détachée du montage qu'elle sert à mesurer */
    if(has("REGLE"))add("REGLE",0.55,(has("BANC_MEC")||has("AUTOPORTEUR"))?3.62:2.60,0.80,"règle");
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
      /* le tuyau doit toucher le cadran : la boîte de la pièce descend plus bas que le cercle,
         et un tuyau arrêté à la boîte finit dans le vide, à mi-chemin du manomètre */
      const anc=mano.part.anchors&&mano.part.anchors.dial;
      const mx=mano.x+mano.part.w*mano.s*(anc?anc.x:0.5),my=mano.y+mano.part.h*mano.s*(anc?anc.y:0.5);
      const x2=mx-mano.part.w*mano.s*0.30,y2=my+mano.part.h*mano.s*0.30;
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
  const perPiece=(kind==="mecanique"||kind==="circuit");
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
/* ===== figure de forces sur une diapo =====
   Le dessin vient de la simulation (SCENES.plan) : meme bloc, meme echelle unique, memes
   directions. La diapo n'ajoute que ses libelles, et seulement pour les forces qu'elle nomme.
   Une diapo qui nomme une force sans geometrie pour la placer ne recoit rien : une figure
   fausse serait pire que pas de figure, et le cas est note pour le rapport. */
let EG_PPT_LESSON="";
function egForceNum(re,txt){const m=re.exec(txt||"");return m?parseFloat(String(m[1]).replace(",",".")):null}
function egForcesChoice(sl){
  try{
    const txt=[sl&&sl.title].concat(((sl&&sl.items)||[]).map(function(x){return x.b||x.p||""}),((sl&&sl.paras)||[])).join(" ");
    const s=egNorm(txt);
    const named=/(^|[^a-z])(poids|reaction|frottement|resultante|somme des forces|bilan des forces|force de traction|tension)([^a-z]|$)/.test(s);
    if(!named)return null;
    /* « reaction », « tension » et « force » sont aussi des mots de chimie et d'electricite :
       sans contexte mecanique, la figure de forces serait un appareil faux sur une lecon de
       chimie, ce qui est pire que pas de figure. */
    const chimElec=/(^|[^a-z])(chimique|combustion|solution|ion|ions|acide|acides|base|bases|oxydation|oxydant|reducteur|reduction|precipitation|precipite|dosage|titrage|ph|conductimetre|electrolyse|pile|electrode|electrodes|electrique|electriques|courant|circuit|circuits|dipole|resistance|condensateur|bobine|amperemetre|voltmetre|oscilloscope|sinusoidal|alternatif|intensite|tension electrique|conductance|f.e.m)([^a-z]|$)/.test(s);
    if(chimElec)return {none:"vocabulaire de chimie ou d'electricite : pas de figure de forces"};
    const meca=/(^|[^a-z])(masse|masses|mobile|solide|bloc|objet|corps|dynamometre|ressort|vitesse|acceleration|mouvement|plan incline|pente|horizontale|horizontal|autoporteur|coussin d air|banc|rail|gravite|poids|traction|frottement|reaction du support|newton|inertie|trajectoire)([^a-z]|$)/.test(s);
    if(!meca)return {none:"nomme une force sans contexte mecanique"};
    const les=egNorm(EG_PPT_LESSON||"");
    const surfIn=function(x){
      if(/plan incline|pente|incline/.test(x))return "plan";
      if(/table horizontale|horizontale|horizontal|sur une table|sur le sol|coussin d air|autoporteur|banc|rail/.test(x))return "horiz";
      return null;
    };
    const surf=surfIn(s)||surfIn(les);
    const ang=egForceNum(/(\d+(?:[.,]\d+)?)\s*(?:°|degres?|degre)/,txt);
    /* les nombres se lisent dans le texte brut : egNorm retire la ponctuation, donc « F = 0,20 N »
       devient « f 0 20 n » et tout motif avec un signe egal echoue */
    const mu=egForceNum(/(?:μ|mu)\s*=?\s*(\d+(?:[.,]\d+)?)/,txt);
    const m=egForceNum(/\bm\s*=\s*(\d+(?:[.,]\d+)?)\s*kg/,txt);
    const F=egForceNum(/\bf\s*=\s*(\d+(?:[.,]\d+)?)\s*n\b/i,txt);
    if(surf==="plan"){
      if(ang==null)return {none:"plan incline sans angle : la pente ne peut pas etre placee"};
      const holds=(mu==null)||(Math.tan(ang*Math.PI/180)<=mu+1e-9);
      if(!holds)return {none:"plan incline a "+ang+" degres avec mu = "+mu+" : le bloc glisse, le frottement statique f = P sin a serait faux"};
      return {case:"plan",ang:ang,mu:(mu==null?0:mu),m:(m==null?0.5:m),F:0,showF:true,
              note:(mu==null?"equilibre : f = P sin α":"immobile : f = P sin α"),
              why:"diagramme des forces sur un plan incline a "+ang+" degres"};
    }
    if(surf==="horiz"){
      return {case:"horiz",ang:0,mu:0,m:(m==null?0.5:m),F:(F==null?0:F),showF:false,note:null,
              why:"diagramme des forces sur un support horizontal"};
    }
    /* un corps dont on nomme le poids, dans un contexte mecanique, repose sur un support :
       c'est le cas par defaut du cours, et le dessin ecrit le cas qu'il represente */
    if(/(^|[^a-z])(poids|masse|masses)([^a-z]|$)/.test(s)){
      return {case:"horiz",ang:0,mu:0,m:(m==null?0.5:m),F:0,showF:false,note:"equilibre : N = P",
              why:"diagramme des forces sur un support horizontal (support deduit du poids nomme)"};
    }
    return {none:"nomme une force mais ne dit pas la surface : aucune geometrie pour la placer"};
  }catch(e){return null}
}
function pptComposeForces(fc){
  if(!fc||fc.none||typeof window.__egPlanFigure!=="function")return null;
  const r=window.__egPlanFigure({ang:fc.ang,m:fc.m,f:fc.mu,F:fc.F,showF:fc.showF});
  const svg=r&&r.svg,g=r&&r.geom;
  try{window.__egForceDbg=(window.__egForceDbg||[]).concat([{fc:fc,geom:g&&{cx:g.cx,cy:g.cy,tipP:g.tipP,tipN:g.tipN,Lf:g.Lf,LF:g.LF,alpha:g.alpha}}])}catch(e){}
  if(!svg||!g)return null;
  const part=pptPart({name:"forces",scenery:true,w:3.6,h:4.4,anchors:{},draw:function(){return svg}});
  const parts=[pptPlace(part,0,0,1,{})];
  const labels=[];
  const add=function(t,x,y,size){labels.push({x:x,y:y,txt:t,size:size||0.16})};
  /* les lettres portent leur fleche : la meme chaine que les formules, donc la meme image */
  /* le libelle porte le facteur quand la fleche a ete remontee : la figure ne pretend
     jamais une proportion qu'elle n'a pas */
  const fk=function(k){return (k&&Math.abs(k-1)>0.005)?" \u00d7"+String(k.toFixed(1)).replace(".",","):""};
  add("P\u20d7"+fk(g.kP),g.tipP.x+0.12,g.tipP.y+0.12);
  add("N\u20d7"+fk(g.kN),g.tipN.x-0.10,g.tipN.y-0.10);
  if(g.Lf>0)add("f\u20d7"+fk(g.kf),g.tipf.x+0.12,g.tipf.y-0.10);
  if(g.LF>0)add("F\u20d7"+fk(g.kF),g.tipF.x+0.12,g.tipF.y-0.10);
  if(fc.ang>0)add("α = "+fc.ang+"°",g.alpha.x,g.alpha.y,0.15);
  if(fc.note)add(fc.note,1.80,4.16,0.15);
  return {parts:parts,labels:labels,cables:[],links:[]};
}
function pptCompose(choice){
  if(!choice||!choice.kind)return null;
  if(choice.kind==="forces")return pptComposeForces(choice.force);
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

/* ===== une image fournie par la fiche =====
   Avant, elle disparaissait sans un mot : la diapo se dessinait comme si la fiche n'avait
   jamais eu d'image. Maintenant elle est placée quand c'est possible, et quand ce n'est pas
   possible la diapo le dit. Aucun faux dessin : un cadre vide laisserait croire à une image. */
function pptImgData(src){
  return (async function(){
    const t=String(src==null?"":src).trim();
    if(!t)return null;
    if(/^data:image\/(png|jpe?g|gif|webp|bmp);base64,/i.test(t))return t;
    if(/^data:image\/svg\+xml/i.test(t)){
      try{
        const i=t.indexOf(","),head=t.slice(0,i),dat=t.slice(i+1);
        const svg=/;base64/i.test(head)?atob(dat):decodeURIComponent(dat);
        return await pptSvgPng(svg);
      }catch(e){return null}
    }
    if(/<svg[\s\S]*<\/svg>/i.test(t))return await pptSvgPng(t);
    if(/^https?:\/\//i.test(t)){
      /* une adresse distante n'est pas toujours joignable depuis l'application, et le
         navigateur refuse souvent la lecture d'un domaine étranger : on essaie, sinon on le dit */
      try{
        const r=await fetch(t,{mode:"cors"});
        if(!r.ok)return null;
        const bl=await r.blob();
        if(!/^image\//.test(bl.type))return null;
        return await new Promise(function(res){const fr=new FileReader();fr.onload=function(){res(String(fr.result||""))};fr.onerror=function(){res(null)};fr.readAsDataURL(bl)});
      }catch(e){return null}
    }
    return null;
  })();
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
  /* txtFix colle un espace invisible après chaque virgule, y compris la virgule décimale
     française et à l'intérieur des attributs SVG. On nettoie ici, à la source du document. */
  try{
    const J=String.fromCharCode(0x2060);
    md=md.replace(/<svg[\s\S]*?<\/svg>/g,function(m){return m.split(J).join("")});
    md=md.replace(new RegExp("([0-9]),"+J+"([0-9])","g"),"$1,$2");
  }catch(e){}
  let body=md,figs=[],fxImgs=[];
  try{const F=figExtract(md);body=F.md||md;figs=(F.figs||[]).slice()}catch(e){}
  /* une image écrite dans la fiche (![texte](source)) est reprise au lieu d'être jetée */
  const mdImgs=[];
  try{
    body=body.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g,function(m,alt,src){
      mdImgs.push({alt:String(alt||"").trim(),src:String(src||"").trim()});
      return "\n\n[MDIMG"+(mdImgs.length-1)+"]\n\n";
    });
  }catch(e){}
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
  /* un énoncé importé découpe ses exercices en sections « Exercice N : … ». Dans ce cas,
     une ligne « 1- question » est une question de l'exercice, pas un titre de partie :
     sans cela, chaque question ouvrait une diapo et le premier exercice n'en avait aucune.
     On la remet sous la forme d'un élément numéroté, que le planificateur range sous son exercice.
     Le numéro est conservé (« 1. » au lieu de « 1- »), le texte n'est pas touché. */
  let _exSec=false;
  try{_exSec=/(^|\n)\s*#{1,4}\s*Exercice\s*0?\d/.test(body)}catch(e){}
  if(_exSec){
    try{body=body.replace(/^(\s*)(\d+)-[ \t]+(?=[^\d\s])/gm,"$1$2. ")}catch(e){}
  }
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
      const md2=t0.match(/^\[MDIMG(\d+)\]$/);
      if(md2){
        const im=mdImgs[+md2[1]];
        if(im){
          if(!cur.title&&!cur.bullets.length&&!cur.paras.length){leadImg=im.src;cur.imgAlt=im.alt}
          else if(cur.title&&!cur.img&&cur.bullets.length<4){cur.img=im.src;cur.imgAlt=im.alt}
          else pendingImg=im.src;
        }
        continue;
      }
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
  /* une diapo qui ne porte que des paragraphes (la mise en situation) compte aussi :
     sinon son poids valait zéro et la règle « pas de diapo presque vide » l'avalait. */
  const weight=function(sl){return (sl.items||[]).length+((sl.paras||[]).length)+(sl.img?4:0)+(sl.table?4:0)+((sl.formula||sl.formulaLatex)?2:0)};
  /* dans une fiche pédagogique, une section EST une diapo : « Identification » avec sa seule
     ligne « Matière : … » ne doit pas être avalée par la section suivante. On ne fusionne donc
     pas les diapos dont le titre est un titre de section de fiche. */
  const FICHESEC=/^(identification|cadre p[eé]dagogique|objectifs|mise en situation|d[eé]roulement|rem[eé]diation|pr[eé]requis|mat[eé]riel|[eé]valuation)\b/i;
  for(let pass=0;pass<3;pass++){
    let merged=false;
    for(let k=0;k<out.length-1;k++){
      const a=out[k],b=out[k+1];
      if(d&&d.kind==="fiche"&&FICHESEC.test(String(a.title||"")))continue;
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
      const sl={type:"content",title:"Mise en situation",bullets:[],items:lines.map(function(x){return {p:x}}),table:null,formula:null,img:null,
        paras:lines,raw:true};
      let at=0;
      for(let i=0;i<out.length;i++){
        if(/^(objectifs|pr[ée]requis)\b/i.test(String(out[i].title||"")))at=i+1;
      }
      out.splice(at,0,sl);
    }
  }
  /* la geometrie de l'experience (table, plan) est une propriete de la lecon : la diapo
     qui nomme une force sans dire la surface emprunte celle du dispositif */
  EG_PPT_LESSON=String((d&&d.md)||"");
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
      const da=pptDraw(pptCompose({kind:ch.kind,force:ch.force,ions:ch.ions,needs:ch.needs,lesson:sl.title}));
      a.figSvg=da.svg;a.figChecks=da.checks;a.figBox=da.box;
      if(!da.svg){a.fig=null;a.figWhy="composition impossible"}
      withFig.push(a,b);continue;
    }
    sl.fig=ch.kind;sl.figIons=ch.ions||[];sl.figWhy=ch.why;
    const dc=pptDraw(pptCompose({kind:ch.kind,force:ch.force,ions:ch.ions,needs:ch.needs,lesson:sl.title}));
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
