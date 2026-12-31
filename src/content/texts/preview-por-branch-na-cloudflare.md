> [!definicao]
>
> Um **Preview** é uma cópia do seu Worker para **uma branch**. Ele tem endereço próprio, variáveis próprias e bancos próprios. Quem revisa clica no link e **usa** a novidade antes de ela ir ao ar. Em dezembro de 2026, o recurso está em **beta aberto** no Wrangler.

> [!analogia] A sala de ensaio de cada banda
>
> O estúdio tem um palco, onde é o show, e várias salas de ensaio. Cada banda erra à vontade na sua. O cuidado é um só: a sala precisa ter **a própria caixa de som**. Se o cabo vai para o som do palco, o ensaio toca no meio do show.

```animacao
sala-de-ensaio-cloudflare
```

## Como funciona

| Você está na branch | Comando | Resultado |
| --- | --- | --- |
| `main` | `npx wrangler deploy` | Vai para o ar |
| `login-novo` | `npx wrangler preview` | Cria ou atualiza o Preview `login-novo` |

Cada Preview tem dois endereços:

| | Forma | Use para |
| --- | --- | --- |
| **Preview URL** | `login-novo-loja.suaconta.workers.dev` | Mandar ao time: mostra sempre a última versão |
| **Deployment URL** | `numero-loja.suaconta.workers.dev` | Guardar uma versão exata, que nunca muda |

Com o repositório ligado ao [Workers Builds](/conceitos/deploy-pelo-git-na-cloudflare), ninguém digita o comando. Cada push numa branch atualiza o Preview, e o endereço aparece **como comentário no pull request**.

## O que o Preview não herda

As configurações de produção ficam no alto do arquivo. As do Preview ficam num bloco **`previews`**:

```json wrangler.jsonc
{
  "name": "loja",
  "main": "index.js",
  "compatibility_date": "2026-12-01",
  "vars": { "AMBIENTE": "producao", "PAGAMENTO": "https://pagamentos.exemplo.com.br" },
  "d1_databases": [
    { "binding": "BANCO", "database_name": "loja", "database_id": "ID-DO-BANCO-DE-VERDADE" }
  ],
  "kv_namespaces": [
    { "binding": "SESSOES", "id": "ID-DO-KV-DE-VERDADE" }
  ],
  "previews": {
    "vars": { "AMBIENTE": "preview" },
    "d1_databases": [
      { "binding": "BANCO", "database_name": "loja", "database_id": "ID-DO-BANCO-DE-VERDADE" }
    ]
  }
}
```

Esse arquivo tem **três problemas**, e nenhum dá erro ao publicar o teste. O programa abaixo compara os dois blocos:

```js conferir-preview.mjs
import { readFileSync } from "node:fs";

const cfg = JSON.parse(readFileSync("wrangler.jsonc", "utf8"));
const teste = cfg.previews;
if (!teste) { console.log("falta o bloco previews"); process.exit(1); }

const problemas = [];
for (const nome of Object.keys(cfg.vars ?? {}))
  if (!(nome in (teste.vars ?? {}))) problemas.push(`${nome}: variável não existe no preview`);

const listas = { d1_databases: "database_id", kv_namespaces: "id", r2_buckets: "bucket_name" };
for (const [lista, campo] of Object.entries(listas))
  for (const real of cfg[lista] ?? []) {
    const outro = (teste[lista] ?? []).find((b) => b.binding === real.binding);
    if (!outro) problemas.push(`${real.binding}: não existe no preview`);
    else if (outro[campo] === real[campo]) problemas.push(`${real.binding}: usa os DADOS DE PRODUÇÃO`);
  }

console.log(problemas.length ? problemas.join("\n") : "preview separado da produção");
process.exitCode = problemas.length ? 1 : 0;
```

```text node conferir-preview.mjs
PAGAMENTO: variável não existe no preview
BANCO: usa os DADOS DE PRODUÇÃO
SESSOES: não existe no preview
```

A linha dos dados de produção é a mais séria. Um teste de "limpar pedidos" naquela branch **apagaria os pedidos da loja**. Depois de criar um banco e um KV só para testes:

```text o mesmo programa, depois do conserto
preview separado da produção
```

Ponha essa conferência no seu teste automático, e ninguém precisa lembrar dela.

## O que vai e o que não vai para o Preview

| Item | No Preview |
| --- | --- |
| Arquivos do site | Os da branch, sem configurar nada |
| `vars`, KV, D1, R2 | Só o que estiver em `previews` |
| [Durable Objects](/conceitos/durable-objects) | Um armazenamento novo e vazio, sozinho |
| [Tarefas com horário](/conceitos/cron-em-workers) | Não disparam |
| Consumo de [filas](/conceitos/cloudflare-queues) | Não acontece no Preview |
| Rotas do domínio | Continuam na produção |

Não precisa de nada separado? Escreva `"previews": {}`. O bloco é obrigatório, mesmo vazio.

## Segredos

Segredo não vai em arquivo. Há um lugar comum, copiado para todo Preview novo:

```bash
npx wrangler preview base-config secret put CHAVE_DE_TESTE
```

Use uma chave **de testes** do serviço de pagamento. Nunca a de produção.

## Fechar a porta

O endereço é **público**. Quem tem o link entra, e o link vai parar em conversas. O `workers.dev` pede aos buscadores que não listem a página, mas isso não impede ninguém de abrir.

Para exigir login, use o [Cloudflare Access](/conceitos/cloudflare-access). Ele protege todos os Previews da conta ou só os de um Worker.

## Preview, Version URL ou ambiente

| | Dados | Serve para |
| --- | --- | --- |
| **Preview** | Os que você separou | Testar uma branch |
| **Version URL** | Os de **produção** | Olhar uma versão pronta, minutos antes de publicar |
| [**Ambiente**](/conceitos/ambientes-em-workers) | Os do ambiente | Uma homologação que existe sempre |

## Limites de dezembro de 2026

| | Grátis | Pago |
| --- | --- | --- |
| Previews por Worker | 100 | 500 |
| Publicações guardadas em cada um | 100 | 100 |

Ao passar do limite, o Preview parado há mais tempo é apagado sozinho.

> [!nao] Projeto que já usava o jeito antigo
>
> Workers ligados ao Git antes dos Previews usam o modelo anterior, com as configurações **de produção**. No painel, há um botão para trocar. A troca **não tem volta**: prepare o bloco `previews` antes.

> [!atencao] Banco igual, estrago igual
>
> Se duas linhas têm o mesmo `database_id`, são **o mesmo banco**, não importa o nome da branch. Vale também para mudança de estrutura: uma migração testada no Preview altera a tabela de todo mundo.
