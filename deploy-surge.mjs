import fs from 'fs';
import { spawn } from 'child_process';

const VAULT = '/home/sandbox/.vault/surge-sh-exam-site-db64b7';
const DOMAIN = process.argv[2] || 'atlantic-sc.surge.sh';
const SRC = '/workspace/atlantic/dist';
const OUT = '/workspace/atlantic/public-surge';

const login = fs.readFileSync(VAULT + '/username', 'utf8').trim();
const password = fs.readFileSync(VAULT + '/password', 'utf8').trim();
console.log('vault login loaded, domain:', login.split('@')[1] || '(non-email)');

let token = null;
const basic = Buffer.from(login + ':' + password).toString('base64');
for (const url of ['https://surge.surge.sh/token']) {
  try {
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Basic ' + basic },
      body: '{}'
    });
    const txt = await r.text();
    console.log('token endpoint', url, 'status', r.status);
    if (r.ok) {
      try { const j = JSON.parse(txt); if (j.token) { token = j.token; console.log('token acquired'); break; } } catch (e) { console.log('non-json response'); }
    } else {
      console.log('body (redacted):', txt.slice(0, 160).replace(/[A-Za-z0-9._-]{16,}/g, '<redacted>'));
    }
  } catch (e) { console.log('fetch error', url, e.message); }
}
if (!token) { console.log('NO_TOKEN'); process.exit(2); }

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(SRC)) fs.copyFileSync(SRC + '/' + f, OUT + '/' + f);
fs.writeFileSync(OUT + '/200.html', fs.readFileSync(SRC + '/index.html'));

const p = spawn('npx', ['--yes', 'surge@0.24.6', OUT, DOMAIN], {
  env: { ...process.env, SURGE_LOGIN: login, SURGE_TOKEN: token },
  stdio: ['ignore', 'pipe', 'pipe']
});
let out = '';
p.stdout.on('data', d => { out += d.toString(); });
p.stderr.on('data', d => { out += d.toString(); });
const code = await new Promise(res => p.on('close', res));
console.log('deploy exit', code);
console.log(out.split('\n').filter(l => l.trim()).slice(-20).join('\n'));
