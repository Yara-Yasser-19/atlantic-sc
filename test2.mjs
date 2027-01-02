import puppeteer from 'puppeteer-core';
import fs from 'fs';

const BASE = process.env.BASE || 'http://127.0.0.1:8099/index.html';
const OUT = '/workspace/atlantic/shots/';
const DL = '/tmp/dl';
fs.rmSync(DL, { recursive: true, force: true });
fs.mkdirSync(DL, { recursive: true });
const errors = [];
const log = (...a) => console.log(...a);

function iso(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return d.getFullYear() + '-' + m + '-' + day;
}

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars', '--force-device-scale-factor=2']
});
const page = await browser.newPage();
page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
page.on('requestfailed', r => errors.push('reqfail: ' + r.url()));
page.on('dialog', async d => { log('dialog:', d.message()); await d.accept(); });
const cdp = await page.target().createCDPSession();
await cdp.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: DL });

await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });

async function shot(name) {
  await page.evaluate(() => { const t = document.getElementById('toast'); if (t) t.classList.remove('show'); });
  await new Promise(r => setTimeout(r, 260));
  await page.screenshot({ path: OUT + name + '.png' });
  log('shot', name);
}
async function active() { return page.evaluate(() => (document.querySelector('.screen.active') || {}).id); }
async function waitScreen(id) {
  await page.waitForFunction((i) => { const a = document.querySelector('.screen.active'); return a && a.id === i; }, { timeout: 4000 }, id);
}
async function txt(sel) { return page.evaluate((s) => { const n = document.querySelector(s); return n ? n.textContent.trim() : null; }, sel); }
async function go(name) { await page.click(`.screen.active [data-go=${name}]`); await waitScreen('s-' + name); }
async function backTo(screen) { await page.click('.screen.active [data-back]'); await waitScreen('s-' + screen); }

await page.goto(BASE, { waitUntil: 'domcontentloaded' });
await waitScreen('s-login');

// ---- staff login
await page.click('#staff');
await page.type('#staff', '1234');
await page.click('#form-staff button[type=submit]');
await waitScreen('s-staff');
log('dashboard:', await txt('#sum-members'), 'members /', await txt('#sum-renewals'), 'renewals /', await txt('#sum-att'), 'present /', await txt('#sum-bookings'), 'bookings');
log('tiles:', await page.evaluate(() => Array.from(document.querySelectorAll('.tiles .tile')).map(t => t.querySelector('.tile-t').textContent).join(' | ')));
await shot('20-staff-dashboard');

// ---- every tile opens a real screen
for (const name of ['members', 'renewals', 'attendance', 'announcements', 'backup', 'sports']) {
  await go(name);
  const t = await page.evaluate(() => (document.querySelector('.screen.active .screen-title') || {}).textContent);
  log('tile', name, '->', t);
  await backTo('staff');
}

// ---- add member
await go('members');
await shot('21-members-list');
await page.click('#btn-member-add');
await waitScreen('s-memberform');
await page.type('#mf-name', 'مريم');
await page.type('#mf-age', '11');
await page.evaluate(() => { document.getElementById('mf-phone').value = ''; });
await page.type('#mf-phone', '01111111111');
await page.select('#mf-sport', 'handball');
await page.select('#mf-branch', 'modern');
await page.evaluate((d) => { document.getElementById('mf-renew').value = d; }, iso(3));
await page.click('#form-member button[type=submit]');
await waitScreen('s-member');
log('member detail:', await txt('#md-name'), '/', await txt('#md-sport'), '/', await txt('#md-branch'), '/', await txt('#md-renew'));
const waHref = await page.evaluate(() => document.getElementById('md-wa').getAttribute('href') || '');
log('whatsapp link ok:', waHref.startsWith('https://wa.me/2'), waHref.slice(0, 40) + '...');

// ---- record a payment
await page.type('#pay-amount', '800');
await page.evaluate((d) => { document.getElementById('pay-next').value = d; }, iso(33));
await page.click('#btn-pay');
await page.waitForFunction(() => document.querySelectorAll('#md-pays .row-line').length === 1);
log('payments:', await txt('#md-pays'), '| renew now:', await txt('#md-renew'));
await shot('22-member-detail');

// ---- edit member
await page.click('#md-edit');
await waitScreen('s-memberform');
await page.evaluate(() => { document.getElementById('mf-name').value = ''; });
await page.type('#mf-name', 'مريم أحمد');
await page.click('#form-member button[type=submit]');
await waitScreen('s-member');
log('after edit:', await txt('#md-name'));

// ---- second member: due for renewal, football / omran (for renewals + attendance)
await backTo('members');
await page.click('#btn-member-add');
await waitScreen('s-memberform');
await page.type('#mf-name', 'كريم');
await page.type('#mf-age', '8');
await page.evaluate(() => { document.getElementById('mf-phone').value = ''; });
await page.type('#mf-phone', '01222222222');
await page.select('#mf-sport', 'football');
await page.select('#mf-branch', 'omran');
await page.evaluate((d) => { document.getElementById('mf-renew').value = d; }, iso(2));
await page.click('#form-member button[type=submit]');
await waitScreen('s-member');
log('second member:', await txt('#md-name'), '|', await txt('#md-renew'));
await backTo('members');

