import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {loadArticle} from './article.mjs';
test('article validation and ordered image blocks',async()=>{
 const dir=await mkdtemp(path.join(os.tmpdir(),'note-'));
 try{
 const f=path.join(dir,'a.json');
 await writeFile(path.join(dir,'cover.png'),'fixture');
 await writeFile(f,JSON.stringify({title:'test',cover:'cover.png',blocks:[{type:'markdown',text:'## Heading\n\n**Bold**'},{type:'image',file:'cover.png'}]}));
 const a=await loadArticle(f);
 assert.match(a.blocks[0].html,/<h2>/);
 assert.equal(a.blocks[1].type,'image');
 await writeFile(f,JSON.stringify({title:'test',blocks:[{type:'markdown',text:'<script>alert(1)</script>'}]}));
 await assert.rejects(loadArticle(f));
 }finally{await rm(dir,{recursive:true,force:true});}
});
