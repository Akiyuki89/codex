> [!definicao]
>
> **Elemento personalizado** é uma etiqueta que **você** inventa, como `<contador-de-bolas>`. Por trás há uma classe que diz como ela nasce e se comporta. É a base dos **Web Components**, componentes que o próprio navegador entende.

> [!analogia] O carimbo da casa
>
> O navegador vem com carimbos prontos: parágrafo, botão, imagem. Você manda fazer **um carimbo seu**: "cartão de sabor". A partir daí, qualquer pessoa da equipe carimba um cartão, sem saber desenhar. E o carimbo serve em **qualquer papel**.

```animacao
carimbo-da-casa-js
```

## A primeira etiqueta

```html contador.html
<contador-de-bolas></contador-de-bolas>
<contador-de-bolas></contador-de-bolas>

<script>
  class ContadorDeBolas extends HTMLElement {
    #bolas = 1

    connectedCallback() {
      const botao = document.createElement('button')
      const mostrar = () => (botao.textContent = `${this.#bolas} bola(s)`)
      botao.addEventListener('click', () => {
        this.#bolas++
        mostrar()
      })
      mostrar()
      this.replaceChildren(botao)
    }
  }

  customElements.define('contador-de-bolas', ContadorDeBolas)
</script>
```

Clicando duas vezes no primeiro:

```text saída
[ '3 bola(s)', '1 bola(s)' ]
```

Cada etiqueta é um **objeto** separado, com as suas bolas.

## As regras

| Regra | Por quê |
| --- | --- |
| Nome com traço: `cartao-sabor` | Nunca vai coincidir com uma etiqueta oficial futura |
| Sempre fechar: `<x-y></x-y>` | `<x-y />` não fecha em HTML |
| Registrar uma vez só | Registrar de novo dá erro |

```html erros.html
<script>
  class X extends HTMLElement {}
  try {
    customElements.define('contador', X)
  } catch (erro) {
    console.log(erro.name)
  }
  console.log(document.createElement('nao-existe').constructor.name)
</script>
```

O resultado:

```text saída
SyntaxError
HTMLElement
```

Uma etiqueta desconhecida não dá erro: vira um elemento comum, sem comportamento. Se a classe for registrada depois, os que já estavam na página **ganham vida** na hora.

## Vale a pena?

Bom para peças usadas em **vários projetos diferentes**: um player, um seletor de data, a biblioteca visual de uma empresa com sites em React, Vue e PHP. Para uma aplicação só, com um framework, o componente do próprio framework costuma ser mais confortável.

> [!atencao] Não mexa nos filhos no constructor
>
> Quando o `constructor` roda, a etiqueta pode ainda não estar na página nem ter atributos. Monte o conteúdo no `connectedCallback`.
