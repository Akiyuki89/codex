> [!definicao]
>
> **Hidratar** é o momento em que o Vue assume, no navegador, o HTML que o servidor escreveu. Ele **confere** se a sua versão bate com a que está na tela e liga os cliques. Se não bater, há um ***mismatch***, uma divergência.

> [!analogia] A troca de turno
>
> O enfermeiro da noite deixa a ficha: "leito 3, febre baixa". A enfermeira da manhã chega, **lê a ficha e olha o paciente**. Se tudo confere, ela continua dali. Se a ficha diz leito 3 e o paciente está no 5, ela para tudo e **refaz a ronda**. Hidratar é essa conferência.

```animacao
troca-de-turno-nuxtjs
```

## Provocar o erro

```vue app/pages/sorteio.vue
<script setup lang="ts">
const numero = Math.random()
</script>

<template>
  <main>
    <p>Seu número: {{ numero }}</p>
  </main>
</template>
```

O servidor sorteia um valor e o escreve no HTML. O navegador roda a mesma linha e sorteia **outro**. Em desenvolvimento, o console avisa:

```text
[Vue warn]: Hydration text content mismatch on <p>
  - rendered on server: Seu número: 0.8332864152680457
  - expected on client: Seu número: 0.18588288354305493
```

Em produção, o recado é curto: `Hydration completed but contains mismatches.` O texto pisca de um número para o outro.

## Corrigir: levar o valor junto

O [`useState`](/conceitos/usestate-no-nuxt) guarda o que o servidor calculou e o entrega ao navegador, que **não calcula de novo**:

```vue app/pages/index.vue
<script setup lang="ts">
const numero = useState('sorteio', () => Math.random())
</script>

<template>
  <main>
    <p>Seu número: {{ numero }}</p>
  </main>
</template>
```

## As causas de sempre

| Causa | Por que diverge | Saída |
| --- | --- | --- |
| `Math.random()`, `crypto.randomUUID()` | Cada lado sorteia o seu | `useState`, ou `useId()` para um `id` |
| `new Date()` | Os relógios e fusos são diferentes | `<NuxtTime>`, ou calcular no `onMounted` |
| `localStorage` | Só existe no navegador | [`useCookie`](/conceitos/usecookie) |
| `window.innerWidth` no template | Idem | Regra `@media` no CSS |
| `<p>` com `<div>` dentro | O navegador conserta o HTML antes do Vue | HTML válido |

## Datas sem susto

O componente **`<NuxtTime>`** formata a data no servidor e garante que o navegador comece com o mesmo texto:

```vue app/pages/chegada.vue
<template>
  <main>
    <NuxtTime
      datetime="2027-01-10T15:00:00Z"
      locale="pt-BR"
      time-zone="America/Sao_Paulo"
      day="numeric"
      month="long"
      hour="2-digit"
    />
  </main>
</template>
```

```bash
curl -s http://localhost:3000/chegada | grep -o '<time[^>]*>[^<]*</time>' | sed 's/ data-[a-z-]*="[^"]*"//g'
```

```html Resposta
<time datetime="2027-01-10T15:00:00.000Z">10 de janeiro às 12</time>
```

O fuso está **escrito**. Sem ele, o servidor usaria o fuso da máquina dele, que costuma ser o UTC.

## Quando a diferença é inevitável

"Bom dia" depende do relógio de quem lê. O servidor não sabe. Mostre algo neutro e complete depois:

```vue app/components/Saudacao.vue
<script setup lang="ts">
const saudacao = ref('Olá')

onMounted(() => {
  saudacao.value = new Date().getHours() < 12 ? 'Bom dia' : 'Boa tarde'
})
</script>

<template>
  <p>{{ saudacao }}</p>
</template>
```

O primeiro desenho é igual nos dois lados. A mudança vem **depois** da conferência, como qualquer atualização.

## Por que não ignorar

> [!nao] "Funciona mesmo assim"
>
> O Vue conserta textos diferentes, mas a estrutura diferente custa caro: ele joga fora aquele pedaço e desenha de novo. Num caso ruim, um botão fica sem o clique. O aviso aparece longe do defeito, e daqui a um mês ninguém lembra a causa.

> [!atencao] Só acontece comigo?
>
> Extensões do navegador, como tradutores e bloqueadores, mexem no HTML antes do Vue e causam divergências falsas. Teste numa janela anônima, sem extensões, antes de procurar o erro no código.
