# Notes d'outillage — comment ce dépôt se modifie sans se casser

Ces notes sont pour l'outil qui pousse les fichiers dans ce dépôt (éditeur GitHub
dans le navigateur, un fichier par commit). Elles viennent de pannes réelles.

## Le module source est en deux parties

`edugen-mod.js` en local est la référence. Le dépôt garde deux moitiés,
`edugen-mod-a.js` et `edugen-mod-b.js`, et le workflow les recolle :

    cat edugen-mod-a.js edugen-mod-b.js > edugen-mod.js

Le workflow recalcule le sha256 du fichier recollé et **échoue** s'il ne vaut pas
le sha annoncé. C'est le garde-fou : si le découpage est faux, rien ne part.

La frontière de découpe est la ligne de commentaire `/* svg -> png data url
(for embedding) */`. Vérifier `cat a b | sha256sum` avant de pousser, puis mettre
ce même sha dans `.github/workflows/build5.yml`, étape « Reconstruire
edugen-mod.js depuis ses parties ».

## La frontière doit finir par une ligne de commentaire en colonne 0

L'éditeur de GitHub réindente la dernière ligne collée et normalise le saut de
ligne final. Un fichier dont la dernière ligne est du code revient avec deux
octets de plus, et le sha recollé ne colle plus. Une ligne de commentaire en
colonne 0, précédée d'une ligne vide, ne bouge pas. C'est la seule raison de
cette fin de fichier étrange : ne pas la « nettoyer ».

## Une seule modification par appel

Deux poussées dans le même appel échouent : la boîte de dialogue de commit ne
s'ouvre pas pour la seconde. Attendre 8 à 10 secondes après la navigation avant
de chercher la zone de texte de l'éditeur.

## Ne pas pousser une partie inchangée

Si une partie n'a pas changé, GitHub refuse le commit vide et la page réaffiche
l'ancien commit. Vérifier le sha du fichier distant avant de le repousser.

## Lire le workflow depuis le dépôt, jamais le reconstruire

Une lecture tronquée ressemble à un fichier court, et ce qui est construit à
partir d'elle ressemble à un fichier normal : c'est ainsi qu'une version signée
avec la clé de débogage a été produite une nuit. Sortir le workflow du dépôt
avec `git show <commit>:.github/workflows/build5.yml` et vérifier sa taille
(15 391 octets) avant de pousser.

## Un seul clic sur « Run workflow »

Le bouton du dialogue vert lance le build. Un double clic met deux builds en
file et laisse `version.json` sur le mauvais APK.

## Mesurer la taille sur le fichier qu'on a haché

Un sha dit que le contenu est bon ; une taille dite de mémoire dit seulement
qu'on l'a lue ailleurs. Mesurer les deux sur le même fichier, dans la même
commande.
