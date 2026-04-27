
import { Track } from './types';

export const TRACKS: Track[] = [
  {
    id: '1',
    title: 'Neon Drift',
    artist: 'SynthWave AI',
    cover: 'https://picsum.photos/seed/neon-drift/400/400?blur=2',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', // Standard demo MP3s
  },
  {
    id: '2',
    title: 'Cyber Pulse',
    artist: 'Digital Echo',
    cover: 'https://picsum.photos/seed/cyber-pulse/400/400?blur=2',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
  },
  {
    id: '3',
    title: 'Retro Future',
    artist: 'Binary Beats',
    cover: 'https://picsum.photos/seed/retro-future/400/400?blur=2',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
  },
];

export const GRID_SIZE = 20;
export const INITIAL_SPEED = 150;
export const MIN_SPEED = 60;
export const SPEED_INCREMENT = 2;
