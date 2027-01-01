> [!definicao]
>
> O painel **Memory** tira **fotos do heap**: uma lista de todos os objetos vivos, quanto cada um pesa e **quem os segura**.

> [!analogia] O inventário do depósito
>
> Você fecha as portas e conta tudo. A caixinha de chaves pesa **50 gramas** (*shallow*). Mas ela segura **o armário inteiro**: sem ela, tudo aquilo iria embora (*retained*). Procure as coisas pequenas que seguram as grandes.

```animacao
inventario-do-deposito-js
```

## As três gravações

| Opção | Responde |
| --- | --- |
| *Heap snapshot* | O que existe **agora**? |
| *Allocations on timeline* | O que foi criado e **não foi embora**, e quando? |
| *Allocation sampling* | Que **função** cria mais? Pesa pouco, serve para gravações longas |

Comece pela primeira.

## As colunas

| Coluna | Quer dizer |
| --- | --- |
| *Constructor* | O tipo: `Pedido`, `Array`, `(string)` |
| *Distance* | Quantos passos até uma raiz |
| *Shallow size* | O objeto em si |
| *Retained size* | Quanto seria liberado **se ele sumisse** |

Ordene por *Retained size*. Clique em um item, e embaixo aparece **Retainers**: a corrente de quem aponta para ele. Siga até achar um nome **seu**.

## A mesma foto, pelo Node.js

```js foto.js
import { getHeapSnapshot } from 'node:v8'
import { json } from 'node:stream/consumers'

class Pedido {
  constructor(n) {
    this.numero = n
    this.itens = new Array(50).fill('uva')
  }
}
const fila = Array.from({ length: 300 }, (_, i) => new Pedido(i))

const { snapshot, nodes, strings } = await json(getHeapSnapshot())
const campos = snapshot.meta.node_fields
const tipos = snapshot.meta.node_types[0]

let quantos = 0
for (let i = 0; i < nodes.length; i += campos.length) {
  const tipo = tipos[nodes[i + campos.indexOf('type')]]
  const nome = strings[nodes[i + campos.indexOf('name')]]
  if (tipo === 'object' && nome === 'Pedido') quantos++
}
console.log('pedidos vivos na memória:', quantos >= fila.length ? 'pelo menos 300' : quantos)
```

```text saída
pedidos vivos na memória: pelo menos 300
```

`writeHeapSnapshot()` grava a foto em um arquivo que o painel Memory **abre**. É como se investiga um servidor. Ou inicie o programa com `--heapsnapshot-near-heap-limit=1`: ele fotografa sozinho quando estiver quase sem espaço.

## Dicas

- Dê **nome** às coisas: `class Pedido` aparece na lista; `{ }` some no meio de milhares de `Object`.
- Use a janela anônima: extensões também ocupam memória.
- A lixeira do painel força a limpeza.

> [!atencao] A foto contém tudo
>
> Senhas, tokens e dados de clientes que estavam na memória ficam **no arquivo**, em texto legível. Trate como uma cópia do banco: não mande por chat nem anexe em um chamado público. E tirar a foto **para** o programa por alguns segundos.
