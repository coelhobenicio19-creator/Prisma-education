// Teste de fumaça da API serverless em modo mock (USE_MOCK_DB=1), sem serviços externos.
// Testa o roteador único api/[...route].ts com req/res simulados.
import { execFileSync } from 'child_process';
import { writeFileSync } from 'fs';
import { createRequire } from 'module';

process.env.USE_MOCK_DB = '1';

const outDir = 'tests/.build';
execFileSync(process.execPath, ['node_modules/typescript/bin/tsc', '-p', 'tsconfig.api.json'], { stdio: 'inherit' });
writeFileSync(`${outDir}/package.json`, '{"type":"commonjs"}');

const require = createRequire(import.meta.url);
const router = require(`../${outDir}/index.js`).default;

function mockRes() {
  return {
    statusCode: 200,
    headers: {},
    body: undefined,
    chunks: [],
    status(c) { this.statusCode = c; return this; },
    json(d) { this.body = d; return this; },
    setHeader(k, v) { this.headers[k] = v; return this; },
    write(c) { this.chunks.push(c); return true; },
    end() { this.ended = true; return this; },
  };
}

function mockReq({ method = 'GET', body, headers = {}, query = {}, url = '/api' }) {
  const listeners = {};
  return {
    method, query, url,
    headers,
    on(ev, fn) { listeners[ev] = fn; if (ev === 'data' && body) queueMicrotask(() => { fn(Buffer.from(JSON.stringify(body))); listeners['end']?.(); }); },
  };
}

let passed = 0, failed = 0;
function check(name, cond) {
  if (cond) { passed++; console.log('  PASS', name); }
  else { failed++; console.log('  FAIL', name); }
}

const TEST_EMAIL = 'coelhobenicio19@gmail.com';

// 1. login mock
const loginRes = mockRes();
await router(mockReq({ url: '/api/auth/login', method: 'POST', body: { email: TEST_EMAIL, password: 'x' } }), loginRes);
check('login retorna 200 + usuário', loginRes.statusCode === 200 && loginRes.body?.email === TEST_EMAIL);

// 1b. roteamento via ?__route= (rewrite do Vercel)
const rewriteRes = mockRes();
await router(mockReq({ url: '/api?__route=auth/login', query: { __route: 'auth/login' }, method: 'POST', body: { email: TEST_EMAIL, password: 'x' } }), rewriteRes);
check('rewrite ?__route=auth/login retorna 200', rewriteRes.statusCode === 200 && rewriteRes.body?.email === TEST_EMAIL);
const rawCookie = loginRes.headers['Set-Cookie'];
const cookie = Array.isArray(rawCookie) ? rawCookie[0] : rawCookie;
const token = String(cookie).match(/sb-access-token=([^;]+)/)?.[1];
check('login define cookie de sessão', !!token);
const authHeaders = { authorization: `Bearer ${token}` };

// 2. session sem token -> 401
const s1 = mockRes();
await router(mockReq({ url: '/api/auth/session' }), s1);
check('session sem token retorna 401', s1.statusCode === 401);

// 3. session com token -> 200
const s2 = mockRes();
await router(mockReq({ url: '/api/auth/session', headers: authHeaders }), s2);
check('session com token retorna 200', s2.statusCode === 200 && s2.body?.email === TEST_EMAIL);

// 4. criar perfil
const p1 = mockRes();
await router(mockReq({ url: '/api/profiles', method: 'POST', headers: authHeaders, body: { name: 'ENEM 2026', goal_type: 'exam' } }), p1);
check('criar perfil retorna 201', p1.statusCode === 201 && p1.body?.name === 'ENEM 2026');
const profileId = p1.body?.id;

// 5. listar perfis
const p2 = mockRes();
await router(mockReq({ url: '/api/profiles', headers: authHeaders }), p2);
check('listar perfis retorna 1 perfil', p2.statusCode === 200 && p2.body?.length === 1);

// 6. dashboard do perfil
const d1 = mockRes();
await router(mockReq({ url: `/api/profiles/${profileId}/dashboard`, headers: authHeaders }), d1);
check('dashboard retorna estrutura válida', d1.statusCode === 200 && typeof d1.body?.study_stats === 'object');

// 7. busca vazia
const se1 = mockRes();
await router(mockReq({ url: `/api/profiles/${profileId}/search`, method: 'POST', headers: authHeaders, body: { query: 'álgebra' } }), se1);
check('search retorna 200 + array', se1.statusCode === 200 && Array.isArray(se1.body));

// 8. LIA chat mock (SSE)
const c1 = mockRes();
await router(mockReq({ url: `/api/profiles/${profileId}/lia/chat`, method: 'POST', headers: authHeaders, body: { message: 'oi LIA' } }), c1);
const sse = c1.chunks.join('');
check('lia chat envia SSE com conversation_id e done', sse.includes('conversation_id') && sse.includes('"done":true') && c1.ended === true);

// 9. acesso sem auth em profiles -> 401
const p3 = mockRes();
await router(mockReq({ url: '/api/profiles' }), p3);
check('profiles sem auth retorna 401', p3.statusCode === 401);

// 10. rota inexistente -> 404
const n1 = mockRes();
await router(mockReq({ url: '/api/nao-existe', headers: authHeaders }), n1);
check('rota inexistente retorna 404', n1.statusCode === 404);

console.log(`\nResultado: ${passed} passaram, ${failed} falharam`);
process.exit(failed ? 1 : 0);
