> [!definicao]
>
> O navegador **junta** as mudanças e calcula o layout uma vez, no fim. Mas, se você **lê** uma medida logo depois de **mudar** algo, ele precisa calcular **naquele instante**. Em um laço, isso vira centenas de cálculos: *layout thrashing*.

> [!analogia] O pedreiro e a trena
>
> Medir a parede, assentar **um** azulejo, medir de novo, assentar mais um… O dia acaba na metade. Quem mede **tudo antes**, anota e depois assenta, termina antes do almoço.

```animacao
pedreiro-e-trena-js
```

## O erro e o conserto

```html tijolos.html
<div id="caixa" style="width: 300px"></div>
<script>
  const caixa = document.querySelector('#caixa')
  for (let i = 0; i < 200; i++) caixa.append(document.createElement('p'))
  const itens = [...caixa.children]

  function alternando() {
    for (const p of itens) {
      const largura = caixa.offsetWidth      // lê: obriga a calcular
      p.style.width = largura / 2 + 'px'     // escreve: estraga o cálculo
    }
  }

  function separado() {
    const largura = caixa.offsetWidth        // lê uma vez
    for (const p of itens) p.style.width = largura / 3 + 'px'
  }
</script>
```

```text saída
alternando  layouts: 200
separado    layouts: 1
```

O mesmo resultado na tela, com uma diferença de centenas de cálculos.

## Leituras que obrigam a calcular

| Grupo | Exemplos |
| --- | --- |
| Medidas | `offsetWidth`, `offsetTop`, `clientHeight`, `scrollHeight` |
| Retângulos | `getBoundingClientRect()` |
| Rolagem | `scrollTop`, `scrollIntoView()` |
| Estilo calculado | `getComputedStyle(el).width` |
| Outras | `focus()`, `innerText` |

Elas só custam caro se algo **mudou** desde o último cálculo.

## Como evitar

- Primeiro todas as leituras, em variáveis. Depois todas as escritas.
- Para medir sem forçar nada: `ResizeObserver` e `IntersectionObserver` **já entregam** as medidas.
- Muitas vezes o CSS faz sozinho: `width: 50%`, `aspect-ratio`, grid.

## Como achar

Na gravação do painel Performance, blocos roxos com um triângulo vermelho e o aviso **Forced reflow**. Clique: ele mostra a linha que leu.

> [!atencao] Leitura escondida em biblioteca
>
> Você só escreve, e mesmo assim há centenas de layouts? Um componente pode estar medindo por dentro: menus que se posicionam, textos que se ajustam. Vinte deles na mesma página, cada um medindo depois do outro mudar.
