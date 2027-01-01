> [!definicao]
>
> **Programação dinâmica** é resolver um problema dividindo-o em pedaços menores e **guardando a resposta de cada um**. Quando o mesmo pedaço aparece de novo, lê-se a anotação. O nome não ajuda: não tem a ver com "programar" nem com "dinâmico".

> [!analogia] Quanto é 1+1+1+1+1?
>
> Pergunte a alguém: "quanto é 1+1+1+1+1?". **Cinco**, depois de contar. Agora escreva "**+1**" no fim e pergunte de novo. "Seis", na hora. Ela não contou tudo outra vez: **lembrou** do cinco e somou um. Programação dinâmica é isso, com papel e lápis.

```animacao
cinco-mais-um-js
```

## O problema da escada

Você sobe de um em um degrau ou de dois em dois. De quantas maneiras dá para subir uma escada de `n` degraus?

O último passo veio do degrau `n − 1` ou do `n − 2`. Então as maneiras de chegar a `n` são as de chegar a um, **mais** as de chegar ao outro:

```js ingenua.js
const vezes = new Map()
function maneiras(n) {
  vezes.set(n, (vezes.get(n) ?? 0) + 1)
  if (n <= 1) return 1
  return maneiras(n - 1) + maneiras(n - 2)
}

console.log('6 degraus:', maneiras(6))
console.log('vezes que calculou cada um:', Object.fromEntries(vezes))
```

O resultado:

```text saída
6 degraus: 13
vezes que calculou cada um: { '0': 5, '1': 8, '2': 5, '3': 3, '4': 2, '5': 1, '6': 1 }
```

Está certo, e é um desperdício: a escada de 2 degraus foi resolvida **cinco vezes**. Com 50 degraus, seriam dezenas de bilhões de chamadas.

## Primeiro jeito: anotar

```js memo.js
let chamadas = 0
function maneiras(n, caderno = new Map()) {
  chamadas++
  if (n <= 1) return 1
  if (!caderno.has(n)) caderno.set(n, maneiras(n - 1, caderno) + maneiras(n - 2, caderno))
  return caderno.get(n)
}

console.log(maneiras(50).toLocaleString('pt-BR'), 'com', chamadas, 'chamadas')
```

O resultado:

```text saída
20.365.011.074 com 99 chamadas
```

A mesma recursão, com um caderno. Chama-se **memoização**. De bilhões para 99 chamadas.

## Segundo jeito: de baixo para cima

Se o 2 depende do 1 e do 0, comece por eles e vá **preenchendo**:

```js tabela.js
function maneiras(n) {
  const t = [1, 1]
  for (let d = 2; d <= n; d++) t[d] = t[d - 1] + t[d - 2]
  return t
}

console.log(maneiras(8).join(' '))

function enxuta(n) {
  let [antes, agora] = [1, 1]
  for (let d = 2; d <= n; d++) [antes, agora] = [agora, antes + agora]
  return agora
}
console.log(enxuta(50).toLocaleString('pt-BR'))
```

O resultado:

```text saída
1 1 2 3 5 8 13 21 34
20.365.011.074
```

Chama-se **tabulação**. E como cada degrau só olha para os dois anteriores, nem a tabela é necessária: duas variáveis dão conta.

| | Memoização | Tabulação |
| --- | --- | --- |
| Direção | Do grande para o pequeno | Do pequeno para o grande |
| Escrita | Recursão com caderno | Laço com tabela |
| Calcula | Só o que for pedido | Tudo até n |
| Risco | Estouro de pilha | Errar a ordem de preencher |

## Como reconhecer

**Quatro perguntas**

```fluxo
Qual é o estado? | o que muda entre um pedaço e outro: o degrau
Qual é a regra? | a resposta de n a partir das menores
Quais são os casos base? | 0 e 1 degrau: uma maneira
Em que ordem preencher? | do menor para o maior
```

Os sinais: o enunciado pede "**de quantas maneiras**", "**o máximo**" ou "**o mínimo**", e a recursão repete as mesmas entradas.

> [!atencao] Sem repetição, não há ganho
>
> No [Merge Sort](/conceitos/merge-sort), cada pedaço da lista é único: anotar não serve para nada. Antes de criar um caderno, conte, como no primeiro exemplo, se alguma entrada aparece mais de uma vez.
