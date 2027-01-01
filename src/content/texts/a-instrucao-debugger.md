> [!definicao]
>
> **`debugger`** é uma instrução que **congela** o programa naquela linha, desde que um depurador esteja aberto (o DevTools, o do editor). Parado, você olha os valores e avança **passo a passo**.

> [!analogia] O replay do gol
>
> No jogo ao vivo, foi rápido demais. No **replay**, você congela o quadro, olha onde estava cada jogador, avança **um quadro por vez**. Espalhar `console.log` é tirar fotos torcendo para acertar o momento.

```animacao
replay-do-gol-js
```

## Onde pôr

```js
function calcularTotal(itens) {
  let total = 0
  for (const item of itens) {
    debugger                       // para aqui a cada volta
    total += item.preco * item.qtd
  }
  return total
}
```

Abra o DevTools (F12) e rode. Com o DevTools fechado, a linha é ignorada.

## Ver o que o depurador vê

Aqui um depurador de verdade para no mesmo lugar e conta o que enxergou:

```js conta.js
function calcularTotal(itens) {
  let total = 0
  for (const item of itens) {
    debugger
    total += item.preco * item.qtd
  }
  return total
}
calcularTotal([{ preco: 8, qtd: 2 }, { preco: 9, qtd: '1' }])
```

```text saída
parada 1, linha 4: total = 0, item = {"preco":8,"qtd":2}
parada 2, linha 4: total = 16, item = {"preco":9,"qtd":"1"}
```

Na segunda parada, a quantidade é `"1"`, com aspas: um **texto**. Parado ali, você vê isso sem ter imaginado que era o problema.

## Os botões

| Botão | Tecla | Faz |
| --- | --- | --- |
| Continuar | F8 | Segue até a próxima parada |
| Próxima linha (*step over*) | F10 | Executa a linha, sem entrar nas funções |
| Entrar (*step into*) | F11 | Entra na função da linha |
| Sair (*step out*) | Shift + F11 | Termina a função atual |

Parado, o **Console** também funciona: digite `item.qtd` ou até `total = 100`, e veja o que muda.

> [!atencao] O debugger esquecido
>
> Publicado, ele congela a página de quem estiver com o DevTools aberto. A regra `no-debugger` do ESLint barra. Melhor ainda é clicar no **número da linha** no painel Sources: o efeito é igual, e nada entra no código.
