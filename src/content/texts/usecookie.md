> [!definicao]
>
> Um **cookie** é um texto pequeno que o navegador guarda e manda junto com cada pedido ao site. `useCookie` o transforma em uma ref: leia com `.value`, escreva com `.value`, e o Nuxt cuida do resto nos dois lados.

> [!analogia] A comanda do café
>
> Você chega, e a atendente olha a comanda que está na sua mão: "com açúcar, mesa da janela". Ela **já prepara certo**, sem perguntar. O `localStorage` seria um caderno guardado na sua casa: a informação existe, mas a atendente só a descobre depois de servir o café errado.

```animacao
comanda-do-cafe-nuxtjs
```

## Guardar uma preferência

```vue app/pages/index.vue
<script setup lang="ts">
const moeda = useCookie<'BRL' | 'USD'>('moeda', {
  default: () => 'BRL',
  maxAge: 60 * 60 * 24 * 365, // um ano, em segundos
  sameSite: 'lax',
})
</script>

<template>
  <p>Preços em {{ moeda }}</p>
  <button @click="moeda = 'USD'">Ver em dólar</button>
</template>
```

Sem cookie, vale o padrão. Com cookie, o servidor já responde certo:

```bash
curl -s http://localhost:3000/ | grep -o '<p>[^<]*</p>'
curl -s --cookie 'moeda=USD' http://localhost:3000/ | grep -o '<p>[^<]*</p>'
```

```text Resposta
<p>Preços em BRL</p>
<p>Preços em USD</p>
```

## Por que não localStorage

O `localStorage` só existe no navegador. O servidor monta a página sem saber a escolha, manda "BRL", e o navegador troca para "USD" meio segundo depois. A pessoa vê a **tela piscar**, e o Vue pode reclamar de [hidratação](/conceitos/hidratacao-no-nuxt).

| | Cookie | localStorage |
|---|---|---|
| O servidor lê | Sim | Não |
| Tamanho | Cerca de 4 KB | Alguns MB |
| Vai em cada pedido | Sim, por isso guarde pouco | Não |
| Bom para | Idioma, tema, moeda | Rascunhos, listas grandes |

## Opções

| Opção | O que faz |
|---|---|
| `maxAge` | Quantos segundos dura. Sem ela, some ao fechar o navegador |
| `sameSite` | `'lax'` não envia o cookie em formulários de outros sites |
| `secure` | Só trafega por HTTPS |
| `httpOnly` | O JavaScript do navegador não enxerga |
| `default` | Valor quando o cookie não existe |
| `readonly` | Só lê |

> [!nao] httpOnly some no navegador
>
> Com essa opção, `useCookie` só funciona no servidor. No navegador, o valor chega vazio, e é essa a intenção.

## Guardar objetos

O valor vira JSON sozinho. Dá para guardar um objeto pequeno:

```vue app/pages/filtros.vue
<script setup lang="ts">
const filtros = useCookie('filtros', {
  default: () => ({ max: 500, cafe: true }),
})
</script>

<template>
  <label><input v-model="filtros.cafe" type="checkbox"> Com café da manhã</label>
  <p>Até R$ {{ filtros.max }}</p>
</template>
```

O Nuxt observa por dentro, e marcar a caixa grava o cookie. Ele também cuida de caracteres especiais.

## Apagar

Atribua `null`: `moeda.value = null`. O cookie é removido.

## Cuidados

> [!nao] O visitante pode editar
>
> Cookie comum é texto na máquina da pessoa. Nunca confie em algo como `admin=true`. Para login, use uma [sessão selada](/conceitos/sessoes-no-nuxt).

> [!nao] Páginas em cache
>
> Uma página [prerenderizada ou em cache](/conceitos/route-rules) é igual para todos. O servidor não lê o cookie de cada um, e o valor só aparece no navegador.

> [!atencao] Avise o visitante
>
> Cookies de publicidade e medição pedem consentimento pela LGPD. Os necessários ao funcionamento, como idioma, costumam só precisar constar na política de privacidade.
