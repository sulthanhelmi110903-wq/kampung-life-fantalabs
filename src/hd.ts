import {loadSettings} from './save';
/** Kerapatan layar. 1.29: diturunkan demi FPS HP (Tinggi maks 0,9, Sedang 0,85, Hemat 0,75).
 *  Kanvas internal lebih kecil = raster Canvas jauh lebih ringan; tekstur tetap tajam di layar HP. */
export const DPR=Math.min(globalThis.devicePixelRatio||1,loadSettings().eco?.75:loadSettings().quality===1?.85:.9);
