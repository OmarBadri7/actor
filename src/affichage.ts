// @ts-ignore

import { default as t, terminal } from 'terminal-kit';

import * as Actors from "../src/actors.js";
import * as Runtime from "../src/runtime.js";
import * as Position from "../src/position.js";
import * as Message from "../src/message.js";

const moveSpeed = 2; //augmenter la vitesse du vaisseau
const enemyMoveCounter = 0; //compteur pour ralentir les ennemis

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
const terminal_width = (Number.isFinite(t.terminal.width)) ? t.terminal.width : 80;
const terminal_height = (Number.isFinite(t.terminal.height)) ? t.terminal.height : 24;
const game_width = terminal_width - (border_width * 2);
const game_height = terminal_height - status_bar_height - (border_width * 2);

//************************ BUFFERS SETUP  ****************************/
let mainScreen: t.ScreenBuffer | null = null;

if (process.env.NODE_ENV !== 'test') {
    mainScreen = new t.ScreenBuffer({
        dst: t.terminal,
        width: terminal_width,
        height: terminal_height,
    });
    // pareil pour gameBuffer, statusBuffer...
}

const gameBuffer = new t.ScreenBuffer({
    width: game_width,
    height: game_height,
    x: border_width,
    y: border_width,
});

const statusBuffer = new t.ScreenBuffer({
    width: game_width,
    height: status_bar_height,
    x: border_width,
    y: game_height + border_width + 1,
});

// *********************** CONST variables ****************************/
const refresh = 30;

const ammoStringConst = "████████"; // sert pour config actor
const health = {
    full: "󰹞 󰹞 󰹞 󰹞",
    three_quarter: "󰹞 󰹞 󰹞",
    half: "󰹞 󰹞",
    quarter: "󰹞",
    empty: "none",
};


//************************ GAME VARIABLES *****************************/
let score = 0;

let health_during_life = 100;
let lifeUsed = 0;
let gameOverFreeze = false;

let ammoString = "████████";    // sert à l'affichage (va varier)
let lastShootTime = 0;
const shootCooldown = 50; // 50ms entre chaque tir
let spaceTimeout: ReturnType<typeof setTimeout> | null = null;
let isSpacePressed = false;
let reloadCooldownTimer = 0;
const reloadCooldown = 1000; // 1 seconde entre chaque recharge

let hiScore = 0;

let isVictory = false;
let isFinished = false;

let isPaused = false;
let gameIntervalId: ReturnType<typeof setInterval> | null = null;

const MaxNumLevel = 3;
const bossMaxHealth = 500; 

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
let spaceshipX = Math.floor(game_width / 2);
const spaceshipWidth = spaceship[0].length;
const spaceshipY = game_height - spaceshipHeight;

//*********************** ENNEMIS ***************************//
//stocker le skin des ennemis
const enemyArt = [
    " ▄█▄ ",
    "█▀█▀█",
    " ▀ ▀ "
];

const enemyHeight = enemyArt.length;
const enemyWidth = enemyArt[0].length;


//*********************** ENNEMIS ***************************//
//stocker le skin du boss final
const bossArt = [
        "▄▄▄▄▄▄▄▄▄▄▄",       
     "▄█▀▀▀▀▀▀▀▀▀▀▀▀▀█▄",    
   "▄█▀▄████████████▄▀█▄",  
   "█▀▄▀█▄██████████▄█▀▄█", 
   "█▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄█",
   "▀█▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀█▀▀",
   "  ▀▀             ▀▀" 
];

const bossHeight = bossArt.length;
const bossWidth = bossArt[0].length;

//************************* ETOILES *************************//
//générer des étoiles en arrière-plan
const starChars = ['*', '+', 'o', '.'];
const starColors = ['white', 'cyan', 'magenta', 'orange', 'yellow'];

const stars = Array.from({ length: 100 }, () => ({
    x: Math.floor(Math.random() * game_width),
    y: Math.floor(Math.random() * game_height),
    char: starChars[Math.floor(Math.random() * starChars.length)],
    color: starColors[Math.floor(Math.random() * starColors.length)],
}));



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

