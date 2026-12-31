import {defineConfig,type Plugin} from 'vite';
import {createHash} from 'node:crypto';
import {readFileSync,readdirSync} from 'node:fs';
/** Buat sw.js dengan daftar berkas hasil build, supaya sekali buka sudah bisa offline. */
export function serviceWorker():Plugin{
  return{name:'kl-sw',apply:'build',enforce:'post',generateBundle(_,bundle){
    const pub=readdirSync('public'),built=Object.values(bundle).filter(f=>!f.fileName.endsWith('.map'));
    const files=[...new Set(['/index.html',...built.map(f=>'/'+f.fileName),...pub.map(f=>'/'+f)])];
    const hash=createHash('sha256').update(files.join());
    for(const f of built)hash.update(f.type==='chunk'?f.code:f.source);
    for(const f of pub)hash.update(readFileSync('public/'+f));
    const source=readFileSync('sw-template.js','utf8').replace('__VERSION__',hash.digest('hex').slice(0,12)).replace('__FILES__',JSON.stringify(files));
    this.emitFile({type:'asset',fileName:'sw.js',source});
  }};
}
const {version}=JSON.parse(readFileSync('package.json','utf8')); // satu-satunya sumber versi
export default defineConfig({define:{__VERSI__:JSON.stringify(version)},plugins:[serviceWorker()]});
