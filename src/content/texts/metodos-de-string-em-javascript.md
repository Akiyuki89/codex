> [!definicao]
>
> Um **método** é uma função que já vem grudada em um valor. Todo texto traz dezenas deles. Você escreve um ponto, o nome e os parênteses: `texto.trim()`.

> [!analogia] A gaveta de utensílios
>
> A Bia tem uma gaveta: espátula para **limpar as bordas**, faca para **cortar**, pinça para **trocar** uma cereja, lupa para **procurar** um grão. Ela não inventa uma ferramenta a cada sorvete. Abre a gaveta e pega a certa.

```animacao
gaveta-de-utensilios-js
```

## Limpar

Quem digita em formulário deixa espaços e maiúsculas por toda parte:

```js limpar.js
const digitado = '   LÉO@Sorvete.com  '
const email = digitado.trim().toLowerCase()

console.log(`[${digitado}]`)
console.log(`[${email}]`)
```

O resultado:

```text saída
[   LÉO@Sorvete.com  ]
[léo@sorvete.com]
```

Os métodos se encadeiam: o resultado do primeiro vira a entrada do segundo.

## Procurar

```js procurar.js
const pedido = 'casquinha de uva com calda de uva'

console.log(pedido.includes('calda'))
console.log(pedido.startsWith('copo'))
console.log(pedido.endsWith('uva'))
console.log(pedido.indexOf('uva'), pedido.lastIndexOf('uva'))
console.log(pedido.indexOf('menta'))
```

O resultado:

```text saída
true
false
true
13 30
-1
```

`indexOf` devolve a posição, e **-1** quando não encontra.

## Cortar e separar

```js cortar.js
const codigo = 'PED-2027-0042'

console.log(codigo.slice(0, 3))
console.log(codigo.slice(-4))
console.log(codigo.split('-'))
console.log(['uva', 'coco'].join(' e '))
```

O resultado:

```text saída
PED
0042
[ 'PED', '2027', '0042' ]
uva e coco
```

`slice(começo, fim)` inclui o começo e **para antes do fim**. Com número negativo, conta de trás para frente.

## Trocar e completar

```js trocar.js
const frase = 'uva, uva e uva'

console.log(frase.replace('uva', 'coco'))
console.log(frase.replaceAll('uva', 'coco'))
console.log('7'.padStart(3, '0'))
console.log('-'.repeat(10))
```

O resultado:

```text saída
coco, uva e uva
coco, coco e coco
007
----------
```

## Cola rápida

| Quero | Uso |
| --- | --- |
| Tirar espaços das pontas | `trim()` |
| Saber se contém | `includes('x')` |
| Um pedaço | `slice(a, b)` |
| Transformar em lista | `split(',')` |
| Trocar todas | `replaceAll('a', 'b')` |
| Completar com zeros | `padStart(3, '0')` |
| Primeira letra maiúscula | `t[0].toUpperCase() + t.slice(1)` |
| Ordem alfabética com acentos | `a.localeCompare(b, 'pt-BR')` |

> [!atencao] substr está aposentada
>
> Em código antigo você verá `substr` e `substring`. A primeira foi marcada como ultrapassada. `slice` faz o trabalho das duas e aceita números negativos.
