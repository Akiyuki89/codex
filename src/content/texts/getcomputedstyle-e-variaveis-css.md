> [!definicao]
>
> **`getComputedStyle(el)`** mostra o estilo **final** de um elemento, depois de somar todas as regras. **Variáveis CSS** (`--cor`) são valores com nome, que o JavaScript pode ler e trocar.

> [!analogia] A roupa e o guarda-roupa
>
> `el.style` é olhar só para o **bilhete** preso na camisa: "use azul". Se não há bilhete, não diz nada. `getComputedStyle` é olhar para a **pessoa vestida**. E a variável CSS é a ordem "hoje a cor da equipe é verde": muda uma frase, e todos trocam.

```animacao
cor-da-equipe-js
```

## style não conta tudo

```html ler.html
<style>
  p { color: purple; font-size: 1.5rem }
</style>
<p>uva</p>
<script>
  const p = document.querySelector('p')
  console.log('style:   ', JSON.stringify(p.style.color))
  const final = getComputedStyle(p)
  console.log('computed:', final.color, final.fontSize, parseFloat(final.fontSize))
</script>
```

O resultado:

```text saída
style:    ""
computed: rgb(128, 0, 128) 24px 24
```

O `style` está vazio porque a cor veio de uma regra. O estilo final já vem convertido: `purple` virou `rgb`, e `rem` virou pixels.

## Uma variável, muitos lugares

```html tema.html
<style>
  :root { --cor: purple }
  button, h1 { color: var(--cor) }
</style>
<h1>Loja</h1>
<button>Comprar</button>
<script>
  const raiz = document.documentElement
  console.log('antes: ', getComputedStyle(raiz).getPropertyValue('--cor').trim())

  raiz.style.setProperty('--cor', 'green')
  console.log('depois:', getComputedStyle(document.querySelector('h1')).color)
  console.log('       ', getComputedStyle(document.querySelector('button')).color)
</script>
```

O resultado:

```text saída
antes:  purple
depois: rgb(0, 128, 0)
        rgb(0, 128, 0)
```

O JavaScript mexeu em **um** lugar, e título e botão mudaram juntos. É assim que se troca o tema de um site.

## Ligar o JavaScript ao CSS

O JavaScript informa um número; o CSS decide o que fazer com ele:

```js
addEventListener('pointermove', (e) => {
  raiz.style.setProperty('--x', `${e.clientX}px`)
})
```

```css
.brilho { translate: var(--x) 0; }
```

| Quero | Uso |
| --- | --- |
| Ligar e desligar um visual | Classe |
| Trocar um valor em muitos lugares | Variável CSS |
| Passar um número que muda sempre | Variável CSS |
| Saber o valor final | `getComputedStyle` |

> [!atencao] Ler o estilo custa
>
> `getComputedStyle` obriga o navegador a terminar os cálculos pendentes. Uma leitura não pesa. Dentro de um laço que também **escreve** estilos, trava a página. Leia tudo primeiro, escreva depois.
