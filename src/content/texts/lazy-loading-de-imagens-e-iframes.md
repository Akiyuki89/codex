> [!definicao]
>
> **Lazy loading** é adiar o download do que **ainda não está à vista**. Para imagens e iframes, o atributo **`loading="lazy"`** faz isso sem nenhum JavaScript.

> [!analogia] O garçom do rodízio
>
> Ninguém põe **todos** os pratos do rodízio na mesa de uma vez. Eles vêm conforme você vai comendo, um pouco **antes** de o prato esvaziar. Quem vai embora cedo nem faz a cozinha preparar o resto.

```animacao
garcom-do-rodizio-js
```

## Na página

```html galeria.html
<img src="/foto-1.svg" width="300" height="200" alt="Sundae de uva">
<div style="height: 9000px"></div>
<img src="/foto-9.svg" width="300" height="200" alt="Casquinha" loading="lazy">
```

```text o que o servidor recebeu
ao abrir: /foto-1.svg
depois de rolar: /foto-1.svg, /foto-9.svg
```

O navegador começa a baixar **antes** de a imagem entrar na tela, a uma distância que depende da velocidade da rede.

## As quatro regras

| Regra | Por quê |
| --- | --- |
| A imagem do topo: **sem** `lazy` | Ela é a mais importante, e o atraso aparece |
| `width` e `height` sempre | O espaço fica reservado, e nada pula |
| `alt` sempre | Quem não vê a imagem também precisa dela |
| Tamanhos diferentes com `srcset` | Celular não precisa de foto de 4000 pixels |

## Iframes pesados

Um vídeo incorporado traz centenas de KB de JavaScript, mesmo sem ninguém apertar o play. `loading="lazy"` ajuda. Melhor ainda é a **fachada**: uma imagem com um botão, que só vira o vídeo de verdade no clique.

## Carregar outras coisas ao aparecer

Para um gráfico, ou a próxima página de uma lista, use o observador:

```js
const vigia = new IntersectionObserver(async ([item]) => {
  if (!item.isIntersecting) return
  vigia.disconnect()
  const { desenhar } = await import('./grafico.js')
  desenhar(item.target)
}, { rootMargin: '200px' })

vigia.observe(document.querySelector('#grafico'))
```

> [!atencao] Lazy em tudo
>
> Com `lazy` em todas as imagens, a do topo só começa depois que o navegador calcula o layout. A página parece **mais lenta**. Regra prática: as que aparecem sem rolar, normais; do resto para baixo, `lazy`.
