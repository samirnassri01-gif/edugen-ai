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
const EG_TEXSYM={cdot:"·",times:"×",div:"÷",pm:"±",mp:"∓",approx:"≈",neq:"≠",leq:"≤",geq:"≥",
  ll:"≪",gg:"≫",to:"→",rightarrow:"→",leftarrow:"←",Rightarrow:"⇒",Leftrightarrow:"⇔",infty:"∞",
  partial:"∂",sum:"Σ",int:"∫",propto:"∝",circ:"∘",degree:"°",ldots:"…",cdots:"…",quad:" ",qquad:"  ",
  ",":" ", ";":" ", "!":"", "%":"%"};
const EG_FRAC={"1/2":"½","1/3":"⅓","2/3":"⅔","1/4":"¼","3/4":"¾","1/5":"⅕","1/8":"⅛","3/8":"⅜","5/8":"⅝","7/8":"⅞"};
const EG_SUP={"0":"⁰","1":"¹","2":"²","3":"³","4":"⁴","5":"⁵","6":"⁶","7":"⁷","8":"⁸","9":"⁹","-":"⁻","+":"⁺","n":"ⁿ","i":"ⁱ"};
const EG_SUB={"0":"₀","1":"₁","2":"₂","3":"₃","4":"₄","5":"₅","6":"₆","7":"₇","8":"₈","9":"₉","-":"₋","+":"₊","a":"ₐ","e":"ₑ","o":"ₒ","x":"ₓ","i":"ᵢ","j":"ⱼ","k":"ₖ","l":"ₗ","m":"ₘ","n":"ₙ","p":"ₚ","s":"ₛ","t":"ₜ"};

/* ===== banque des symboles et des unités =====
   Recensement du programme marocain de physique-chimie, six niveaux, 266 grandeurs.
   Chaque ligne : niveau, domaine, leçon, grandeur, symbole, unité, symbole de l'unité, drapeau.
   Le drapeau vaut "1" quand une source n'atteste pas le symbole : la ligne reste, elle est
   seulement signalée, pour que la réponse de l'enseignant ne demande pas de reconstruire. */
