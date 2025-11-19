import { ReactNode } from 'react';

export enum AppId {
  NOTEPAD = 'notepad',
  ABOUT = 'about',
  SETTINGS = 'settings',
  PHOTOS = 'photos',
  TERMINAL = 'terminal',
  YOUTUBE = 'youtube',
  VIDEO_PLAYER = 'video_player',
  TIC_TAC_TOE = 'tic_tac_toe',
  MUSIC_PLAYER = 'music_player',
  CHROME = 'chrome',
  WHITEBOARD = 'whiteboard',
  // Games
  GAME_DOOM = 'game_doom',
  GAME_2048 = 'game_2048',
  GAME_HEXTRIS = 'game_hextris',
  GAME_MINECRAFT = 'game_minecraft',
  GAME_FLAPPY = 'game_flappy',
  GAME_PACMAN = 'game_pacman',
  GAME_TETRIS = 'game_tetris',
  GAME_DINO = 'game_dino',
  GAME_CROSSY = 'game_crossy',
  GAME_SPACE = 'game_space'
}

export interface Position {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface WindowState {
  id: AppId;
  title: string;
  icon: ReactNode;
  component: ReactNode;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  position: Position;
  size: Size;
  zIndex: number;
}

export interface WindowConfig {
  id: AppId;
  title: string;
  icon: ReactNode;
  component: ReactNode;
  initialSize: Size;
}