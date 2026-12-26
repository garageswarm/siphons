// How each species looks when it stands for all of its kind: on the poster, and on the page until you have your own.
import { DEX } from './dex.js';
const BROWS = ['Still', 'Curious', 'Lift', 'Still', 'Lift'], MOUTHS = ['Smirk', 'Smirk', 'Hush', 'Level', 'Smirk', 'Quiet', 'Fangs'];
const EYES = ['Almond', 'Almond', 'Almond', 'Void', 'Almond', 'Almond', 'Eclipse', 'Almond', 'Rings'];

export const faceOf = i => ({
  species: DEX[i][0], skin: DEX[i][2], backdrop: 'Marine Snow', glints: [0, 1, 0, 2][i % 4], eyes: EYES[(i * 7) % 9], brow: BROWS[(i * 3) % 5], mouth: MOUTHS[(i * 5) % 7],
  markings: ['Freckles', 'None', 'None', 'Chromatophores', 'None'][i % 5], appendage: 'None', arms: ['Plain', 'Suckers', 'Plain', 'Spots'][i % 4], torso: 'None', crown: 'None', fx: 'None',
});
