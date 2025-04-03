// @ts-ignore 

import { default as t, terminal } from 'terminal-kit';

const moveSpeed = 2; //augmenter la vitesse du vaisseau
let enemyMoveCounter = 0; //compteur pour ralentir les ennemis

//******************* SCREEN LAYOUT CONFIG *****************************/
const border_chars = {
    horizontal: '─',
    vertical: '│',
    topLeft: '┌',
    topRight: '┐',
    bottomLeft: '└',
    bottomRight: '┘'
};

const border_width = 1;
const status_bar_height = 3;
const terminal_height = t.terminal.height;
const terminal_width = t.terminal.width;
const game_widht = terminal_width - (border_width * 2);
const game_height = terminal_height - status_bar_height - (border_width * 2);

//************************ BUFFERS SETUP  ****************************/
const mainScreen = new t.ScreenBuffer({
    dst: t.terminal,
    width: terminal_width,
    height: terminal_height,
});

const gameBuffer = new t.ScreenBuffer({
    width: game_widht,
    height: game_height,
    x: border_width,
    y: border_width,
});

const statusBuffer = new t.ScreenBuffer({
    width: game_widht,
    height: status_bar_height,
    x: border_width,
    y: game_height + border_width + 1,
});


//************************ GAME VARIABLES *****************************/
const score = 0;
const level = 1;
const hiScore = 0;




//************************* VAISSEAU SPATIAL *************************//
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
let spaceshipX  = Math.floor(game_widht/2);
const spaceshipWidth = spaceship[0].length;
const spaceshipY =  game_height - spaceshipHeight;

//*********************** ENNEMIS ***************************//
//stocker le skin des ennemis
const enemyArt = [
    " ▄█▄ ",
    "█▀█▀█",
    " ▀ ▀ "
];

const enemyHeight = enemyArt.length;
const enemyWidth = enemyArt[0].length;



//************************* ETOILES *************************//
//générer des étoiles en arrière-plan
const starChars = ['*', '+', 'o', '.'];
const starColors = ['white', 'cyan', 'magenta', 'orange', 'yellow'];

const stars = Array.from({ length: 100 }, () => ({
    x: Math.floor(Math.random() * game_widht),
    y: Math.floor(Math.random() * game_height),
    char: starChars[Math.floor(Math.random() * starChars.length)],
    color: starColors[Math.floor(Math.random() * starColors.length)],
}));


//stocker tirs et ennemis
let lasers: { x: number; y: number }[] = [];
let enemies: { x: number; y: number }[] = [];


//rendering functions
function drawBorders() {
    // Top border
    mainScreen.put({ x: 0, y: 0 }, border_chars.topLeft);
    mainScreen.put({ x: t.terminal.width - 1, y: 0 }, border_chars.topRight);
    for (let x = 1; x < t.terminal.width - 1; x++) {
        mainScreen.put({ x, y: 0 }, border_chars.horizontal);
    }

    // Side borders
    for (let y = 1; y < game_height + 1; y++) {
        mainScreen.put({ x: 0, y }, border_chars.vertical);
        mainScreen.put({ x: t.terminal.width - 1, y }, border_chars.vertical);
    }

    // Bottom border
    mainScreen.put({ x: 0, y: game_height + 1 }, border_chars.bottomLeft);
    mainScreen.put({ x: t.terminal.width - 1, y: game_height + 1 }, border_chars.bottomRight);
    for (let x = 1; x < t.terminal.width - 1; x++) {
        mainScreen.put({ x, y: game_height + 1 }, border_chars.horizontal);
    }
}

function renderGameContent(){
    //clear game buffer
    gameBuffer.fill({ char: ' ' });

    //dessiner les étoiles
    stars.forEach(star => {
        gameBuffer.put(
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
            gameBuffer.put(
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
        gameBuffer.put(
            {
                x: laser.x,
                y: laser.y + 1,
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
                    gameBuffer.put({
                        x: startX + col,
                        y: startY + row,
                        attr: { color: 'green' },
                        wrap: false
                    }, char);
                }
            }
        }
    });
}


function renderStatusBar() {
    statusBuffer.fill({ char: ' ' });
    
    //left-aligned score
    statusBuffer.put(
        { x: 0, y: 0 },
        `SCORE: ${score.toString().padStart(6, '0')}`,
    );

    //center-aligned level
    const levelText = `LEVEL: ${level}`;
    statusBuffer.put(
        { x: Math.floor((game_widht - levelText.length) / 2), y: 0 },
        levelText,
    );

    //right-aligned hi-score
    const hiScoreText = `HI-SCORE: ${hiScore.toString().padStart(6, '0')}`;
    statusBuffer.put(
        { x:game_widht - hiScoreText.length, y: 0 },
        hiScoreText,
    );

    //additional status info
    statusBuffer.put(
        { x: 0, y: 2 },
        `LIVES: ❤❤❤  AMMO: ████████`,
    );
}

function render() {
    mainScreen.fill({ char: ' ' });
    drawBorders();
    
    renderGameContent();
    renderStatusBar();

    //combine buffers
    gameBuffer.draw({ dst: mainScreen });
    statusBuffer.draw({ dst: mainScreen });
    
    mainScreen.draw();
}


//************************ GAME SETUP *******************************//
t.terminal.clear();
t.terminal.hideCursor();

//gestion du clavier
t.terminal.grabInput(true);
t.terminal.on('key', (name: string) => {
    const centerX = spaceshipX + Math.floor(spaceshipWidth / 2) - 1;

    if (name === 'LEFT' && spaceshipX > 0) {spaceshipX -= moveSpeed;} //déplacement à gauche
    if (name === 'RIGHT' && spaceshipX < game_widht - moveSpeed) spaceshipX += moveSpeed; //déplacement à droite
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
            x: Math.floor(Math.random() * (game_widht - enemyWidth)) + Math.floor(enemyWidth / 2),
            y: 0 });
    }

    //déplacer les ennemis vers le bas
    enemyMoveCounter++;
    if (enemyMoveCounter % 2 === 0) {
        enemies = enemies.map(enemy => ({ ...enemy, y: enemy.y + 1 }))
            .filter(enemy => enemy.y < game_height);
    }


    render();
}


//start game loop
setInterval(update, 100);

export {spaceshipX, spaceshipY, spaceshipHeight, spaceshipWidth, game_widht, game_height};