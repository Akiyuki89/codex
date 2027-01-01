> [!definicao]
>
> O motor de regex trabalha por **tentativa**: se um caminho falha, ele **volta** e tenta outro. Com certos moldes, o número de caminhos **dobra** a cada letra do texto. Com 30 letras, são mais de um bilhão, e o programa congela.

> [!analogia] O labirinto de corredores iguais
>
> Para provar que **não há saída**, você precisa andar por todos os corredores. Se cada cruzamento tem duas opções que levam ao mesmo lugar, um labirinto de 10 cruzamentos tem mil caminhos, e um de 30 tem um bilhão. O problema não é o tamanho: são os **caminhos repetidos**.

```animacao
labirinto-de-corredores-js
```

## Ver crescer

O molde `^(\d+)+$` quer "um ou mais números". Repare na repetição **dentro** da repetição. Em um texto que quase encaixa, com uma letra no fim:

```js cresce.js
const ruim = /^(\d+)+$/

const tempo = (n) => {
  const texto = '1'.repeat(n) + 'x'
  const t = performance.now()
  ruim.test(texto)
  return performance.now() - t
}

tempo(10) // aquece o motor
const a = tempo(20)
const b = tempo(24)
console.log('4 números a mais custaram mais de 5 vezes o tempo?', b / a > 5)
```

O resultado:

```text saída
4 números a mais custaram mais de 5 vezes o tempo? true
```

Cada número a mais **dobra** o trabalho, então quatro a mais multiplicam por 16. Com 35 números, a resposta levaria minutos.

Por quê? `1111` pode ser dividido como `1111`, `111+1`, `11+11`, `1+1+1+1`… Como nenhuma divisão dá certo, ele testa **todas**.

## A cura

Dê um caminho só:

```js cura.js
const bom = /^\d+$/

const t = performance.now()
console.log(bom.test('1'.repeat(100_000) + 'x'))
console.log('menos de 50 ms?', performance.now() - t < 50)
```

O resultado:

```text saída
false
menos de 50 ms? true
```

Cem mil números, e a resposta veio na hora.

## Os desenhos perigosos

| Desenho | Por que é perigoso | Troque por |
| --- | --- | --- |
| `(a+)+` | Repetição dentro de repetição | `a+` |
| `(a\|a)*` | Duas opções iguais | `a*` |
| `(\w+\s?)+$` | O espaço opcional cola os grupos | `\w+(\s\w+)*` |
| `.*.*=` | Dois "qualquer coisa" seguidos | `[^=]*=` |

A pergunta que resolve: **o mesmo texto pode ser dividido de mais de um jeito por este molde?** Se pode, desconfie.

## Por que isso é segurança

No servidor, o Node.js atende todo mundo na mesma linha de trabalho. Se um formulário passa um texto de fora por um molde ruim, **uma pessoa** congela o site para todas. Esse problema tem nome: ReDoS.

Três cuidados, que funcionam juntos:

1. **Limite o tamanho** antes de testar: um nome com mais de 100 letras já pode ser recusado.
2. **Revise** os moldes que recebem texto de fora. Há regras de linter para isso, como as do `eslint-plugin-regexp`.
3. **Prefira código comum** quando o molde ficar complicado: `split`, `includes` e `startsWith` não têm esse risco.

> [!atencao] Ela passa em todos os testes
>
> Com textos que **encaixam**, o molde ruim responde na hora. Só trava com os que **quase** encaixam. Inclua nos testes um texto longo e errado no finalzinho.
