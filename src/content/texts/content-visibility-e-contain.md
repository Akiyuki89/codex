> [!definicao]
>
> **`content-visibility: auto`** faz o navegador **pular** o layout e a pintura de blocos que estão **fora da tela**, até chegarem perto. **`contain`** avisa que o que acontece dentro de um bloco não afeta o lado de fora.

> [!analogia] O teatro com vários cenários
>
> O palco seguinte já tem as paredes no lugar, e ninguém vai **pintar os detalhes** antes de o público chegar lá. Só se sabe que ele ocupa **dez metros**, para a fila andar direito.

```animacao
teatro-de-cenarios-js
```

## Uma linha de CSS

```css
.secao {
  content-visibility: auto;
  contain-intrinsic-size: auto 600px;
}
```

O segundo diz: "enquanto não desenhar, **finja** que tem 600 pixels". Com `auto`, depois de desenhado uma vez, ele lembra a altura real. Sem isso, a barra de rolagem pularia.

## Ver a diferença

```html longa.html
<style>
  section { height: 400px }
  .auto section { content-visibility: auto; contain-intrinsic-size: auto 400px }
</style>
<main></main>
<script>
  const raiz = document.querySelector('main')

  function montar(classe) {
    raiz.className = classe
    raiz.innerHTML = Array.from({ length: 100 },
      (_, i) => `<section><h2>Parte ${i}</h2>${'<p>texto</p>'.repeat(50)}</section>`).join('')
    const t = performance.now()
    raiz.offsetHeight            // obriga a calcular
    return performance.now() - t
  }
  montar('')                              // aquece
  const comum = montar('')
  const auto = montar('auto')
  console.log('pulando o que não aparece, foi mais de 2x mais rápido?', comum > auto * 2)

  const escondida = document.querySelectorAll('section')[90]
  console.log('o texto existe no DOM?', escondida.textContent.startsWith('Parte 90'))
  console.log('está desenhada?', escondida.querySelector('p').checkVisibility({ contentVisibilityAuto: true }))
</script>
```

O resultado:

```text saída
pulando o que não aparece, foi mais de 2x mais rápido? true
o texto existe no DOM? true
está desenhada? false
```

O conteúdo está lá: dá para buscar com Ctrl + F, e um leitor de tela o encontra.

## contain, à mão

| Valor | Promete |
| --- | --- |
| `layout` | Nada de dentro mexe na posição de fora |
| `paint` | Nada aparece fora das bordas |
| `size` | O tamanho não depende do conteúdo |
| `content` | `layout`, `paint` e `style` juntos: o mais usado |

Serve para um painel que muda muito dentro de uma página grande, como um chat ao lado do texto.

## Quando compensa

| Situação | Ajuda? |
| --- | --- |
| Página longa com dezenas de blocos | Muito |
| Lista com alguns milhares de itens | Bastante |
| Cem mil itens | Pouco: criar os elementos já é caro. Use virtualização |
| Página curta | Nada |

> [!atencao] O que vaza para fora some
>
> `contain: paint`, que vem junto, **corta** o que passa das bordas: menus que abrem para fora, sombras grandes. Se uma dica do cartão desapareceu, foi isso. Um `popover` resolve, porque vive em uma camada acima.
