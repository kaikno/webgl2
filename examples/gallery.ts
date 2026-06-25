import { basic } from './triangle.js'
import { cube } from './rotating-box.js'

export const gallery = [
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
]
