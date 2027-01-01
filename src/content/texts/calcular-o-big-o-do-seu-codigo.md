> [!definicao]
>
> Calcular o Big O é **contar quantas vezes** a parte que mais se repete vai rodar, em função do tamanho da entrada. Depois, joga-se fora o que pouco importa quando a entrada é grande.

> [!analogia] Estimar a conta do mutirão
>
> A Bia quer saber quanto demora para preparar a festa. "Lavar **cada** copo" cresce com os convidados. "Para **cada** convidado, cumprimentar **cada** convidado" cresce muito mais. "Ligar o som" é uma vez só. Para estimar, ela não soma os segundos: procura a tarefa que **mais cresce**, porque em uma festa grande é ela que manda.

```animacao
conta-do-mutirao-js
```

## Regra 1: em sequência, soma e fica o maior

```js sequencia.js
function resumo(precos) {
  let total = 0
  for (const p of precos) total += p

  let maior = -Infinity
  for (const p of precos) if (p > maior) maior = p

  return { total, maior }
}

console.log(resumo([8, 12, 9]))
```

O resultado:

```text saída
{ total: 29, maior: 12 }
```

Dois laços, um **depois** do outro: n + n = 2n. Joga-se fora o 2: **O(n)**. Dobrar a lista dobra o trabalho, e é só isso que o Big O quer dizer.

## Regra 2: um dentro do outro, multiplica

```js dentro.js
function pares(nomes) {
  const duplas = []
  for (let i = 0; i < nomes.length; i++) {
    for (let j = i + 1; j < nomes.length; j++) duplas.push(nomes[i] + '+' + nomes[j])
  }
  return duplas
}

console.log(pares(['Ana', 'Rui', 'Eva', 'Léo']))
```

O resultado:

```text saída
[ 'Ana+Rui', 'Ana+Eva', 'Ana+Léo', 'Rui+Eva', 'Rui+Léo', 'Eva+Léo' ]
```

O laço de dentro encolhe a cada volta: 3, depois 2, depois 1. A soma é n(n−1)/2. Tirando a divisão e o termo menor, sobra **O(n²)**.

## Regra 3: cortou pela metade, é log

```js metade.js
function quantasDivisoes(n) {
  let vezes = 0
  while (n > 1) {
    n = Math.floor(n / 2)
    vezes++
  }
  return vezes
}

console.log(quantasDivisoes(8), quantasDivisoes(1024), quantasDivisoes(1_000_000))
```

O resultado:

```text saída
3 10 19
```

Se o problema encolhe por uma **divisão** a cada passo, é O(log n). Se encolhe de um em um, é O(n).

## Regra 4: procure os laços escondidos

```js escondido.js
function emComum(a, b) {
  return a.filter((x) => b.includes(x))
}

function emComumRapido(a, b) {
  const noB = new Set(b)
  return a.filter((x) => noB.has(x))
}

const a = ['uva', 'coco', 'menta']
const b = ['figo', 'menta', 'uva']
console.log(emComum(a, b), emComumRapido(a, b))
```

O resultado:

```text saída
[ 'uva', 'menta' ] [ 'uva', 'menta' ]
```

A primeira tem **uma linha** e é O(a × b): `includes` percorre a lista `b` inteira, para **cada** item de `a`. A segunda monta um `Set` uma vez e pergunta em O(1): O(a + b).

## Um roteiro

**Diante de uma função**

```fluxo
Diga o que é n | o tamanho da lista, do texto, do número
Marque os laços | inclusive os escondidos em métodos
Aninhado multiplica | em sequência, some
Corte | constantes e termos menores
```

| Conta | Vira |
| --- | --- |
| 3n + 10 | O(n) |
| n² + 50n | O(n²) |
| n + n log n | O(n log n) |
| 500 | O(1) |

## Melhor, médio e pior caso

`includes` pode achar na primeira posição ou não achar nunca. Sem dizer mais nada, fala-se do **pior caso**: n passos. É a promessa segura.

> [!atencao] Não conte linhas
>
> `a.filter((x) => b.includes(x))` parece menor que dez linhas com um `for`, e pode ser muito mais lenta. O que conta é quantas vezes cada linha **roda**, e não quantas linhas há.
