// @ts-ignore

import { terminal, ScreenBuffer } from 'terminal-kit';

const screenBuffer = new ScreenBuffer({
    dst: terminal,
    width: 20,
    height: 10,
});

screenBuffer.fill({
    char: '░',   // Caractère utilisé pour remplir
    attr: { color: 'blue', bgColor: 'black' }, // Style du texte
});

screenBuffer.draw();