// ---- members list + filters
log('members rows:', await page.evaluate(() => document.querySelectorAll('#members-list .item').length));
await page.type('#m-q', 'مريم');
await new Promise(r => setTimeout(r, 120));
log('search "مريم" rows:', await page.evaluate(() => document.querySelectorAll('#members-list .item').length));
await page.evaluate(() => { const q = document.getElementById('m-q'); q.value = ''; q.dispatchEvent(new Event('input')); });
await page.select('#m-sport', 'handball');
await new Promise(r => setTimeout(r, 120));
log('filter handball rows:', await page.evaluate(() => document.querySelectorAll('#members-list .item').length));
await page.select('#m-sport', '');
await page.select('#m-branch', 'modern');
await new Promise(r => setTimeout(r, 120));
log('filter modern rows:', await page.evaluate(() => document.querySelectorAll('#members-list .item').length));
await page.select('#m-branch', '');
await shot('23-members-filtered');

// ---- renewals
await backTo('staff');
await go('renewals');
log('renewals rows:', await page.evaluate(() => document.querySelectorAll('#due-list .item').length),
  '| badges:', await page.evaluate(() => Array.from(document.querySelectorAll('#due-list .badge')).map(b => b.textContent).join(', ')));
log('renewal wa buttons:', await page.evaluate(() => document.querySelectorAll('#due-list .item-wa').length));
await shot('24-renewals');

// ---- attendance
await backTo('staff');
await go('attendance');
await page.select('#at-sport', 'football');
await page.select('#at-branch', 'omran');
await new Promise(r => setTimeout(r, 150));
log('attendance rows (football/omran):', await page.evaluate(() => document.querySelectorAll('#att-list .item').length), '|', await txt('#att-count'));
const attBtns = await page.$$('#att-list .att-btn');
if (attBtns.length) await attBtns[0].click();
await new Promise(r => setTimeout(r, 150));
log('after one toggle:', await txt('#att-count'));
await shot('25-attendance');
await page.click('#btn-att-all');
await new Promise(r => setTimeout(r, 150));
log('after all present:', await txt('#att-count'), '| dashboard will show:', await page.evaluate(() => document.querySelectorAll('#att-list .att-btn.ok').length), 'present rows');
await shot('26-attendance-all');

// ---- announcements
await backTo('staff');
await go('announcements');
await page.type('#news-text', 'السبت تمرين كرة القدم في الفرع الرئيسي الساعة 4 العصر');
await page.click('#btn-news');
await page.waitForFunction(() => document.querySelectorAll('#news-list .item').length === 1);
log('news rows:', await page.evaluate(() => document.querySelectorAll('#news-list .item').length));
await shot('27-announcements');

// ---- backup export
await backTo('staff');
await go('backup');
await page.click('#btn-export');
await new Promise(r => setTimeout(r, 1200));
const files = fs.readdirSync(DL).filter(f => f.endsWith('.json'));
log('exported files:', files);
const exported = files.length ? DL + '/' + files[0] : null;
if (exported) {
  const parsed = JSON.parse(fs.readFileSync(exported, 'utf8'));
  log('export contents: members', parsed.members.length, '| announcements', parsed.announcements.length, '| bookings', parsed.bookings.length);
}
await shot('28-backup');

// ---- backup restore (replaces data, then we re-add nothing: check counts)
if (exported) {
  const input = await page.$('#restore-file');
  await input.uploadFile(exported);
  await page.waitForFunction(() => /استرجاع/.test(document.getElementById('backup-status').textContent), { timeout: 5000 });
  log('restore status:', await txt('#backup-status'));
}

// ---- refresh keeps staff session (and the deep-linked screen)
await page.reload({ waitUntil: 'domcontentloaded' });
await new Promise(r => setTimeout(r, 400));
log('after reload screen:', await active(), '| members', await txt('#sum-members'));
if (await active() === 's-backup') { await backTo('staff'); }
await waitScreen('s-staff');
log('staff dashboard after reload: members', await txt('#sum-members'), '| renewals', await txt('#sum-renewals'), '| present', await txt('#sum-att'));
await shot('31-staff-dashboard-data');

// ---- parent sees the announcement
await page.click('#btn-staff-logout');
await waitScreen('s-login');
await page.click('#phone');
await page.type('#phone', '01000000000');
await page.click('#form-player button[type=submit]');
await waitScreen('s-home');
log('parent home news cards:', await page.evaluate(() => document.querySelectorAll('#home-news .news-card').length));
await shot('29-parent-news');

// ---- narrow phone
await page.setViewport({ width: 320, height: 640, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await page.reload({ waitUntil: 'domcontentloaded' });
await waitScreen('s-home');
log('overflow at 320 (home):', await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1));
await page.click('#btn-logout');
await waitScreen('s-login');
await page.click('#staff');
await page.type('#staff', '1234');
await page.click('#form-staff button[type=submit]');
await waitScreen('s-staff');
log('overflow at 320 (staff):', await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1));
await shot('30-staff-320');

log('ERRORS:', errors.length ? errors : 'none');
await browser.close();
