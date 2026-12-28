> [!definicao]
>
> **SWR** (*stale-while-revalidate*, "velho enquanto renova") é um cache educado. O servidor entrega a **cópia guardada** na hora. Se ela já venceu, ele prepara outra **por trás**, para a próxima visita. **ISR** (*incremental static regeneration*) é a mesma ideia, guardada na rede de distribuição da hospedagem.

> [!analogia] O café na garrafa térmica
>
> O café fica na garrafa, e quem chega **se serve sem esperar**. Quando ele está ali há uma hora, você ainda serve quem chegou, mas já **põe água para ferver**. A próxima pessoa pega o café novo. Ninguém ficou parado olhando a chaleira.

```animacao
garrafa-termica-nuxtjs
```

## Ver acontecer

```ts nuxt.config.ts
export default defineNuxtConfig({
  routeRules: {
    '/agora': { swr: 2 },
  },
})
```

```vue app/pages/agora.vue
<script setup lang="ts">
const montagem = useState('montagem', () => Date.now())
</script>

<template>
  <main>{{ montagem }}</main>
</template>
```

A página escreve a hora em que foi montada. O prazo é de 2 segundos, curto de propósito:

```bash
pega() { curl -s http://localhost:3000/agora | grep -o '<main>.*</main>'; }

a=$(pega); b=$(pega)
sleep 3
c=$(pega); sleep 1; d=$(pega)

[ "$a" = "$b" ] && echo "2a visita: mesma cópia"
[ "$a" = "$c" ] && echo "3a visita, já vencida: ainda a cópia velha"
[ "$a" != "$d" ] && echo "4a visita: cópia nova"
```

```text Resposta
2a visita: mesma cópia
3a visita, já vencida: ainda a cópia velha
4a visita: cópia nova
```

A terceira visita é a que explica o nome. Ela recebeu a versão **velha**, sem esperar, e disparou a renovação.

## SWR ou ISR?

| | `swr` | `isr` |
| --- | --- | --- |
| Onde a cópia fica | No seu servidor | Na CDN da hospedagem |
| Funciona com Node próprio | Sim | Não guarda nada |
| Vercel e Netlify | Funciona | É o indicado |
| `true` no lugar do número | Prazo de 1 segundo | Vale até a próxima publicação |

O número é sempre em **segundos**: `3600` é uma hora.

## O que fica de fora do cache

A página guardada serve a **todos**. Por isso, numa rota com `swr`, o Nuxt monta a página **sem os cookies** e outros cabeçalhos de quem pediu. O [`useCookie`](/conceitos/usecookie) vem vazio durante essa montagem.

> [!nao] swr na página da conta
>
> O nome da pessoa não aparece, ou aparece só depois. Páginas pessoais ficam sem regra de cache.

> [!sim] Miolo pessoal em página pública
>
> Guarde a página inteira e busque o nome do visitante só no navegador, com `useFetch` e `server: false`.

Respostas com erro não são guardadas. Se o banco cair no momento da renovação, a cópia boa continua valendo.

## Onde a cópia mora

No servidor de produção, o cache fica na **memória do processo**. Duas consequências:

- Reiniciou o servidor, o cache começa vazio.
- Com três servidores, cada um tem a sua cópia, e duas pessoas podem ver versões diferentes por alguns segundos.

Para dividir a cópia, guarde-a no Redis, pela montagem `cache` do [storage](/conceitos/storage-no-nitro).

> [!atencao] Escolha o prazo pela pergunta certa
>
> "Se alguém vir esta página com 10 minutos de atraso, dá problema?" Para fotos do quarto, não. Para o número de vagas, sim. Nesse caso, guarde a página e busque só as vagas ao vivo.
