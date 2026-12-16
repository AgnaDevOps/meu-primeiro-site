// ---- Aula 10: login (parte compartilhada do back-end) ----
// Regras de ouro:
// 1. Senha NUNCA fica guardada como texto. Guardamos um HASH dela
//    (PBKDF2 com sal aleatorio): do hash nao se volta para a senha.
// 2. Depois do login, o navegador recebe um cookie com um token de
//    sessao aleatorio. No banco guardamos so o hash do token.
// 3. O cookie e HttpOnly: o JavaScript da pagina nao consegue le-lo.

const enc = new TextEncoder();

function hex(bytes) {
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function deHex(s) {
  return Uint8Array.from(s.match(/../g).map((h) => parseInt(h, 16)));
}

export async function hashSenha(senha, salHex) {
  const chave = await crypto.subtle.importKey("raw", enc.encode(senha), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: deHex(salHex), iterations: 100000 },
    chave, 256
  );
  return hex(bits);
}

export function novoSal() {
  return hex(crypto.getRandomValues(new Uint8Array(16)));
}

export async function hashToken(token) {
  return hex(await crypto.subtle.digest("SHA-256", enc.encode(token)));
}

// Comparacao em tempo constante (nao vaza onde os hashes diferem).
export function iguais(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export async function criarSessao(env, usuarioId) {
  const token = hex(crypto.getRandomValues(new Uint8Array(32)));
  const expira = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 dias
  await env.DB.prepare("INSERT INTO sessoes (token_hash, usuario_id, expira) VALUES (?, ?, ?)")
    .bind(await hashToken(token), usuarioId, expira).run();
  return `sessao=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${7 * 24 * 60 * 60}`;
}

export async function usuarioDaSessao(request, env) {
  const cookie = request.headers.get("Cookie") || "";
  const m = cookie.match(/sessao=([0-9a-f]+)/);
  if (!m) return null;
  const linha = await env.DB.prepare(
    "SELECT u.id, u.email FROM sessoes s JOIN usuarios u ON u.id = s.usuario_id " +
    "WHERE s.token_hash = ? AND s.expira > ?"
  ).bind(await hashToken(m[1]), Date.now()).first();
  return linha || null;
}

export function resposta(dados, status = 200, extra = {}) {
  return new Response(JSON.stringify(dados), {
    status, headers: { "Content-Type": "application/json", ...extra },
  });
}
