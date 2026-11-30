import fs from 'node:fs';
import path from 'node:path';
const root=process.cwd(),base='/mikkyou-guide';
const html=[];
const excluded=new Set(['.git','.github','.shots','assets','node_modules','docs']);
function walk(dir){
  for(const d of fs.readdirSync(dir,{withFileTypes:true})){
    const p=path.join(dir,d.name);
    if(d.isDirectory()&&!excluded.has(d.name)&&!d.name.startsWith('.')) walk(p);
    if(d.isFile()&&d.name.endsWith('.html')&&!/^google.*\.html$/i.test(d.name))html.push(p);
  }
}
walk(root);
const broken=[],invalid=[],fragments=[],duplicateIds=[];
const idCache=new Map();
function ids(file){
  if(!idCache.has(file)){
    const result=new Set();
    const s=fs.readFileSync(file,'utf8').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<!--[\s\S]*?-->/g,'');
    for(const match of s.matchAll(/<[a-z][^<>]*?\s(?:id|name)\s*=\s*(?:"([^"]+)"|'([^']+)')/gi)){
      const id=match[1]??match[2];
      // name is a valid legacy fragment target only on anchors.
      if(!/\sid\s*=/i.test(match[0])&&!/^<a\b/i.test(match[0]))continue;
      if(result.has(id))duplicateIds.push(path.relative(root,file)+' #'+id);
      result.add(id);
    }
    idCache.set(file,result);
  }
  return idCache.get(file);
}
for(const file of html){
  const s=fs.readFileSync(file,'utf8');
  if(!s.includes('<meta charset="utf-8">')||!s.includes('</title>')||!s.includes('<main')||!s.includes('</main>')||!s.includes('密教図譜')||s.includes('\uFFFD'))invalid.push(path.relative(root,file));
  ids(file);
  for(const m of s.matchAll(/\bhref\s*=\s*(?:"([^"]+)"|'([^']+)')/g)){
    const h=m[1]??m[2];
    let target;
    if(h.startsWith('#'))target=file;
    else if(h.startsWith(base+'/')||h===base){
      const rel=h.slice(base.length).split(/[?#]/)[0].replace(/^\//,'');
      target=rel.endsWith('/')||!path.extname(rel)?path.join(root,rel,'index.html'):path.join(root,rel);
    }else continue;
    if(!target.startsWith(root+path.sep)||!fs.existsSync(target)){broken.push(path.relative(root,file)+' -> '+h);continue;}
    const hash=h.indexOf('#');
    if(hash>=0&&h.length>hash+1&&target.endsWith('.html')){
      let fragment;
      try{fragment=decodeURIComponent(h.slice(hash+1));}catch{fragments.push(path.relative(root,file)+' -> '+h);continue;}
      if(fragment!=='top'&&!ids(target).has(fragment))fragments.push(path.relative(root,file)+' -> '+h);
    }
  }
}
console.log('HTML '+html.length+', broken '+broken.length+', invalid '+invalid.length+', missing fragments '+fragments.length+', duplicate IDs '+duplicateIds.length);
for(const [label,items] of [['Broken',broken],['Invalid',invalid],['Missing fragments',fragments],['Duplicate IDs',duplicateIds]])if(items.length)console.log(label+':\n'+items.join('\n'));
if(broken.length||invalid.length||fragments.length||duplicateIds.length)process.exit(1);
