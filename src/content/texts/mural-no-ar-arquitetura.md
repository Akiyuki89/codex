> [!definicao]
>
> **Arquitetura limpa** é uma regra de direção: a parte importante não depende da parte trocável. O **aviso** não sabe se mora em um Postgres ou em uma lista.

> [!analogia] A receita e o fogão
>
> A receita diz "asse até dourar". Ela não cita a marca do **forno**. Mudou de cozinha? A receita é a mesma. O fogão é que se adapta.

```animacao
receita-e-fogao-mural
```

## As pastas

```arvore
mural/
  compose.yaml
  Caddyfile
  publicar.sh
  api/
    Dockerfile
    migracoes/
    src/
      dominio/
        aviso.js
      aplicacao/
        publicar-aviso.js
        listar-avisos.js
      infra/
        avisos-no-postgres.js
        avisos-em-memoria.js
        memoria-curta.js
        http.js
      servidor.js
      migrar.js
    testes/
  web/
    netlify.toml
    src/
      api.js
      App.jsx
```

## Quem conhece quem

| Camada | Pode importar | Não pode |
| --- | --- | --- |
| **domínio** | Nada | Express, `pg`, `process.env` |
| **aplicação** | Domínio | Express, `pg` |
| **infra** | As duas de cima | |
| **servidor.js** | Tudo | Ter regra dentro |

## O domínio inteiro

```js api/src/dominio/aviso.js
export const TIPOS = ["evento", "venda", "achado"];

export class ErroDeRegra extends Error {}

export function criarAviso({ autor, tipo, texto }) {
  const aviso = {
    autor: String(autor ?? "").trim(),
    tipo,
    texto: String(texto ?? "").trim(),
  };

  if (aviso.autor.length < 2 || aviso.autor.length > 40) {
    throw new ErroDeRegra("O nome precisa ter de 2 a 40 letras.");
  }
  if (!TIPOS.includes(tipo)) {
    throw new ErroDeRegra(`O tipo precisa ser: ${TIPOS.join(", ")}.`);
  }
  if (aviso.texto.length < 5 || aviso.texto.length > 280) {
    throw new ErroDeRegra("O aviso precisa ter de 5 a 280 letras.");
  }
  return aviso;
}
```

Sem `import` nenhum. Dá para testar em um milésimo de segundo.

## As ações

```js api/src/aplicacao/listar-avisos.js
import { ErroDeRegra, TIPOS } from "../dominio/aviso.js";

const POR_PAGINA = 20;

export function listarAvisos({ avisos }) {
  return async ({ tipo, antesDe } = {}) => {
    if (tipo !== undefined && !TIPOS.includes(tipo)) {
      throw new ErroDeRegra("Tipo desconhecido.");
    }
    if (antesDe !== undefined && !/^\d{1,15}$/.test(antesDe)) {
      throw new ErroDeRegra("Página desconhecida.");
    }

    const linhas = await avisos.pagina({ tipo, antesDe, quantos: POR_PAGINA + 1 });
    const itens = linhas.slice(0, POR_PAGINA);
    const temMais = linhas.length > POR_PAGINA;
    return { itens, proxima: temMais ? itens.at(-1).id : null };
  };
}
```

A função recebe `avisos`, um objeto com três métodos: `guardar`, `pagina` e `responde`. Ela não pergunta de onde ele veio.

Pedir **21** para mostrar 20 é o truque para saber se existe próxima página, sem contar a tabela.

## Onde tudo se encaixa

```js api/src/servidor.js
import pg from "pg";
import { listarAvisos } from "./aplicacao/listar-avisos.js";
import { publicarAviso } from "./aplicacao/publicar-aviso.js";
import { avisosNoPostgres } from "./infra/avisos-no-postgres.js";
import { criarHttp } from "./infra/http.js";
import { memoriaCurta } from "./infra/memoria-curta.js";

const banco = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
  connectionTimeoutMillis: 2000,
  query_timeout: 3000,
});
banco.on("error", (erro) => console.error("conexão perdida:", erro.message));

const avisos = avisosNoPostgres(banco);
const estado = { saindo: false };

const app = criarHttp({
  publicar: publicarAviso({ avisos }),
  listar: memoriaCurta(listarAvisos({ avisos })),
  avisos,
  estado,
  versao: process.env.VERSAO,
});

const porta = process.env.PORT ?? 3000;
const servidor = app.listen(porta, process.env.HOST ?? "0.0.0.0", (erro) => {
  if (erro) throw erro;
  console.log(`mural ${process.env.VERSAO ?? "local"} na porta ${porta}`);
});

process.on("SIGTERM", () => {
  estado.saindo = true;
  setTimeout(() => {
    servidor.close(async () => {
      await banco.end();
      process.exit(0);
    });
    servidor.closeIdleConnections();
  }, 3000);
});
```

| Detalhe | Motivo |
| --- | --- |
| `max: 5` | Duas cópias usam no máximo 10 conexões |
| `connectionTimeoutMillis` e `query_timeout` | Banco travado vira erro em segundos, e não espera eterna |
| `banco.on("error")` | Sem isso, uma conexão que cai derruba o programa |
| 3 segundos no `SIGTERM` | Tempo de o Caddy perceber e parar de mandar visitas |

## O que ganhamos com isso

Os testes trocam o Postgres por `avisos-em-memoria.js` e rodam em menos de um segundo, sem Docker. É a mesma ação, com outro fogão.

> [!nao] Criar uma camada para cada verbo
>
> Aqui são nove arquivos pequenos. Se um arquivo só repassa a chamada para o próximo, ele está sobrando.

> [!atencao] Projeto pequeno precisa disso?
>
> O domínio e as ações cabem em 53 linhas. O custo é baixo, e a troca de banco ou de framework fica em uma pasta só.
