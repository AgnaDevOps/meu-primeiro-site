// ---- Aula 9: o BACK-END ----
// Este arquivo roda no SERVIDOR (Cloudflare), nao no navegador.
// Ele e a API das tarefas: o site pede, ele conversa com o banco
// de dados D1 (ligado ao projeto com o nome DB) e responde em JSON.
//
//   GET    /api/tarefas        -> lista as tarefas
//   POST   /api/tarefas        -> cria  { texto }
//   PATCH  /api/tarefas        -> marca { id, feita }
//   DELETE /api/tarefas?id=123 -> exclui
//
// Aula 10: agora exige login e cada usuario ve so as SUAS tarefas
// (coluna usuario_id). Sem sessao valida, responde 401.
//
// A tabela no banco (SQL):
//   CREATE TABLE tarefas (
//     id INTEGER PRIMARY KEY AUTOINCREMENT,
//     texto TEXT NOT NULL,
//     feita INTEGER NOT NULL DEFAULT 0
//   );

import { usuarioDaSessao, resposta } from "../_auth.js";

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const usuario = await usuarioDaSessao(request, env);
  if (!usuario) return resposta({ erro: "faca login" }, 401);

  try {
    if (request.method === "GET") {
      const { results } = await env.DB
        .prepare("SELECT id, texto, feita FROM tarefas WHERE usuario_id = ? ORDER BY id")
        .bind(usuario.id)
        .all();
      // no banco, feita e 0 ou 1; para o site, vira true/false
      return resposta(results.map((t) => ({ ...t, feita: t.feita === 1 })));
    }

    if (request.method === "POST") {
      const { texto } = await request.json();
      if (!texto || texto.trim() === "") {
        return resposta({ erro: "texto vazio" }, 400);
      }
      const r = await env.DB
        .prepare("INSERT INTO tarefas (texto, usuario_id) VALUES (?, ?)")
        .bind(texto.trim(), usuario.id)
        .run();
      return resposta({ id: r.meta.last_row_id, texto: texto.trim(), feita: false }, 201);
    }

    if (request.method === "PATCH") {
      const { id, feita } = await request.json();
      await env.DB
        .prepare("UPDATE tarefas SET feita = ? WHERE id = ? AND usuario_id = ?")
        .bind(feita ? 1 : 0, id, usuario.id)
        .run();
      return resposta({ ok: true });
    }

    if (request.method === "DELETE") {
      const id = url.searchParams.get("id");
      await env.DB.prepare("DELETE FROM tarefas WHERE id = ? AND usuario_id = ?").bind(id, usuario.id).run();
      return resposta({ ok: true });
    }

    return resposta({ erro: "metodo nao suportado" }, 405);
  } catch (e) {
    return resposta({ erro: String(e) }, 500);
  }
}
