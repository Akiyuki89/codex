> [!definicao]
>
> Um **palíndromo** é igual lido de frente para trás e de trás para frente: "ovo", "arara". Um **anagrama** é uma palavra formada com **as mesmas letras** de outra: "amor" e "roma".

> [!analogia] O colar e as contas
>
> Um **palíndromo** é um colar de contas coloridas que fica igual se você o vira. Para conferir, pegue as duas pontas e vá aproximando os dedos: as cores devem bater par a par. Um **anagrama** é desmanchar o colar e montar outro com **as mesmas contas**. Não importa a ordem, só quantas há de cada cor.

```animacao
colar-de-contas-js
```

## Limpar primeiro

```js limpar.js
export const limpar = (texto) =>
  texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')

console.log(limpar('Socorram-me, subi no ônibus em Marrocos!'))
console.log(limpar('Ação'))
```

```text saída
socorrammesubinoonibusemmarrocos
acao
```

`normalize('NFD')` separa cada letra do seu acento, e a linha seguinte joga os acentos fora. Sem isso, o "ô" de "ônibus" nunca bateria com o "o" do outro lado.

## Palíndromo

```js palindromo.js
import { limpar } from './limpar.js'

function ehPalindromo(frase) {
  const t = limpar(frase)
  for (let a = 0, b = t.length - 1; a < b; a++, b--) {
    if (t[a] !== t[b]) return false
  }
  return true
}

for (const f of ['Socorram-me, subi no ônibus em Marrocos!', 'arara', 'sorvete']) {
  console.log(ehPalindromo(f), '-', f)
}
```

O resultado:

```text saída
true - Socorram-me, subi no ônibus em Marrocos!
true - arara
false - sorvete
```

São [dois ponteiros](/conceitos/dois-ponteiros), das pontas para o meio. Na primeira diferença, acaba. Para "sorvete", bastou comparar o `s` com o `e`.

A versão mais conhecida é `t === [...t].reverse().join('')`. Está certa, é curta e cria um texto novo inteiro mesmo quando a primeira letra já entregaria a resposta.

## Anagrama

```js anagrama.js
function saoAnagramas(a, b) {
  if (a.length !== b.length) return false
  const saldo = new Map()
  for (const l of a) saldo.set(l, (saldo.get(l) ?? 0) + 1)
  for (const l of b) {
    if (!saldo.get(l)) return false
    saldo.set(l, saldo.get(l) - 1)
  }
  return true
}

console.log(saoAnagramas('amor', 'roma'), saoAnagramas('ovo', 'voo'))
console.log(saoAnagramas('arara', 'ararr'))
```

O resultado:

```text saída
true true
false
```

A primeira palavra **deposita** letras, a segunda **gasta**. Se tentar gastar uma que não tem, não é anagrama. Uma passada em cada: O(n).

Ordenar as letras das duas e comparar também funciona, em O(n log n). É melhor quando você quer **agrupar** muitas palavras.

| Jeito | Tempo | Espaço extra |
| --- | --- | --- |
| Palíndromo invertendo | O(n) | O(n) |
| Palíndromo com dois ponteiros | O(n) | O(1), fora a limpeza |
| Anagrama contando | O(n) | O(letras diferentes) |
| Anagrama ordenando | O(n log n) | O(n) |

## O maior palíndromo dentro de um texto

```js maior.js
function maiorPalindromo(t) {
  let melhor = ''
  for (let centro = 0; centro < t.length; centro++) {
    for (const largura of [0, 1]) {
      let a = centro
      let b = centro + largura
      while (a >= 0 && b < t.length && t[a] === t[b]) {
        if (b - a + 1 > melhor.length) melhor = t.slice(a, b + 1)
        a--
        b++
      }
    }
  }
  return melhor
}

console.log(maiorPalindromo('abananada'), maiorPalindromo('xxabbay'))
```

O resultado:

```text saída
anana abba
```

Agora o caminho é o inverso: escolhe-se um **centro** e abre-se para os lados. A largura 1 cobre os de tamanho par, como "abba", em que o centro fica entre duas letras. Custa O(n²).

> [!atencao] length não conta emojis
>
> `'😀'.length` é 2, e `split('')` corta o emoji ao meio. Use `[...texto]`, que respeita cada símbolo. Para famílias e bandeiras, feitas de vários símbolos, só o `Intl.Segmenter` acerta.
