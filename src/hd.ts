import {loadSettings} from './save';
/** Kerapatan layar. Mode Hemat selalu 1 agar ringan di HP kelas bawah. Dihitung sekali saat muat. */
export const DPR=loadSettings().eco?1:Math.min(globalThis.devicePixelRatio||1,1.5);
