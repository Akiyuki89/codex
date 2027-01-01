> [!definicao]
>
> **`Intl`** é a caixa de formatação da linguagem. Ela sabe como cada país escreve números, dinheiro, datas, listas e plurais. Você diz o idioma, e ela cuida dos detalhes.

> [!analogia] O atendente que fala todas as línguas
>
> Um turista americano lê "1.234" como "um vírgula dois". Um brasileiro lê "mil duzentos e trinta e quatro". A Bia contratou um **intérprete**: ela diz o valor, aponta o cliente, e ele escreve a plaquinha do jeito que **aquele cliente** entende.

```animacao
interprete-do-balcao-js
```

## Números e dinheiro

```js dinheiro.js
const valor = 1234567.891

console.log(new Intl.NumberFormat('pt-BR').format(valor))
console.log(new Intl.NumberFormat('en-US').format(valor))
console.log(new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor))
console.log(new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' }).format(valor))
console.log(new Intl.NumberFormat('pt-BR', { notation: 'compact' }).format(valor))
console.log(new Intl.NumberFormat('pt-BR', { style: 'unit', unit: 'kilometer-per-hour' }).format(60))
```

O resultado:

```text saída
1.234.567,891
1,234,567.891
R$ 1.234.567,89
￥1,234,568
1,2 mi
60 km/h
```

O iene não tem centavos, e o `Intl` já sabia.

> [!nao] Atenção: moeda não é câmbio
>
> `currency: 'USD'` só troca o **símbolo**. Ele não converte reais em dólares.

## Listas com "e" no lugar certo

```js listas.js
const sabores = ['uva', 'coco', 'menta']

console.log(new Intl.ListFormat('pt-BR', { type: 'conjunction' }).format(sabores))
console.log(new Intl.ListFormat('pt-BR', { type: 'disjunction' }).format(sabores))
console.log(new Intl.ListFormat('en', { type: 'conjunction' }).format(sabores))
```

O resultado:

```text saída
uva, coco e menta
uva, coco ou menta
uva, coco, and menta
```

## Há quanto tempo

```js tempo.js
const rel = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' })

console.log(rel.format(-1, 'day'))
console.log(rel.format(-3, 'day'))
console.log(rel.format(2, 'week'))
console.log(rel.format(0, 'day'))
```

O resultado:

```text saída
ontem
há 3 dias
em 2 semanas
hoje
```

Com `numeric: 'auto'`, ele troca "há 1 dia" por **ontem**. Cabe a você calcular o número e escolher a unidade.

## Plurais

Em português parece só "um ou vários". Em outras línguas há três, quatro, seis formas:

```js plural.js
const pt = new Intl.PluralRules('pt-BR')
const ru = new Intl.PluralRules('ru')

console.log([1, 2, 5].map((n) => pt.select(n)))
console.log([1, 2, 5].map((n) => ru.select(n)))

const textos = { one: 'bola', other: 'bolas' }
const bolas = (n) => `${n} ${textos[pt.select(n)]}`
console.log(bolas(1), bolas(4))
```

O resultado:

```text saída
[ 'one', 'other', 'other' ]
[ 'one', 'few', 'many' ]
1 bola 4 bolas
```

O `PluralRules` diz **qual forma** usar. As palavras são suas.

| Quero mostrar | Ferramenta |
| --- | --- |
| Dinheiro, porcentagem, unidades | `NumberFormat` |
| Data e hora | `DateTimeFormat` |
| "a, b e c" | `ListFormat` |
| "há 3 dias" | `RelativeTimeFormat` |
| Singular ou plural | `PluralRules` |
| Ordem alfabética | `Collator` |
| Contar letras de verdade | `Segmenter` |

> [!atencao] Crie uma vez só
>
> Montar um formatador custa caro; usar custa pouco. Dentro de um laço de mil linhas, `new Intl.NumberFormat(...)` a cada volta deixa a tela lenta. Guarde em um `const` fora do laço.
