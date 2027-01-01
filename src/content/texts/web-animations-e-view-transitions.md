> [!definicao]
>
> **`elemento.animate()`** cria uma animação igual às do CSS, só que com um **controle remoto** na sua mão. **View Transitions** anima a passagem de **um estado da página para outro**: o navegador fotografa antes e depois, e mistura as duas fotos.

> [!analogia] O controle e o mágico
>
> No CSS, a animação é um **brinquedo de corda**: solta e vai. Com `animate`, ele tem **controle remoto**. Já a View Transition é o **mágico**: cobre a mesa com um pano, você troca os objetos, e ele puxa o pano com elegância.

```animacao
controle-e-magico-js
```

## Com controle remoto

```html animar.html
<p id="pote">uva</p>
<script type="module">
  const a = pote.animate(
    [{ opacity: 0, translate: '0 20px' }, { opacity: 1, translate: '0 0' }],
    { duration: 120, easing: 'ease-out' },
  )
  console.log(a.playState)

  a.pause()
  a.currentTime = 60
  console.log(a.playState, 'na metade:', Number(getComputedStyle(pote).opacity) > 0.5)

  a.play()
  await a.finished
  console.log(a.playState)
</script>
```

O resultado:

```text saída
running
paused na metade: true
finished
```

Na metade do tempo, a opacidade já passou da metade, porque `ease-out` começa rápido.

O `await a.finished` resolve um problema antigo: **remover depois de animar**.

```js
await cartao.animate({ opacity: 0 }, 200).finished
cartao.remove()
```

| Opção | Para quê |
| --- | --- |
| `duration`, `delay` | Tempo em milissegundos |
| `iterations: Infinity` | Repetir |
| `fill: 'forwards'` | Ficar no último quadro; prefira mudar o estilo de verdade |
| `easing` | O ritmo |

## Uma tela vira outra

```html trocar.html
<main><h1>Cardápio</h1></main>
<script type="module">
  const trocar = (html) => (document.querySelector('main').innerHTML = html)

  async function irPara(html) {
    const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!document.startViewTransition || calmo) return trocar(html)

    const t = document.startViewTransition(() => trocar(html))
    await t.finished
    return 'com transição'
  }

  console.log(await irPara('<h1>Uva</h1>'), '|', document.querySelector('h1').textContent)
</script>
```

O resultado:

```text saída
com transição | Uva
```

Sem nenhum CSS, as telas se misturam com um desvanecer. Se a **foto pequena** da lista e a **foto grande** do detalhe tiverem o mesmo nome no CSS, ela cresce de um lugar para o outro:

```css
.foto-ativa { view-transition-name: foto; }
```

Cada nome só pode aparecer **uma vez** na tela.

Entre páginas diferentes do mesmo site, nem JavaScript é preciso: `@view-transition { navigation: auto; }` no CSS das duas.

> [!atencao] Animação que atrasa irrita
>
> Até uns 200 milissegundos, ela ajuda a entender o que mudou. Acima de meio segundo, a pessoa está **esperando** por você. E quem ligou "reduzir movimento" pode passar mal de verdade: sempre confira.
