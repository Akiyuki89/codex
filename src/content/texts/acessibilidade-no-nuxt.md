> [!definicao]
>
> **Acessibilidade** é fazer o site funcionar para quem usa leitor de tela, teclado ou lente de aumento. No Nuxt há um cuidado a mais: a navegação não recarrega a página, então é preciso **avisar que ela mudou**.

> [!analogia] A voz do trem
>
> Quem olha pela janela vê que chegou à estação. Quem não vê depende da voz do alto-falante: "próxima parada, Centro". O **anunciador de rota** é essa voz. Se toda estação tivesse o mesmo nome, ouvir a voz não serviria para nada.

```animacao
voz-do-trem-nuxtjs
```

As regras do HTML e do Vue continuam valendo: rótulo em campo, texto em imagem, botão que é `button`. Elas estão em [acessibilidade no Vue](/conceitos/acessibilidade-no-vue). Aqui fica o que é próprio do Nuxt.

## A voz que anuncia a página

```vue app/app.vue
<template>
  <div>
    <NuxtRouteAnnouncer />
    <NuxtAnnouncer />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>
```

O `NuxtRouteAnnouncer` não aparece na tela. Ele guarda um texto escondido que o leitor lê quando muda. Esse texto é o **título** da página:

```vue app/pages/index.vue
<script setup lang="ts">
useHead({ title: 'Quartos | Vento Sul' })
const { polite } = useAnnouncer()
const favoritos = ref(0)

function favoritar() {
  favoritos.value++
  polite(`Suíte Mar salva. Favoritos: ${favoritos.value}.`)
}
</script>

<template>
  <h1>Quartos</h1>
  <button @click="favoritar">Salvar Suíte Mar</button>
</template>
```

```vue app/pages/contato.vue
<script setup lang="ts">
useHead({ title: 'Contato | Vento Sul' })
</script>

<template>
  <h1>Contato</h1>
</template>
```

> [!nao] Um título por página
>
> Se todas as páginas se chamam "Vento Sul", o leitor repete a mesma frase e a pessoa não sabe onde está. O mesmo título ajuda o buscador e a aba do navegador.

## Avisar o que mudou na página

O botão acima salva um favorito e nada mais acontece na tela. Quem ouve a página não saberia. O `useAnnouncer` manda um recado ao `<NuxtAnnouncer />`:

| Função | Quando o leitor fala | Use para |
|---|---|---|
| `polite('…')` | quando terminar a frase atual | salvo, filtrado, carregado |
| `assertive('…')` | na hora, interrompendo | erro que impede seguir |

> [!sim] Não abuse do assertive
>
> Interromper a leitura é como gritar no meio de uma conversa. Guarde para o que não pode esperar.

## Pular o menu

Quem usa teclado passa por todos os links do menu em cada página. Um link no começo resolve, e o foco vai para o conteúdo:

```vue app/layouts/default.vue
<template>
  <div>
    <a href="#conteudo" class="pular">Pular para o conteúdo</a>
    <nav aria-label="Principal">
      <NuxtLink to="/">Quartos</NuxtLink>
      <NuxtLink to="/contato">Contato</NuxtLink>
    </nav>
    <main id="conteudo" tabindex="-1">
      <slot />
    </main>
  </div>
</template>

<style scoped>
.pular {
  position: absolute;
  left: -999px;
}

.pular:focus {
  left: 1rem;
}
</style>
```

- O link fica fora da tela até receber o foco com a tecla Tab.
- `tabindex="-1"` deixa o `main` receber foco por código, sem entrar na fila do Tab.
- O `NuxtLink` já marca o link da página atual com `aria-current="page"`.

```bash
curl -s http://localhost:3000/contato | grep -o 'aria-current="[a-z]*" href="[^"]*"'
```

```text Resposta
aria-current="page" href="/contato"
```

## Levar o foco junto

Depois de um clique no menu, o foco continua no menu. Um [plugin](/conceitos/plugins-do-nuxt) pode levá-lo ao conteúdo novo:

```ts app/plugins/foco.client.ts
export default defineNuxtPlugin((nuxtApp) => {
  let primeira = true

  nuxtApp.hook('page:finish', () => {
    if (primeira) {
      primeira = false
      return
    }
    document.getElementById('conteudo')?.focus({ preventScroll: true })
  })
})
```

A primeira carga fica de fora de propósito: ali o navegador já começa do topo.

## Conferir

1. Use o site inteiro só com Tab, Enter e Esc.
2. Ligue um leitor de tela: o NVDA no Windows, o VoiceOver no Mac.
3. Rode uma ferramenta automática, como o axe ou o Lighthouse.
4. Procure elementos pelo papel nos [testes de ponta a ponta](/conceitos/testes-de-ponta-a-ponta-no-nuxt). Se o teste não acha o botão pelo nome, o leitor também não.

> [!nao] Ferramenta não basta
>
> A verificação automática encontra só uma parte dos problemas. Ela sabe que falta um texto na imagem, mas não sabe se o texto faz sentido.
