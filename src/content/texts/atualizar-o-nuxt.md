> [!definicao]
>
> **Atualizar** é trocar a versão do Nuxt e dos pacotes que andam com ele. Feito com frequência, é trabalho de minutos. Deixado para anos depois, vira uma reforma.

> [!analogia] A revisão do carro
>
> Trocar o óleo no prazo é rápido e barato. Pular dez revisões faz o carro parar na estrada, e aí ninguém sabe qual peça causou o quê. **Pequeno e frequente** ganha de grande e raro.

```animacao
revisao-do-carro-nuxtjs
```

## Uma atualização comum

1. Comece com tudo salvo no Git e os testes passando.
2. Leia as notas da versão.
3. Atualize:

```bash
npx nuxt upgrade
```

4. Confira:

```bash
npx nuxt typecheck
npx nuxt build
npx nuxt preview
```

O `nuxt upgrade` muda o `package.json`, reinstala os pacotes e limpa o cache do build. Se aparecer um erro estranho de pacote repetido, a opção `--force` refaz a instalação do zero.

| Número | Exemplo | Espere |
|---|---|---|
| Correção | 4.7.0 para 4.7.1 | só conserto |
| Menor | 4.6 para 4.7 | recurso novo, aviso de algo que vai sair |
| Maior | 4 para 5 | mudanças que pedem ajuste seu |

> [!nao] Avisos são lembretes
>
> Quando o terminal diz que algo está obsoleto (deprecated), ainda funciona. Resolver agora é uma linha; na versão maior, é um erro.

## Os módulos também

Um [módulo](/conceitos/modulos-do-nuxt) feito para uma versão pode falhar em outra. Atualize um por vez, com o build no meio. Quando algo quebra, você sabe quem foi:

```bash
npm outdated
npm install @nuxt/image@latest
npx nuxt build
```

## A data de compatibilidade

```ts nuxt.config.ts
export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
})
```

Serviços de hospedagem mudam com o tempo. Essa data diz: "monte como se montava **neste dia**". Assim, um build de amanhã não muda sozinho. Avance a data de propósito, de vez em quando, e teste.

## Experimentar a próxima versão

O Nuxt 5 está em fase de testes. Dá para ligar já boa parte do comportamento dele, sem trocar de versão:

```ts nuxt.config.ts
export default defineNuxtConfig({
  future: { compatibilityVersion: 5 },
})
```

```vue app/pages/sobre.vue
<template>
  <h1>Sobre a pousada</h1>
</template>
```

```bash
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/sobre
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/Sobre
```

```text Resposta
200
404
```

No Nuxt 4, os dois endereços abrem a mesma página. Com a opção ligada, maiúscula e minúscula passam a ser diferentes. Outras mudanças que ela antecipa:

| Mudança | O que fazer |
|---|---|
| Servidor sem auto-imports | importe de `nuxt/server` e de `nitropack/runtime` |
| API de opções do Vue desligada | use `<script setup>` |
| `navigateTo` encerra o middleware | nada, se você já usa `return navigateTo(…)` |
| `useServerSeoMeta` e parecidos saem do auto-import | use `useSeoMeta` |
| Links conferidos pelos tipos | corrija os endereços que não existem |

Ligue em um ramo separado do Git, conserte o que quebrar e desligue. O código arrumado costuma funcionar nas duas versões.

## O servidor da próxima versão

O Nuxt 4 usa o Nitro 2. O Nuxt 5 usa o **Nitro 3**. Desde o Nuxt 4.7 é possível testar o novo motor instalando um pacote:

```bash
npm install nitro
```

Se o `package.json` tem `nitro`, o Nuxt usa a versão 3. Para voltar, remova o pacote. O que mais muda para quem escreve rotas:

- Importar de `nuxt/server` funciona nas **duas** versões. É por isso que esta trilha escreve assim.
- Em `routeRules`, um `*` sozinho passa a valer por vários trechos do endereço. Para um só, use `/blog/:slug`.
- As variáveis de ambiente são convertidas para o tipo do valor padrão, e o servidor nem liga se a conversão falhar.
- O pacote que você usa no servidor precisa estar no seu `package.json`.

> [!sim] Não em produção
>
> Teste o Nuxt 5 e o Nitro 3 em um ramo à parte. Para o site no ar, fique na versão estável.

> [!atencao] Um lembrete no calendário
>
> Uma hora por mês para atualizar evita a semana inteira de reforma. Robôs como o Dependabot abrem o pedido de mudança sozinhos, e os seus testes dizem se pode entrar.
