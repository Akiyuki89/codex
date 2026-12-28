> [!definicao]
>
> **Vue** é uma biblioteca de telas. **Nuxt** e **Next.js** são **frameworks completos**: o Nuxt em cima do Vue, o Next em cima do React. A pergunta tem duas partes: preciso de um framework completo? Se sim, sobre qual base?

> [!analogia] Alugar um carro
>
> O **motor** é o Vue ou o React. O **carro inteiro** é o Nuxt ou o Next: motor, bancos, painel e porta-malas. Para mover um cortador de grama, o motor sozinho serve. Para viajar, você quer o carro. E, entre dois carros bons, costuma ganhar aquele em que você **já sabe dirigir**.

```animacao
motor-ou-carro-nuxtjs
```

## Primeiro: Vue puro ou Nuxt?

| Pergunta | Se sim |
| --- | --- |
| As pessoas precisam achar a página no Google? | Nuxt |
| O link compartilhado precisa mostrar título e foto? | Nuxt |
| Você quer a API no mesmo projeto? | Nuxt |
| É uma tela interna, atrás de login? | Os dois servem |
| É um pedaço de uma página que já existe? | Vue puro |

O Nuxt também sabe fazer a tela interna: basta [desligar a renderização no servidor](/conceitos/spa-com-nuxt). Muita gente o escolhe só pela organização das pastas.

## Depois: Nuxt ou Next?

Os dois resolvem problemas parecidos com nomes diferentes:

| Ideia | Nuxt | Next.js |
| --- | --- | --- |
| Base das telas | Vue | React |
| Uma página | `app/pages/quartos.vue` | `app/quartos/page.tsx` |
| Moldura comum | `app/layouts/default.vue` | `layout.tsx` |
| Buscar dados | `useFetch` | Componente de servidor com `await` |
| Rota de API | `server/api/quartos.get.ts` | `app/api/quartos/route.ts` |
| Importações | Automáticas | Escritas à mão |
| Modo por rota | `routeRules` | Definido em cada rota |

A diferença mais funda está no **modelo**. No Next, os componentes rodam no servidor por padrão, e você marca os que vão para o navegador. No Nuxt, o mesmo componente roda **nos dois lados**: primeiro no servidor, para escrever o HTML, e depois no navegador, para dar vida a ele.

## A mesma página nos dois

```vue app/pages/index.vue
<script setup lang="ts">
const { data: quartos } = await useFetch('/api/quartos')
</script>

<template>
  <ul>
    <li v-for="quarto in quartos" :key="quarto.id">{{ quarto.nome }}</li>
  </ul>
</template>
```

```tsx app/page.tsx (Next.js)
export default async function Pagina() {
  const quartos = await listarQuartos();
  return (
    <ul>
      {quartos.map((quarto) => (
        <li key={quarto.id}>{quarto.nome}</li>
      ))}
    </ul>
  );
}
```

No fim, quem visita recebe a mesma lista em HTML.

## Como decidir sem sofrer

> [!sim] Fique com o que a equipe conhece
>
> Quem já escreve Vue rende muito mais no Nuxt na primeira semana. O mesmo vale para React e Next.

> [!sim] Olhe as bibliotecas de que você precisa
>
> Um editor de texto, um mapa ou um kit de componentes pode existir só para um dos lados. Confira antes.

> [!nao] Não escolha por ranking
>
> Popularidade e testes de velocidade mudam todo ano. O projeto fica com você por muito mais tempo.

> [!atencao] Dá para sair depois?
>
> De Vue para Nuxt, sim, com calma: seus componentes `.vue` continuam valendo. De Nuxt para Next, não: trocar o Vue pelo React é reescrever as telas. Essa é a decisão que merece uma tarde de conversa.
