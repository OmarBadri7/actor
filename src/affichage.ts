// @ts-ignore

import { default as t } from 'terminal-kit';

const moveSpeed = 2; //augmenter la vitesse du vaisseau
let enemyMoveCounter = 0; //compteur pour ralentir les ennemis

//taille de l'écran
const width = t.terminal.width;
const height = t.terminal.height;

//création du buffer
const screen = new t.ScreenBuffer({
    dst: t.terminal,
    width,
    height,
    noFill: true, // Pas de remplissage initial
});



//stocker le skin des ennemis
const enemyArt = [
    " ▄█▄ ",
    "█▀█▀█",
    " ▀ ▀ "
];

const enemyHeight = enemyArt.length;
const enemyWidth = enemyArt[0].length;


//stocker tirs et ennemis
let lasers: { x: number; y: number }[] = [];
let enemies: { x: number; y: number }[] = [];

//générer des étoiles en arrière-plan
const starChars = ['*', '+', 'o', '.'];
const starColors = ['white', 'cyan', 'magenta', 'orange', 'yellow'];

const stars = Array.from({ length: 100 }, () => ({
    x: Math.floor(Math.random() * width),
    y: Math.floor(Math.random() * height),
    char: starChars[Math.floor(Math.random() * starChars.length)],
    color: starColors[Math.floor(Math.random() * starColors.length)],
}));

//vaisseau spatial
const spaceship = [
   "   ▄   ",
   "  █ █ ",
   " █████ ",
   "███████",
   " ▀   ▀ ",
];

const spaceshipHeight = spaceship.length;

//position initiale du vaisseau 
let spaceshipX  = Math.floor(width/2);
const spaceshipWidth = spaceship[0].length;
const bottomMargin = 1;
const spaceshipY = height - bottomMargin - spaceshipHeight + 1;

//fonction d'affichage
function render() {
    screen.fill({ attr: { char: ' ' } });

    //dessiner les étoiles
    stars.forEach(star => {
        screen.put(
            {
                x: star.x,
                y: star.y,
                attr: { color: star.color },  //couleur du texte
                wrap: false,               //pas de retour à la ligne automatique
                dx: 0,                     //pas de décalage en x
                dy: 0                      //pas de décalage en y
            },
            star.char, //caractère affiché
        );

    });

    //dessiner le vaisseau
    for (let i = 0; i < spaceshipHeight; i++) {
        for (let col = 0; col < spaceship[i].length; col++) {
            screen.put(
                {
                    x: spaceshipX + col - 1,
                    y: spaceshipY + i,
                    attr: { color: 'white' },  //couleur du texte
                    wrap: false,               //pas de retour à la ligne automatique
                    dx: 0,                     //pas de décalage en x
                    dy: 0                      //pas de décalage en y
                },
                spaceship[i][col] //caractère affiché
            );
        }
    }


    //dessiner les lasers
    lasers.forEach(laser => {
        screen.put(
            {
                x: laser.x,
                y: laser.y,
                attr: { color: 'red' },  //couleur du texte
                wrap: false,               //pas de retour à la ligne automatique
                dx: 0,                     //pas de décalage en x
                dy: 0                      //pas de décalage en y
            },
            '|' //caractère affiché
        );
    });

    //dessiner les ennemis
    enemies.forEach(enemy => {
        const startX = enemy.x - Math.floor(enemyWidth / 2);
        const startY = enemy.y;
        
        for (let row = 0; row < enemyHeight; row++) {
            for (let col = 0; col < enemyWidth; col++) {
                const char = enemyArt[row][col];
                if (char !== ' ') { //ne pas dessiner les espaces
                    screen.put({
                        x: startX + col,
                        y: startY + row,
                        attr: { color: 'green' },
                        wrap: false
                    }, char);
                }
            }
        }
    });
    screen.draw();
}

//gestion du clavier
t.terminal.grabInput(true);
t.terminal.on('key', (name: string) => {
    const centerX = spaceshipX + Math.floor(spaceshipWidth / 2) - 1;

    if (name === 'LEFT' && spaceshipX > 0) {spaceshipX -= moveSpeed;} //déplacement à gauche
    if (name === 'RIGHT' && spaceshipX < width - moveSpeed) spaceshipX += moveSpeed; //déplacement à droite
    if (name === ' ') {
        lasers.push({ 
            x: centerX, 
            y: spaceshipY - 1
        }); //tir de laser 
    }
    if (name === 'CTRL_C') process.exit(); //exit
});

//mise à jour du jeu
function update() {
    //déplacer les lasers vers le haut
    lasers = lasers.map(laser => ({ ...laser, y: laser.y - 1 }))
        .filter(laser => laser.y > 0);

    //générer de nouveaux ennemis
    if (Math.random() < 0.05) {
        enemies.push({
            x: Math.floor(Math.random() * (width - enemyWidth)) + Math.floor(enemyWidth / 2),
            y: 0 });
    }

    //déplacer les ennemis vers le bas
    enemyMoveCounter++;
    if (enemyMoveCounter % 2 === 0) {
        enemies = enemies.map(enemy => ({ ...enemy, y: enemy.y + 1 }))
            .filter(enemy => enemy.y < height);
    }


    render();
}

//boucle du jeu
setInterval(update, 100);
