> [!definicao]
>
> Um arquivo `.json` pode ser importado como se fosse um módulo. A linguagem pede uma **etiqueta** dizendo o que você espera receber: `with { type: 'json' }`.

> [!analogia] A caixa etiquetada
>
> Você encomendou guardanapos. Se a caixa chega sem etiqueta, pode ter qualquer coisa dentro, até um bicho. Com a etiqueta "**só guardanapos**", o porteiro confere e recusa o que não for. A etiqueta do import faz isso: se o servidor mandar um **programa** no lugar dos dados, ele não roda.

```animacao
caixa-etiquetada-js
```

## Importar

```json cardapio.json
{ "uva": 8, "coco": 9 }
```

```js importar.js
import cardapio from './cardapio.json' with { type: 'json' }

console.log(cardapio.uva)
console.log(Object.keys(cardapio))
```

```text saída
8
[ 'uva', 'coco' ]
```

## Sem a etiqueta

```js semetiqueta.js
import cardapio from './cardapio.json'
```

O resultado:

```text saída
TypeError [ERR_IMPORT_ATTRIBUTE_MISSING]: Module "file:///projeto/cardapio.json" needs an import attribute of "type: json"
```

> [!nao] assert ficou para trás
>
> Exemplos de 2022 e 2023 usam `assert { type: 'json' }`. A palavra mudou para `with`, e a antiga foi retirada do Node.js.

## Só existe o padrão

```js chaves.js
import { uva } from './cardapio.json' with { type: 'json' }
```

O resultado:

```text saída
SyntaxError: The requested module './cardapio.json' does not provide an export named 'uva'
```

O arquivo entrega **um** objeto. Abra-o na linha de baixo: `const { uva } = cardapio`. Alguns bundlers aceitam as chaves, e por isso o código funciona no projeto e falha no Node.js.

## Importar ou ler?

| | `import` com etiqueta | `fetch` ou `readFile` |
| --- | --- | --- |
| Quando carrega | Ao abrir o programa | Quando você pedir |
| Se o arquivo mudar | Continua o valor antigo | Lê o novo |
| Caminho calculado | Só com `import()` | Sim |
| Bom para | Configuração, textos fixos | Dados que mudam |

Ler na hora, no Node.js:

```js ler.js
import { readFile } from 'node:fs/promises'

const url = new URL('./cardapio.json', import.meta.url)
const cardapio = JSON.parse(await readFile(url, 'utf8'))
console.log(cardapio.coco)
```

O resultado:

```text saída
9
```

`import.meta.url` é o endereço **deste arquivo**. Com ele, o caminho funciona de qualquer pasta em que o programa for chamado.

## E imagem, estilo, texto?

`import logo from './logo.png'` não faz parte da linguagem. Quem entende é o **bundler**: Vite e outros trocam isso pelo endereço final da imagem. Para estilos, os navegadores começaram a aceitar `with { type: 'css' }`; confira a compatibilidade antes de usar.

> [!atencao] Não importe o que é segredo
>
> No navegador, tudo que você importa é **baixado pelo visitante**. Um `config.json` com senha vira público, mesmo que você só use um campo dele.
