> [!definicao]
>
> O arquivo **`app/app.config.ts`** guarda as escolhas do site que **não são segredo e não mudam por ambiente**: o nome, a cor principal, os links do rodapé. Qualquer componente lê com `useAppConfig()`.

> [!analogia] A placa e o uniforme
>
> O nome na fachada, a cor das toalhas e o uniforme são iguais em todo lugar e **todo mundo vê**. Ficam em um manual da marca. Mudou a cor? Muda-se o manual, e não cada toalha. A senha do cofre nunca esteve ali.

```animacao
manual-da-marca-nuxtjs
```

## Escrever e usar

```ts app/app.config.ts
export default defineAppConfig({
  pousada: {
    nome: 'Vento Sul',
    cor: '#0f766e',
    menu: [
      { texto: 'Quartos', para: '/quartos' },
      { texto: 'Contato', para: '/contato' },
    ],
  },
})
```

```vue app/app.vue
<script setup lang="ts">
const { pousada } = useAppConfig()
</script>

<template>
  <header :style="{ color: pousada.cor }">
    <strong>{{ pousada.nome }}</strong>
    <a v-for="i in pousada.menu" :key="i.para" :href="i.para">{{ i.texto }}</a>
  </header>
</template>
```

```bash
curl -s http://localhost:3000/ | grep -o '<strong>[^<]*</strong>'
```

```text Resposta
<strong>Vento Sul</strong>
```

O editor completa os nomes, porque o Nuxt lê os tipos do arquivo. Em desenvolvimento, salvar o `app.config.ts` muda a tela sem recarregar.

## Três configurações, três papéis

| | `nuxt.config` | `runtimeConfig` | `app.config` |
|---|---|---|---|
| Para quem | O Nuxt | O seu código | O seu código |
| Lido quando | No build | Ao ligar o servidor | No build |
| Variável de ambiente | Não | Sim | Não |
| Aceita segredo | Não | Sim, fora de `public` | Não |
| Exemplo | Módulos, regras de rota | Token, endereço da API | Nome, cor, menu |

## Mudar enquanto o site roda

O valor é [reativo](/conceitos/reatividade-no-vue). `updateAppConfig` troca uma parte, e a tela acompanha:

```vue app/components/TrocarCor.vue
<template>
  <button @click="updateAppConfig({ pousada: { cor: '#b45309' } })">Tom de outono</button>
</template>
```

A troca vale para aquela aba e se perde ao recarregar. Para lembrar a escolha, use um [cookie](/conceitos/usecookie).

## Quando compensa

> [!sim] Compensa
>
> Você faz sites parecidos para clientes diferentes. Com uma [layer](/conceitos/layers-do-nuxt), cada cliente troca só o seu `app.config`.

> [!atencao] Talvez não precise
>
> Em um site só, com três valores, um arquivo comum em `shared/utils` faz o mesmo serviço.

> [!nao] Uma regra
>
> Se você pensou "só não posso deixar isso vazar", o lugar é o [runtimeConfig](/conceitos/runtime-config).