function renderGameContent() {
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
            if (stateGame.currentWorld.player !== null){
                gameBuffer.put(
                    {
                        x: stateGame.currentWorld.player.location.x + col - 1,
                        y: stateGame.currentWorld.player.location.y + i,
                        attr: { color: 'white' },  //couleur du texte
                        wrap: false,               //pas de retour à la ligne automatique
                        dx: 0,                     //pas de décalage en x
                        dy: 0                      //pas de décalage en y
                    },
                    spaceship[i][col] //caractère affiché
                );
            }
        }
    }


    //dessiner les lasers
    stateGame.currentWorld.playerProj.forEach(laser => {
        gameBuffer.put(
            {
                x: laser.location.x,
                y: laser.location.y + 1,
                attr: { color: 'red' },  //couleur du texte
                wrap: false,               //pas de retour à la ligne automatique
                dx: 0,                     //pas de décalage en x
                dy: 0                      //pas de décalage en y
            },
            '|' //caractère affiché
        );
    });

    stateGame.currentWorld.enemiesProj.forEach(laser => {
        gameBuffer.put(
            {
                x: laser.location.x - 2,
                y: laser.location.y - 1,
                attr: { color: 'yellow' },  //couleur du texte
                wrap: false,               //pas de retour à la ligne automatique
                dx: 0,                     //pas de décalage en x
                dy: 0                      //pas de décalage en y
            },
            '|' //caractère affiché
        );
    });

    //dessiner les ennemis
    stateGame.currentWorld.enemies
    .filter(enemy => enemy !== null)
    .forEach(enemy => {
        const startX = enemy.location.x - Math.floor(enemyWidth / 2);
        const startY = enemy.location.y;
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

    /* ───── dessiner le boss ───── */
    if (
        stateGame.currentWorld.boss &&
        stateGame.currentWorld.boss.type !== Actors.ActorEnum.EMPTY
    ) {
        const startX = stateGame.currentWorld.boss.location.x - Math.floor(bossWidth / 2);
        const startY = stateGame.currentWorld.boss.location.y;

        for (let row = 0; row < bossHeight; row++) {
            for (let col = 0; col < bossWidth; col++) {
                const char = bossArt[row][col];
                if (char !== ' ') {
                    gameBuffer.put(
                        {
                            x: startX + col,
                            y: startY + row,
                            attr: { color: 'magenta' }, // couleur du boss
                            wrap: false
                        },
                        char
                    );
                }
            }
        }
    }
}

function renderStartScreen() {
    mainScreen.fill({ char: ' ' });
    mainScreen.put({ x: Math.floor((game_width - 10) / 2), y: Math.floor(game_height / 2) }, 'SPACE GAME');
    mainScreen.put({ x: Math.floor((game_width - 10) / 2), y: Math.floor(game_height / 2) + 1 }, 'Press any key to start...');
    mainScreen.put({ x: Math.floor((game_width - 10) / 2), y: Math.floor(game_height / 2) + 3 }, 'Use arrow keys to move');
    mainScreen.put({ x: Math.floor((game_width - 10) / 2), y: Math.floor(game_height / 2) + 4 }, 'Press space to shoot');
    mainScreen.put({ x: Math.floor((game_width - 10) / 2), y: Math.floor(game_height / 2) + 5 }, 'Press Ctrl+C to exit');
}

function renderStatusBar() {
    const bossMaxHealth = 500;           // même valeur que dans make_actor pour le boss
    statusBuffer.fill({ char: ' ' });

    /* ----- ligne 0 : score / level / hi‑score ----- */
    statusBuffer.put(
        { x: 0, y: 0 },
        `SCORE: ${score.toString().padStart(6, '0')}`,
    );

    const levelText = `LEVEL: ${stateGame.currentWorld.level}`;
    statusBuffer.put(
        { x: Math.floor((game_width - levelText.length) / 2), y: 0 },
        levelText,
    );

    const hiScoreText = `HI-SCORE: ${hiScore.toString().padStart(6, '0')}`;
    statusBuffer.put(
        { x: game_width - hiScoreText.length, y: 0 },
        hiScoreText,
    );

    /* ----- ligne 1 : barre de vie du boss (si présent) ----- */
    statusBuffer.put({ x: 0, y: 1 }, ' '.repeat(game_width));    // efface la ligne

    if (
        stateGame.currentWorld.boss &&
        stateGame.currentWorld.boss.type !== Actors.ActorEnum.EMPTY
    ) {
        const hp       = Math.max(stateGame.currentWorld.boss.health, 0);
        const barLen   = 30;                                     // largeur de la barre graphique
        const filled   = Math.round((hp / bossMaxHealth) * barLen);
        const empty    = barLen - filled;
        const barText  = 'BOSS HP [' +
                         '█'.repeat(filled) +
                         ' '.repeat(empty) +
                         `] ${hp}/${bossMaxHealth}`;

        statusBuffer.put(
            { x: Math.floor((game_width - barText.length) / 2), y: 1 },
            barText,
        );
    }

    /* ----- ligne 2 : vies / santé / munitions ----- */
    const remainingLivesText = "REMAINING LIVES : 󰋑 󰋑 󰋑 ";
    statusBuffer.put(
        { x: 0, y: 2 },
        (lifeUsed === 1) ? "REMAINING LIVES : 󰋑 󰋑 "
        : (lifeUsed === 2) ? "REMAINING LIVES : 󰋑 "
        : remainingLivesText
    );

    const healthText = `HEALTH : ${health.full}`;
    statusBuffer.put(
        { x: 2 + remainingLivesText.length, y: 2 },
        (health_during_life === 100) ? `HEALTH : ${health.full}` 
        : (health_during_life === 75) ? `HEALTH : ${health.three_quarter}`
        : (health_during_life === 50) ? `HEALTH : ${health.half}`
        : (health_during_life === 25) ? `HEALTH : ${health.quarter}`
        : `HEALTH : ${health.empty}`
    );

    statusBuffer.put(
        { x: 4 + remainingLivesText.length + healthText.length, y: 2 },
        `AMMO: ${ammoString}`,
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


function startMenu() {
    t.terminal.clear();
    t.terminal.hideCursor(true);
    const title = '  === SPACE GAME ===';

    // Fonction pour afficher et gérer le menu principal
    function displayMainMenu() {
        t.terminal.clear();
        t.terminal.hideCursor(true);

        const menuItems = [
            '▶ Jouer',
            '📜 Instructions',
            '❌ Quitter'
        ];

        const totalLines = 1 + menuItems.length + 1; // Title + items + extra spacing
        const verticalPadding = Math.floor((game_height - totalLines) / 2);

        t.terminal("\n".repeat(verticalPadding));

        const centerAndFill = (text: string) => {
            const totalPadding = Math.max(game_width - text.length, 0);
            const leftPadding = Math.floor(totalPadding / 2);
            const rightPadding = totalPadding - leftPadding;
            return ' '.repeat(leftPadding) + text + ' '.repeat(rightPadding);
        };

        t.terminal.bold.cyan(centerAndFill(title) + '\n\n');

        // Pour centrer les items avec espace pour le sélecteur ">"
        const centeredItems = menuItems.map(item => {
            const plainText = item.substring(item.indexOf(' ') + 1);
            const emptySpace = Math.floor((game_width - plainText.length - 4) / 2);
            return ' '.repeat(emptySpace) + item;
        });

        const menuOptions = {
            cancelable: true,
            selectedStyle: t.terminal.yellow.bold,      // Style pour l'élément sélectionné
            style: t.terminal.white,                    // Style de base
            leftPadding: '  ',                          // Espace avant chaque item
            extraLines: 0,                              // Lignes supplémentaires
            oneLineItem: true                           // Un item par ligne
        };

        // Afficher le menu et gérer la sélection
        t.terminal.singleColumnMenu(centeredItems, menuOptions, (error: any, response: any) => {
            if (error) {
                t.terminal.hideCursor(false);
                t.terminal.red("\nErreur dans le menu: " + error + "\n");
                process.exit();
            }

            if (response === undefined || response.canceled) {
                t.terminal.hideCursor(false);
                t.terminal.red("\nMenu annulé.\n");
                process.exit();
            }

            const selectedIndex = response.selectedIndex;

            switch (selectedIndex) {
                case 0: // Jouer
                launchGame();
                break;
                case 1: // Instructions
                    showInstructions(() => {
                    // Cette fonction sera appelée quand l'utilisateur voudra revenir au menu
                    displayMainMenu();
                });
                break;
                case 2: // Quitter
                    t.terminal.hideCursor(false);
                t.terminal.red("\nÀ bientôt 👋\n");
                process.exit();
                break;
            }
        });
    }

    function showInstructions(returnCallback: () => void) {
        t.terminal.clear();
        t.terminal.hideCursor();

        const instructionsTitle = '  === INSTRUCTIONS ===';
        const verticalPadding = Math.floor((game_height - 10) / 2); // Exemple: 10 lignes de contenu

        t.terminal("\n".repeat(verticalPadding));

        const centerAndFill = (text: string) => {
            const totalPadding = Math.max(game_width - text.length, 0);
            const leftPadding = Math.floor(totalPadding / 2);
            const rightPadding = totalPadding - leftPadding;
            return ' '.repeat(leftPadding) + text + ' '.repeat(rightPadding);
        };

        t.terminal.bold.cyan(centerAndFill(instructionsTitle) + '\n\n');

        // Afficher les instructions
        const instructions = [
            "Utilisez les flèches pour déplacer votre vaisseau",
            "Appuyez sur ESPACE pour tirer",
            "Appuyez sur TAB pour revenir en arrière",
            "Évitez les ennemis et leurs projectiles puis détruisez-les!",
            // "Collectez les bonus pour améliorer votre vaisseau",
            // "Survivez le plus longtemps possible!"
        ];

        instructions.forEach(line => {
            t.terminal(centerAndFill(line) + '\n');
        });

        t.terminal('\n' + centerAndFill('Appuyez sur une touche pour revenir au menu...'));

        // Attendre une touche pour revenir au menu principal
        t.terminal.once('key', (name: string) => {
            if (returnCallback) returnCallback();
        });
    }

    displayMainMenu();
}


function renderGameOver() {
    mainScreen.fill({ char: ' ' });
    drawBorders();

    // Afficher message de game over
    const gameOverText = "GAME OVER";
    const remainingLivesText = (lifeUsed === 1) ? "REMAINING LIVES : 󰋑 󰋑 " : (lifeUsed === 2) ? "REMAINING LIVES : 󰋑" : "REMAINING LIVES : 󰋔 󰋔 󰋔 ";
    const scoreText = `SCORE: ${score.toString().padStart(6, '0')}`;
    const restartOrQuitText = "Press ENTER to restart or CTRL + C to quit...";

    mainScreen.put({ 
        x: Math.floor((game_width - gameOverText.length) / 2) + border_width, 
        y: Math.floor(game_height / 2) - 1 + border_width,
        attr: { color: 'red', bold: true }
    }, gameOverText);

    mainScreen.put({ 
        x: 2 + Math.floor((game_width - remainingLivesText.length) / 2) + border_width, 
        y: Math.floor(game_height / 2) + border_width,
        attr: { color: 'white', bold: true }
    }, remainingLivesText);

    mainScreen.put({ 
        x: Math.floor((game_width - scoreText.length) / 2) + border_width, 
        y: Math.floor(game_height / 2) + 3 + border_width 
    }, scoreText);

    mainScreen.put({ 
        x: Math.floor((game_width - restartOrQuitText.length) / 2) + border_width, 
        y: Math.floor(game_height / 2) + 5 + border_width 
    }, restartOrQuitText);

    mainScreen.draw();
}



function renderVictory(bool : boolean) {
    mainScreen.fill({ char: ' ' });
    drawBorders();
    
    const victoryAscii = [
        "      ██    ██  ██████    █████   ████████    █████     ██████  ██    ██   ",
        "      ██    ██    ██     ██          ██     ██     ██   ██   ██  ██  ██    ",
        "      ██    ██    ██    ██           ██    ██       ██  ██████     ██      ",
        "       ██  ██     ██     ██          ██     ██     ██   ██   ██    ██      ",
        "        ████    ██████    █████      ██       █████     ██    ██   ██      ",
    ];
    
    const victoryMessage = [
        "YOU DEFEATED THEM ALL!",
        "",
        "Press ENTER to pass to the next level or CTRL+C to quit"
    ];

    const FinalVictoryMessage = [
        "YOU COMPLETED ALL THE LEVELS !",
        "",
        "CONGRATULATIONS !!!",
        "",
        "Press ENTER to start again or CTRL+C to exit"
    ];
    
    const centerY = Math.floor(game_height / 2 - (victoryAscii.length + victoryMessage.length) / 2);
    
    // Afficher l'ASCII tel quel (sans trim)
    victoryAscii.forEach((line, index) => {
        mainScreen.put({
            x: Math.floor((game_width - line.length) / 2) + border_width,
            y: centerY + index + border_width,
            attr: { color: "green" }
        }, line);
    });

    // Espace entre les deux blocs
    const spacing = 2;


    if(bool){
        FinalVictoryMessage.forEach((line, index) => {
            const trimmedLine = line.trim();
            mainScreen.put({
                x: Math.floor((game_width - trimmedLine.length) / 2) + border_width,
                y: centerY + victoryAscii.length + spacing + index + border_width,
                attr: { color: "white", bold: true }
            }, trimmedLine);
        });
    }
    else{
    victoryMessage.forEach((line, index) => {
        const trimmedLine = line.trim();
        mainScreen.put({
            x: Math.floor((game_width - trimmedLine.length) / 2) + border_width,
            y: centerY + victoryAscii.length + spacing + index + border_width,
            attr: { color: "white", bold: true }
        }, trimmedLine);
    });
    }
    mainScreen.draw();
}


function startGameLoop() {
    if (!gameIntervalId) {
        gameIntervalId = setInterval(update, refresh); // refresh === 30 ms ==> 33 fps
    }
}

function resumeGameLoop() {
    isPaused = false;
    startGameLoop();
}

function pauseAndShowSnapshotsMenu() {
    isPaused = true;
    if (gameIntervalId !== null) {
        clearInterval(gameIntervalId);
        gameIntervalId = null;
    }

    t.terminal.clear();
    t.terminal.hideCursor(true);

    const choices = stateGame.history.map((_, idx) => `Snapshot ${idx}`);
    let currentSelection = 0;

    // Fonction pour afficher le menu avec la sélection actuelle
    function renderSnapshotMenu() {
        t.terminal.clear();
        t.terminal.moveTo(1, 1);
        t.terminal.bold.cyan("Select a snapshot to load (ESC to resume):\n\n");

        choices.forEach((choice, idx) => {
            if (idx === currentSelection) {
                t.terminal.yellow.bold(`  > ${choice}\n`);
            } else {
                t.terminal.white(`    ${choice}\n`);
            }
        });
    }

    // Afficher le menu initial
    renderSnapshotMenu();

    // Gestionnaire d'événements temporaire pour ce menu
    function handleMenuKey(name: string) {
        switch(name) {
            case 'UP':
                currentSelection = (currentSelection > 0) ? 
                currentSelection - 1 : choices.length - 1;
            renderSnapshotMenu();
            break;

            case 'DOWN':
                currentSelection = (currentSelection < choices.length - 1) ? 
                currentSelection + 1 : 0;
            renderSnapshotMenu();
            break;

            case 'ENTER':
                const idx = currentSelection;

            t.terminal.removeListener('key', handleMenuKey);

            stateGame = Runtime.jumpTo(stateGame, idx * 30);
            t.terminal.clear();
            t.terminal.hideCursor(true);
            render();
            resumeGameLoop();
            break;

            case 'ESCAPE':
                case 'TAB':
                t.terminal.removeListener('key', handleMenuKey);
            t.terminal.clear();
            t.terminal.hideCursor(false);
            resumeGameLoop();
            break;

            case 'CTRL_C':
                t.terminal.hideCursor(false);
            process.exit();
            break;
        }
    }

    t.terminal.on('key', handleMenuKey);
}




  
//************************ GAME SETUP *******************************//

const worldConst: Runtime.World = Runtime.generate_level(0); // on le met à l'extérieur car des fonctions plus haut l'utilise.
let stateGame: Runtime.GameState = {
    history: [worldConst],
    currentTick: 0,
    currentWorld: worldConst};

function launchGame() {
    t.terminal.clear();

    //gestion du clavier
    t.terminal.grabInput(true);

    t.terminal.on('key', (name: string) => {

        // Si le joueur est null, on ne fait rien ou on gère le cas de la touche ENTER pour redémarrer
        // On est dans le cas GAMEOVER 
        if(gameOverFreeze === true){
            if (name === 'ENTER') {
                const temp_score_former_life = score;
                isVictory = false;
                // Réinitialiser le jeu
                stateGame.currentWorld = Runtime.generate_level((lifeUsed !== 3) ? stateGame.currentWorld.level : 0); // recommencer au monde 0 quand on perd 3 vies.
                    if (stateGame.currentWorld.player === null){
                    throw new Error("Player ne devrait pas être nul");
                }
                else{
                    stateGame.currentWorld.player.score = (lifeUsed !== 3) ? temp_score_former_life : 0;
                    ammoString = ammoStringConst;

                    // quand on a perdu ses 3 vies
                    if (lifeUsed === 3){
                        lifeUsed = 0;
                    }
                }


            }
            else if (name === 'CTRL_C'){
                t.terminal.hideCursor(false);
                process.exit();
            }
            return; // Ne pas traiter d'autres touches si le joueur est null

        }
        else if(isVictory){
            if (name === 'ENTER') {

                if (score > hiScore){
                    hiScore = score;
                }

                const temp_score_former_life = (MaxNumLevel !== stateGame.currentWorld.level) ? score : 0; // si victoire et dernier niveau alors on remet le score à 0
                const temp_health_former_life = (MaxNumLevel !== stateGame.currentWorld.level) ? health_during_life : 100; //  si victoire et dernier niveau alors vie du joueur vaut 100

                stateGame.currentWorld = stateGame.currentWorld.GoToNextLevel(stateGame.currentWorld, stateGame.currentWorld.level);
                if (stateGame.currentWorld.player === null){
                    throw new Error("Player ne devrait pas être nul");
                }
                else{
                    stateGame.currentWorld.player.score = (lifeUsed !== 3) ? temp_score_former_life : 0;
                    stateGame.currentWorld.player.health = (lifeUsed !== 3) ? temp_health_former_life : 0;

                    ammoString = ammoStringConst;

                    // quand on a perdu ses 3 vies ou isFinished vraie
                    if (lifeUsed === 3 || isFinished){
                        lifeUsed = 0;
                    }
                }
            }
        }

        if (isPaused) {
            // Pendant la pause (menu snapshots), ignore ou traite seulement quelques touches ?
            if (name === 'ESCAPE' || name === 'CTRL_C') {
                // Quitter le menu / pause => reprendre la boucle
                isPaused = false;
                startGameLoop();
            }
            // ignore autres touches pendant pause
            return;
        }

        const centerX = stateGame.currentWorld.player?.location.x! + Math.floor(spaceshipWidth / 2) - 1;


        if (name === 'LEFT' && stateGame.currentWorld.player?.location.x! > 0) { 
            const message: Message.Message = { key : "move", params : [{x : -moveSpeed, y : 0}]};
            stateGame.currentWorld = stateGame.currentWorld.sendMessageToParticular(stateGame.currentWorld, stateGame.currentWorld.player, message);
            spaceshipX = stateGame.currentWorld.player!.location.x; // Keep spaceshipX in sync
        }
        if (name === 'RIGHT' && stateGame.currentWorld.player!.location.x < game_width - moveSpeed) {
            const message: Message.Message = { key : "move", params : [{x : moveSpeed, y : 0}]};
            stateGame.currentWorld = stateGame.currentWorld.sendMessageToParticular(stateGame.currentWorld, stateGame.currentWorld.player, message);
            spaceshipX = stateGame.currentWorld.player!.location.x; // Keep spaceshipX in sync
        }
        if (name === ' ') {
            isSpacePressed = true;

            if (spaceTimeout) {
                clearTimeout(spaceTimeout);
            }

            //simule le fait de relacher la touche espace
            // *********** JOUE EGALEMENT UN ROLE DANS LA RAPIDITE DU RELOAD
            spaceTimeout = setTimeout(() => {
                isSpacePressed = false;
                spaceTimeout = null;
            }, 500);

            const now = Date.now();
            if (ammoString.length > 0 && now - lastShootTime >= shootCooldown) {
                const laserX: Message.Message = { key: "shoot", params: [] };
                stateGame.currentWorld = stateGame.currentWorld.sendMessageToParticular(stateGame.currentWorld, stateGame.currentWorld.player, laserX);
                ammoString = ammoString.slice(0, -1);
                lastShootTime = now;  // mets à jour le temps du dernier tir
            }
        }
        if (name === 'TAB') {
            pauseAndShowSnapshotsMenu();
            return;
        }


        if (name === 'CTRL_C'){
            t.terminal.hideCursor(false);
            process.exit();
        }
    });





    startGameLoop();

}


//mise à jour du jeu
function update() {
    if (isPaused) return;

    stateGame = Runtime.gameTick(stateGame);
    // world = stateGame.currentWorld;

    // pour gérer le reload
    if (reloadCooldownTimer > 0) {
        reloadCooldownTimer -= 800; // ******** rapidité du reload
        if (reloadCooldownTimer < 0) reloadCooldownTimer = 0;
    } else if (ammoString.length < ammoStringConst.length) {
        if (!(isSpacePressed)) {  
            ammoString = ammoString.concat("█");
            reloadCooldownTimer = reloadCooldown; // reset timer
        }
    }

    if (stateGame.currentWorld.player === null || (stateGame.currentWorld.enemies.filter(enemy => enemy !== null).length !== 0 && stateGame.currentWorld.enemies.filter(enemy => enemy?.location.y! <= game_height).length === 0 )) {
        if (!gameOverFreeze) {
            lifeUsed++;
            renderGameOver(); 
            gameOverFreeze = true;
        }
    }
    // Vérification de la victoire
    else {
        const noEnemies = stateGame.currentWorld.enemies.filter(e => e !== null).length === 0;
        const bossDead  =
            !stateGame.currentWorld.boss ||                      // pas de boss dans ce niveau
            stateGame.currentWorld.boss.type === Actors.ActorEnum.EMPTY;
    
        if (noEnemies && bossDead) {
            // enlever tous les projectiles ennemis en cours de mouvement lors de la victoire
            stateGame.currentWorld.enemiesProj = [];
            isVictory  = true;
            isFinished = MaxNumLevel === stateGame.currentWorld.level;
            renderVictory(isFinished);
        } else {
            score              = stateGame.currentWorld.player.score;
            health_during_life = stateGame.currentWorld.player.health;
    
            render();
            gameOverFreeze = false;
            isVictory      = false;
        }
    }    
}




// start game loop
// setInterval(update, refresh); // 33 fps car 1000/30





if (process.env.NODE_ENV !== 'test') {
    startMenu();
}


export {
    bossHeight,
    border_width,
    spaceshipWidth,
    spaceshipHeight,
    spaceshipX,
    spaceshipY,
    enemyWidth,
    enemyHeight,
    game_width,
    ammoStringConst,
    MaxNumLevel,
    refresh,
};
