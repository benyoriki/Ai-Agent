import {auditPaths,WORKERS,SEATS,DESKS,NODES,EDGES,graphRoute,SPOTS} from './layout.js';
const r=auditPaths();console.log(r);
const orphan=Object.keys(NODES).filter(n=>!graphRoute('D_SND',n));
console.log('node tak terjangkau:',orphan);
const chars=WORKERS.length+4;console.log('karakter',chars,'(harus 12) | komputer',DESKS.length,'(harus 9)');
process.exit(r.ok&&!orphan.length&&chars===12&&DESKS.length===9?0:1);
