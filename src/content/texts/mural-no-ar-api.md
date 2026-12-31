> [!definicao]
>
> A API tem quatro rotas. Duas são do mural, `GET` e `POST /avisos`. As outras duas existem para a **publicação** funcionar: `/saude` e `/pronto`.

> [!analogia] A senha da padaria
>
> Você tira a **senha 42**. Se perguntar duas vezes "já saiu o 42?", recebe o mesmo pão, e não dois. A chave do pedido é essa senha.

```animacao
senha-da-padaria-mural
```

## O problema do clique duplo

O vizinho clica em Publicar. O aviso é gravado, e a internet cai **antes** da resposta. O front tenta de novo. Sem cuidado, o aviso aparece duas vezes.

A solução tem duas metades. No navegador, a chave nasce **uma vez** por aviso, e as tentativas repetem a mesma:

```js web/src/api.js
export async function publicar(aviso, chave, buscar = fetch, pausa = espera) {
  for (let tentativa = 1; ; tentativa++) {
    const resposta = await buscar(`${BASE}/avisos`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Idempotency-Key": chave },
      body: JSON.stringify(aviso),
      signal: AbortSignal.timeout(8000),
    }).catch(() => null);

    if (resposta?.ok) return resposta.json();
    if (resposta?.status === 400) throw new ErroDaApi((await resposta.json()).erro);
    if (tentativa === 3) throw new ErroDaApi("Sem resposta. O texto continua aqui: tente de novo.");
    await pausa(500 * 2 ** tentativa);
  }
}
```
}

No banco, a coluna `chave` é única:

```sql api/migracoes/001-avisos.sql
CREATE TABLE avisos (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  chave uuid NOT NULL UNIQUE,
  autor text NOT NULL,
  tipo text NOT NULL,
  texto text NOT NULL,
  criado_em timestamptz NOT NULL DEFAULT now()
);
```

```js api/src/infra/avisos-no-postgres.js
const CAMPOS = "id, autor, tipo, texto, criado_em";

export function avisosNoPostgres(banco) {
  return {
    async guardar(chave, { autor, tipo, texto }) {
      const { rows } = await banco.query(
        `INSERT INTO avisos (chave, autor, tipo, texto) VALUES ($1, $2, $3, $4)
         ON CONFLICT (chave) DO NOTHING RETURNING ${CAMPOS}`,
        [chave, autor, tipo, texto],
      );
      if (rows.length > 0) return { aviso: rows[0], novo: true };

      const antigo = await banco.query(`SELECT ${CAMPOS} FROM avisos WHERE chave = $1`, [chave]);
      return { aviso: antigo.rows[0], novo: false };
    },

    async pagina({ tipo, antesDe, quantos }) {
      const filtros = [];
      const valores = [quantos];
      if (tipo) filtros.push(`tipo = $${valores.push(tipo)}`);
      if (antesDe) filtros.push(`id < $${valores.push(antesDe)}`);
      const onde = filtros.length > 0 ? `WHERE ${filtros.join(" AND ")}` : "";

      const { rows } = await banco.query(
        `SELECT ${CAMPOS} FROM avisos ${onde} ORDER BY id DESC LIMIT $1`,
        valores,
      );
      return rows;
    },

    async responde() {
      await banco.query("SELECT 1");
    },
  };
}
```

O `ON CONFLICT DO NOTHING` não devolve linha quando a chave já existe. Aí a API busca o aviso antigo e responde com ele. Testado com o mesmo pedido, duas vezes:

```text
{"id":"1","autor":"Ana","tipo":"venda","texto":"Bicicleta aro 26",...} 201
{"id":"1","autor":"Ana","tipo":"venda","texto":"Bicicleta aro 26",...} 200
```

O `id` é o mesmo. O 200 no lugar do 201 conta que não houve gravação nova.

## A ação de publicar

```js api/src/aplicacao/publicar-aviso.js
import { criarAviso, ErroDeRegra } from "../dominio/aviso.js";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export function publicarAviso({ avisos }) {
  return async ({ chave, ...dados }) => {
    if (!UUID.test(chave ?? "")) {
      throw new ErroDeRegra("Falta a chave do pedido.");
    }
    return avisos.guardar(chave, criarAviso(dados));
  };
}
```

## As rotas

```js api/src/infra/http.js
import express from "express";
import { ErroDeRegra } from "../dominio/aviso.js";

export function criarHttp({ publicar, listar, avisos, estado, versao = "local" }) {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "10kb" }));

  app.get("/saude", (req, res) => {
    res.json({ ok: true, versao });
  });

  app.get("/pronto", async (req, res) => {
    if (estado.saindo) return res.status(503).json({ pronto: false, motivo: "saindo" });
    try {
      await avisos.responde();
      res.json({ pronto: true, versao });
    } catch {
      res.status(503).json({ pronto: false, motivo: "banco" });
    }
  });

  app.get("/avisos", async (req, res) => {
    const pagina = await listar({ tipo: req.query.tipo, antesDe: req.query.antes_de });
    res.set("Cache-Control", "public, max-age=0, must-revalidate");
    res.json(pagina);
  });

  app.post("/avisos", async (req, res) => {
    const { aviso, novo } = await publicar({ ...req.body, chave: req.get("Idempotency-Key") });
    res.status(novo ? 201 : 200).json(aviso);
  });

  app.use((erro, req, res, next) => {
    if (erro instanceof ErroDeRegra) return res.status(400).json({ erro: erro.message });
    if (erro.status >= 400 && erro.status < 500) {
      return res.status(erro.status).json({ erro: "Pedido inválido." });
    }
    console.error(JSON.stringify({ rota: req.path, versao, erro: erro.message }));
    res.status(503).json({ erro: "Tente de novo em instantes." });
  });

  return app;
}
```

| Rota | Pergunta | Quem usa |
| --- | --- | --- |
| `/saude` | O programa está ligado? | Você, para ver a versão no ar |
| `/pronto` | Pode receber visita agora? | O Caddy e o Docker |

Se fossem uma só, um banco fora do ar faria o Docker achar que a API morreu.

## Páginas pela posição

`/avisos?antes_de=99980` pede os mais velhos que aquele. É melhor que "página 3" por dois motivos: aviso novo não empurra os outros, e o banco pula direto para o lugar certo.

> [!sim] Consulta com `$1`, sempre
>
> O texto do vizinho viaja separado do comando SQL. Nem um aviso com aspas vira instrução.

> [!nao] Criar a chave dentro da função que repete
>
> Cada tentativa teria uma chave nova, e a proteção não valeria nada.

> [!atencao] O `id` vem como texto
>
> O Postgres guarda `bigint`, e o pacote `pg` devolve `"1"`. É de propósito: números enormes perdem precisão em JavaScript.
