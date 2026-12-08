import {chromium} from 'playwright';
import {loadArticle} from './article.mjs';
const filename=process.argv[2];
if(!filename)throw Error('Usage: npm run draft -- private-drafts/article.json');
const article=await loadArticle(filename);
const browser=await chromium.launch({headless:false});
try{
 const context=await browser.newContext({storageState:'.auth/note.json'});
 await context.grantPermissions(['clipboard-read','clipboard-write'],{origin:'https://note.com'});
 const page=await context.newPage();
 await page.goto('https://note.com/notes/new');
 if(new URL(page.url()).hostname!=='note.com')throw Error('Unexpected destination');
 const title=page.getByPlaceholder('記事タイトル',{exact:true});
 const body=page.locator('[contenteditable="true"].ProseMirror');
 await title.waitFor({timeout:15000});
 await body.waitFor({timeout:15000});
 if(await title.count()!==1||await body.count()!==1)throw Error('Ambiguous editor');
 if((await title.inputValue()).trim()||(await body.innerText()).trim())throw Error('Editor is not empty');
 await title.fill(article.title);
 // Use real UI clipboard events rather than private APIs.
 async function pasteHtml(html,text){
  await page.evaluate(async({html,text})=>{
   await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([html],{type:'text/html'}),'text/plain':new Blob([text],{type:'text/plain'})})]);
  },{html,text});
  await page.keyboard.press('ControlOrMeta+v');
 }
 async function upload(button,file){
  if(await button.count()!==1)throw Error('Image control not uniquely identified; stop and inspect editor');
  const [chooser]=await Promise.all([page.waitForEvent('filechooser',{timeout:10000}),button.click()]);
  await chooser.setFiles(file);
 }
 // UI labels must be checked against the live editor before use.
 if(article.cover){
  await upload(page.getByRole('button',{name:'見出し画像を追加',exact:true}),article.cover);
  // Do not continue blindly through crop/confirmation dialogs.
  if(await page.getByRole('dialog').count())throw Error('Cover confirmation needed; finish manually');
 }
 for(const block of article.blocks){
  await body.focus();
  await page.keyboard.press('ControlOrMeta+End');
  if(block.type==='markdown'){
   const before=await body.innerText();
   if(before.trim())await page.keyboard.press('Enter');
   await pasteHtml(block.html,block.text);
   if(await body.innerText()===before)throw Error('Paste not verified');
  }else{
   await page.keyboard.press('Enter');
   const count=await body.locator('img').count();
   await upload(page.getByRole('button',{name:'画像を追加',exact:true}),block.file);
   await body.locator('img').nth(count).waitFor({timeout:30000});
  }
 }
 const save=page.getByRole('button',{name:'下書き保存',exact:true});
 if(await save.count()!==1)throw Error('Draft save control not found; check manually');
 await save.click();
 // Explicit confirmation is required before reporting success.
 await page.getByText('下書きを保存しました',{exact:true}).waitFor({timeout:15000});
 console.log('Draft saved. Review in note before publishing.');
}finally{await browser.close();}
