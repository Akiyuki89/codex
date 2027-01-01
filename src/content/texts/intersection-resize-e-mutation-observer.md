> [!definicao]
>
> **Observadores** são vigias que o navegador empresta. Você diz **o que** vigiar, e ele chama a sua função **quando muda**, sem você ficar perguntando.

> [!analogia] Os sensores da loja
>
> Um **sensor na porta** avisa quando alguém entra. Uma **balança no estoque** avisa quando o peso muda. Uma **câmera na vitrine** avisa quando alguém mexe nos potes. Antes, um funcionário olhava os três a cada segundo, e não fazia mais nada.

```animacao
sensores-da-loja-js
```

## Apareceu na tela

```html apareceu.html
<div style="height: 1500px"></div>
<p id="fim">fim da lista</p>
<script>
  const vigia = new IntersectionObserver(
    (avisos) => {
      for (const a of avisos) console.log(a.target.id, a.isIntersecting ? 'visível' : 'fora da tela')
    },
    { rootMargin: '200px' },
  )
  vigia.observe(fim)
</script>
```

Ao abrir, e depois de rolar até perto:

```text saída
fim fora da tela
fim visível
```

Ele avisa uma vez logo no começo, com a situação atual. O `rootMargin` antecipa: avisou **200 pixels antes**, tempo de buscar mais itens. É assim que se faz rolagem infinita.

## Mudou de tamanho

```html tamanho.html
<div id="caixa" style="width: 300px">cartões</div>
<script>
  new ResizeObserver(([a]) => {
    const largura = a.contentRect.width
    console.log(largura, largura < 250 ? '1 coluna' : '2 colunas')
  }).observe(caixa)
</script>
```

```text saída
300 2 colunas
200 1 coluna
```

O evento `resize` só fala da **janela**. Este fala do elemento, qualquer que seja o motivo. Para mudar só o visual, o CSS `@container` dispensa o JavaScript.

## Mudou por dentro

```html mudou.html
<ul id="lista"><li>uva</li></ul>
<script>
  new MutationObserver((mudancas) => {
    for (const m of mudancas) console.log(m.type, m.addedNodes[0]?.textContent ?? m.attributeName)
  }).observe(lista, { childList: true, attributes: true })

  lista.insertAdjacentHTML('beforeend', '<li>coco</li>')
  lista.className = 'cheia'
  console.log('(o código terminou)')
</script>
```

O resultado:

```text saída
(o código terminou)
childList coco
attributes class
```

O aviso vem **depois**, com as mudanças juntas em um pacote. Serve para reagir a código que **não é seu**: um anúncio, um widget. No seu próprio código, chame a função direto.

| Vigia | Pergunta |
| --- | --- |
| `IntersectionObserver` | Dá para ver? |
| `ResizeObserver` | Mudou de tamanho? |
| `MutationObserver` | Alguém mexeu? |

Os três têm `observe(el)`, `unobserve(el)` e `disconnect()`.

> [!atencao] O vigia que provoca o que vigia
>
> Se, ao ser avisado de uma mudança de tamanho, você muda o tamanho **do mesmo elemento**, entra em um ciclo. Com o `MutationObserver` é igual: alterar os filhos dentro do aviso gera outro aviso.
