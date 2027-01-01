> [!definicao]
>
> Criar dezenas de milhares de elementos deixa a página pesada. Há três saídas: **paginar** (mostrar por partes), **carregar ao rolar** e **virtualizar** (criar só o que está visível).

> [!analogia] A janela do trem
>
> A paisagem tem mil quilômetros, e pela janela você vê **cem metros**. Um bom cenógrafo montaria só aquele trecho, trocando as árvores conforme o trem anda. Ninguém a bordo notaria. Mas quem perguntasse "**onde está a árvore 9.000?**" não acharia: ela ainda não foi montada.

```animacao
janela-do-trem-js
```

## Virtualizar em vinte linhas

```html virtual.html
<div id="lista" style="height: 300px; overflow: auto; position: relative">
  <div id="total"></div>
</div>
<script>
  const itens = Array.from({ length: 10_000 }, (_, i) => `Pedido ${i + 1}`)
  const ALTURA = 30
  const FOLGA = 3
  const lista = document.querySelector('#lista')
  const total = document.querySelector('#total')
  total.style.height = itens.length * ALTURA + 'px'    // a rolagem fica certa

  function desenhar() {
    const primeiro = Math.max(0, Math.floor(lista.scrollTop / ALTURA) - FOLGA)
    const quantos = Math.ceil(lista.clientHeight / ALTURA) + FOLGA * 2

    total.replaceChildren(...itens.slice(primeiro, primeiro + quantos).map((texto, i) => {
      const linha = document.createElement('div')
      linha.textContent = texto
      linha.style.cssText = `position:absolute; height:${ALTURA}px; top:${(primeiro + i) * ALTURA}px`
      return linha
    }))
  }
  lista.addEventListener('scroll', () => requestAnimationFrame(desenhar))
  desenhar()
</script>
```

```text saída
no começo: 16 elementos, de "Pedido 1" a "Pedido 16"
no meio:   16 elementos, de "Pedido 4998" a "Pedido 5013"
```

Dez mil pedidos, e nunca mais de vinte elementos.

## Qual escolher

| Saída | Boa para | Custo |
| --- | --- | --- |
| Paginação | Tabelas, resultados de busca | Um clique a mais; em troca, dá para voltar ao mesmo lugar |
| Carregar ao rolar | Redes sociais, fotos | O rodapé fica inalcançável; voltar é difícil |
| Virtualização | Planilhas, registros, chats | Código mais complexo |
| `content-visibility` | Alguns milhares, sem mexer no JavaScript | Os elementos ainda são criados |

Muitas vezes o melhor é um **bom campo de busca**: a pessoa quer um item, e não dez mil.

## O que se perde ao virtualizar

- **Ctrl + F** não acha o que não existe.
- **Leitores de tela** contam só os visíveis: use `aria-rowcount` e `aria-rowindex`.
- **Altura variável** complica as contas. Bibliotecas como o TanStack Virtual resolvem.
- O **foco** some se o elemento focado sair da tela.

> [!atencao] Virtualizar 200 itens
>
> Até umas mil linhas simples, o navegador dá conta. Antes de virtualizar, veja se o problema não é cada linha ser pesada demais, ou a lista inteira ser refeita a cada letra digitada.
