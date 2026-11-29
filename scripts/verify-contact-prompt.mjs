import assert from 'node:assert/strict';

export async function verifyContactPrompt(browser, base) {
  const paths = ['/', '/case-studies/index.html', '/case-studies/tolling/aurora-multi-region-dr-parity.html', '/learning-paths/', '/learning-paths/terraform/01-enterprise-module-design.html'];
  for (const width of [390, 1440]) for (const path of paths) {
    const context = await browser.newContext({viewport:{width,height:844},reducedMotion:'no-preference'});
    try {
      const page = await context.newPage();
      await page.goto(base + path);
      assert.equal(await page.locator('.ask-launcher, .ask-end-note, .ask-page-end').count(), 0, 'no unsolicited contact UI');
      assert.equal(await page.locator('.ask-backdrop').isHidden(), true, 'contact dialog starts closed');
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await page.waitForTimeout(150);
      assert.equal(await page.locator('.ask-launcher, .ask-end-note, .ask-page-end').count(), 0, 'scrolling creates no contact prompt');
      assert.equal(await page.locator('.ask-backdrop').isHidden(), true, 'no automatic dialog');
      if (path === '/') {
        assert.equal(await page.locator('.nav-cta').count(), 1);
        assert.equal(await page.locator('#contact [data-ask-mode="message"]').count(), 1);
      }
    } finally { await context.close(); }
  }
  const context = await browser.newContext({reducedMotion:'reduce'});
  try {
    const page = await context.newPage();
    await page.goto(base + '/');
    const contact = page.locator('#contact [data-ask-mode="message"]');
    await contact.click();
    await page.locator('#askMessageMode').waitFor();
    await page.keyboard.press('Escape');
    assert.equal(await contact.evaluate(el => el === document.activeElement), true, 'explicit dialog returns focus');
    await page.keyboard.press('Control+k');
    await page.locator('#askInput').waitFor();
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.ask-backdrop').isHidden(), true);
    // Tab stays inside the dialog, in both directions.
    await page.keyboard.press('Control+k');
    await page.locator('#askSwitchToMessage').focus();
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.className), 'ask-close', 'Tab wraps to the first control');
    await page.keyboard.press('Shift+Tab');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'askSwitchToMessage', 'Shift+Tab wraps to the last control');
  } finally { await context.close(); }
  await verifyContactSend(browser, base);
  console.log('PASS: contact opens only on explicit action, with no floating button or page-end popup, and preserves keyboard focus.');
}

// The only part of the site that sends visitor data. Web3Forms is faked: nothing leaves the machine.
async function verifyContactSend(browser, base) {
  for (const { status, trap, reply, requests } of [
    { status: 200, trap: false, reply: /Sent — thanks/, requests: 1 },
    { status: 500, trap: false, reply: /Something went wrong/, requests: 1 },
    { status: 200, trap: true, reply: /Sent — thanks/, requests: 0 },
  ]) {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    try {
      const page = await context.newPage();
      const sent = [];
      await page.route('https://api.web3forms.com/submit', (route) => {
        sent.push(route.request().postDataJSON());
        return route.fulfill({ status, json: { success: status === 200 }, headers: { 'Access-Control-Allow-Origin': '*' } });
      });
      await page.goto(base + '/');
      await page.locator('#contact [data-ask-mode="message"]').click();
      await page.locator('#askMsgName').fill('Test Visitor');
      await page.locator('#askMsgNameNext').click();
      await page.locator('#askMsgEmail').fill('visitor@example.com');
      await page.locator('#askMsgEmailNext').click();
      const focused = (selector) => page.waitForFunction((s) => document.activeElement.matches(s), selector);
      await focused('.ask-chip');
      await page.locator('#askInterestChips .ask-chip').first().click();
      await page.locator('#askMsgNote').fill('A question');
      await page.locator('#askMsgNoteNext').click();
      await focused('#askMsgSend');
      if (trap) await page.locator('#askBotcheck').evaluate((box) => { box.checked = true; });
      await page.locator('#askMsgSend').click();
      await page.locator('#askMsgBody').getByText(reply).waitFor();
      assert.equal(sent.length, requests);
      if (requests) assert.equal(sent[0].email, 'visitor@example.com');
      await focused(status === 200 ? '#askMsgClose' : '#askMsgRetry');
      await page.keyboard.press('Escape');
      await page.locator('#contact [data-ask-mode="message"]').click();
      assert(await page.evaluate(() => Boolean(document.activeElement.closest('.ask-panel'))), 'reopening moves focus into the dialog');
    } finally { await context.close(); }
  }
  // A search that found results is not attached to a message.
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  try {
    const page = await context.newPage();
    await page.goto(base + '/');
    await page.keyboard.press('Control+k');
    await page.locator('#askInput').fill('aws');
    await page.locator('.ask-hit').first().waitFor();
    await page.locator('#askSwitchToMessage').click();
    await page.locator('#askMsgName').waitFor();
    assert.doesNotMatch(await page.locator('#askMsgBody').textContent(), /No luck|aws/);
  } finally { await context.close(); }
  console.log('PASS: contact form success, failure, spam trap, focus, and search privacy.');
}
