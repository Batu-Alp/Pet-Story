import * as asleep from './asleep.js';
import * as balconyMeeting from './balcony-meeting.js';
import * as bread from './bread.js';
import * as freshLaundry from './fresh-laundry.js';
import * as hideAndSeek from './hide-and-seek.js';
import * as mischief from './mischief.js';
import * as parcel from './parcel.js';
import * as settlingIn from './settling-in.js';
import * as box from './box.js';
import * as comingHome from './coming-home.js';
import * as cup from './cup.js';
import * as drawnToPhoto from './drawn-to-photo.js';
import * as firstNight from './first-night.js';
import * as fetchBall from './fetch.js';
import * as shelterMeeting from './shelter-meeting.js';
import * as hiding from './hiding.js';
import * as photos from './photos.js';
import * as streetMeeting from './street-meeting.js';
import * as windowScene from './window.js';

/** Scene types a story can use. Each one lists its beats and draws any moment of itself. */
export const SCENES = {
  'street-meeting': streetMeeting,
  'shelter-meeting': shelterMeeting,
  'coming-home': comingHome,
  hiding,
  'first-night': firstNight,
  cup,
  box,
  window: windowScene,
  asleep,
  'balcony-meeting': balconyMeeting,
  bread,
  fetch: fetchBall,
  'fresh-laundry': freshLaundry,
  'hide-and-seek': hideAndSeek,
  mischief,
  parcel,
  'settling-in': settlingIn,
  photos,
  'drawn-to-photo': drawnToPhoto,
};
