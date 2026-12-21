// Synthetic inputs only. Let the production algorithm choose all six follow-up tasks.
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch(process.env.CHROME ? {channel:'chrome'} : {});
  try {
    const page = await browser.newPage({viewport:{width:375,height:812}});
    await page.goto(process.argv[2] || pathToFileURL(path.resolve(__dirname,'../index.html')).href);
    const report = await page.evaluate(() => {
      const misses = [], first = new Set();
      let fallback = false;
      for (const target of J) {
        let found = false;
        const [a,b,c] = target.tags;
        const history = catalog.filter(it => it.ids.includes(target.id));
        for (let t=0; t<80 && !found; t++) {
          p = fresh();
          p.degree = target.de === '硕' ? '硕士' : '本科';
          p.exp = '2';
          p.days = '5';
          p.months = '6';
          p.cities = cities.filter(city => target.city.includes(city)).slice(0,1);
          p.skills = [...target.skill];
          p.ai = target.ai === '常规' ? '偏传统业务' : '只看 AI 相关';
          p.focus = [D[a][0]];
          const item = history[t % history.length];
          if (item) p.prior = [{...item, source:'公司实习', depth:depthOptions[3], output:outputs[2]}];
          // Prefer the three interests in this job, varying answers to unrelated scenarios.
          p.answers = Q.map((q,i) => {
            const options = q.slice(1).map(option => option[0]);
            for (const tag of [a,b,c]) if (options.includes(tag)) return options.indexOf(tag);
            return (t + i * 3 + Math.floor(t / (i+1))) % 4;
          });
          p.answers.push(...tests.map(q=>Number(q[5])));
          prepare();
          if (new Set(p.duels).size !== 6) throw Error('Expected six distinct tasks');
          p.answers.push(...p.duels.map(id => id === target.id ? 0 : (t < 5 ? 2 : 3)));
          const best = pick();
          if (p.answers.length !== N || best.length > 3 || best.some(x=>x.response===3)) throw Error('Invalid result');
          found = best[0].j.id === target.id && !best[0].no.length;
          if (found) {
            result();
            if (document.querySelector('.ticket h1').textContent !== target.track) throw Error(target.id);
            first.add(target.id);
          }
        }
        if (!found) misses.push(target.id);
      }
      p = fresh();
      p.degree = '高中 / 尚未入学';
      p.answers = Array(q0).fill(1);
      prepare();
      p.answers.push(...Array(6).fill(1));
      result();
      fallback = document.querySelector('.ticket').textContent.includes('未来可以探索');
      return {total:J.length, first:first.size, misses, fallback};
    });
    console.log(report);
    assert.equal(report.first, report.total);
    assert.ok(report.fallback);
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode=1 });
