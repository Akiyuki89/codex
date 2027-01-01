> [!definicao]
>
> Um **realm** ("reino", "mundo") é um ambiente completo de JavaScript, com o seu próprio objeto global e as suas próprias versões de `Array`, `Object`, `Error` e de todo o resto. Cada página, cada `iframe` e cada worker tem o seu. Objetos podem passar de um mundo para outro, e aí surgem surpresas.

> [!analogia] Duas filiais, dois carimbos
>
> Cada filial da Bia tem o **seu** carimbo "pote aprovado". Os carimbos são iguais no desenho, e são peças diferentes. Se a matriz confere perguntando "este pote foi carimbado com **o nosso** carimbo?", o pote da filial é reprovado, e está ótimo. A pergunta certa é outra: "isto **é** um pote?".

```animacao
carimbos-das-filiais-js
```

## O susto, em uma página de verdade

```html pagina.html
<!doctype html>
<iframe></iframe>
<script>
  const ArrayDoIframe = frames[0].Array
  const lista = new ArrayDoIframe('uva', 'coco')

  console.log('tem 2 itens?', lista.length === 2)
  console.log('instanceof Array:', lista instanceof Array)
  console.log('Array.isArray:', Array.isArray(lista))
  console.log('mesma classe?', ArrayDoIframe === Array)
</script>
```

O resultado:

```text saída
tem 2 itens? true
instanceof Array: false
Array.isArray: true
mesma classe? false
```

A lista funciona em tudo. Mas `instanceof` pergunta se ela nasceu **desta** classe `Array`, e ela nasceu da outra.

## No Node.js também

O módulo `node:vm` cria um mundo novo. Ferramentas de teste, como o Jest, o usam para isolar cada arquivo:

```js vm.js
import vm from 'node:vm'

const lista = vm.runInNewContext('["uva", "coco"]')
const erro = vm.runInNewContext('new TypeError("acabou o gelo")')

console.log(lista instanceof Array, Array.isArray(lista))
console.log(erro instanceof Error, Error.isError(erro))
console.log(lista.constructor.name, lista.constructor === Array)
```

```text saída
false true
false true
Array false
```

`Error.isError` chegou ao padrão em 2026, justamente para este caso.

## O que atravessa e o que não

```js atravessa.js
import vm from 'node:vm'

const la = (codigo) => vm.runInNewContext(codigo)

console.log('texto: ', la('"uva"') === 'uva')
console.log('Symbol.iterator: ', la('Symbol.iterator') === Symbol.iterator)
console.log('Symbol.for: ', la('Symbol.for("bia")') === Symbol.for('bia'))
console.log('Object: ', la('Object') === Object)
console.log('for...of funciona: ', [...la('["uva"]')])
```

O resultado:

```text saída
texto:  true
Symbol.iterator:  true
Symbol.for:  true
Object:  false
for...of funciona:  [ 'uva' ]
```

Valores simples são iguais em toda parte. Os [symbols conhecidos](/conceitos/symbols-conhecidos) e os registrados com `Symbol.for` também são os mesmos, e é por isso que `for...of` percorre uma lista de outro mundo sem reclamar.

## Como testar tipos sem cair nisso

| Em vez de | Use |
| --- | --- |
| `x instanceof Array` | `Array.isArray(x)` |
| `x instanceof Error` | `Error.isError(x)` |
| `x instanceof Promise` | `typeof x?.then === 'function'` |
| `x instanceof Date` | `Object.prototype.toString.call(x) === '[object Date]'` |
| `x instanceof MinhaClasse` | Uma marca com `Symbol.for` |

```js data.js
import vm from 'node:vm'

const d = vm.runInNewContext('new Date(0)')
console.log(d instanceof Date, Object.prototype.toString.call(d))
```

O resultado:

```text saída
false [object Date]
```

## E o postMessage?

Ao mandar dados para um worker ou `iframe` com `postMessage`, o navegador **copia** o conteúdo e monta os objetos já no mundo de destino. Lá, `instanceof Array` dá verdadeiro. O problema só aparece quando você toca **diretamente** nos objetos do outro lado, como no primeiro exemplo.

> [!nao] ShadowRealm
>
> Uma proposta permite criar um mundo novo direto na linguagem, com `new ShadowRealm()`. Em janeiro de 2027 ela estava no estágio 2.7, e não existia no Node.js 26.

> [!atencao] node:vm não é uma jaula
>
> O nome sugere uma máquina separada. A documentação do Node.js avisa: **não** use o módulo para rodar código em que você não confia. Há caminhos de dentro para fora. Para isso, use um processo ou contêiner isolado.
