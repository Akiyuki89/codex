> [!definicao]
>
> Quatro ajudantes acompanham quem escreve Vue: a **extensão do editor**, o **DevTools** no navegador, o **vue-tsc**, que confere os tipos, e o **ESLint**, que aponta enganos.

> [!analogia] O painel do carro
>
> Você dirige sem painel, mas descobre tarde que acabou a gasolina. O **DevTools** é o painel: mostra o que acontece lá dentro. O **editor** é o sensor de ré, que apita **antes** da batida. O **linter** é o instrutor ao lado, que comenta os vícios.

```animacao
painel-do-carro-vuejs
```

## No editor

No VS Code, instale a extensão **Vue (Official)**. Ela dá cor ao arquivo `.vue`, completa nomes e sublinha erros também dentro do template. Um projeto novo já a sugere na primeira abertura.

> [!nao] Extensões antigas
>
> O **Vetur** é da época do Vue 2. Se ele estiver instalado, desligue-o: os dois juntos brigam. E **Volar** é o nome antigo da extensão atual.

## No navegador

Projetos do create-vue já trazem o **Vue DevTools** ligado durante o desenvolvimento. O próprio `npm run dev` conta onde ele está:

```text
  ➜  Vue DevTools: Open http://localhost:5173/__devtools__/ as a separate window
  ➜  Vue DevTools: Press Alt(⌥)+Shift(⇧)+D in App to toggle the Vue DevTools
```

O que olhar nele:

| Aba | Mostra |
| --- | --- |
| *Components* | A árvore de componentes, com props e dados. Você pode **editar** um valor e ver a tela mudar |
| *Timeline* | Eventos e mudanças, em ordem |
| *Router* | As rotas do projeto, se houver [Vue Router](/conceitos/vue-router) |
| *Pinia* | As [stores](/conceitos/pinia) e seus valores |

Também há uma versão como extensão do navegador, útil para projetos sem Vite.

## No terminal: vue-tsc

O `tsc`, do TypeScript, não entende `.vue`. O **vue-tsc** entende:

```bash
npm run type-check
```

Suponha este engano, um texto onde se espera um número:

```vue PrecoErrado.vue
<script setup lang="ts">
const preco: number = '35'
</script>

<template>
  <p>{{ preco }}</p>
</template>
```

A resposta aponta o arquivo e a linha:

```text
src/PrecoErrado.vue(2,7): error TS2322: Type 'string' is not assignable to type 'number'.
```

## ESLint

O create-vue oferece o **ESLint** com o `eslint-plugin-vue`. Ele conhece as armadilhas do Vue, como um `v-for` sem [`:key`](/conceitos/v-for-e-key) ou uma prop alterada dentro do filho.

```bash
npm run lint
```

Nos projetos novos vem junto o **Oxlint**, que faz as checagens comuns primeiro e mais depressa. O mesmo comando roda os dois.

## Por onde começar a investigar

**A tela não mostra o que eu queria**

```fluxo
Veja o console do navegador: o Vue avisa muita coisa ali
Abra o DevTools e ache o componente
O dado está certo? Então o problema é o template
O dado está errado? Então o problema é a lógica
```

> [!atencao] Os avisos somem em produção
>
> Mensagens como *[Vue warn]* só existem no desenvolvimento. Na versão final elas são retiradas para o código ficar menor. Trate cada aviso enquanto ele ainda aparece.
