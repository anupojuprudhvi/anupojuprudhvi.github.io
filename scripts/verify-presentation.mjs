import assert from 'node:assert/strict';
import AxeBuilder from '@axe-core/playwright';
import {verifyContactPrompt} from './verify-contact-prompt.mjs';
export async function verifyPresentation(browser, base) {
  const context = await browser.newContext({reducedMotion:'reduce'});
  const page = await context.newPage();
  const requests = [];
  page.on('request', request => requests.push(request.url()));
  try {
    await page.goto(base);
    await page.waitForTimeout(3500);
    assert.equal(await page.locator('.hero-raj, #companionHud, .companion-launcher').count(), 0);
    assert.equal(requests.some(url => /companion\.(js|css)|raj-poses/.test(url)), false);
    assert.equal(await page.locator('#statsRow').isVisible(), true);
    assert.equal(await page.locator('a[href="#background"]').filter({hasText:'View experience'}).count(), 1);
    assert.equal(await page.locator('.role').count(), 3);
    // Skimmers meet "What I do" before the selected work.
    assert.equal(await page.evaluate(() => document.querySelector('.expertise-deck').compareDocumentPosition(document.querySelector('#latestTitle')) & Node.DOCUMENT_POSITION_FOLLOWING), 4);
    assert.equal(await page.locator(".architecture, #traceBtn").count(), 0);
    // Navigation: five plain links, no dropdown menus.
    // Five links, plus "Writing" once an article is published.
    const writingLinks = await page.locator('#siteNavLinks > a[href="writing/index.html"]').count();
    assert.equal(await page.locator("#siteNavLinks > a").count(), 5 + writingLinks);
    assert.equal(await page.locator(".nav-dropdown, .nav-dropdown-menu").count(), 0);
    assert.equal(await page.locator("#work .case").count(), 7, "selected work lists every engagement");
    assert.equal(await page.locator("#work .case h3 a").first().getAttribute("href") !== null, true);
    // What I do: six capabilities, each with a result linked to its evidence and the tools behind it.
    assert.equal(await page.locator('#expertiseCards').evaluate(el => getComputedStyle(el).display), 'grid');
    assert.equal(await page.locator('#expertiseCards > li:visible').count(), 6);
    assert.equal(await page.locator('#expertiseCards .capability-proof[href^="case-studies/"]').count(), 6);
    assert.equal(await page.locator('#expertiseCards .capability-tools a[href*="?tool="]').count(), 18);
    assert.equal(await page.locator('#statsRow .stat a').count(), 4);
    assert.equal(await page.locator('.hero h1').evaluate(el => getComputedStyle(el).textTransform), 'none');
    const aligned = await page.evaluate(() => Math.abs(document.querySelector(".expertise-heading").getBoundingClientRect().left - document.querySelector(".hero-copy").getBoundingClientRect().left) < 1);
    assert.equal(aligned, true, "hero and expertise share a reading column");
    await page.screenshot({path:'artifacts/redesign-light-desktop.png', fullPage:false});
    await page.setViewportSize({width:390,height:844});
    assert.equal(await page.locator('#expertiseCards > li:visible').count(), 6);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await page.screenshot({path:'artifacts/redesign-light-mobile.png', fullPage:true});
    const contact = page.locator('[data-ask-mode="message"]');
    await contact.click();
    await page.locator('#askMessageMode').waitFor();
    assert.equal(await page.locator('#askTitle').textContent(), 'Send a message');
    await page.keyboard.press('Escape');
    assert.equal(await contact.evaluate(el=>el===document.activeElement),true);
    await page.locator('[data-ask-mode="search"]').click();
    await page.locator('#askInput').waitFor();
    await page.keyboard.press('Escape');
    await page.goto(base + '/case-studies/tolling/aurora-multi-region-dr-parity.html');
    assert.equal(await page.locator('.case-overview dt').first().textContent(), 'Problem');
    await page.getByRole('button', {name:'Enlarge diagram'}).first().click();
    await page.getByRole('dialog').waitFor();
    const audit = await new AxeBuilder({page}).include('.diagram-viewer').withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
    assert.deepEqual(audit.violations, []);
    await page.keyboard.press('Escape');
    const opener = page.getByRole('button', {name:'Enlarge diagram'}).first();
    assert.equal(await opener.evaluate(el => el === document.activeElement), true);
    await opener.click();
    await page.getByRole('button', {name:'Close', exact:true}).click();
    console.log('PASS: experience, case-study overviews, diagram focus restoration, what-I-do grid, five-link navigation, evidence links, and retired-asset removal.');
  } finally { await context.close(); }
  await verifyContactPrompt(browser, base);
}
