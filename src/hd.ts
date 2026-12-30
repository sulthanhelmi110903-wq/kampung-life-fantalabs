import {loadSettings} from './save';
/** Kerapatan layar. Mode Hemat selalu 1 agar ringan di HP kelas bawah. Dihitung sekali saat muat. */
export const DPR=Math.min(globalThis.devicePixelRatio||1,loadSettings().eco?1:loadSettings().quality===1?1.25:1.5);
