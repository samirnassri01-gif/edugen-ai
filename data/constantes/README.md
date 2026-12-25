# Banque de constantes et de données — Physique-Chimie (programme marocain)

Ce dossier contient la source unique des valeurs numériques utilisées par la génération de contenu d'EduGen.
Aucune donnée numérique ne doit être affichée sans passer par ce fichier.

## Fichiers

| Fichier | Rôle |
|---|---|
| `CONSTANTES.json` | La banque : 94 entrées, une par constante ou par valeur d'énoncé, avec symbole, nom, valeur, unité et source. C'est ce fichier que le générateur reçoit en contexte. |
| `CONSTANTES_liste.md` | La même banque en tableau lisible, par catégorie et par sujet, pour la relecture humaine. |
| `constcheck2.js` | Le contrôle : lit la banque, relève les valeurs annoncées dans un texte généré, refuse celles qui ne correspondent pas (tolérance 0,1 %) et liste les symboles inconnus à ajouter à la main. Non branché à l'application. |
| `CONSTAT_constantes_generees.md` | Le constat du 24 décembre 2026 : sur un test réel, le modèle avait inventé les masses du proton et du neutron. Défaut bloquant, avec l'exemple exact et la conséquence. |

## Contenu de la banque (94 entrées)

- **Constantes universelles (19)** : masses du proton, du neutron et de l'électron (kg, u, MeV), unité de masse atomique (kg et MeV/c²), nombre d'Avogadro, charge élémentaire, célérité, constante de Planck, 1 eV et 1 MeV en joules. Deux entrées hors programme (constante des gaz parfaits, Boltzmann) sont marquées comme telles.
- **Volumes molaires (2)** : voir la convention ci-dessous.
- **Masses molaires (22)** : les éléments qui reviennent dans les exercices de l'enseignant. Le radium n'a pas de masse atomique standard : son entrée est vide, avec la consigne de ne jamais la deviner.
- **Données nucléaires (10)** : périodes radioactives du thorium 230, radium 226, plomb 209 et 210, carbone 14, iode 131, césium 137, uranium 235 et 238, plus la valeur de l'énoncé de l'enseignant pour le plomb 209.
- **Valeurs relevées dans ses énoncés (41)** : 20 du devoir 2BIOF et 21 du contrôle 3AC, chacune avec le sujet, l'exercice et la question d'où elle sort.

## Sources

- **NIST CODATA** — `physics.nist.gov/cuu/Constants/Table/allascii.txt` (constantes universelles).
- **CIAAW, Standard Atomic Weights 2024** — `ciaaw.org/atomic-weights.htm` (masses molaires).
- **IAEA Nuclear Data Services** — `nds.iaea.org/relnsd/v1/data` (périodes radioactives).
- **Les sujets de l'enseignant** : « Devoir surveillé N°2 — 2BIOF » (2 pages, 317 130 o) et « Contrôle N°2 — 3AC, 1er semestre » (3 pages, 529 260 o).

## Les deux conventions

**1. Volume molaire : deux entrées, conditions obligatoires.**
`Vm = 22,4 L/mol` dans les conditions normales (0 °C, 1 atm) ; `Vm = 24 L/mol` dans les conditions habituelles du laboratoire (25 °C, 1 atm).
Tout énoncé qui utilise un volume de gaz doit nommer ses conditions, et le générateur prend la valeur correspondante. Aucune valeur par défaut silencieuse.

**2. Masse molaire : exacte pour le contrôle, arrondie pour l'affichage.**
Chaque élément porte `valeur` (CIAAW, exacte) et `valeur_arrondie` (celle qui s'écrit dans un énoncé d'examen marocain).
L'arrondi suit une règle écrite : entier le plus proche, sauf chlore 35,5, cuivre 63,5 et zinc 65,5, où la valeur CIAAW est à moins de 0,15 d'un demi-entier et où l'usage des énoncés est le demi-entier.
Le contrôle compare toujours à la valeur exacte ; l'affichage utilise la valeur arrondie.

## Règles

1. Aucune valeur n'est inventée : chaque entrée porte sa source.
2. Une constante absente de la banque est ajoutée à la main après vérification, jamais devinée par le modèle.
3. Quand une valeur d'un sujet contredit une valeur de référence, la valeur du sujet est conservée dans la catégorie « valeurs de ses énoncés » et l'écart est noté ; elle n'est pas remplacée.
