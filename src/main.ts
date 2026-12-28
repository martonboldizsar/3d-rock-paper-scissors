import './styles.css';
import { DEFAULT_CONFIG, validateConfig } from './config';
import type { GameConfig } from './types';
import { StartMenu } from './ui/StartMenu';
import { Scene } from './rendering/Scene';
import { Game } from './game/Game';

const menuRoot = document.querySelector<HTMLElement>('#start-menu');
const hud = document.querySelector<HTMLElement>('#hud');
const canvasMount = document.querySelector<HTMLElement>('#game-canvas');

if (!menuRoot || !hud || !canvasMount) {
  throw new Error('Required application containers were not found.');
}

let menuConfig: GameConfig = { ...DEFAULT_CONFIG };

const scene = new Scene(canvasMount);
const game = new Game(scene, menuRoot);

const menu = new StartMenu(menuRoot, {
  initialConfig: menuConfig,
  onStart: (config) => {
    const snapshot = validateConfig(config);
    menuConfig = snapshot;
    game.start(snapshot);
  },
});

menu.setVisible(true);
