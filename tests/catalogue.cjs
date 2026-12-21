const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');
const jobs = require('../data/jobs.json');

(async () => {
  const browser = await chromium.launch(process.env.CHROME ? {channel:'chrome'} : {});
  try {
    const page = await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    await page.goto(process.argv[2] || pathToFileURL(path.resolve(__dirname,'../results.html')).href);
    const count = () => page.locator('details').count();
    assert.equal(await count(),jobs.length);
    assert.equal(await page.locator('h2').count(),13);
    if (process.env.PREVIEW) await page.screenshot({path:process.env.PREVIEW});
    await page.selectOption('#ai','any');
    assert.equal(await count(),jobs.filter(j=>j.ai!=='常规').length);
    await page.selectOption('#field','财');
    assert.equal(await count(),jobs.filter(j=>j.ai!=='常规'&&j.tags[0]==='财').length);
    await page.click('#reset');
    await page.fill('#search','B站');
    assert.equal(await count(),jobs.filter(j=>j.company==='哔哩哔哩').length);
    await page.locator('summary').first().click();
    assert.ok(await page.locator('details[open] .body').first().isVisible());
    await page.click('#reset');
    await page.evaluate(()=>document.querySelectorAll('details').forEach(el=>el.open=true));
    for(const width of [320,375,390,430,1440]){
      await page.setViewportSize({width,height:850});
      assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth));
    }
    assert.deepEqual(errors,[]);
    console.log('Catalogue OK');
  } finally {
    await browser.close();
  }
})().catch(e => {console.error(e);process.exitCode=1});
