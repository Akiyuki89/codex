> [!definicao]
>
> **Grupo** é um trecho do molde entre parênteses, que fica **separado** no resultado. **Flag** é uma letra no fim que muda o modo da busca. **Lookaround** é espiar o que há ao lado, sem levar junto.

> [!analogia] O cortador com divisórias
>
> O cortador agora tem **divisórias**: corta a estrela e já separa as pontas (grupos). O botão do lado muda o modo: "corte **todas**", "tanto faz o **tamanho**" (flags). E há uma janelinha: "só corte a estrela **se houver um coração ao lado**". O coração fica na massa (lookahead).

```animacao
cortador-com-divisorias-js
```

## Grupos com nome

```js grupos.js
const data = /^(?<dia>\d{2})\/(?<mes>\d{2})\/(?<ano>\d{4})$/

const { dia, mes, ano } = '10/01/2027'.match(data).groups
console.log(`${ano}-${mes}-${dia}`)
```

O resultado:

```text saída
2027-01-10
```

Sem nome, seriam `resultado[1]`, `resultado[2]`… e ninguém lembraria qual é qual. Quando o parêntese serve só para juntar, sem guardar, escreva `(?:...)`.

Se não encaixar, `match` devolve `null`, e `.groups` quebra. Em código de verdade, confira antes.

## As letras do fim

| Flag | Muda |
| --- | --- |
| `i` | Ignora maiúsculas e minúsculas |
| `g` | Todas as ocorrências, e não só a primeira |
| `m` | `^` e `$` valem para cada linha |
| `s` | O `.` passa a aceitar quebra de linha |
| `u` | Entende Unicode: emojis, `\p{L}` |
| `v` | O mesmo que `u`, com mais operações entre conjuntos |
| `y` | Só na posição exata onde parou |

```js flags.js
const texto = 'Uva\nuva\nUVA verde'

console.log(texto.match(/uva/))
console.log(texto.match(/uva/gi))
console.log(texto.match(/^uva$/gim))
```

O resultado:

```text saída
[ 'uva', index: 4, input: 'Uva\nuva\nUVA verde', groups: undefined ]
[ 'Uva', 'uva', 'UVA' ]
[ 'Uva', 'uva' ]
```

## Espiar sem levar

```js espiar.js
const texto = 'uva 8 reais, 3 bolas, coco 9 reais'

console.log(texto.match(/\d+(?= reais)/g))
console.log(texto.match(/\d+(?! reais)\b/g))
console.log('R$ 15 e US$ 20'.match(/(?<=R\$ )\d+/g))
```

O resultado:

```text saída
[ '8', '9' ]
[ '3' ]
[ '15' ]
```

| Escrita | Nome | Condição |
| --- | --- | --- |
| `x(?=y)` | Lookahead | Vem `y` **depois** |
| `x(?!y)` | Lookahead negativo | **Não** vem `y` depois |
| `(?<=y)x` | Lookbehind | Tem `y` **antes** |
| `(?<!y)x` | Lookbehind negativo | **Não** tem `y` antes |

O "reais" foi conferido e ficou de fora da resposta.

## Gulosa ou contida

```js gulosa.js
const texto = '"uva" e "coco"'

console.log(texto.match(/".+"/)[0])
console.log(texto.match(/".+?"/)[0])
```

O resultado:

```text saída
"uva" e "coco"
"uva"
```

`+` e `*` pegam **o máximo** que conseguem. Com `?` depois, pegam **o mínimo**.

> [!atencao] Flag g com test lembra onde parou
>
> A mesma regex com `g` chamada duas vezes com `test` pode responder sim e depois não, no mesmo texto: ela guarda a posição em `lastIndex`. Para `test`, não use `g`.
