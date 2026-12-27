> [!definicao]
>
> Na **borda** (edge), o seu servidor não fica em um lugar só. O código é copiado para centros de dados pelo mundo, e cada pessoa é atendida **pelo mais próximo**.

> [!analogia] Os carrinhos de praia
>
> Um restaurante só, no centro, obriga todos a atravessar a cidade. Vários **carrinhos espalhados** atendem na hora. Mas carrinho não tem despensa: o cardápio é menor, nada fica guardado de um dia para o outro, e se cada pedido precisar ligar para o centro, a pressa se perde.

```animacao
carrinhos-de-praia-nuxtjs
```

## Quatro formas de hospedar

| Forma | Como funciona | Combina com |
|---|---|---|
| Servidor Node | um programa sempre ligado | WebSocket, tarefas longas, banco local |
| Função (serverless) | liga quando chega pedido, em uma região | site com tráfego irregular |
| Borda | função leve em muitas regiões | página pública com cache |
| Só arquivos | nada roda | [site gerado no build](/conceitos/geracao-estatica-no-nuxt) |

## Vercel e Netlify

Conecte o repositório no site do serviço. Ele roda `nuxt build`, o Nitro percebe o ambiente e monta no formato certo. Depois disso:

1. Cadastre as variáveis `NUXT_…` no painel, uma lista para teste e outra para produção.
2. Cada envio ao Git cria um endereço de teste.
3. A regra `isr` do [routeRules](/conceitos/swr-e-isr-no-nuxt) passa a usar o cache do próprio serviço.

## Cloudflare Workers

Aqui o build costuma ser feito por você, então o destino vai na configuração:

```ts nuxt.config.ts
export default defineNuxtConfig({
  nitro: {
    preset: 'cloudflare_module',
    cloudflare: {
      deployConfig: true,
      nodeCompat: true,
    },
  },
})
```

- `deployConfig` faz o Nitro escrever o arquivo que a ferramenta deles, o Wrangler, lê.
- `nodeCompat` liga a imitação de parte das funções do Node.

```bash
npx nuxt build
npx wrangler dev
npx wrangler deploy
```

O segundo comando testa na sua máquina, no mesmo motor de lá. Teste sempre: um pacote que funciona no Node pode falhar ali.

## O que muda na borda

| No servidor Node você… | Na borda… |
|---|---|
| grava arquivo no disco | não há disco: use um [storage](/conceitos/storage-no-nitro) externo |
| guarda algo em uma variável | some a qualquer momento, e cada região tem a sua |
| usa qualquer pacote do npm | só os que não dependem de partes do Node |
| deixa uma tarefa rodando | há limite de tempo por pedido |
| lê `process.env` no topo do arquivo | a variável pode ainda não existir |

O último caso pega muita gente. Leia a configuração **dentro** da rota:

```ts nuxt.config.ts
export default defineNuxtConfig({
  runtimeConfig: { avisoDoDia: '' },
})
```

```ts server/api/aviso.get.ts
import { defineHandler, useRuntimeConfig } from 'nuxt/server'

export default defineHandler(() => {
  const { avisoDoDia } = useRuntimeConfig()
  return { aviso: avisoDoDia || 'Sem avisos hoje' }
})
```

```bash
curl -s http://localhost:3000/api/aviso
```

```text Resposta
{"aviso":"Sem avisos hoje"}
```

## O banco também precisa estar perto

Uma página que faz três consultas a um banco do outro lado do oceano paga a viagem três vezes. Rodar perto da pessoa e longe do banco pode ser **mais lento** do que rodar tudo no mesmo lugar.

```ramos
A página precisa do banco a cada visita?
Não: borda com cache, ou só arquivos
Sim, e o banco fica em uma região: função ou servidor na mesma região
Sim, e o banco é distribuído: borda
```

## Qual escolher

- **Blog, portfólio, documentação**: só arquivos.
- **Primeiro sistema com login e banco**: servidor Node ou função na região do banco.
- **Site público com muita visita de vários países**: borda com cache.
- **Chat ou tempo real**: servidor Node, ou o serviço de tempo real da plataforma.

> [!nao] Dá para mudar depois
>
> O código das páginas não muda. O que prende você ao serviço é o que o código usa dele: disco, banco e filas. Use as camadas do Nitro, e a troca fica pequena.

> [!sim] Preço
>
> Funções cobram por uso. Uma rota sem cache que alguém chama milhões de vezes vira conta. Ponha limite de gasto e aviso no painel antes de divulgar o site.
