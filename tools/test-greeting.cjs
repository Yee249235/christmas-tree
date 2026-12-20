// Run from the project root with Playwright available. No network or phone required.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');

async function check() {
  const browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || undefined,
    args: ['--enable-unsafe-swiftshader']
  });
  try {
    const page = await browser.newPage({ viewport: { width: 375, height: 812 }, offline: true });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(pathToFileURL(resolve('docs/index.html')).href);
    await page.click('#start');
    await page.fill('#iTo','小雪');
    await page.fill('#iFrom','小林');
    await page.click('#previewCard');
    await page.waitForSelector('#gcw.write');
    const order = await page.evaluate(() => new Promise(resolve => {
      const body = document.querySelector('#gBody');
      const seen = [];
      function sample(){
        const visible = Array.from(body.querySelectorAll('.letter'))
          .filter(el => getComputedStyle(el).opacity === '1')
          .map(el => el.textContent).join('');
        if(seen.at(-1)!==visible)seen.push(visible);
        if(document.querySelector('#gcw.complete'))resolve(seen);
        else requestAnimationFrame(sample);
      }
      sample();
    }));
    assert.equal(order.at(-1),'开心快乐，万事顺意');
    assert.ok(order.length>2 && order.every(s=>order.at(-1).startsWith(s)));
    await page.click('#inkAction');
    await page.waitForSelector('#gcw.write:not(.complete)');
    await page.click('#inkAction');
    await page.click('#gcClose');
    await page.emulateMedia({reducedMotion:'reduce'});
    assert.equal(await page.locator('#oBless button').count(),30);
    for(let i=0;i<30;i++){
      await page.click('#blessBtn'); // presets now live in a dropdown
      await page.locator('#oBless button').nth(i).click();
      assert.equal(await page.getAttribute('#blessBtn','aria-expanded'),'false');
      const text=await page.inputValue('#iBless');
      await page.click('#previewCard');
      await page.waitForSelector('#gcw.complete');
      assert.equal(await page.textContent('#gBody'),text);
      assert.equal(await page.locator('#gBody canvas').count(),text.replaceAll('，','').length);
      await page.click('#gcClose');
    }
    await page.setViewportSize({width:320,height:568});
    await page.fill('#iTo','八个字的名字测试');
    await page.fill('#iFrom','长长长长长长长长');
    await page.fill('#iBless','祝你天天开心快乐万事顺意🎄✨祝你天天开心快乐啊');
    await page.click('#previewCard');
    await page.waitForSelector('#gcw.complete');
    assert.ok(await page.locator('.gc-in').evaluate(el =>
      el.scrollHeight <= el.clientHeight+1 && el.scrollWidth <= el.clientWidth+1
    ));
    assert.deepEqual(errors,[]);
    console.log('PASS', order);
  } finally { await browser.close(); }
}
check().catch(error=>{console.error(error);process.exitCode=1});
