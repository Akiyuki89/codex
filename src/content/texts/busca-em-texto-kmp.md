> [!definicao]
>
> **Buscar um padrão** é achar onde uma palavra aparece dentro de um texto. O método **ingênuo** testa cada posição, letra por letra. O **KMP**, de Knuth, Morris e Pratt, usa o que já foi lido para **não comparar duas vezes** a mesma letra do texto.

> [!analogia] Seguir a música de ouvido
>
> Você espera o refrão "lá lá lá **li**". Ouviu "lá lá lá", e veio outro "lá". O ingênuo desiste, **rebobina a fita** e recomeça da segunda nota. Quem tem bom ouvido pensa: "ouvi quatro lás; os **três últimos** já servem de começo". E continua ouvindo, sem rebobinar.

```animacao
refrao-sem-rebobinar-js
```

## O ingênuo

```js ingenuo.js
function buscar(texto, padrao) {
  let comparacoes = 0
  for (let i = 0; i + padrao.length <= texto.length; i++) {
    let j = 0
    while (j < padrao.length) {
      comparacoes++
      if (texto[i + j] !== padrao[j]) break
      j++
    }
    if (j === padrao.length) return { posicao: i, comparacoes }
  }
  return { posicao: -1, comparacoes }
}

console.log(buscar('sorvete de uva', 'uva'))
console.log(buscar('a'.repeat(1000) + 'b', 'a'.repeat(50) + 'b'))
```

O resultado:

```text saída
{ posicao: 11, comparacoes: 14 }
{ posicao: 950, comparacoes: 48501 }
```

Em texto comum, vai muito bem: quase sempre erra na primeira letra. No segundo caso, cheio de repetição, ele compara 51 letras em **cada** posição. O pior caso é O(n × m).

## A tabela do KMP

Para cada pedaço do padrão, a tabela responde: **qual o maior começo que também é fim?**

```js tabela.js
export function tabela(padrao) {
  const t = [0]
  let k = 0
  for (let i = 1; i < padrao.length; i++) {
    while (k > 0 && padrao[i] !== padrao[k]) k = t[k - 1]
    if (padrao[i] === padrao[k]) k++
    t.push(k)
  }
  return t
}

const p = 'ababc'
tabela(p).forEach((v, i) => console.log(p.slice(0, i + 1).padEnd(6), v))
```

```text saída
a      0
ab     0
aba    1
abab   2
ababc  0
```

Em `abab`, o começo `ab` é igual ao fim `ab`: 2. Se o erro acontecer **depois** de `abab`, não precisamos voltar: as duas últimas letras já contam como as duas primeiras de uma nova tentativa.

## A busca

```js kmp.js
import { tabela } from './tabela.js'

function kmp(texto, padrao) {
  const t = tabela(padrao)
  let j = 0
  let comparacoes = 0
  for (let i = 0; i < texto.length; i++) {
    while (j > 0 && (comparacoes++, texto[i] !== padrao[j])) j = t[j - 1]
    if (j === 0) comparacoes++
    if (texto[i] === padrao[j]) j++
    if (j === padrao.length) return { posicao: i - j + 1, comparacoes }
  }
  return { posicao: -1, comparacoes }
}

console.log(kmp('abababc', 'ababc'))
console.log(kmp('a'.repeat(1000) + 'b', 'a'.repeat(50) + 'b'))
```

O resultado:

```text saída
{ posicao: 2, comparacoes: 8 }
{ posicao: 950, comparacoes: 1951 }
```

O mesmo caso difícil, com cerca de 25 vezes menos comparações. Repare que `i` só cresce: o texto é lido **uma vez**. O custo é O(n + m).

Siga `abababc` procurando `ababc`:

| Lido até aqui | Casou | O que o KMP faz |
| --- | --- | --- |
| `abab` | 4 letras | Espera um `c` |
| `ababa` | Veio `a` | A tabela diz 2: fica com `ab`, e o `a` casa |
| `ababab` | 4 letras | Espera um `c` de novo |
| `abababc` | 5 letras | Achou, na posição 2 |

## Outros nomes que você vai ouvir

| Algoritmo | Ideia |
| --- | --- |
| Boyer-Moore | Compara do fim para o começo e **salta** trechos inteiros |
| Rabin-Karp | Compara um hash da janela, e não as letras; bom para vários padrões |
| Aho-Corasick | Procura muitas palavras de uma vez, com uma [trie](/conceitos/trie) |

> [!atencao] Não reescreva o indexOf
>
> Os motores de JavaScript já escolhem o método conforme o tamanho do padrão, em código nativo. `texto.includes('uva')` ganha de qualquer versão sua. O KMP vale quando os dados chegam **aos poucos** e não dá para voltar, como em uma transmissão, e pela ideia de aproveitar o trabalho feito.
