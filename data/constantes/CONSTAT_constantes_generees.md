# Défaut bloquant — constantes inventées par la génération IA

**Statut : bloquant pour toute génération réelle.** Relevé le 24 décembre 2026, test réel sur la clé Gemini (gemini-3.5-flash-lite).

## Ce qui se passe
Sur un devoir complet (2 exercices + 1 problème, 2ᵉᵐᵉ Bac PC, programme marocain), la génération a produit ses propres constantes physiques, fausses :

| Donnée | Valeur générée | Valeur exacte | Écart |
|---|---|---|---|
| Masse du proton m_p | 1,07276 u | 1,00728 u | +6,5 % |
| Masse du neutron m_n | 1,08665 u | 1,00866 u | +7,7 % |

## Conséquence
Un élève qui applique la formule avec ces masses trouve un résultat faux, et le professeur ne le voit pas à la lecture rapide : le calcul est juste, seules les données sont fausses. C'est le pire cas pour un outil utilisé en classe, parce que l'erreur est invisible et se propage dans les copies.

## Règle à retenir
Aucune donnée numérique générée n'est affichée sans passer par une table de constantes vérifiée et un contrôle des valeurs. Une constante inconnue de la table est signalée, jamais devinée.

## Portée
- Concerne toutes les générations : exercices, devoirs, résumés, fiches.
- Ne concerne pas la connexion : le fournisseur répond (HTTP 200, 1,75 s sur un sujet court, 8,4 s sur un devoir complet). Le défaut est dans le contenu, pas dans le réseau.
- gemini-3.8-flash renvoie 503 UNAVAILABLE « high demand » : modèle à éviter, garder gemini-3.5-flash-lite.
