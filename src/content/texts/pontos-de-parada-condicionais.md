> [!definicao]
>
> Um **ponto de parada condicional** só congela o programa quando uma **expressão** é verdadeira. Um **logpoint** não para: imprime uma mensagem, sem você editar o arquivo.

> [!analogia] O segurança com a foto
>
> Parar **todo mundo** na porta para achar uma pessoa leva o dia. Com uma **foto** na mão, o segurança deixa passar mil e para **uma**.

```animacao
seguranca-com-foto-js
```

## Criar

No painel **Sources** (ou no editor), clique com o **botão direito** no número da linha:

| Opção | Para quê |
| --- | --- |
| *Add conditional breakpoint* | `item.qtd > 100`, `cliente.id === 482` |
| *Add logpoint* | `'item', item.nome, total` |
| *Never pause here* | Ignorar uma linha chata |

Em um laço de dez mil voltas, `i === 9998` leva você direto ao fim.

## Parar sem saber a linha

Às vezes você vê o efeito, e não sabe **quem** o causou:

| Quero parar quando | Onde |
| --- | --- |
| Alguém mudar este elemento | Elements → botão direito → *Break on* |
| Sair um pedido para `/pagar` | Sources → *XHR/fetch Breakpoints* |
| Houver um clique, uma tecla | Sources → *Event Listener Breakpoints* |
| Um erro for lançado | Sources → *Pause on uncaught exceptions* |

O primeiro resolve o clássico "**alguma coisa** apaga esta classe e não sei o quê".

## No código, quando não há painel

```js condicao.js
const itens = [{ nome: 'uva', qtd: 2 }, { nome: 'coco', qtd: -1 }]

for (const item of itens) {
  if (item.qtd < 0) {
    // debugger          ← pararia só aqui
    console.log('suspeito:', item)
  }
}
```

O resultado:

```text saída
suspeito: { nome: 'coco', qtd: -1 }
```

Pelo console do Chrome há também um atalho: `debug(nomeDaFuncao)` para na próxima vez em que ela for chamada, e `undebug(nomeDaFuncao)` desfaz.

> [!atencao] A condição também é código
>
> `cliente.id = 482`, com um só igual, **muda** o cliente toda vez que a linha passa, e para sempre. Use `===`. E uma condição cara em um laço quente deixa tudo lento enquanto o ponto estiver ligado.
