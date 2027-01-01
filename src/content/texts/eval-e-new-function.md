> [!definicao]
>
> **`eval(texto)`** pega um texto e o **executa como código**. **`new Function(texto)`** cria uma função a partir de um texto. Os dois dão ao conteúdo daquele texto os **mesmos poderes** do seu programa.

> [!analogia] Assinar um cheque em branco
>
> Dar um texto de fora ao `eval` é entregar um **cheque assinado e em branco**. Talvez a pessoa escreva "dez reais". Nada a impede de escrever outra coisa, e a assinatura é **a sua**.

```animacao
cheque-em-branco-js
```

## O que ele faz

```js basico.js
const preco = 8
console.log(eval('preco * 2'))

const dobrar = new Function('x', 'return x * 2')
console.log(dobrar(8))
```

O resultado:

```text saída
16
16
```

O `eval` enxergou até a variável `preco`, de fora do texto. Ele alcança tudo o que está em volta.

## Por que evitar

| Problema | Explicação |
| --- | --- |
| Segurança | Texto de um formulário, do endereço ou de um arquivo vira programa |
| Velocidade | O motor não consegue otimizar a função em volta |
| Ferramentas | Editor, testes e empacotador não enxergam o que há no texto |
| CSP | Uma boa política bloqueia o `eval` |

## O que usar no lugar

**Ler dados?** `JSON.parse`.

**Propriedade com nome variável?** Colchetes: `obj[campo]`, e não `eval('obj.' + campo)`.

**Escolher uma função pelo nome?** Uma tabela:

```js tabela.js
const acoes = new Map([
  ['somar', (a, b) => a + b],
  ['vezes', (a, b) => a * b],
])

const pedir = (nome, a, b) => acoes.get(nome)?.(a, b) ?? 'não conheço essa ação'
console.log(pedir('vezes', 8, 2), '|', pedir('apagar tudo', 1, 1))
```

O resultado:

```text saída
16 | não conheço essa ação
```

**Uma calculadora?** Leia você mesmo só o que aceita:

```js calculadora.js
function calcular(texto) {
  const m = /^\s*(-?\d+(?:\.\d+)?)\s*([-+*/])\s*(-?\d+(?:\.\d+)?)\s*$/.exec(texto)
  if (!m) throw new SyntaxError('Use algo como 8 * 2')
  const [, a, op, b] = m
  const contas = { '+': (x, y) => x + y, '-': (x, y) => x - y, '*': (x, y) => x * y, '/': (x, y) => x / y }
  return contas[op](Number(a), Number(b))
}

console.log(calcular('8 * 2'), calcular('9 / -3'))
try {
  calcular('fechar a loja')
} catch (erro) {
  console.log(erro.message)
}
```

O resultado:

```text saída
16 -3
Use algo como 8 * 2
```

Tudo que não é número, sinal, número é recusado. Não há caminho para outra coisa.

## Os disfarces

```js
setTimeout('avisar()', 1000)        // texto: é eval
setTimeout(() => avisar(), 1000)    // função: certo

elemento.setAttribute('onclick', texto)     // também executa texto
```

> [!nao] Alguém usa por bom motivo?
>
> Sim: ferramentas que **geram** código, como alguns motores de modelos e de validação, e os próprios consoles. O texto é fabricado por elas, e não recebido de alguém.

> [!atencao] Filtrar o texto não resolve
>
> Bloquear palavras "perigosas" antes do `eval` é uma corrida perdida: há jeitos demais de escrever a mesma coisa. A saída é não executar texto, e sim **interpretar** só o que você reconhece.