const EG_SYM_RAW=[["1AC","Matière","Les trois états de la matière - la masse","masse","m","kilogramme (gramme)","kg (g)","0"],["1AC","Matière","Les trois états de la matière - le volume","volume","V","mètre cube (litre, millilitre, centimètre cube)","m^{3} (L, mL, cm^{3})","0"],["1AC","Matière","La masse volumique","masse volumique","ρ","kilogramme par mètre cube (gramme par centimètre cube, gramme par millilitre)","kg/m^{3} (g/cm^{3}, g/mL)","0"],["1AC","Matière","La masse volumique","densité (d'un corps par rapport à l'eau)","d","sans unité","—","0"],["1AC","Matière","Pression et pression atmosphérique","pression","P","pascal (hectopascal, bar)","Pa (hPa, bar)","0"],["1AC","Matière","Pression et pression atmosphérique","force pressante","F","newton","N","1"],["1AC","Matière","Pression et pression atmosphérique","surface (de la face pressée)","S","mètre carré","m^{2}","0"],["1AC","Matière","Chaleur et température","température (Celsius)","θ","degré Celsius","°C","0"],["1AC","Matière","Chaleur et température","température absolue","T","kelvin","K","0"],["1AC","Matière","Chaleur et température","quantité de chaleur","Q","joule (kilojoule)","J (kJ)","0"],["1AC","Matière","Chaleur et température","capacité thermique massique","c","joule par kilogramme par degré Celsius","J/(kg·°C)","1"],["1AC","Matière","Les mélanges - la dissolution","masse de soluté","m","gramme","g","0"],["1AC","Matière","Les mélanges - la dissolution","concentration massique","C_{m}","gramme par litre","g/L","0"],["1AC","Électricité","Le courant électrique continu","intensité du courant","I","ampère (milliampère)","A (mA)","0"],["1AC","Électricité","Loi des nœuds - additivité des tensions","tension électrique","U","volt (millivolt)","V (mV)","0"],["1AC","Électricité","Effet de la résistance sur l'intensité","résistance électrique","R","ohm (kiloohm)","Ω (kΩ)","0"],["1AC","Électricité","Loi des nœuds - additivité des tensions","intensité dans une branche (loi des nœuds)","I_{1}, I_{2}, I","ampère","A","0"],["2AC","Chimie","L'air autour de nous","volume d'air","V","litre (millilitre)","L (mL)","0"],["2AC","Chimie","Quelques propriétés de l'air et ses constituants","masse de l'air","m","gramme","g","0"],["2AC","Chimie","Quelques propriétés de l'air et ses constituants","masse volumique de l'air","ρ","kilogramme par mètre cube (gramme par litre)","kg/m^{3} (g/L)","0"],["2AC","Chimie","Quelques propriétés de l'air et ses constituants","pression de l'air","P","pascal (hectopascal)","Pa (hPa)","0"],["2AC","Chimie","Les molécules et les atomes","symbole chimique d'un atome","H, O, C, N, Fe, Cu…","sans unité","—","0"],["2AC","Chimie","Les molécules et les atomes","formule d'une molécule","H_{2}O, CO_{2}, O_{2}","sans unité","—","0"],["2AC","Chimie","La réaction chimique - notion de réaction","équation de la réaction","CH_{4} + 2 O_{2} → CO_{2} + 2 H_{2}O","sans unité","—","0"],["2AC","Chimie","La réaction chimique - lois de la réaction","masse des réactifs / des produits","m_{réactifs}, m_{produits}","gramme","g","0"],["2AC","Chimie","La réaction chimique - les combustions","volume de dioxygène consommé","V","litre","L","0"],["2AC","Lumière","Propagation de la lumière","célérité de la lumière","v","mètre par seconde (kilomètre par seconde)","m/s (km/s)","0"],["2AC","Lumière","Propagation de la lumière","distance parcourue par la lumière","d","mètre (kilomètre)","m (km)","0"],["2AC","Lumière","Propagation de la lumière","durée de propagation","t","seconde","s","0"],["2AC","Lumière","Lumière et couleurs - dispersion","longueur d'onde","λ","nanomètre (mètre)","nm (m)","0"],["2AC","Lumière","Lumière et couleurs - dispersion","fréquence","f","hertz","Hz","0"],["2AC","Lumière","Lumière et couleurs - dispersion","période","T","seconde","s","0"],["2AC","Optique","Les lentilles minces","distance focale","f","mètre (centimètre)","m (cm)","0"],["2AC","Optique","Les lentilles minces","vergence","C","dioptrie","δ","0"],["2AC","Optique","Applications - loupe et œil","grandissement","γ","sans unité","—","1"],["2AC","Électricité","Le courant alternatif sinusoïdal","période","T","seconde (milliseconde)","s (ms)","0"],["2AC","Électricité","Le courant alternatif sinusoïdal","fréquence","f","hertz","Hz","0"],["2AC","Électricité","Le courant alternatif sinusoïdal","tension maximale","U_{max}","volt","V","0"],["2AC","Électricité","Le courant alternatif sinusoïdal","tension efficace","U_{eff}","volt","V","0"],["2AC","Électricité","L'installation électrique domestique","puissance électrique","P","watt (kilowatt)","W (kW)","0"],["2AC","Électricité","L'installation électrique domestique","énergie électrique","E","joule (wattheure, kilowattheure)","J (Wh, kWh)","0"],["2AC","Électricité","L'installation électrique domestique","intensité du courant","I","ampère","A","0"],["3AC","Mécanique","Mouvement et repos","vitesse moyenne","v","mètre par seconde (kilomètre par heure)","m/s (km/h)","0"],["3AC","Mécanique","Mouvement et repos","distance parcourue","d","mètre (kilomètre)","m (km)","0"],["3AC","Mécanique","Mouvement et repos","durée","t (ou Δt)","seconde (minute, heure)","s (min, h)","0"],["3AC","Mécanique","Actions mécaniques - les forces","force (intensité)","F","newton","N","0"],["3AC","Mécanique","Poids et masse","poids","P","newton","N","0"],["3AC","Mécanique","Poids et masse","masse","m","kilogramme (gramme)","kg (g)","0"],["3AC","Mécanique","Poids et masse","intensité de la pesanteur","g","newton par kilogramme","N/kg","0"],["3AC","Mécanique","Équilibre d'un corps soumis à deux forces","résultante des forces","F_{1}, F_{2}","newton","N","0"],["3AC","Chimie","Materiaux et electricite - atomes et ions","numéro atomique","Z","sans unité","—","0"],["3AC","Chimie","Materiaux et electricite - atomes et ions","charge d'un ion","X^{n+}, X^{n−}","coulomb","C","0"],["3AC","Chimie","Reactions avec les solutions - pH et dilution","pH d'une solution","pH","sans unité","—","0"],["3AC","Chimie","Reactions avec les solutions - pH et dilution","facteur de dilution","F","sans unité","—","1"],["3AC","Chimie","Tests d'identification des ions","précipité (couleur, formule)","AgCl, BaSO_{4}…","sans unité","—","0"],["3AC","Électricité","Resistance electrique - loi d'Ohm","tension électrique","U","volt","V","0"],["3AC","Électricité","Resistance electrique - loi d'Ohm","intensité du courant","I","ampère","A","0"],["3AC","Électricité","Resistance electrique - loi d'Ohm","résistance","R","ohm (kiloohm)","Ω (kΩ)","0"],["3AC","Électricité","La puissance electrique","puissance électrique","P","watt (kilowatt)","W (kW)","0"],["3AC","Électricité","L'energie electrique","énergie électrique","E","joule (wattheure, kilowattheure)","J (Wh, kWh)","0"],["3AC","Électricité","L'energie electrique","durée de fonctionnement","t","seconde (heure)","s (h)","0"],["TC","Mécanique","Actions mécaniques interparticulaires (gravitation, poids)","force d'attraction gravitationnelle","F","newton","N","0"],["TC","Mécanique","Actions mécaniques interparticulaires (gravitation, poids)","constante de gravitation universelle","G","newton mètre carré par kilogramme carré","N·m^{2}/kg^{2}","0"],["TC","Mécanique","Actions mécaniques interparticulaires (gravitation, poids)","masse d'un corps","m","kilogramme","kg","0"],["TC","Mécanique","Actions mécaniques interparticulaires (gravitation, poids)","distance entre les centres","d","mètre","m","0"],["TC","Mécanique","Actions mécaniques interparticulaires (gravitation, poids)","poids","P","newton","N","0"],["TC","Mécanique","Actions mécaniques interparticulaires (gravitation, poids)","intensité de la pesanteur","g","newton par kilogramme","N/kg","0"],["TC","Mécanique","Le mouvement - vitesse, MRU, MCU","vitesse moyenne","v_{moy}","mètre par seconde","m/s","0"],["TC","Mécanique","Le mouvement - vitesse, MRU, MCU","vitesse instantanée","v_{i}","mètre par seconde","m/s","0"],["TC","Mécanique","Le mouvement - vitesse, MRU, MCU","durée entre deux positions","τ","seconde","s","0"],["TC","Mécanique","Le mouvement - vitesse, MRU, MCU","abscisse du mobile","x","mètre","m","0"],["TC","Mécanique","Le mouvement - vitesse, MRU, MCU","période (mouvement circulaire uniforme)","T","seconde","s","0"],["TC","Mécanique","Le mouvement - vitesse, MRU, MCU","fréquence","f","hertz","Hz","0"],["TC","Mécanique","Le mouvement - vitesse, MRU, MCU","vitesse angulaire (MCU)","ω","radian par seconde","rad/s","0"],["TC","Mécanique","Quantite de mouvement","quantité de mouvement","p","kilogramme mètre par seconde","kg·m/s","0"],["TC","Mécanique","Equilibre d'un solide - moments et couple de torsion","moment d'une force par rapport à un axe","M_{Δ}(F)","newton mètre","N·m","0"],["TC","Mécanique","Equilibre d'un solide - moments et couple de torsion","bras de levier","d","mètre","m","0"],["TC","Mécanique","Equilibre d'un solide - moments et couple de torsion","moment du couple de torsion","C","newton mètre","N·m","0"],["TC","Mécanique","Equilibre d'un solide - moments et couple de torsion","angle de torsion","θ","radian","rad","0"],["TC","Mécanique","Le principe d'inertie","somme vectorielle des forces","ΣF_{ext}","newton","N","0"],["TC","Électricité","Le courant electrique continu","intensité du courant","I","ampère (milliampère)","A (mA)","0"],["TC","Électricité","Le courant electrique continu","quantité d'électricité","Q","coulomb","C","0"],["TC","Électricité","La tension electrique","tension électrique","U","volt","V","0"],["TC","Électricité","Les circuits electriques - caracteristiques et point de fonctionnement","résistance","R","ohm","Ω","0"],["TC","Électricité","Les circuits electriques - caracteristiques et point de fonctionnement","force électromotrice","E","volt","V","0"],["TC","Électricité","Les circuits electriques - caracteristiques et point de fonctionnement","résistance interne","r","ohm","Ω","0"],["TC","Électricité","Les circuits electriques - caracteristiques et point de fonctionnement","puissance électrique","P","watt","W","0"],["TC","Électricité","Les circuits electriques - caracteristiques et point de fonctionnement","énergie électrique","W (ou E)","joule","J","0"],["TC","Électronique","Les circuits electroniques (transistor, amplificateur operationnel)","courant de base","I_{B}","ampère (microampère)","A (µA)","0"],["TC","Électronique","Les circuits electroniques (transistor, amplificateur operationnel)","courant de collecteur","I_{C}","ampère (milliampère)","A (mA)","0"],["TC","Électronique","Les circuits electroniques (transistor, amplificateur operationnel)","courant d'émetteur","I_{E}","ampère","A","0"],["TC","Électronique","Les circuits electroniques (transistor, amplificateur operationnel)","gain en courant du transistor","β","sans unité","—","0"],["TC","Électronique","Les circuits electroniques (transistor, amplificateur operationnel)","tension d'entrée (AOP)","V_{e}","volt","V","1"],["TC","Électronique","Les circuits electroniques (transistor, amplificateur operationnel)","tension de sortie (AOP)","V_{s}","volt","V","1"],["TC","Électronique","Les circuits electroniques (transistor, amplificateur operationnel)","tension différentielle d'entrée","ε","volt","V","0"],["TC","Chimie","Outils de description d'un systeme - mole, masse molaire, concentration","quantité de matière","n","mole (millimole)","mol (mmol)","0"],["TC","Chimie","Outils de description d'un systeme - mole, masse molaire, concentration","nombre d'entités","N","sans unité","—","0"],["TC","Chimie","Outils de description d'un systeme - mole, masse molaire, concentration","constante d'Avogadro","𝒩_{A}","par mole","mol^{−1}","0"],["TC","Chimie","Outils de description d'un systeme - mole, masse molaire, concentration","masse molaire","M","gramme par mole","g/mol","0"],["TC","Chimie","Outils de description d'un systeme - mole, masse molaire, concentration","masse","m","gramme (kilogramme)","g (kg)","0"],["TC","Chimie","Outils de description d'un systeme - mole, masse molaire, concentration","volume molaire","V_{m}","litre par mole","L/mol","0"],["TC","Chimie","Outils de description d'un systeme - mole, masse molaire, concentration","volume de la solution","V","litre (millilitre)","L (mL)","0"],["TC","Chimie","Outils de description d'un systeme - mole, masse molaire, concentration","concentration molaire","C","mole par litre","mol/L","0"],["TC","Chimie","Outils de description d'un systeme - mole, masse molaire, concentration","masse volumique","ρ","kilogramme par mètre cube (gramme par centimètre cube)","kg/m^{3} (g/cm^{3})","0"],["TC","Chimie","Outils de description d'un systeme - mole, masse molaire, concentration","concentration massique","C_{m}","gramme par litre","g/L","0"],["TC","Chimie","Le tableau periodique des elements","numéro atomique","Z","sans unité","—","0"],["TC","Chimie","Le tableau periodique des elements","nombre de masse","A","sans unité","—","0"],["TC","Chimie","Le tableau periodique des elements","nombre de neutrons","N","sans unité","—","0"],["TC","Chimie","La transformation chimique d'un systeme","avancement de la réaction","x","mole","mol","0"],["TC","Chimie","La transformation chimique d'un systeme","coefficient stœchiométrique","ν","sans unité","—","0"],["TC","Chimie","La transformation chimique d'un systeme","rendement d'une transformation","r","sans unité (pourcentage)","— (%)","1"],["1BAC","Mécanique","Mouvement de rotation d'un solide indeformable autour d'un axe fixe","abscisse angulaire","θ","radian","rad","0"],["1BAC","Mécanique","Mouvement de rotation d'un solide indeformable autour d'un axe fixe","vitesse angulaire","ω","radian par seconde","rad/s","0"],["1BAC","Mécanique","Mouvement de rotation d'un solide indeformable autour d'un axe fixe","fréquence de rotation","N","tour par seconde (tour par minute)","tr/s (tr/min)","0"],["1BAC","Mécanique","Mouvement de rotation d'un solide indeformable autour d'un axe fixe","vitesse linéaire d'un point","v","mètre par seconde","m/s","0"],["1BAC","Mécanique","Mouvement de rotation d'un solide indeformable autour d'un axe fixe","rayon de la trajectoire","R","mètre","m","0"],["1BAC","Mécanique","Mouvement de rotation d'un solide indeformable autour d'un axe fixe","moment d'inertie","J_{Δ}","kilogramme mètre carré","kg·m^{2}","0"],["1BAC","Mécanique","Mouvement de rotation d'un solide indeformable autour d'un axe fixe","moment d'une force par rapport à l'axe","M_{Δ}(F)","newton mètre","N·m","0"],["1BAC","Mécanique","Mouvement de rotation d'un solide indeformable autour d'un axe fixe","accélération angulaire","θ̈","radian par seconde carré","rad/s^{2}","0"],["1BAC","Mécanique","Travail et puissance des forces","travail d'une force","W(F)","joule","J","0"],["1BAC","Mécanique","Travail et puissance des forces","angle entre la force et le déplacement","α","radian (degré)","rad (°)","0"],["1BAC","Mécanique","Travail et puissance des forces","puissance d'une force","P","watt","W","0"],["1BAC","Mécanique","Le travail, forme de transfert d'energie - energie cinetique et mecanique","énergie cinétique (translation)","E_{c}","joule","J","0"],["1BAC","Mécanique","Le travail, forme de transfert d'energie - energie cinetique et mecanique","énergie cinétique (rotation)","E_{c}","joule","J","0"],["1BAC","Mécanique","Le travail, forme de transfert d'energie - energie cinetique et mecanique","énergie potentielle de pesanteur","E_{pp}","joule","J","0"],["1BAC","Mécanique","Le travail, forme de transfert d'energie - energie cinetique et mecanique","énergie potentielle élastique","E_{pe}","joule","J","0"],["1BAC","Mécanique","Le travail, forme de transfert d'energie - energie cinetique et mecanique","énergie mécanique","E_{m}","joule","J","0"],["1BAC","Mécanique","Le travail, forme de transfert d'energie - energie cinetique et mecanique","altitude","h","mètre","m","0"],["1BAC","Mécanique","Le travail, forme de transfert d'energie - energie cinetique et mecanique","raideur du ressort","K","newton par mètre","N/m","0"],["1BAC","Mécanique","Le travail, forme de transfert d'energie - energie cinetique et mecanique","allongement du ressort","x","mètre","m","0"],["1BAC","Thermique","Energie thermique - transfert thermique (calorimetrie)","quantité de chaleur","Q","joule (kilojoule)","J (kJ)","0"],["1BAC","Thermique","Energie thermique - transfert thermique (calorimetrie)","capacité thermique massique","c","joule par kilogramme par degré Celsius","J/(kg·°C)","0"],["1BAC","Thermique","Energie thermique - transfert thermique (calorimetrie)","capacité thermique d'un corps","C","joule par degré Celsius","J/°C","0"],["1BAC","Thermique","Energie thermique - transfert thermique (calorimetrie)","température","θ","degré Celsius","°C","0"],["1BAC","Thermique","Energie thermique - transfert thermique (calorimetrie)","chaleur latente massique de fusion","L_{f}","joule par kilogramme","J/kg","0"],["1BAC","Thermique","Energie thermique - transfert thermique (calorimetrie)","chaleur latente massique de vaporisation","L_{v}","joule par kilogramme","J/kg","0"],["1BAC","Thermique","Energie thermique - transfert thermique (calorimetrie)","valeur en eau du calorimètre","μ","kilogramme","kg","0"],["1BAC","Thermique","Travail et energie interne - premier principe","variation d'énergie interne","ΔU","joule","J","0"],["1BAC","Électricité","Transfert de l'energie dans un circuit - puissance electrique, effet Joule","puissance électrique","P","watt","W","0"],["1BAC","Électricité","Transfert de l'energie dans un circuit - puissance electrique, effet Joule","énergie transférée","W (ou E)","joule (kilowattheure)","J (kWh)","0"],["1BAC","Électricité","Comportement global d'un circuit - bilan energetique et rendement","rendement d'un circuit","r","sans unité (pourcentage)","— (%)","1"],["1BAC","Électricité","Comportement global d'un circuit - bilan energetique et rendement","force électromotrice","E","volt","V","0"],["1BAC","Électricité","Comportement global d'un circuit - bilan energetique et rendement","résistance interne du générateur","r","ohm","Ω","0"],["1BAC","Magnétisme","Magnetisme - champ magnetique, champ cree par un courant, loi de Laplace","champ magnétique","B","tesla (millitesla)","T (mT)","0"],["1BAC","Magnétisme","Magnetisme - champ magnetique, champ cree par un courant, loi de Laplace","perméabilité du vide","μ_{0}","tesla mètre par ampère","T·m/A","0"],["1BAC","Magnétisme","Magnetisme - champ magnetique, champ cree par un courant, loi de Laplace","nombre de spires","N","sans unité","—","0"],["1BAC","Magnétisme","Magnetisme - champ magnetique, champ cree par un courant, loi de Laplace","nombre de spires par mètre","n","par mètre","m^{−1}","0"],["1BAC","Magnétisme","Magnetisme - champ magnetique, champ cree par un courant, loi de Laplace","force de Laplace","F","newton","N","0"],["1BAC","Magnétisme","Magnetisme - champ magnetique, champ cree par un courant, loi de Laplace","flux magnétique","Φ","weber","Wb","0"],["1BAC","Magnétisme","Magnetisme - champ magnetique, champ cree par un courant, loi de Laplace","surface de la spire","S","mètre carré","m^{2}","0"],["1BAC","Optique","Conditions de visibilite d'un objet - reflexion et refraction","indice de réfraction","n","sans unité","—","0"],["1BAC","Optique","Conditions de visibilite d'un objet - reflexion et refraction","angle d'incidence","i","degré (radian)","° (rad)","0"],["1BAC","Optique","Conditions de visibilite d'un objet - reflexion et refraction","angle de réfraction","r","degré (radian)","° (rad)","0"],["1BAC","Optique","Obtention d'une image - miroir plan et lentille mince convergente","distance focale image","f'","mètre (centimètre)","m (cm)","0"],["1BAC","Optique","Obtention d'une image - miroir plan et lentille mince convergente","vergence","C","dioptrie","δ","0"],["1BAC","Optique","Obtention d'une image - miroir plan et lentille mince convergente","grandissement transversal","γ","sans unité","—","0"],["1BAC","Optique","Obtention d'une image - miroir plan et lentille mince convergente","position de l'objet / de l'image","OA, OA'","mètre","m","0"],["1BAC","Chimie","La mesure en chimie - mole, concentration, solutions electrolytiques","concentration molaire","C","mole par litre","mol/L","0"],["1BAC","Chimie","La mesure en chimie - mole, concentration, solutions electrolytiques","concentration des ions en solution","[X]","mole par litre","mol/L","0"],["1BAC","Chimie","Determination de quantites de matiere par mesure physique - conductimetrie","conductivité de la solution","σ","siemens par mètre","S/m","0"],["1BAC","Chimie","Determination de quantites de matiere par mesure physique - conductimetrie","conductance","G","siemens","S","0"],["1BAC","Chimie","Determination de quantites de matiere par mesure physique - conductimetrie","constante de la cellule","k","mètre","m","0"],["1BAC","Chimie","Determination de quantites de matiere par mesure physique - conductimetrie","conductivité molaire ionique","λ_{i}","siemens mètre carré par mole","S·m^{2}/mol","0"],["1BAC","Chimie","Determination de quantites de matiere par reaction chimique - dosages","concentration de la solution titrée","C_{A}, C_{B}","mole par litre","mol/L","0"],["1BAC","Chimie","Determination de quantites de matiere par reaction chimique - dosages","volume prélevé / versé","V_{A}, V_{B}","millilitre (litre)","mL (L)","0"],["1BAC","Chimie","Determination de quantites de matiere par reaction chimique - dosages","taux d'avancement final","τ","sans unité","—","0"],["1BAC","Chimie","Chimie organique - structure et proprietes","formule brute d'un alcane","C_{n}H_{2n+2}","sans unité","—","0"],["1BAC","Chimie","Chimie organique - structure et proprietes","groupe caractéristique","−OH, −CHO, −CO−, −COOH","sans unité","—","0"],["2BAC","Ondes","Ondes mecaniques progressives","célérité de l'onde","v","mètre par seconde","m/s","0"],["2BAC","Ondes","Ondes mecaniques progressives","retard temporel","τ","seconde (milliseconde)","s (ms)","0"],["2BAC","Ondes","Ondes mecaniques progressives","distance entre deux points","d","mètre","m","0"],["2BAC","Ondes","Ondes mecaniques progressives periodiques","longueur d'onde","λ","mètre (centimètre)","m (cm)","0"],["2BAC","Ondes","Ondes mecaniques progressives periodiques","période temporelle","T","seconde (milliseconde)","s (ms)","0"],["2BAC","Ondes","Ondes mecaniques progressives periodiques","fréquence","f","hertz","Hz","0"],["2BAC","Ondes","Ondes mecaniques progressives periodiques","élongation d'un point","y","mètre","m","0"],["2BAC","Optique","Propagation d'une onde lumineuse","longueur d'onde dans le vide","λ","nanomètre (mètre)","nm (m)","0"],["2BAC","Optique","Propagation d'une onde lumineuse","fréquence de l'onde lumineuse","ν","hertz","Hz","0"],["2BAC","Optique","Propagation d'une onde lumineuse","écart angulaire de diffraction","θ","radian","rad","0"],["2BAC","Optique","Propagation d'une onde lumineuse","largeur de la fente","a","mètre (millimètre)","m (mm)","0"],["2BAC","Optique","Propagation d'une onde lumineuse","largeur de la tache centrale","L","mètre (centimètre)","m (cm)","0"],["2BAC","Optique","Propagation d'une onde lumineuse","distance fente-écran","D","mètre","m","0"],["2BAC","Optique","Propagation d'une onde lumineuse","interfrange","i","mètre (millimètre)","m (mm)","0"],["2BAC","Optique","Propagation d'une onde lumineuse","différence de marche","δ","mètre","m","0"],["2BAC","Optique","Propagation d'une onde lumineuse","énergie d'un photon","E","joule (électronvolt)","J (eV)","0"],["2BAC","Optique","Propagation d'une onde lumineuse","constante de Planck","h","joule seconde","J·s","0"],["2BAC","Optique","Propagation d'une onde lumineuse","travail d'extraction","W_{0}","joule (électronvolt)","J (eV)","0"],["2BAC","Optique","Propagation d'une onde lumineuse","fréquence seuil photoélectrique","ν_{0} (ou f_{0})","hertz","Hz","1"],["2BAC","Nucléaire","Decroissance radioactive","nombre de masse","A","sans unité","—","0"],["2BAC","Nucléaire","Decroissance radioactive","numéro atomique","Z","sans unité","—","0"],["2BAC","Nucléaire","Decroissance radioactive","nombre de neutrons","N","sans unité","—","0"],["2BAC","Nucléaire","Decroissance radioactive","nombre de noyaux à l'instant t","N(t)","sans unité","—","0"],["2BAC","Nucléaire","Decroissance radioactive","constante radioactive","λ","par seconde","s^{−1}","0"],["2BAC","Nucléaire","Decroissance radioactive","demi-vie (période radioactive)","t_{1/2}","seconde (année)","s (an)","0"],["2BAC","Nucléaire","Decroissance radioactive","activité d'un échantillon","A(t)","becquerel","Bq","0"],["2BAC","Nucléaire","Noyaux, masse et energie","défaut de masse","Δm","unité de masse atomique (kilogramme)","u (kg)","0"],["2BAC","Nucléaire","Noyaux, masse et energie","énergie de liaison","E_{l}","joule (mégaélectronvolt)","J (MeV)","0"],["2BAC","Nucléaire","Noyaux, masse et energie","énergie de liaison par nucléon","E_{l}/A","mégaélectronvolt par nucléon","MeV/nucléon","0"],["2BAC","Nucléaire","Noyaux, masse et energie","énergie libérée par une réaction nucléaire","|ΔE|","joule (mégaélectronvolt)","J (MeV)","0"],["2BAC","Nucléaire","Noyaux, masse et energie","unité de masse atomique","u","kilogramme (équivalent énergétique)","kg (931,5 MeV/c^{2})","0"],["2BAC","Électricité","Dipole RC","capacité du condensateur","C","farad (microfarad, nanofarad)","F (µF, nF)","0"],["2BAC","Électricité","Dipole RC","charge du condensateur","q","coulomb","C","0"],["2BAC","Électricité","Dipole RC","tension aux bornes du condensateur","u_{C}","volt","V","0"],["2BAC","Électricité","Dipole RC","constante de temps du dipôle RC","τ","seconde (milliseconde)","s (ms)","0"],["2BAC","Électricité","Dipole RC","force électromotrice du générateur","E","volt","V","0"],["2BAC","Électricité","Dipole RC","énergie emmagasinée dans le condensateur","E_{C}","joule","J","0"],["2BAC","Électricité","Dipole RL","inductance de la bobine","L","henry (millihenry)","H (mH)","0"],["2BAC","Électricité","Dipole RL","constante de temps du dipôle RL","τ","seconde (milliseconde)","s (ms)","0"],["2BAC","Électricité","Dipole RL","énergie emmagasinée dans la bobine","E_{L}","joule","J","0"],["2BAC","Électricité","Circuit RLC serie - oscillations libres et forcees","pulsation propre","ω_{0}","radian par seconde","rad/s","0"],["2BAC","Électricité","Circuit RLC serie - oscillations libres et forcees","période propre","T_{0}","seconde (milliseconde)","s (ms)","0"],["2BAC","Électricité","Circuit RLC serie - oscillations libres et forcees","impédance du circuit RLC série","Z","ohm","Ω","0"],["2BAC","Électricité","Circuit RLC serie - oscillations libres et forcees","déphasage tension-intensité","φ","radian","rad","0"],["2BAC","Électricité","Circuit RLC serie - oscillations libres et forcees","tension maximale","U_{m}","volt","V","0"],["2BAC","Électricité","Circuit RLC serie - oscillations libres et forcees","tension efficace","U","volt","V","0"],["2BAC","Électricité","Circuit RLC serie - oscillations libres et forcees","intensité efficace","I","ampère","A","0"],["2BAC","Électricité","Circuit RLC serie - oscillations libres et forcees","puissance moyenne","P","watt","W","0"],["2BAC","Électricité","Circuit RLC serie - oscillations libres et forcees","facteur de qualité","Q","sans unité","—","0"],["2BAC","Électricité","Ondes electromagnetiques et modulation d'amplitude","fréquence de la porteuse","F","kilohertz (mégahertz)","kHz (MHz)","0"],["2BAC","Électricité","Ondes electromagnetiques et modulation d'amplitude","fréquence du signal modulant","f","hertz (kilohertz)","Hz (kHz)","0"],["2BAC","Électricité","Ondes electromagnetiques et modulation d'amplitude","taux de modulation","m","sans unité","—","0"],["2BAC","Électricité","Ondes electromagnetiques et modulation d'amplitude","amplitude de la porteuse","P_{m}","volt","V","0"],["2BAC","Électricité","Ondes electromagnetiques et modulation d'amplitude","amplitude du signal modulant","S_{m}","volt","V","0"],["2BAC","Électricité","Ondes electromagnetiques et modulation d'amplitude","composante continue","U_{0}","volt","V","0"],["2BAC","Électricité","Ondes electromagnetiques et modulation d'amplitude","coefficient du multiplieur","k","par volt","V^{−1}","0"],["2BAC","Électricité","Ondes electromagnetiques et modulation d'amplitude","fréquence propre du circuit d'antenne","F_{0}","hertz","Hz","0"],["2BAC","Mécanique","Lois de Newton","accélération du centre d'inertie","a","mètre par seconde carré","m/s^{2}","0"],["2BAC","Mécanique","Lois de Newton","vitesse","v","mètre par seconde","m/s","0"],["2BAC","Mécanique","Lois de Newton","position du centre d'inertie","x, y, z","mètre","m","0"],["2BAC","Mécanique","Lois de Newton","résultante des forces extérieures","ΣF_{ext}","newton","N","0"],["2BAC","Mécanique","Lois de Newton","quantité de mouvement","p","kilogramme mètre par seconde","kg·m/s","0"],["2BAC","Mécanique","Applications - chute libre et mouvements plans","vitesse en chute libre","v(t)","mètre par seconde","m/s","0"],["2BAC","Mécanique","Applications - chute libre et mouvements plans","altitude en chute libre","z(t)","mètre","m","0"],["2BAC","Mécanique","Relation entre la somme des moments et l'acceleration angulaire","moment d'inertie","J_{Δ}","kilogramme mètre carré","kg·m^{2}","0"],["2BAC","Mécanique","Relation entre la somme des moments et l'acceleration angulaire","accélération angulaire","θ̈","radian par seconde carré","rad/s^{2}","0"],["2BAC","Mécanique","Systemes oscillants - solide-ressort, pendules","période propre du pendule élastique","T_{0}","seconde","s","0"],["2BAC","Mécanique","Systemes oscillants - solide-ressort, pendules","raideur du ressort","K","newton par mètre","N/m","0"],["2BAC","Mécanique","Systemes oscillants - solide-ressort, pendules","période propre du pendule simple","T_{0}","seconde","s","0"],["2BAC","Mécanique","Systemes oscillants - solide-ressort, pendules","longueur du pendule","l","mètre","m","0"],["2BAC","Mécanique","Systemes oscillants - solide-ressort, pendules","période propre du pendule de torsion","T_{0}","seconde","s","0"],["2BAC","Mécanique","Aspects energetiques des oscillateurs","énergie cinétique","E_{c}","joule","J","0"],["2BAC","Mécanique","Aspects energetiques des oscillateurs","énergie potentielle élastique","E_{p}","joule","J","0"],["2BAC","Mécanique","Aspects energetiques des oscillateurs","énergie mécanique","E_{m}","joule","J","0"],["2BAC","Mécanique","Atome et mecanique de Newton - quantification","énergie d'un niveau de l'atome","E_{n}","électronvolt","eV","0"],["2BAC","Chimie","Transformations rapides et lentes - facteurs cinetiques","vitesse volumique de réaction","v","mole par litre par seconde","mol/(L·s)","0"],["2BAC","Chimie","Transformations rapides et lentes - facteurs cinetiques","avancement de la réaction","x","mole","mol","0"],["2BAC","Chimie","Suivi temporel d'une transformation - vitesse de reaction","temps de demi-réaction","t_{1/2}","seconde (minute)","s (min)","0"],["2BAC","Chimie","Transformations non totales - avancement final","avancement final","x_{f}","mole","mol","0"],["2BAC","Chimie","Transformations non totales - avancement final","taux d'avancement final","τ","sans unité","—","0"],["2BAC","Chimie","Etat d'equilibre - constante d'equilibre","quotient de réaction","Q_{r}","sans unité","—","0"],["2BAC","Chimie","Etat d'equilibre - constante d'equilibre","constante d'équilibre","K","sans unité","—","0"],["2BAC","Chimie","Reactions acido-basiques - titrage pH-metrique","pH d'une solution","pH","sans unité","—","0"],["2BAC","Chimie","Reactions acido-basiques - titrage pH-metrique","concentration en ions oxonium","[H_{3}O^{+}]","mole par litre","mol/L","0"],["2BAC","Chimie","Reactions acido-basiques - titrage pH-metrique","concentration en ions hydroxyde","[OH^{−}]","mole par litre","mol/L","0"],["2BAC","Chimie","Reactions acido-basiques - titrage pH-metrique","produit ionique de l'eau","K_{e}","sans unité","—","0"],["2BAC","Chimie","Reactions acido-basiques - titrage pH-metrique","constante d'acidité","K_{a}","sans unité","—","0"],["2BAC","Chimie","Reactions acido-basiques - titrage pH-metrique","pKa du couple","pK_{a}","sans unité","—","0"],["2BAC","Chimie","Reactions acido-basiques - titrage pH-metrique","concentration de la solution titrante","C_{B}","mole par litre","mol/L","0"],["2BAC","Chimie","Piles - evolution spontanee d'un systeme","quantité d'électricité débitée","Q","coulomb","C","0"],["2BAC","Chimie","Piles - evolution spontanee d'un systeme","quantité d'électrons échangés","n(e^{−})","mole","mol","0"],["2BAC","Chimie","Piles - evolution spontanee d'un systeme","quantité d'électricité maximale (capacité de la pile)","Q_{max}","coulomb","C","0"],["2BAC","Chimie","Piles - evolution spontanee d'un systeme","constante de Faraday","F","coulomb par mole","C/mol","0"],["2BAC","Chimie","Piles - evolution spontanee d'un systeme","énergie électrique fournie par la pile","W","joule","J","0"],["2BAC","Chimie","Transformations forcees - electrolyse","masse de métal déposée","m","gramme","g","0"],["2BAC","Chimie","Transformations forcees - electrolyse","nombre d'électrons échangés par mole","z (ou n)","sans unité","—","1"],["2BAC","Chimie","Esterification et hydrolyse","constante d'équilibre de l'estérification","K","sans unité","—","0"],["2BAC","Chimie","Controle de l'evolution - synthese d'un ester, saponification","rendement d'une synthèse","r","sans unité (pourcentage)","— (%)","0"]];

