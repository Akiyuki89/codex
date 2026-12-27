> [!definicao]
>
> As **Next.js DevTools** são o painel de desenvolvimento que o próprio Next.js coloca **dentro da sua página** quando você roda `next dev`. Ele se abre no botão redondo com um **N**, no canto inferior esquerdo.

> [!analogia] O painel do carro
>
> Você dirige olhando a estrada. Quando uma **luz acende** no painel, você sabe que algo pede atenção, e a cor diz se é grave. Ninguém desmonta o motor para descobrir que falta gasolina.

```animacao
painel-do-carro-nextjs
```

## O que há no menu

| Item | Para que serve |
| --- | --- |
| **Bundler** | Mostra o empacotador em uso, como o [Turbopack](/conceitos/turbopack) |
| **Cache Components** | Confirma que o [modelo atual de cache](/conceitos/cache-components) está ligado |
| **Navigation Inspector** | Congela a página para você ver o estado de carregamento |
| **Route Info** | Lista os arquivos que formam a página aberta |
| **Preferences** | Tema, posição, tamanho, atalho e reinício do servidor |

## Vermelho e âmbar

O botão cresce quando tem algo a dizer:

- **Issues**, em vermelho: **erros**. Algo quebrou.
- **Insights**, em âmbar: **conselhos**. Funciona, mas pode travar ou demorar.

Um conselho típico: “há um dado sem cache fora de um `Suspense`, e a página inteira espera por ele”. O painel mostra a linha do seu código e **cartões com caminhos possíveis**, como transmitir aos poucos ou guardar em cache. O assunto tem [um artigo próprio](/conceitos/dados-fora-do-suspense).

**Como ler um erro no painel**

```fluxo
Leia a mensagem: a primeira frase diz o que houve
Olhe o trecho destacado: é a linha do seu código
Abra no editor: o botão leva direto ao arquivo
Veja a pilha: quem chamou quem até ali
Procure Caused by: às vezes o motivo real está embaixo
```

Se vários erros surgem juntos, comece pelo que **parece a causa**. Um só engano pode gerar três avisos.

## Route Info: quem desenhou isto?

Você abriu um projeto que não conhece e quer mudar um título. O Route Info lista os `layout` e o `page` da tela atual, com um atalho para abrir cada um no editor. Ele também permite **forçar** a exibição do `loading`, do `error` e do `not-found`, sem precisar provocar um erro de verdade.

## Navigation Inspector: pausar o filme

O estado de carregamento some em meio segundo, e é difícil ajustar o que não se consegue olhar. O Navigation Inspector **pausa** a página nesse instante. Você vê o que chega primeiro e o que chega depois, e só então solta.

## Mudar de lugar ou esconder

Arraste o botão para outro canto se ele cobrir algo. Para fixar isso para o time todo, use o `next.config.ts`:

```ts next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  devIndicators: {
    position: "bottom-right",
  },
};

export default nextConfig;
```

Com `devIndicators: false`, o botão some quando está ocioso. Os erros continuam aparecendo.

## E as React DevTools?

São outra ferramenta, instalada como extensão do navegador. Elas mostram **componentes, props e estado**. As do Next.js mostram **rotas, cache e erros**. Use as duas.

> [!atencao] Seu cliente não vê
>
> O botão existe só em `next dev`. Se ele apareceu no site publicado, o servidor está rodando no modo de desenvolvimento. Troque por `next build` e `next start`.
