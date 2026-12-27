> [!definicao]
>
> `useState` cria uma [ref](/conceitos/ref-no-vue) **com nome**. Todo componente que pedir o mesmo nome recebe a mesma ref. E o valor calculado no servidor viaja até o navegador, então os dois lados começam iguais.

> [!analogia] O bilhete na geladeira
>
> Todos os moradores leem e escrevem no mesmo bilhete, preso com um ímã. Quem risca "leite" risca para todos. Mas o bilhete é **da casa**: a casa vizinha tem o seu. Escrever na parede do corredor do prédio seria outra história, porque qualquer vizinho leria.

```animacao
bilhete-na-geladeira-nuxtjs
```

## Um valor, vários componentes

```ts app/composables/useHospedes.ts
export const useHospedes = () => useState<number>('hospedes', () => 2)
```

```vue app/components/SeletorDeHospedes.vue
<script setup lang="ts">
const hospedes = useHospedes()
</script>

<template>
  <button @click="hospedes++">Mais um</button>
</template>
```

```vue app/pages/index.vue
<script setup lang="ts">
const hospedes = useHospedes()
</script>

<template>
  <p>Para {{ hospedes }} pessoas</p>
  <SeletorDeHospedes />
</template>
```

Clicar no botão muda o texto da página, embora sejam componentes diferentes. A função depois do nome dá o valor inicial, e só roda se ninguém criou antes.

> [!atencao] Não confunda com o React
>
> Lá, `useState` é local e devolve um par. Aqui, é compartilhado e devolve uma ref. Para um valor que só um componente usa, continue com `ref`.

## Por que não uma ref fora do setup

No Vue puro, esta é uma forma conhecida de [compartilhar estado](/conceitos/estado-compartilhado-no-vue):

```ts Perigoso no Nuxt
export const hospedes = ref(2) // fora de qualquer função
```

No navegador funciona, porque cada pessoa tem o seu. **No servidor, um processo só atende todo mundo.** A ref é criada uma vez e fica na memória. Se a Ana escolher 5 hóspedes, o próximo visitante pode receber a página com 5. Com dados pessoais, isso é um vazamento.

**A mesma ref para todos**

```fluxo
Pedido da Ana [muda para 5]
Memória do servidor [hospedes = 5]
Pedido do Beto [recebe 5]
```

O `useState` guarda o valor dentro **do pedido**. Cada visitante tem o seu, e ele some quando a resposta sai.

> [!nao] O valor inicial também conta
>
> Devolva um objeto novo a cada chamada: `() => ({ tema: 'claro' })`. Uma constante declarada fora, `() => PADRAO`, é a mesma para todos os pedidos.

## O que pode ir dentro

O valor é gravado no [payload](/conceitos/payload-do-nuxt), então precisa caber num texto. Números, textos, listas, objetos, `Date`, `Map` e `Set` vão bem. Funções e classes suas dão erro.

## Preencher uma vez, no começo

```vue app/app.vue
<script setup lang="ts">
const aviso = useState<string>('aviso', () => '')

await callOnce(async () => {
  aviso.value = 'Piscina fechada na terça'
})
</script>

<template>
  <p v-if="aviso">{{ aviso }}</p>
  <NuxtPage />
</template>
```

O `callOnce` roda no servidor, e o navegador não repete. Aqui o texto é fixo, mas poderia vir de um `$fetch`.

## Limpar

`clearNuxtState('hospedes')` devolve o valor ao inicial. É útil ao sair da conta.

## Qual escolher

| Preciso de | Use |
|---|---|
| Um valor que só este componente usa | `ref` |
| Um valor que vários componentes usam | `useState` |
| Vários valores com regras e ações | [Pinia](/conceitos/pinia-no-nuxt) |
| Lembrar depois de fechar o navegador | [useCookie](/conceitos/usecookie) |
| Dados que vêm de uma API | [useFetch com chave](/conceitos/chaves-de-dados-no-nuxt) |
| Um filtro que a pessoa possa compartilhar | A [URL](/conceitos/filtros-na-url-com-vue) |
