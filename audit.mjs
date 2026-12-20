import {auditPaths,ROOMS,WORKERS,PATROLS} from './layout.js';
const r=auditPaths();console.log(r);
const chars=WORKERS.length+PATROLS.length+1;console.log('karakter',chars,'(harus 12)');
process.exit(r.ok&&chars===12?0:1);
