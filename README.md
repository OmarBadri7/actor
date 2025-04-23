# Acting Shooting Star

La page du sujet :

<https://www.labri.fr/perso/renault/working/teaching/projets/2024-25-S6-Js-Actors.php>

La page du projet sur thor :

<https://thor.enseirb-matmeca.fr/ruby/projects/1395>


## Prerequisites

Notre jeu a été pensé pour jouer avec un rafraichissement du clavier plus élevé

```bash
xset r rate 250 50 &
```

Et il faut installer une police d'écriture [sur ce site ](https://www.nerdfonts.com/) pour cela
il faut faire les commandes suivantes:

**Exemple d'installation pour la police d'écriture Roboto**

```bash
mkdir -p ~/.local/share/fonts
cd ~/.local/share/fonts
wget https://github.com/ryanoasis/nerd-fonts/releases/download/v3.3.0/RobotoMono.zip 
unzip RobotoMono.zip
rm RobotoMono.zip
fc-cache -fv
```

Si les caractères unicode ne s'affichent toujours pas lors du gameOver ou durant l'affichage du jeu, 
il faut s'en doute activer cette police d'écriture dans les fichiers configurations du terminal courant.
