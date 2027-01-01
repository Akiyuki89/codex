> [!definicao]
>
> Um arquivo só mostra aos outros o que **exporta**. Com **exportação nomeada**, cada coisa sai com o seu nome. Com **exportação padrão**, o arquivo tem um item principal, e quem importa escolhe como chamá-lo.

> [!analogia] O balcão e a vitrine
>
> Cada loja da rua é um arquivo. Na **vitrine**, os produtos têm etiqueta: você pede "a calda de uva" e leva exatamente ela (nomeada). Algumas lojas têm também **o prato da casa**: você só diz "me vê o da casa", e chama como quiser quando chegar em casa (padrão).

```animacao
vitrine-e-prato-da-casa-js
```

## Nomeada

```js precos.js
export const TAXA = 2

export function total(bolas) {
  return bolas * 8 + TAXA
}

const segredo = 'receita da calda'
```

```js nomeada.js
import { total, TAXA } from './precos.js'
import { total as calcular } from './precos.js'

console.log(total(2), TAXA, calcular(1))
```

```text saída
18 2 10
```

Com `as`, você muda o nome só neste arquivo. O `segredo` não foi exportado: ninguém de fora o alcança.

## Padrão

```js Pote.js
export default class Pote {
  constructor(sabor) {
    this.sabor = sabor
  }
}
```

```js padrao.js
import Pote from './Pote.js'
import QualquerNome from './Pote.js'

console.log(new Pote('uva').sabor, Pote === QualquerNome)
```

O resultado:

```text saída
uva true
```

## Lado a lado

| | Nomeada | Padrão |
| --- | --- | --- |
| Quantas por arquivo | Quantas quiser | Uma |
| Importar | `import { total } from` | `import Pote from` |
| Nome na chegada | O mesmo, ou com `as` | Livre |
| Renomear pelo editor | Muda em todo lugar | Cada arquivo tem o seu |
| Comum em | Funções e utilidades | Componentes e arquivos de configuração |

Na dúvida, **nomeada**. Errou o nome, o programa avisa logo:

```js errado.js
import { totall } from './precos.js'
```

O resultado:

```text saída
SyntaxError: The requested module './precos.js' does not provide an export named 'totall'
```

## Levar tudo, e repassar

```js loja.js
export { total } from './precos.js'
export { default as Pote } from './Pote.js'
```

```js tudo.js
import * as precos from './precos.js'
import { total, Pote } from './loja.js'

console.log(Object.keys(precos))
console.log(total(1), new Pote('coco').sabor)
```

O resultado:

```text saída
[ 'TAXA', 'total' ]
10 coco
```

`* as precos` junta as exportações em um objeto. E `loja.js` é uma **recepção**: repassa o que vem de outros arquivos, para quem usa importar de um lugar só.

> [!atencao] Chaves de import não são desestruturação
>
> Parecem, mas têm regras próprias: para renomear é `{ total as t }`, e não `{ total: t }`. E importar sem chaves algo que foi exportado com nome é o erro número um de quem começa.
