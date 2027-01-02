import puppeteer from 'puppeteer-core';
import fs from 'fs';

const BASE = process.env.BASE || 'http://127.0.0.1:8099/index.html';
const OUT = '/workspace/atlantic/shots/';
const errors = [];

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars', '--force-device-scale-factor=2']
});
const page = await browser.newPage();
page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
page.on('requestfailed', r => errors.push('reqfail: ' + r.url()));

await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });

async function shot(name) {
  await new Promise(r => setTimeout(r, 180));
  await page.screenshot({ path: OUT + name + '.png' });
  console.log('shot', name);
}
async function active() { return page.evaluate(() => (document.querySelector('.screen.active') || {}).id); }
async function waitScreen(id) {
  await page.waitForFunction((i) => { const a = document.querySelector('.screen.active'); return a && a.id === i; }, { timeout: 4000 }, id);
}
const t0 = Date.now();
await page.goto(BASE, { waitUntil: 'domcontentloaded' });
await waitScreen('s-login');
console.log('load ms', Date.now() - t0);
await shot('01-login');

// wrong phone shows inline error, no hang
await page.click('#phone');
await page.type('#phone', '123');
await page.click('#form-player button[type=submit]');
const errShown = await page.evaluate(() => !document.getElementById('phone-err').hidden);
console.log('invalid phone error shown:', errShown, '| still on', await active());

// correct demo phone
await page.evaluate(() => { document.getElementById('phone').value = ''; });
await page.click('#phone');
await page.type('#phone', '01000000000');
const ts = Date.now();
await page.click('#form-player button[type=submit]');
await waitScreen('s-home');
console.log('login->home ms', Date.now() - ts);
await shot('02-home');

await page.click('[data-go=kids]');
await waitScreen('s-kids');
await shot('03-kids-empty');

await page.click('#btn-add-open');
await page.type('#kid-name', 'يوسف');
await page.type('#kid-age', '9');
await page.select('#kid-sport', 'football');
await page.click('#form-add button[type=submit]');
await page.waitForSelector('#kids-list .item');
await shot('04-kids-list');

await page.click('.screen.active [data-back]');
await waitScreen('s-home');
await page.click('[data-go=sports]');
await waitScreen('s-sports');
await shot('05-sports');

await page.click('#sports-list .sport-row');
await waitScreen('s-sport');
const spTitle = await page.evaluate(() => document.getElementById('sp-title').textContent);
console.log('opened sport:', spTitle);
await shot('06-sport-football');

await page.click('#sp-sessions .item-btn');
await page.waitForFunction(() => document.querySelector('#sp-sessions .item-btn').classList.contains('done'));
await shot('07-sport-booked');

await page.click('.screen.active [data-back]');
await waitScreen('s-sports');
await page.click('.screen.active [data-back]');
await waitScreen('s-home');
const nb = await page.evaluate(() => { const n = document.getElementById('next-booking'); return n.hidden ? null : document.getElementById('nb-value').textContent; });
console.log('next booking on home:', nb);
await shot('08-home-booking');

// refresh keeps session
await page.reload({ waitUntil: 'domcontentloaded' });
await waitScreen('s-home');
console.log('after reload screen:', await active());
await shot('09-after-reload');

// other sports open too
for (const idx of [1, 2, 3, 4]) {
  await page.click('[data-go=sports]');
  await waitScreen('s-sports');
  const rows = await page.$$('#sports-list .sport-row');
  await rows[idx].click();
  await waitScreen('s-sport');
  const t = await page.evaluate(() => document.getElementById('sp-title').textContent + ' / sessions: ' + document.querySelectorAll('#sp-sessions .item').length);
  console.log('sport', idx, t);
  if (idx === 4) await shot('10-sport-swimming');
  await page.click('.screen.active [data-back]');
  await waitScreen('s-sports');
  await page.click('.screen.active [data-back]');
  await waitScreen('s-home');
}

// logout, staff path
await page.click('#btn-logout');
await waitScreen('s-login');
await page.click('#staff');
await page.type('#staff', '9999');
await page.click('#form-staff button[type=submit]');
const staffErr = await page.evaluate(() => !document.getElementById('staff-err').hidden);
console.log('wrong staff code rejected:', staffErr, '| screen', await active());
await page.evaluate(() => { document.getElementById('staff').value = ''; });
await page.click('#staff');
await page.type('#staff', '1234');
await page.click('#form-staff button[type=submit]');
await waitScreen('s-staff');
await shot('11-staff');
const stats = await page.evaluate(() => document.getElementById('sum-members').textContent + ' members / ' + document.getElementById('sum-bookings').textContent + ' bookings');
console.log('staff stats:', stats);

// small phone width
await page.setViewport({ width: 320, height: 640, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: 'domcontentloaded' });
await waitScreen('s-login');
await shot('12-login-320');
const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
console.log('horizontal overflow at 320:', overflow);

console.log('ERRORS:', errors.length ? errors : 'none');
await browser.close();
