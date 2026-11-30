# Acting Shooting Star

Jeu de type Space Invaders implémenté en TypeScript, basé sur le **modèle acteur**.

## Présentation

Le joueur contrôle un vaisseau qui doit éliminer des vagues d'ennemis avant d'être détruit.
Toutes les entités (joueur, ennemis, projectiles) sont des **acteurs** qui communiquent
exclusivement par messages asynchrones, conformément aux principes de la programmation fonctionnelle.

**Règles :**
- 3 vies pour terminer tous les niveaux
- Déplacement horizontal + tirs lasers (munitions rechargeables)
- Une vie perdue si les ennemis atteignent la ligne du joueur ou après 4 tirs encaissés
- Victoire en éliminant tous les ennemis sur chaque niveau

## Structure du projet

```
src/     # Code source (actors, runtime, affichage, position, message)
test/    # Tests unitaires
```

## Installation & lancement

```bash
npm install   # Installer les dépendances
make          # Compiler et lancer le jeu
make test     # Lancer les tests
```

> Pour un meilleur affichage, installer une [Nerd Font](https://www.nerdfonts.com/) dans le terminal.

## Technologies

- Langage : TypeScript
- Affichage terminal : terminal-kit
- Tests : Jest
- Architecture : Modèle acteur (programmation fonctionnelle)
