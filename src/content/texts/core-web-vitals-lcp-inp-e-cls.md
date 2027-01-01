> [!definicao]
>
> As **Core Web Vitals** são três medidas da experiência: **LCP** (o conteúdo principal apareceu?), **INP** (ela responde quando eu toco?) e **CLS** (as coisas ficam no lugar?).

> [!analogia] Três perguntas no restaurante
>
> **O prato chegou?** LCP. **O garçom atende quando eu chamo?** INP. **Alguém puxou a mesa bem na hora em que eu ia pôr o copo?** CLS. Dá para errar em uma só e estragar o jantar.

```animacao
tres-perguntas-do-jantar-js
```

## As notas

| | Bom | Precisa melhorar | Ruim |
| --- | --- | --- | --- |
| LCP | até 2,5 s | até 4 s | acima de 4 s |
| INP | até 200 ms | até 500 ms | acima de 500 ms |
| CLS | até 0,1 | até 0,25 | acima de 0,25 |

A nota do site é a do **percentil 75**: três em cada quatro visitas precisam ser pelo menos tão boas assim.

## Ver um pulo acontecer

```html pulo.html
<p>Clique no botão abaixo</p>
<div id="aviso"></div>
<button>Comprar</button>
<script>
  let cls = 0
  new PerformanceObserver((lista) => {
    for (const e of lista.getEntries()) if (!e.hadRecentInput) cls += e.value
  }).observe({ type: 'layout-shift', buffered: true })

  setTimeout(() => {
    document.querySelector('#aviso').innerHTML = '<div style="height:200px">Promoção!</div>'
  }, 100)
  setTimeout(() => console.log('houve pulo?', cls > 0), 400)
</script>
```

```text saída
houve pulo? true
```

O botão desceu 200 pixels quando a pessoa ia clicar. O conserto é reservar o espaço: `min-height: 200px` no aviso.

## Melhorar cada uma

| Nota | Causas comuns | Consertos |
| --- | --- | --- |
| LCP | Servidor lento; imagem descoberta tarde; CSS pesado | Cache e CDN; `fetchpriority="high"`; imagem no HTML |
| INP | Tarefas longas; clique que faz tudo de uma vez | Responder primeiro e trabalhar depois; dividir; worker |
| CLS | Imagem sem medida; anúncio; fonte que troca | `width` e `height`; reservar espaço |

## Medir nas pessoas

```js
import { onCLS, onINP, onLCP } from 'web-vitals'

for (const medir of [onCLS, onINP, onLCP]) {
  medir(({ name, value }) => {
    navigator.sendBeacon('/vitals', JSON.stringify({ name, value, pagina: location.pathname }))
  })
}
```

O Lighthouse mede **uma** visita simulada, no seu computador, e não sabe o INP: ninguém clicou. Serve para achar problemas. A nota de verdade vem do campo: esses envios, o Search Console ou o PageSpeed Insights.

> [!nao] E o FID?
>
> O *First Input Delay* foi aposentado em março de 2024, e o INP ficou no lugar. Ele considera **todas** as interações da visita, e não só a primeira.

> [!atencao] Nota cem e site ruim
>
> Dá para ter tudo verde em uma página que não vende porque o botão está escondido. As notas mostram se algo **atrapalha**. Não dizem se a página é boa.
