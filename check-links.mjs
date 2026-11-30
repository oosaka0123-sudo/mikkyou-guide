import fs from 'fs';import path from 'path';
const root=process.cwd(),base='/mikkyou-guide';
const excluded=new Set(['.git','.github','.shots','assets','node_modules']);
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(d=>{const p=path.join(dir,d.name);return d.isDirectory()&&!excluded.has(d.name)&&!d.name.startsWith('.')?walk(p):d.isFile()&&d.name.endsWith('.html')&&!/^google.*\.html$/i.test(d.name)?[p]:[]})}
const html=walk(root);
const broken=[],invalid=[];
for(const file of html){const s=fs.readFileSync(file,'utf8');if(!s.includes('<meta charset="utf-8">')||!s.includes('</title>')||!s.includes('<main')||!s.includes('</main>')||!s.includes('密教図譜')||s.includes('\uFFFD'))invalid.push(path.relative(root,file));for(const m of s.matchAll(/href="([^"]+)"/g)){const h=m[1];if(!h.startsWith(base)||h.includes('#')||/\.(svg|png|webmanifest|css|js)$/.test(h))continue;const rel=h.slice(base.length).replace(/^\//,'').replace(/\/$/,'');const target=rel?path.join(root,rel,'index.html'):path.join(root,'index.html');if(!fs.existsSync(target))broken.push(`${path.relative(root,file)} -> ${h}`)}}
console.log(`HTML ${html.length}, broken ${broken.length}, invalid ${invalid.length}`);if(broken.length)console.log(broken.join('\n'));if(invalid.length)console.log('Invalid:',invalid.join(', '));if(broken.length||invalid.length)process.exit(1);
