/* monitors.js – tampilan layar komputer per kondisi: ok (animasi bawaan), off (listrik padam), net (internet putus),
   bsod (komputer rusak), lag (Windows 7 tidak merespons), boot (Starting Windows). Tekstur kecil, hemat untuk PC lama. */
import * as THREE from 'three';
const mk=(draw)=>{const c=document.createElement('canvas');c.width=128;c.height=80;const g=c.getContext('2d');draw(g,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
 const m=new THREE.MeshStandardMaterial({color:0x0b1d3a,emissive:0xffffff,emissiveMap:t,emissiveIntensity:1.05,roughness:.3});return{g,t,m,draw}};
const txt=(g,s,x,y,sz,col='#fff',al='center',w='700')=>{g.fillStyle=col;g.font=`${w} ${sz}px monospace`;g.textAlign=al;g.fillText(s,x,y)};
export function createMonitors(okMat){
 const off=mk(g=>{g.fillStyle='#03060b';g.fillRect(0,0,128,80)});off.m.emissiveIntensity=.04;
 const net=mk(g=>{g.fillStyle='#10305f';g.fillRect(0,0,128,80);g.fillStyle='#f2c230';g.fillRect(0,0,128,13);txt(g,'Tidak ada koneksi',64,10,9,'#1b1b1b');
  g.strokeStyle='#cfe3ff';g.lineWidth=2;g.beginPath();g.arc(64,42,19,0,7);g.stroke();g.beginPath();g.ellipse(64,42,8,19,0,0,7);g.stroke();g.beginPath();g.moveTo(45,42);g.lineTo(83,42);g.stroke();
  g.strokeStyle='#ff4a5a';g.lineWidth=5;g.beginPath();g.moveTo(80,58);g.lineTo(100,76);g.moveTo(100,58);g.lineTo(80,76);g.stroke();txt(g,'Internet putus',64,76,8,'#9fc0f0')});
 const bsod=mk(g=>{g.fillStyle='#0000a8';g.fillRect(0,0,128,80);txt(g,':(',14,26,24,'#fff','left');txt(g,'Windows error',10,40,8,'#fff','left');txt(g,'STOP: 0x0000007B',10,52,8,'#fff','left');txt(g,'Mulai ulang komputer',10,64,7,'#c8c8ff','left')});
 const lag=mk((g,t)=>{g.fillStyle='#c9d3e2';g.fillRect(0,0,128,80);g.fillStyle='#2a5db0';g.fillRect(0,0,128,12);txt(g,'(Tidak merespons)',6,9,8,'#fff','left');
  g.fillStyle='#fff';g.fillRect(10,20,108,52);g.strokeStyle='#2a5db0';g.lineWidth=5;g.beginPath();g.arc(64,46,14,t*5,t*5+4.2);g.stroke();txt(g,'Harap tunggu...',64,72,7,'#444')});
 const boot=mk((g,t)=>{g.fillStyle='#000';g.fillRect(0,0,128,80);const cs=['#f25022','#7fba00','#00a4ef','#ffb900'];for(let i=0;i<4;i++){g.fillStyle=cs[i];g.fillRect(46+(i%2)*18+Math.sin(t*3+i)*1.5,16+(i>>1)*16,15,13)}
  txt(g,'Starting Windows',64,60,8,'#ddd');for(let i=0;i<5;i++){g.fillStyle=((t*4|0)%5)===i?'#4fc3ff':'#245';g.fillRect(40+i*10,68,7,4)}});
 const S={ok:{m:okMat},off,net,bsod,lag,boot};
 let last=0;
 return{mat:k=>S[k].m,tick(t,used){if(t-last<.25)return;last=t;for(const k of ['lag','boot'])if(used.has(k)){S[k].draw(S[k].g,t);S[k].t.needsUpdate=true}}};
}
