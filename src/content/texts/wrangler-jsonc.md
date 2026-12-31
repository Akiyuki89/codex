> [!definicao]
>
> O **`wrangler.jsonc`** é a **ficha do Worker**: o nome dele, o arquivo de entrada e tudo o que ele pode usar, como bancos e variáveis. O Wrangler lê esse arquivo para rodar e para publicar. `jsonc` é o JSON que aceita comentários.

> [!analogia] A ficha da colônia de férias
>
> A mãe preenche uma folha antes do ônibus sair: nome da criança, alergia, **quem pode buscar** e o que ela trouxe na mala. O monitor não adivinha nada. O que não está na folha, para a colônia, não existe.

```animacao
ficha-da-colonia-cloudflare
```

## O mínimo e o comum

```json wrangler.jsonc
{
  "$schema": "./node_modules/wrangler/config-schema.json",
  "name": "papelaria",
  "main": "index.js",
  "compatibility_date": "2026-12-01",

  "vars": { "MOEDA": "BRL", "FRETE_GRATIS_A_PARTIR": 150 },
  "kv_namespaces": [{ "binding": "AVISOS" }],
  "triggers": { "crons": ["0 9 * * *"] },
  "observability": { "enabled": true }
}
```

```js index.js
export default {
  async fetch(request, env) {
    return Response.json({ moeda: env.MOEDA, freteGratis: env.FRETE_GRATIS_A_PARTIR });
  },
  async scheduled() {},
};
```

| Campo | Diz |
| --- | --- |
| `$schema` | Faz o editor sugerir campos e apontar erros |
| `name` | O nome do Worker, em minúsculas e com hífen |
| `main` | O arquivo de entrada |
| `compatibility_date` | A data em que o comportamento foi congelado |
| `vars` | [Variáveis](/conceitos/variaveis-e-segredos-em-workers) que não são secretas |
| `kv_namespaces`, `d1_databases`... | Os [bindings](/conceitos/bindings-dos-workers) |
| `triggers` | [Horários](/conceitos/cron-em-workers) |
| `routes` | [Endereços](/conceitos/dominios-e-rotas-de-workers) |
| `observability` | Guardar os registros |

## O que o Wrangler entendeu

O ensaio de publicação lê o arquivo e conta o que o Worker vai receber:

```text ensaio, sem enviar nada
Total Upload: 0.25 KiB / gzip: 0.20 KiB
Your Worker has access to the following bindings:
Binding                                Resource
env.AVISOS                             KV Namespace
env.MOEDA ("BRL")                      Environment Variable
env.FRETE_GRATIS_A_PARTIR (150)        Environment Variable

--dry-run: exiting now.
```

Agora com dois erros comuns de propósito, um nome de campo trocado e um espaço no nome:

```json errado.jsonc
{
  "name": "Minha Papelaria",
  "main": "index.js",
  "compatibility_date": "2026-12-01",
  "kv_namespace": [{ "binding": "AVISOS" }]
}
```

```text o Wrangler reclama
▲ [WARNING] Processing errado.jsonc configuration:

    - Unexpected fields found in top-level field: "kv_namespace"

✘ [ERROR] Processing errado.jsonc configuration:

    - Expected "name" to be of type string, alphanumeric and lowercase with dashes only but got "Minha Papelaria".
```

O primeiro é só um **aviso**, e esse é o perigo. Com `kv_namespace` sem o **s**, o Worker seria publicado **sem o KV**, e o erro apareceria para o cliente. Leia os avisos.

## A data de compatibilidade

A Cloudflare corrige e muda o motor o tempo todo. Para não quebrar o que já funciona, cada mudança só vale para quem **pediu uma data igual ou mais nova**.

**Como usar a data**

```fluxo
Projeto novo: ponha a data de hoje
A Cloudflare muda o motor amanhã: o seu Worker não muda
Uma vez por semestre, atualize a data
Rode os testes
Deu certo, publique
```

Pela documentação, as datas antigas são aceitas **para sempre**. Mesmo assim vale atualizar. As ferramentas novas pedem data nova. Um exemplo: a partir de `2026-08-04`, a [compatibilidade com Node.js](/conceitos/nodejs-em-workers) já vem ligada.

## JSONC, TOML ou TypeScript?

| Formato | Situação em dezembro de 2026 |
| --- | --- |
| `wrangler.jsonc` | O padrão dos projetos criados pelo Wrangler |
| `wrangler.toml` | O formato antigo; continua funcionando |
| `cloudflare.config.ts` | O do comando novo, o `cf`, com tipos e cálculo |

A mesma ficha em `cloudflare.config.ts` fica assim, pela documentação:

```ts cloudflare.config.ts
import { defineConfig } from "cf/config";
import * as entrypoint from "./index.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "papelaria",
    entrypoint,
    compatibilityDate: "2026-12-01",
  },
});
```

```ramos
Onde eu mudo esta configuração?
No arquivo ou no painel?
O projeto tem arquivo -> sempre no arquivo
Mudei no painel por emergência -> copie para o arquivo no mesmo dia
É um segredo -> nem um nem outro: wrangler secret put
```

> [!nao] O arquivo manda
>
> O próximo `wrangler deploy` usa o que está no arquivo e pode **desfazer** o que alguém mudou no painel. O painel até avisa. Escolha um lugar para mandar e conte para a equipe.

> [!atencao] Este arquivo vai para o Git
>
> Ele é lido por toda a equipe e fica no histórico para sempre. O `account_id` e os números dos bancos podem ficar. Senhas, chaves e tokens **nunca**.
