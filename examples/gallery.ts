import { distortion } from './mouse-distortion.js'
import { basic } from './triangle.js'
import { cube } from './rotating-box.js'
import { rings } from './fullscreen-shader.js'
import { particles } from './particles.js'

export const gallery = [
  {
    id: 'mouse-distortion',
    name: 'Liquid field',
    caption: 'Move your pointer to bend the surface.',
    label: 'Distortion',
    create: distortion,
    icon: 'M2 8 Q7 2 12 8 T22 8 M2 13 Q7 7 12 13 T22 13 M2 18 Q7 12 12 18 T22 18',
  },
  {
    id: 'triangle',
    name: 'First light',
    caption: 'A single triangle with interpolated vertex colors.',
    label: 'Triangle',
    create: basic,
    icon: 'M12 3 22 20H2Z',
  },
  {
    id: 'rotating-box',
    name: 'In orbit',
    caption: 'Move your pointer to tilt the rotating box.',
    label: 'Box',
    create: cube,
    icon: 'M12 2 21 7V17L12 22 3 17V7Z M3 7 12 12 21 7 M12 12V22',
  },
  {
    id: 'particles',
    name: 'Stardust',
    caption: '14,000 points drawn in one call with additive blending.',
    label: 'Particles',
    create: particles,
    icon: 'M6 4v1M17 3v1M3 12v1M12 12v1M21 12v1M6 20v1M17 19v1M12 6v1M11 18v1M7 10v1M16 14v1',
  },
  {
    id: 'fullscreen-shader',
    name: 'Resonance',
    caption: 'Move your pointer to shift the center of the waves.',
    label: 'Shader',
    create: rings,
    icon: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M18 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0 M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  },
]