/* la table peut changer de forme : une ligne par leçon aujourd'hui, une ligne par grandeur
   demain, avec les niveaux et les leçons en champs et une colonne vecteur. On lit par nom
   quand les lignes sont des objets, et on garde la forme interne [niveau, domaine, leçon,
   grandeur, symbole, unité, symbole d'unité, drapeau, vecteur] pour le reste du code. */
const EG_SYM=(function(){
  const out=[];
  const pick=function(o,keys){for(let i=0;i<keys.length;i++){const k=keys[i];if(o[k]!==undefined&&o[k]!==null&&o[k]!=="")return String(o[k])}return ""};
  for(const r of EG_SYM_RAW){
    if(Object.prototype.toString.call(r)==="[object Array]"){
      const a=r.slice(0,9);while(a.length<9)a.push("");
      out.push(a.map(function(x){return x==null?"":String(x)}));
      continue;
    }
    const f=pick(r,["a_confirmer","flag","drapeau"]);
    const v=pick(r,["vecteur","vector","type_grandeur","grandeur_type"]);
    out.push([pick(r,["niveau","level","niveaux"]),pick(r,["domaine","domain"]),
      pick(r,["lecon","leçon","lessons","lecons","lesson"]),pick(r,["grandeur_fr","grandeur","quantity","nom"]),
      pick(r,["symbole","symbol"]),pick(r,["unite","unité","unit"]),pick(r,["symbole_unite","unit_symbol","symbole_unite"]),
      /^(1|true|oui|yes)/i.test(f)?"1":"",/^(1|true|oui|yes|vecteur|vector|vectorielle)/i.test(v)?"1":""]);
  }
  return out;
})();
function egSymIsVector(r){return !!(r&&String(r[8]||"")==="1")}
const EG_SYM_NIV=["1AC","2AC","3AC","TC","1BAC","2BAC"];
function egSymSlug(x){return String(x==null?"":x).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")}
function egSymKey(r){return r[0]+"|"+egSymSlug(r[2])+"|"+egSymSlug(r[3])}
function egSymRows(niv){return EG_SYM.filter(function(r){return !niv||r[0]===niv})}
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
  if(niv)rows=rows.filter(function(r){return r[0]===niv});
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
  const l=niv?u.filter(function(r){return r[0]===niv}):u;
  return {kind:(l.length||u.length)?"unite":"aucun",lignes:l.length?l:u};
}
function egSymByQty(name,niv){
  const q=egSymSlug(name);
  let rows=EG_SYM.filter(function(r){return egSymSlug(r[3])===q});
  if(niv)rows=rows.filter(function(r){return r[0]===niv});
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
function egSymLine(r){return r[3]+" = "+r[4]+(r[6]&&r[6]!=="—"?" ("+r[6]+")":"")}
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
        if(name==="vec"||name==="overrightarrow"){i+=/^\s*/.exec(s.slice(i))[0].length;const A=egTexReadGroup(s,i);i=A.next;push(flat(A.txt)+"\u20D7");continue}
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
      if(uni)push(uni);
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
function egTexText(x,keepMk){
  /* texte plat : les indices et exposants déjà en Unicode (v², t₁) restent tels quels.
     Ceux qui n'ont pas d'équivalent Unicode (J_Δ, E_c) ne peuvent être de vrais indices que
     dans un run : avec keepMk, on garde une balise que pptRuns transforme en run ; sans,
     on écrit à la ligne de base, ce qui est le défaut qu'on corrige. */
  return egTexParse(x).map(function(r){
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
  let t=String(x==null?"":x);
  t=t.replace(/[\u200B-\u200D\u2060\uFEFF\u00AD]/g,'');
  t=t.replace(/\$\$?/g,"");
  /* le LaTeX est interprété une seule fois, ici, pour toutes les diapos :
     \frac{1}{2} donne ½, \omega donne ω, v_2 donne v₂. Avant, cette étape effaçait
     les commandes et « un demi » sortait « 12 », et un indice perdait son underscore. */
  t=egTexText(t,keepMk);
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
function pptBank(name){return PPT_BANK_CHEM[name]||PPT_BANK_PHYS[name]||(typeof PPT_BANK_TOOLS!=="undefined"&&PPT_BANK_TOOLS[name])||null}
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
