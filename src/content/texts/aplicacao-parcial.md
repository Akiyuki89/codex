> [!definicao]
>
> **Aplicação parcial** é pegar uma função que já existe, **deixar alguns argumentos preenchidos** e receber de volta uma função nova, que só pede os que faltam.

> [!analogia] O formulário meio preenchido
>
> O formulário de encomenda tem cinco campos: loja, cidade, cliente, sabor e quantidade. Loja e cidade são sempre os mesmos. A Bia preenche os dois **uma vez**, tira cem cópias e deixa no balcão. Quem atende só escreve o que muda. O formulário original continua em branco na gaveta.

```animacao
formulario-meio-preenchido-js
```

## Com uma seta

```js seta.js
function encomenda(loja, cidade, cliente, sabor) {
  return `[${loja}, ${cidade}] ${cliente}: ${sabor}`
}

const encomendaDaBia = (cliente, sabor) => encomenda('Sorveteria da Bia', 'Recife', cliente, sabor)

console.log(encomendaDaBia('Léo', 'uva'))
console.log(encomendaDaBia('Ana', 'coco'))
```

O resultado:

```text saída
[Sorveteria da Bia, Recife] Léo: uva
[Sorveteria da Bia, Recife] Ana: coco
```

A função original não mudou. Criamos uma segunda, com dois campos já escritos.

## Com bind

O `bind` é conhecido por prender o `this`, mas ele também aceita argumentos:

```js bind.js
function encomenda(loja, cidade, cliente, sabor) {
  return `[${loja}, ${cidade}] ${cliente}: ${sabor}`
}

const daBia = encomenda.bind(null, 'Sorveteria da Bia', 'Recife')

console.log(daBia('Rui', 'menta'))
console.log(daBia.name, daBia.length)
```

O resultado:

```text saída
[Sorveteria da Bia, Recife] Rui: menta
bound encomenda 2
```

O `null` ocupa o lugar do `this`, que esta função não usa. Depois dele vêm os valores, **na ordem** dos parâmetros. Repare no `length`: dos quatro argumentos, sobraram dois.

## Uma função para qualquer caso

```js parcial.js
const parcial = (f, ...prontos) => (...resto) => f(...prontos, ...resto)

const avisar = (nivel, hora, texto) => `${nivel} ${hora} ${texto}`

const erro = parcial(avisar, 'ERRO')
const erroDaManha = parcial(avisar, 'ERRO', '09:00')

console.log(erro('14:30', 'freezer parou'))
console.log(erroDaManha('faltou luz'))
```

O resultado:

```text saída
ERRO 14:30 freezer parou
ERRO 09:00 faltou luz
```

Uma linha resolve. `prontos` guarda o que já foi decidido, e `resto` recebe o que chegar depois.

## Currying é parecido, e não é igual

```js compara.js
const soma3 = (a, b, c) => a + b + c

const somaCurry = (a) => (b) => (c) => a + b + c
const somaParcial = (b, c) => soma3(10, b, c)

console.log(somaCurry(10)(20)(30))
console.log(somaParcial(20, 30))
```

O resultado:

```text saída
60
60
```

| | Currying | Aplicação parcial |
| --- | --- | --- |
| O que muda | A **forma** da função: um argumento por etapa | Alguns valores ficam **decididos** |
| Quantos por vez | Sempre um | Quantos você quiser |
| Quantas chamadas depois | Uma para cada argumento que falta | Uma só |
| Precisa reescrever a função | Sim, ou passar por `curry` | Não |

## E se o valor fixo for o do meio?

`bind` e `parcial` preenchem do **começo** para o fim. Para fixar o segundo ou o último, use a seta:

```js meio.js
const potencia = (base, expoente) => base ** expoente

const aoQuadrado = (base) => potencia(base, 2)
const doisElevadoA = potencia.bind(null, 2)

console.log(aoQuadrado(5), doisElevadoA(5))
```

O resultado:

```text saída
25 32
```

`5²` é 25, e `2⁵` é 32. Um engano na ordem aqui não dá erro nenhum: dá um número errado.

```ramos
Como fixar argumentos?
São os primeiros, e a função usa this -> bind
Está no meio ou no fim -> uma seta que chama a original
Você vai fixar um de cada vez, em momentos diferentes -> currying
```

> [!atencao] O valor é guardado na hora em que você escreve
>
> `parcial(avisar, 'ERRO', horaAtual())` calcula a hora **uma vez**, no momento da criação, e a repete para sempre. Se o valor precisa ser novo a cada chamada, deixe a conta dentro de uma seta: `(texto) => avisar('ERRO', horaAtual(), texto)`.
