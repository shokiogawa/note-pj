import {chromium} from 'playwright';
import {mkdir,chmod} from 'node:fs/promises';
import readline from 'node:readline/promises';
const browser=await chromium.launch({headless:false});
try{
 const context=await browser.newContext();
 const page=await context.newPage();
 await page.goto('https://note.com/login');
 const rl=readline.createInterface({input:process.stdin,output:process.stdout});
 try{await rl.question('Complete login manually, then press Enter: ');}finally{rl.close();}
 if(page.url().includes('/login'))throw Error('Login incomplete');
 await mkdir('.auth',{recursive:true,mode:0o700});
 await context.storageState({path:'.auth/note.json'});
 await chmod('.auth/note.json',0o600);
 console.log('Session saved locally. Never share or commit it.');
}finally{await browser.close();}
