> [!definicao]
>
> **Cópia rasa** duplica o objeto, mas o que está **dentro dele** continua sendo o mesmo. **Cópia profunda** duplica tudo, em todos os níveis, e as duas versões não têm mais nada em comum.

> [!analogia] Fotocópia da agenda
>
> Você tira fotocópia da agenda. Onde está escrito "telefone do Léo", a cópia tem o telefone: bom. Mas em uma página há um bilhete, "**o resto está no armário 3**". As duas agendas apontam para o **mesmo armário**. Quem esvaziar o armário esvazia para as duas.

```animacao
fotocopia-da-agenda-js
```

## A rasa, e onde ela falha

```js rasa.js
const pedido = { cliente: 'Léo', sabores: ['uva'] }
const copia = { ...pedido }

copia.cliente = 'Ana'
copia.sabores.push('coco')

console.log(pedido)
console.log(copia)
```

O resultado:

```text saída
{ cliente: 'Léo', sabores: [ 'uva', 'coco' ] }
{ cliente: 'Ana', sabores: [ 'uva', 'coco' ] }
```

O nome mudou só na cópia. Os sabores mudaram **nas duas**: a lista é uma só.

## A profunda

```js profunda.js
const pedido = { cliente: 'Léo', sabores: ['uva'], feitoEm: new Date('2027-01-10T12:00:00Z') }
const copia = structuredClone(pedido)

copia.sabores.push('coco')

console.log(pedido.sabores, copia.sabores)
console.log(copia.feitoEm instanceof Date)
```

O resultado:

```text saída
[ 'uva' ] [ 'uva', 'coco' ]
true
```

Cada uma com a sua lista, e a data continuou sendo data.

## O truque antigo, e o que ele estraga

Por muitos anos se usou `JSON.parse(JSON.stringify(obj))`:

```js json.js
const original = { quando: new Date('2027-01-10T12:00:00Z'), nota: undefined, vezes: NaN }

console.log(JSON.parse(JSON.stringify(original)))
console.log(structuredClone(original))
```

O resultado:

```text saída
{ quando: '2027-01-10T12:00:00.000Z', vezes: null }
{ quando: 2027-01-10T12:00:00.000Z, nota: undefined, vezes: NaN }
```

Pelo JSON, a data virou texto, o `undefined` sumiu e o `NaN` virou `null`.

## O que structuredClone não copia

```js limites.js
class Pote {
  constructor(sabor) {
    this.sabor = sabor
  }
}
console.log(structuredClone(new Pote('uva')) instanceof Pote)

try {
  structuredClone({ servir: () => 'oi' })
} catch (erro) {
  console.log(erro.name)
}
```

O resultado:

```text saída
false
DataCloneError
```

Os dados vieram, mas o objeto deixou de ser um `Pote`. E uma função não pode ser clonada.

| | `{ ...o }` | `structuredClone(o)` | JSON ida e volta |
| --- | --- | --- | --- |
| Profundidade | Uma camada | Tudo | Tudo |
| Datas, Map, Set | Compartilha | Copia | Estraga |
| Funções | Compartilha | **Erro** | Somem |
| Velocidade | Muito rápida | Mais lenta | Mais lenta |

> [!atencao] Você raramente precisa da profunda
>
> Para mudar um campo, copie **só o caminho até ele**: `{ ...pedido, sabores: [...pedido.sabores, 'coco'] }`. É mais rápido e deixa claro o que mudou.
