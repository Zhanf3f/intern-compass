const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch(process.env.CHROME ? {channel:'chrome'} : {});
  const base = process.argv[2] || pathToFileURL(path.resolve(__dirname,'..') + '/').href;
  const profile = 'https://space.bilibili.com/1273199075';
  try {
    const page = await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    for (const name of ['index.html','results.html']) {
      await page.goto(new URL(name,base).href,{timeout:75000});
      if (name === 'index.html') {
        assert.equal(await page.locator('.up-card').count(),0);
        await page.evaluate(() => {
          p=fresh(); p.answers=Array(q0).fill(0); prepare();
          p.answers.push(...Array(6).fill(1)); result();
        });
      }
      const card = page.locator('.up-card');
      assert.equal(await card.count(),1);
      assert.equal(await card.locator('strong').textContent(),'兴奋过头111');
      assert.equal(await card.locator('a').getAttribute('href'),profile);
      await card.locator('img').evaluate(img=>img.decode());
      for (const width of [320,360,375,390,430,1440]){
        await page.setViewportSize({width,height:812});
        await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
        assert.ok(await card.evaluate(node=>node.scrollWidth<=node.clientWidth && node.getBoundingClientRect().bottom<=innerHeight+1 && document.body.scrollWidth<=innerWidth));
        if (process.env.PREVIEW && width===390 && name==='index.html'){
          await page.screenshot({path:process.env.PREVIEW+'-end.png',clip:{x:0,y:430,width,height:382}});
        }
      }
      if (name==='index.html'){
        await page.evaluate(()=>save());
        const png = await page.locator('dialog img').getAttribute('src');
        assert.ok(png.startsWith('data:image/png;base64,'));
        if (process.env.PREVIEW) require('node:fs').writeFileSync(process.env.PREVIEW+'-share.png',Buffer.from(png.split(',')[1],'base64'));
        await page.evaluate(()=>{closePop();p.degree='高中 / 尚未入学';result()});
        assert.equal(await card.count(),1);
      }
    }
    assert.deepEqual(errors,[]);
    console.log('Creator card passed on both pages and share export.');
  } finally { await browser.close() }
})().catch(e=>{ console.error(e);process.exitCode=1 });
