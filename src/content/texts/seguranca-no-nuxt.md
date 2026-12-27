> [!definicao]
>
> Segurança não é um recurso que se liga no fim. É um conjunto de **hábitos**. Boa parte o Vue e o Nuxt já fazem. Este artigo reúne o que depende de você.

> [!analogia] A casa na praia
>
> Uma casa segura tem várias coisas pequenas: tranca na porta, luz na entrada, cachorro, **chave que não fica embaixo do tapete**. Nenhuma sozinha resolve. E a mais cara das fechaduras não ajuda quem deixa a janela aberta.

```animacao
casa-na-praia-nuxtjs
```

## Os cinco descuidos mais comuns

| Descuido | O que fazer |
|---|---|
| Chave de API em `public` ou no componente | [`runtimeConfig`](/conceitos/runtime-config) privado e uma rota intermediária |
| Rota de API sem conferir a sessão | [`requireUserSession`](/conceitos/proteger-rotas-no-nuxt) em cada uma |
| Confiar no que o formulário manda | [Validar no servidor](/conceitos/validacao-no-nuxt) |
| `v-html` com texto de usuário | Não usar, ou limpar antes |
| Devolver o objeto inteiro do banco | Escolher os campos |

## Texto de usuário

```vue app/pages/index.vue
<script setup lang="ts">
const comentario = '<img src=x onerror="alert(1)">'
</script>

<template>
  <p>{{ comentario }}</p>
</template>
```

```bash
curl -s http://localhost:3000/ | grep -c '<img src=x'
```

```text Resposta
0
```

As chaves duplas transformaram o sinal de menor em texto. Com `v-html`, a imagem existiria, e o script rodaria para **todo visitante**. O assunto está em [segurança no Vue](/conceitos/seguranca-no-vue).

## Cabeçalhos com o nuxt-security

O navegador tem proteções que só funcionam se o site pedir, por cabeçalhos. O módulo pede:

```bash
npm install nuxt-security
```

```ts nuxt.config.ts
export default defineNuxtConfig({
  modules: ['nuxt-security'],
})
```

```bash
curl -s -o /dev/null -D - http://localhost:3000/ | grep -ioE '^(content-security-policy|x-content-type-options|x-frame-options|strict-transport-security|referrer-policy)' | sort
```

```text Resposta
content-security-policy
referrer-policy
strict-transport-security
x-content-type-options
x-frame-options
```

| Cabeçalho | O que faz |
|---|---|
| `content-security-policy` (CSP) | Diz de onde scripts e imagens podem vir |
| `strict-transport-security` | Obriga HTTPS nas próximas visitas |
| `x-frame-options` | Impede que outro site mostre o seu em uma moldura |
| `x-content-type-options` | Impede o navegador de adivinhar o tipo do arquivo |

> [!nao] A CSP bloqueia coisas suas
>
> Depois de ligar, uma foto de outro endereço pode sumir. O console do navegador diz o que foi barrado. Libere **só** aquele endereço:

```ts nuxt.config.ts
export default defineNuxtConfig({
  security: {
    headers: {
      contentSecurityPolicy: {
        'img-src': ["'self'", 'data:', 'https://fotos.exemplo.com'],
      },
    },
  },
})
```

## Limite de pedidos

O módulo já limita a 150 pedidos a cada 5 minutos por endereço. No login, aperte mais:

```ts nuxt.config.ts
export default defineNuxtConfig({
  routeRules: {
    '/api/entrar': {
      security: { rateLimiter: { tokensPerInterval: 5, interval: 60_000 } },
    },
  },
})
```

```ts server/api/entrar.post.ts
import { defineHandler } from 'nuxt/server'

export default defineHandler(() => ({ ok: true }))
```

```bash
for i in 1 2 3 4 5 6 7 8; do curl -s -o /dev/null -w '%{http_code} ' -X POST http://localhost:3000/api/entrar; done
```

```text Resposta
200 200 200 200 200 200 429 429
```

O sétimo pedido recebeu 429, "pedidos demais". O primeiro só abre a contagem, e por isso passam seis, e não cinco. A contagem fica na memória de um servidor. Com vários, configure um driver compartilhado.

> [!nao] O limite é por IP
>
> O módulo lê o IP do cabeçalho `x-forwarded-for`, que qualquer cliente pode inventar. Ele só vale se o seu proxy **sobrescrever** esse cabeçalho.

## CSRF: o formulário de outro site

Um site malicioso tenta enviar um formulário para o seu, aproveitando que a pessoa está logada. O cookie `SameSite=Lax`, padrão da [sessão](/conceitos/sessoes-no-nuxt), já barra os `POST` vindos de fora. Falta a sua parte: **nunca** altere dados em uma rota `GET`, porque links e imagens fazem `GET`.

## Rotina

- `npm audit` e atualização mensal, com [cuidado](/conceitos/atualizar-o-nuxt).
- `.env` fora do Git. Se uma chave vazou, **troque a chave**: apagar do histórico não basta.
- Em produção, `sourcemap` do navegador desligado, que é o padrão.
- Registre as tentativas de login que falham, sem a senha.
