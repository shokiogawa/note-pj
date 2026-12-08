import {readFile,realpath} from 'node:fs/promises';
import path from 'node:path';
import {marked} from 'marked';
export async function loadArticle(filename){
 const root=await realpath(path.dirname(filename));
 const a=JSON.parse(await readFile(filename,'utf8'));
 if(typeof a.title!=='string'||!a.title.trim()||!Array.isArray(a.blocks)||!a.blocks.length)throw Error('Invalid article');
 async function image(f){
  if(typeof f!=='string'||path.isAbsolute(f))throw Error('Use relative image paths');
  const p=await realpath(path.resolve(root,f));
  if(!p.startsWith(root+path.sep)||!/\.(png|jpe?g|webp|gif)$/i.test(p))throw Error('Invalid image');
  return p;
 }
 const blocks=[];
 for(const b of a.blocks){
  if(b.type==='image')blocks.push({type:'image',file:await image(b.file)});
  else if(b.type==='markdown'&&typeof b.text==='string'&&b.text.trim()){
   const tokens=marked.lexer(b.text);
   marked.walkTokens(tokens,t=>{if(['html','image'].includes(t.type))throw Error('Use explicit image blocks; raw HTML forbidden');if(t.type==='link'&&!/^https?:\/\//i.test(t.href))throw Error('Invalid link');});
   blocks.push({type:'markdown',html:marked.parse(b.text),text:b.text});
  }else throw Error('Invalid block');
 }
 return {title:a.title.trim(),cover:a.cover?await image(a.cover):null,blocks};
}
