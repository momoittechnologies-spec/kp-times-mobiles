// Optional browser-layout regression. Run the local preview, install Playwright
// and its Chromium browser. Set BASE_URL to test a deployment instead.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const base = process.env.BASE_URL || 'http://127.0.0.1:8000';
(async () => {
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {});
  try {
    for (const width of [320,375,390,430,768,1024,1280,1440,1920]) {
      const page = await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce',isMobile:width<=430,hasTouch:width<=430});
      const errors = [];
      page.on('pageerror',e=>errors.push(e.message));
      for (const route of ['/', '/collection', '/watches', '/services', '/offers', '/contact', '/privacy']) {
        const response = await page.goto(base+route,{waitUntil:'load'});
        assert.equal(response.status(),200,route);
        await page.evaluate(()=>document.fonts.ready);
        assert.equal(await page.locator('main h1').count(),1);
        assert.ok(await page.locator('main h1').isVisible(),route);
        const layout=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:document.documentElement.clientWidth,broken:[...document.images].filter(i=>i.complete&&i.naturalWidth===0).map(i=>i.src)}));
        assert.ok(layout.scroll<=layout.viewport+1,`${width} ${route}: overflow ${JSON.stringify(layout)}`);
        assert.deepEqual(layout.broken,[],`${width} ${route}: broken image`);
        if (width<=1220) {
          await page.locator('.menu-toggle').click();
          assert.ok(await page.locator('#navigation').isVisible());
          const menuLayout = await page.evaluate(() => {
            const nav=document.querySelector('#navigation'), panel=nav.getBoundingClientRect();
            const style=getComputedStyle(nav), links=[...nav.querySelectorAll('a')].map(a=>a.getBoundingClientRect());
            const backdrop=document.querySelector('.nav-scrim');
            return {panel:panel.toJSON(),width:document.documentElement.clientWidth,height:window.innerHeight,
              bg:style.backgroundImage,display:style.display,bodyLocked:document.documentElement.classList.contains('nav-open'),
              linkMinHeight:Math.min(...links.map(r=>r.height)),overflow:nav.scrollWidth>nav.clientWidth+1,
              backdrop:!backdrop.hidden,mainInert:document.querySelector('main').inert,
              hit:document.elementFromPoint(panel.left+5,panel.top+5)===nav
            };
          });
          assert.equal(menuLayout.display,'grid');
          assert.match(menuLayout.bg,/rgb\(20, 42, 73\)/);
          assert.ok(menuLayout.bodyLocked&&menuLayout.backdrop&&menuLayout.mainInert&&menuLayout.hit);
          assert.ok(!menuLayout.overflow&&menuLayout.linkMinHeight>=44);
          assert.ok(menuLayout.panel.left>=0&&menuLayout.panel.right<=menuLayout.width+1&&menuLayout.panel.bottom<=menuLayout.height+1);
          await page.keyboard.press('Escape');
          assert.ok(!(await page.locator('#navigation').isVisible()));
          assert.ok(!(await page.locator('.nav-scrim').isVisible()));
          assert.equal(await page.locator('main').evaluate(el=>el.inert),false);
          assert.equal(await page.locator('.menu-toggle').evaluate(el=>el===document.activeElement),true);
          if(width<=710) {
            const dock=await page.evaluate(()=>{
              const el=document.querySelector('.quick-contact'),r=el.getBoundingClientRect();
              const links=[...el.querySelectorAll('a')];
              return {visible:getComputedStyle(el).display==='grid',bounds:r.toJSON(),width:innerWidth,height:innerHeight,
                minHeight:Math.min(...links.map(a=>a.getBoundingClientRect().height)),
                minWidth:Math.min(...links.map(a=>a.getBoundingClientRect().width)),icons:el.querySelectorAll('svg').length,
                footerPadding:parseFloat(getComputedStyle(document.querySelector('.footer')).paddingBottom)};
            });
            assert.ok(dock.visible&&dock.minHeight>=44&&dock.minWidth>=44&&dock.icons===3);
            assert.ok(dock.bounds.left>=0&&dock.bounds.right<=dock.width&&dock.bounds.bottom<=dock.height);
            assert.ok(dock.footerPadding>=dock.bounds.height);
            assert.equal(await page.locator('.quick-contact a').count(),3);
          }
        }
      }
      await page.goto(base+'/');
      const heroLayout = await page.evaluate(() => {
        const head=document.querySelector('.header').getBoundingClientRect();
        const hero=document.querySelector('#home-slider').getBoundingClientRect();
        const controls=document.querySelector('#slider-controls');
        return {left:hero.left,right:hero.right,viewport:document.documentElement.clientWidth, gap:hero.top-head.bottom,controlsOpacity:getComputedStyle(controls).opacity,taglineCenter:(()=>{const a=document.querySelector('.header .brand strong').getBoundingClientRect(),b=document.querySelector('.header .brand small').getBoundingClientRect();return Math.abs((a.left+a.right-b.left-b.right)/2)})(),topbar:!!document.querySelector('.topbar')};
      });
      assert.ok(Math.abs(heroLayout.left)<1 && Math.abs(heroLayout.right-heroLayout.viewport)<1,`Hero not full-width: ${JSON.stringify(heroLayout)}`);
      assert.ok(Math.abs(heroLayout.gap)<1,`Gap above hero: ${JSON.stringify(heroLayout)}`);
      assert.equal(heroLayout.topbar,false);
      assert.equal(heroLayout.controlsOpacity,'1');
      assert.ok(heroLayout.taglineCenter<2,`Tagline is not centered: ${JSON.stringify(heroLayout)}`);
      await page.locator('#home-slider').press('ArrowRight');
      assert.ok(await page.locator('main h1').isVisible());
      assert.equal(await page.locator('#slide-count').innerText(),'2 / 5');
      assert.equal(await page.locator('.home-bento .category').count(),5);
      assert.equal(await page.locator('.trust-item').count(),4);
      await page.goto(base+'/collection');
      await page.locator('[data-filter="watch"]').click();
      assert.equal(await page.locator('#catalog').getAttribute('data-visible-count'),'1');
      assert.ok(await page.locator('#catalog-clear').isVisible());
      await page.locator('#catalog-clear').click();
      assert.equal(await page.locator('#catalog').getAttribute('data-visible-count'),'5');
      await page.locator('[data-filter="watch"]').click();
      assert.equal(await page.locator('#mobile-accessories').isVisible(),false);
      if (width<=1220) await page.locator('.menu-toggle').click();
      await page.locator('#navigation a[href="/collection#mobile-accessories"]').click();
      assert.ok(await page.locator('#mobile-accessories').isVisible());
      await page.goto(base+'/contact?interest=Exchange#enquiry');
      assert.equal(await page.locator('#interest').inputValue(),'Exchange');
      assert.equal(await page.locator('iframe[title^="Google Maps"]').count(),1);
      assert.equal(await page.locator('.agency-credit').getAttribute('href'),'https://www.momoittechnologies.com');
      assert.ok(await page.locator('#exchange-fields').isVisible());
      await page.goto(base+'/services');
      await page.locator('.issue-card').filter({hasText:'Charging & ports'}).click();
      assert.equal(await page.locator('#interest').inputValue(),'Mobile repair');
      assert.match(await page.locator('#message').inputValue(),/charging or port issue/);
      assert.match(await page.locator('#message-count').innerText(),/characters/);
      assert.deepEqual(errors,[]);
      await page.close();
      console.log(`PASS: ${width}px across seven pages and customer flows`);
    }
    const auto = await browser.newPage({viewport:{width:1280,height:850},reducedMotion:'no-preference'});
    await auto.goto(base+'/');
    await auto.mouse.move(1000,300);
    await auto.locator('#slide-oppo-vivo.is-active').waitFor({timeout:8000});
    assert.ok(await auto.locator('#home-slider.is-rotating').count(), 'Resting pointer must not stop rotation');
    await auto.locator('#slide-play').click();
    assert.equal(await auto.locator('#slide-play').getAttribute('aria-pressed'),'true');
    await auto.locator('[data-slide-to="3"]').click();
    assert.ok(await auto.locator('#slide-watches.is-active').count());
    assert.equal(await auto.locator('#home-slider.is-rotating').count(),0);
    await auto.close();
  } finally { await browser.close(); }
})().catch(err=>{ console.error(err); process.exitCode=1; });
