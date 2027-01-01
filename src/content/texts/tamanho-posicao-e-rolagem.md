> [!definicao]
>
> O navegador sabe a **largura**, a **altura** e a **posição** de cada elemento desenhado. `getBoundingClientRect()` entrega tudo de uma vez, medido a partir do **canto da janela**.

> [!analogia] O quadro na parede
>
> "Onde está o quadro?" Você mede da **quina da sala** até ele. Se você der dois passos para o lado, olhando por uma janela, a distância até a borda da janela **muda**, embora ninguém tenha mexido no quadro. Rolar a página é dar os passos.

```animacao
quadro-na-parede-js
```

## Medir

```html medir.html
<style>
  body { margin: 0 }
  #c { margin: 50px; width: 200px; height: 80px; padding: 10px; border: 5px solid; overflow: auto }
</style>
<div id="c"><div style="height: 300px">conteúdo alto</div></div>
<div style="height: 2000px"></div>
<script>
  const r = c.getBoundingClientRect()
  console.log('posição:', r.left, r.top, '| tamanho:', r.width, r.height)
  console.log('offsetHeight (com borda):    ', c.offsetHeight)
  console.log('clientHeight (sem borda):    ', c.clientHeight)
  console.log('scrollHeight (com escondido):', c.scrollHeight)

  scrollTo(0, 30)
  console.log('depois de rolar 30:', c.getBoundingClientRect().top, '| scrollY:', scrollY)
</script>
```

O resultado:

```text saída
posição: 50 50 | tamanho: 230 110
offsetHeight (com borda):     110
clientHeight (sem borda):     100
scrollHeight (com escondido): 320
depois de rolar 30: 20 | scrollY: 30
```

O topo passou de 50 para 20: o elemento não se mexeu, a janela desceu. Para a posição na **página**, some `scrollY`.

## Rolar

```js
elemento.scrollIntoView({ behavior: 'smooth', block: 'center' })
window.scrollTo({ top: 0, behavior: 'smooth' })
caixa.scrollTop = caixa.scrollHeight   // conversa: descer até a última mensagem
```

```html rolar.html
<div style="height: 1500px"></div>
<h2 id="alvo">Comentários</h2>
<div style="height: 1500px"></div>
<script>
  alvo.scrollIntoView()
  console.log(Math.round(alvo.getBoundingClientRect().top), scrollY > 1000)
</script>
```

O resultado:

```text saída
0 true
```

Se há um cabeçalho fixo cobrindo o título, resolva no CSS: `h2 { scroll-margin-top: 80px }`.

## O CSS resolve muita coisa sem medir

| Vontade | Sem JavaScript |
| --- | --- |
| Rolagem suave | `scroll-behavior: smooth` |
| Cabeçalho que gruda | `position: sticky` |
| Carrossel que encaixa | `scroll-snap-type` |
| Ajustar ao tamanho da caixa | `@container` |

> [!atencao] Respeite quem passa mal com movimento
>
> Algumas pessoas configuram o aparelho para reduzir animações. Antes do `smooth`, confira: `matchMedia('(prefers-reduced-motion: reduce)').matches`.
