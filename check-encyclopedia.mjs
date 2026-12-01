import fs from 'node:fs';
const base='https://oosaka0123-sudo.github.io/mikkyou-guide/';
const slugs=['what-is-mikkyou','kukai','saicho','dainichi-nyorai','ryokai-mandala','dainichikyo','kongochokyo','sanmitsu','sokushin-jobutsu','shingon-tendai'];
const errors=[];
const urls=[...fs.readFileSync('sitemap.xml','utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
if(new Set(urls).size!==urls.length)errors.push('Duplicate sitemap URLs');
for(const url of urls){
 if(!url.startsWith(base)||!url.endsWith('/')){errors.push('Unexpected sitemap URL '+url);continue;}
 const file=url.slice(base.length)+'index.html';
 if(!fs.existsSync(file)){errors.push('Missing sitemap file '+file);continue;}
 const s=fs.readFileSync(file,'utf8');
 if(!s.includes('rel="canonical" href="'+url+'"'))errors.push('Canonical mismatch '+file);
}
const index=fs.readFileSync('articles/index.html','utf8');
for(const slug of slugs){
 const file='articles/'+slug+'/index.html',s=fs.readFileSync(file,'utf8');
 const article=s.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)?.[1]||'';
 const ids=[...s.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 if(new Set(ids).size!==ids.length)errors.push('Duplicate ID '+slug);
 for(const [,id] of article.matchAll(/href="#([^"]+)"/g))if(!ids.includes(id))errors.push('Missing anchor '+slug+'#'+id);
 for(const n of [1,2,3])if(!article.includes('LEVEL '+n))errors.push('Missing level '+n+' '+slug);
 const refs=[...article.matchAll(/<li id="(ref\d+)">([\s\S]*?)<\/li>/g)];
 if(refs.length<2)errors.push('Insufficient references '+slug);
 for(const [,id,body] of refs){
  if(!body.includes('href="https://'))errors.push('Missing source link '+slug+'#'+id);
  if(!article.includes('href="#'+id+'"'))errors.push('Unused reference '+slug+'#'+id);
 }
 if(!/<(?:svg|table)\b/.test(article))errors.push('Missing educational visual '+slug);
 if(!index.includes('/articles/'+slug+'/'))errors.push('Missing index link '+slug);
 if(!urls.includes(base+'articles/'+slug+'/'))errors.push('Missing sitemap entry '+slug);
 const chars=article.split(/<h2>参考資料/)[0].replace(/<[^>]+>/g,'').replace(/\s/g,'').length;
 console.log(slug+': '+chars+' characters before bibliography, '+refs.length+' references');
}
console.log('Sitemap '+urls.length+' URLs, priority '+slugs.length+' articles, errors '+errors.length);
if(errors.length){console.error(errors.join('\n'));process.exitCode=1;}
