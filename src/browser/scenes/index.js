import * as box from './box.js';
import * as comingHome from './coming-home.js';
import * as cup from './cup.js';
import * as drawnToPhoto from './drawn-to-photo.js';
import * as firstNight from './first-night.js';
import * as hiding from './hiding.js';
import * as photos from './photos.js';
import * as streetMeeting from './street-meeting.js';
import * as windowScene from './window.js';

/** Scene types a story can use. Each one lists its beats and draws any moment of itself. */
export const SCENES = {
  'street-meeting': streetMeeting,
  'coming-home': comingHome,
  hiding,
  'first-night': firstNight,
  cup,
  box,
  window: windowScene,
  photos,
  'drawn-to-photo': drawnToPhoto,
};
