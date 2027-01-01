> [!definicao]
>
> **Polimorfismo** quer dizer "muitas formas". Você chama o **mesmo método** em objetos diferentes, e cada um faz à sua maneira. Quem chama não precisa saber com quem está falando.

> [!analogia] O maestro
>
> O maestro faz um gesto: "**toquem**". Ele não diz ao violinista para passar o arco nem ao baterista para bater. Cada um **sabe tocar o seu**. Se chegar uma flauta nova, o gesto é o mesmo.

```animacao
gesto-do-maestro-js
```

## Sem polimorfismo

```js ifs.js
function preco(item) {
  if (item.tipo === 'casquinha') return item.bolas * 8
  if (item.tipo === 'pote') return item.gramas * 0.05
  if (item.tipo === 'picolé') return 5
  throw new Error('tipo desconhecido')
}
```

Cada produto novo obriga a voltar aqui. E haverá outra função igual para a etiqueta, outra para o estoque, outra para o relatório.

## Com polimorfismo

```js formas.js
class Casquinha {
  constructor(bolas) {
    this.bolas = bolas
  }
  preco() {
    return this.bolas * 8
  }
}

class Pote {
  constructor(gramas) {
    this.gramas = gramas
  }
  preco() {
    return this.gramas * 0.05
  }
}

const picole = { preco: () => 5 }

const pedido = [new Casquinha(2), new Pote(300), picole]
const total = pedido.reduce((soma, item) => soma + item.preco(), 0)
console.log(total)
```

O resultado:

```text saída
36
```

O `reduce` só diz "me dê o seu preço". Ele não conhece nenhum dos três tipos. Um quarto produto entra na lista, e a conta **não muda**.

Repare no `picole`: nem classe tem. Basta saber responder a `preco()`.

## Você já usa

```js usa.js
for (const x of [42, 'uva', [1, 2], new Date(0), { a: 1 }]) {
  console.log(typeof x, '→', x.toString())
}
```

O resultado:

```text saída
number → 42
string → uva
object → 1,2
object → Thu Jan 01 1970 00:00:00 GMT+0000 (Coordinated Universal Time)
object → [object Object]
```

Todos têm `toString()`, e cada um faz do seu jeito.

## Compare

| | Pilha de ifs | Polimorfismo |
| --- | --- | --- |
| Tipo novo | Mexer em todas as funções | Escrever um objeto novo |
| Operação nova | Uma função nova | Mexer em todos os tipos |
| Ver tudo de um tipo | Espalhado | Junto |
| Ver uma operação inteira | Junta | Espalhada |

As duas formas têm lugar. Se os **tipos** mudam muito, polimorfismo. Se as **operações** mudam muito e os tipos são sempre os mesmos três, a função com `switch` é honesta.

> [!atencao] Mesmo nome, mesma promessa
>
> Se em um objeto `preco()` devolve reais e em outro devolve centavos, a soma sai errada sem erro nenhum. Método com o mesmo nome precisa receber e devolver **a mesma espécie** de coisa.
