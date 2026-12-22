/* cat.js – data & parameter kucing kantor "Mimo" (satu ekor). Model 3D ada di models.js; perilaku di cat_behavior.js. */
export {CAT} from './ob_roster.js';
export const CAT_ANIMS=['walk','run','stand','look','sit','sleep','groom','scratch','approach','meow'];
export const CAT_LABEL={walk:'Berjalan',run:'Menjauh dari kendaraan',stand:'Berhenti',look:'Melihat sekitar',sit:'Duduk',sleep:'Tidur meringkuk',groom:'Menjilat & membersihkan tubuh',scratch:'Menggaruk tubuh',approach:'Mendekati orang',meow:'Mengeong'};
export const CAT_SIZE={body:[.46,.2,.18],head:.16,legH:.17,scale:1.0};
/* nada mengeong sederhana (WebAudio, opsional ON/OFF dari pengaturan). Tidak memakai berkas audio eksternal. */
let ac=null;
export function meowSound(on){
 if(!on)return;try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=ac||new A();if(ac.state==='suspended')ac.resume();
  const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain(),f=ac.createBiquadFilter();o.type='sawtooth';f.type='bandpass';f.frequency.value=1500;f.Q.value=2.5;
  o.frequency.setValueAtTime(520,t);o.frequency.linearRampToValueAtTime(980,t+.16);o.frequency.linearRampToValueAtTime(640,t+.5);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12,t+.06);g.gain.linearRampToValueAtTime(0,t+.55);o.connect(f).connect(g).connect(ac.destination);o.start(t);o.stop(t+.6)}catch(e){}
}
