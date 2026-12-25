// Optional browser QA. Run from the game project containing playwright.
// Usage: node capture.mjs URL OUTPUT_DIR [--ready] [--desktop-only]
// Set CHROME_PATH for an existing Chromium/Chrome executable. Screenshots need human/vision review.
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
const [url,out,...flags]=process.argv.slice(2);
if(!url||!out)throw new Error('Usage: capture.mjs URL OUTPUT_DIR [--ready] [--desktop-only]');
const require=createRequire(resolve(process.cwd(),'package.json'));
const { chromium }=require('playwright');
const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{}),args:['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
await mkdir(out,{recursive:true});const report=[];
try{
  for(const [name,width,height] of [['desktop',960,640],...flags.includes('--desktop-only')?[]:[['portrait',390,844]]]){
    const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:name==='portrait',hasTouch:name==='portrait'});
    const page=await ctx.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    try{
      await page.goto(url,{waitUntil:'load',timeout:25000});
      await page.locator('canvas').first().waitFor({state:'visible',timeout:10000});
      if(flags.includes('--ready'))await page.waitForFunction(()=>window.__modelKitReady===true,{},{timeout:20000});
      const info=await page.evaluate(()=>typeof window.__modelKitInspect==='function'?window.__modelKitInspect():null);
      const canvas=await page.locator('canvas').first().boundingBox();
      const path=resolve(out,name+'.png');await page.screenshot({path});
      report.push({name,width,height,canvas,info,errors,path,pass:!!canvas&&canvas.width>0&&canvas.height>0&&!errors.length});
    }catch(e){errors.push(String(e));report.push({name,width,height,errors,pass:false});}
    finally{await ctx.close();}
  }
}finally{await browser.close();}
await writeFile(resolve(out,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
if(report.some(r=>!r.pass))process.exitCode=1;
