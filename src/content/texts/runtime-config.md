> [!definicao]
>
> Alguns valores mudam de um lugar para outro: a senha do banco, o endereço da API. O **`runtimeConfig`** guarda esses valores e os troca pelas [variáveis de ambiente](/conceitos/variaveis-de-ambiente) **quando o servidor liga**, sem refazer o build.

> [!analogia] O envelope do gerente
>
> Toda filial da pousada recebe a mesma apostila. Junto vai um **envelope lacrado**, diferente em cada cidade, com a senha do cofre e o telefone do banco. A apostila é o código, o envelope é o ambiente. E o telefone da recepção, que é público, está pintado na parede.

```animacao
envelope-do-gerente-nuxtjs
```

## Declarar

```ts nuxt.config.ts
export default defineNuxtConfig({
  runtimeConfig: {
    // só o servidor enxerga
    climaToken: '',
    // o navegador também enxerga
    public: {
      telefone: '(24) 0000-0000',
    },
  },
})
```

## Preencher

O nome da variável é `NUXT_` mais o caminho, em maiúsculas:

| No nuxt.config | Variável |
|---|---|
| `climaToken` | `NUXT_CLIMA_TOKEN` |
| `banco.senha` | `NUXT_BANCO_SENHA` |
| `public.telefone` | `NUXT_PUBLIC_TELEFONE` |

No seu computador, elas ficam no arquivo `.env`, na raiz do projeto:

```ini .env
NUXT_CLIMA_TOKEN=abc-secreto
NUXT_PUBLIC_TELEFONE=(24) 3333-1234
```

> [!nao] O .env não vai para o Git
>
> Ele tem senhas. Ponha no `.gitignore` e guarde um `.env.example` com os nomes e sem os valores.

## Ler

```vue app/pages/index.vue
<script setup lang="ts">
const config = useRuntimeConfig()
</script>

<template>
  <p>Ligue: {{ config.public.telefone }}</p>
</template>
```

```ts server/api/clima.get.ts
import { defineHandler, useRuntimeConfig } from 'nuxt/server'

export default defineHandler(() => {
  const { climaToken } = useRuntimeConfig()
  return { temToken: climaToken.length > 0 }
})
```

```bash
curl -s http://localhost:3000/ | grep -o '<p>[^<]*</p>'
curl -s -w '\n' http://localhost:3000/api/clima
curl -s http://localhost:3000/ | grep -c 'abc-secreto'
```

```text Resposta
<p>Ligue: (24) 3333-1234</p>
{"temToken":true}
0
```

O segredo funcionou na API e não apareceu no HTML. No navegador, `config.climaToken` é `undefined`.

## Em produção

O arquivo `.env` é lido por `nuxt dev` e `nuxt build`. **O servidor pronto não lê.** Passe as variáveis no momento de ligar:

```bash
NUXT_CLIMA_TOKEN=abc-secreto node .output/server/index.mjs
```

O Node também sabe ler um arquivo: `node --env-file=.env .output/server/index.mjs`. Em hospedagens, há uma tela para isso no painel.

## O erro do process.env

```ts Funciona no seu computador e falha no servidor
runtimeConfig: {
  climaToken: process.env.MEU_TOKEN,
}
```

Essa linha roda **no build**. O valor daquele momento é gravado dentro dos arquivos, e trocar `MEU_TOKEN` depois não muda nada. Além disso, o segredo fica escrito no `.output`. Deixe `''` e use o nome `NUXT_CLIMA_TOKEN`.

## Tipos que enganam

O Nuxt 4 tenta adivinhar o tipo: `NUXT_CODIGO=0123` pode virar número. Para garantir um texto, ponha aspas duas vezes: `NUXT_CODIGO='"0123"'`. No Nuxt 5, vale o tipo do valor padrão, e isso deixa de ser preciso.

## Qual configuração usar

```ramos
O valor muda entre ambientes?
- Sim, e é segredo -> runtimeConfig
- Sim, e a página usa -> runtimeConfig.public
- Não, é do visual -> app.config
- Não, é do próprio Nuxt -> nuxt.config
```

> [!atencao] O segredo do Nuxt
>
> `NUXT_APP_SECRET` é uma variável reservada, com pelo menos 32 caracteres. O Nuxt a usa para selar as [sessões](/conceitos/sessoes-no-nuxt). Gere com `openssl rand -base64 32`.
