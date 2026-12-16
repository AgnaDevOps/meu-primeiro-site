// ---- Aula 10: API de login ----
//   GET  /api/auth                    -> quem esta logado? { email } ou 401
//   POST /api/auth { acao: "cadastrar", email, senha }
//   POST /api/auth { acao: "entrar",    email, senha }
//   POST /api/auth { acao: "sair" }
//
// Tabelas:
//   usuarios (id, email UNIQUE, sal, senha_hash)
//   sessoes  (token_hash PRIMARY KEY, usuario_id, expira)
import { hashSenha, novoSal, iguais, criarSessao, usuarioDaSessao, hashToken, resposta } from "../_auth.js";

export async function onRequest(context) {
  const { request, env } = context;
  try {
    if (request.method === "GET") {
      const u = await usuarioDaSessao(request, env);
      return u ? resposta({ email: u.email }) : resposta({ erro: "nao logado" }, 401);
    }
    if (request.method !== "POST") return resposta({ erro: "metodo nao suportado" }, 405);

    const { acao, email, senha } = await request.json();

    if (acao === "sair") {
      const m = (request.headers.get("Cookie") || "").match(/sessao=([0-9a-f]+)/);
      if (m) await env.DB.prepare("DELETE FROM sessoes WHERE token_hash = ?")
        .bind(await hashToken(m[1])).run();
      return resposta({ ok: true }, 200,
        { "Set-Cookie": "sessao=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0" });
    }

    const emailNorm = (email || "").trim().toLowerCase();
    if (!emailNorm.includes("@") || !senha || senha.length < 8) {
      return resposta({ erro: "informe um e-mail valido e senha com pelo menos 8 caracteres" }, 400);
    }

    if (acao === "cadastrar") {
      const existe = await env.DB.prepare("SELECT id FROM usuarios WHERE email = ?")
        .bind(emailNorm).first();
      if (existe) return resposta({ erro: "este e-mail ja tem conta; use Entrar" }, 409);
      const sal = novoSal();
      const r = await env.DB.prepare("INSERT INTO usuarios (email, sal, senha_hash) VALUES (?, ?, ?)")
        .bind(emailNorm, sal, await hashSenha(senha, sal)).run();
      const cookie = await criarSessao(env, r.meta.last_row_id);
      return resposta({ email: emailNorm }, 201, { "Set-Cookie": cookie });
    }

    if (acao === "entrar") {
      const u = await env.DB.prepare("SELECT id, sal, senha_hash FROM usuarios WHERE email = ?")
        .bind(emailNorm).first();
      // Mesma mensagem para e-mail inexistente e senha errada:
      // nao entregamos quais e-mails tem conta.
      if (!u || !iguais(await hashSenha(senha, u.sal), u.senha_hash)) {
        return resposta({ erro: "e-mail ou senha incorretos" }, 401);
      }
      const cookie = await criarSessao(env, u.id);
      return resposta({ email: emailNorm }, 200, { "Set-Cookie": cookie });
    }

    return resposta({ erro: "acao desconhecida" }, 400);
  } catch (e) {
    return resposta({ erro: String(e) }, 500);
  }
}
