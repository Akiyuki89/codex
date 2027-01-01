> [!definicao]
>
> **Spread** (espalhar) pega uma lista ou um objeto e **abre** em pedaços soltos. **Rest** (o resto) faz o contrário: **recolhe** pedaços soltos em uma lista. O sinal é o mesmo: `...`.

> [!analogia] O saco de confeitos
>
> **Espalhar** é virar o saco em cima do bolo: os confeitos ficam soltos. **Recolher** é passar a mão na mesa e juntar os que sobraram de volta no saco. Mesmos confeitos, mesma mão, movimentos opostos.

```animacao
saco-de-confeitos-js
```

## Espalhar listas

```js listas.js
const frutas = ['uva', 'coco']
const cremes = ['baunilha']

console.log([...frutas, ...cremes, 'menta'])
console.log(Math.max(...[3, 9, 4]))
console.log([...'Bia'])
```

O resultado:

```text saída
[ 'uva', 'coco', 'baunilha', 'menta' ]
9
[ 'B', 'i', 'a' ]
```

Tudo que dá para percorrer dá para espalhar, até um texto.

## Espalhar objetos

```js objetos.js
const padrao = { bolas: 1, calda: false, recipiente: 'copo' }
const pedido = { bolas: 3 }

console.log({ ...padrao, ...pedido })
console.log({ ...pedido, ...padrao })
```

O resultado:

```text saída
{ bolas: 3, calda: false, recipiente: 'copo' }
{ bolas: 1, calda: false, recipiente: 'copo' }
```

Quando a mesma chave aparece duas vezes, **vale a última**. Por isso os padrões vão primeiro, e a escolha da pessoa, depois.

## Recolher o que sobrou

```js rest.js
function servir(cliente, ...sabores) {
  console.log(cliente, 'pediu', sabores.length, 'sabores:', sabores)
}

servir('Léo', 'uva', 'coco', 'menta')

const [primeiro, ...fila] = ['Ana', 'Rui', 'Eva']
console.log(primeiro, fila)

const { senha, ...publico } = { nome: 'Bia', senha: '123', cidade: 'Recife' }
console.log(publico)
```

O resultado:

```text saída
Léo pediu 3 sabores: [ 'uva', 'coco', 'menta' ]
Ana [ 'Rui', 'Eva' ]
{ nome: 'Bia', cidade: 'Recife' }
```

O último exemplo é muito usado: criar uma versão do objeto **sem** um campo.

## Como saber qual é qual

| Onde está | Faz | Exemplo |
| --- | --- | --- |
| Dentro de `[ ]` ou `{ }` à direita do `=` | Espalha | `const b = [...a]` |
| Na **chamada** da função | Espalha | `soma(...numeros)` |
| À **esquerda** do `=` | Recolhe | `const [x, ...resto] = a` |
| Nos **parâmetros** da função | Recolhe | `function f(...itens)` |

O recolhedor é sempre o **último**. `(...itens, fim)` é erro: depois do resto não sobra nada.

> [!atencao] Espalhar copia só a primeira camada
>
> `{ ...pedido }` cria um objeto novo, mas uma lista dentro dele continua **compartilhada** com o original. Para copiar até o fundo, `structuredClone`.
