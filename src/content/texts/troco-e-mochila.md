> [!definicao]
>
> No **problema do troco**, procura-se o **menor número de moedas** para formar um valor. No **problema da mochila**, escolhem-se itens com peso e valor para levar **o máximo de valor** sem passar do peso. Os dois se resolvem preenchendo uma tabela.

> [!analogia] A feira e a sacola de cinco quilos
>
> A sacola da Bia aguenta **5 quilos**. Ela não consegue decidir de uma vez. Então começa por uma pergunta pequena: "se eu só pudesse levar **uva**, o que caberia em 1 quilo? E em 2?". Depois acrescenta o **coco** à conversa: "para cada tamanho de sacola, é melhor continuar como estava ou **trocar parte** pelo coco?". Cada resposta usa as anteriores.

```animacao
sacola-de-cinco-quilos-js
```

## O troco

Para formar 6, a última moeda foi 1, 3 ou 4. Então a resposta de 6 é **1 mais a melhor** entre as respostas de 5, 3 e 2:

```js troco.js
function troco(moedas, valor) {
  const minimo = [0]
  const ultima = [null]
  for (let v = 1; v <= valor; v++) {
    minimo[v] = Infinity
    for (const m of moedas) {
      if (m <= v && minimo[v - m] + 1 < minimo[v]) {
        minimo[v] = minimo[v - m] + 1
        ultima[v] = m
      }
    }
  }
  console.log('valor: ', minimo.map((_, v) => v).join(' '))
  console.log('mínimo:', minimo.join(' '))

  if (minimo[valor] === Infinity) return null
  const usadas = []
  for (let v = valor; v > 0; v -= ultima[v]) usadas.push(ultima[v])
  return usadas
}

console.log(troco([1, 3, 4], 6))
console.log(troco([4, 6], 5))
```

O resultado:

```text saída
valor:  0 1 2 3 4 5 6
mínimo: 0 1 2 1 1 2 2
[ 3, 3 ]
valor:  0 1 2 3 4 5
mínimo: 0 Infinity Infinity Infinity 1 Infinity
null
```

Duas moedas de 3, a resposta que o [algoritmo guloso](/conceitos/algoritmos-gulosos) errou. A lista `ultima` guarda **qual** moeda foi escolhida, para refazer o caminho de trás para frente.

## A mochila

```js mochila.js
const itens = [
  { nome: 'uva', peso: 1, valor: 6 },
  { nome: 'coco', peso: 3, valor: 12 },
  { nome: 'manga', peso: 2, valor: 9 },
]

function mochila(itens, limite) {
  const t = [Array(limite + 1).fill(0)]
  for (const { peso, valor } of itens) {
    const antes = t.at(-1)
    t.push(antes.map((semEle, cabe) => (peso > cabe ? semEle : Math.max(semEle, antes[cabe - peso] + valor))))
  }

  const linha = (nome, l) => console.log(nome.padEnd(8), l.map((x) => String(x).padStart(3)).join(''))
  linha('quilos', [...Array(limite + 1).keys()])
  t.forEach((l, i) => linha(itens[i - 1]?.nome ?? 'nada', l))

  const levar = []
  for (let i = itens.length, resta = limite; i > 0; i--) {
    if (t[i][resta] !== t[i - 1][resta]) {
      levar.push(itens[i - 1].nome)
      resta -= itens[i - 1].peso
    }
  }
  return { levar, valor: t.at(-1)[limite] }
}

console.log(mochila(itens, 5))
```

O resultado:

```text saída
quilos     0  1  2  3  4  5
nada       0  0  0  0  0  0
uva        0  6  6  6  6  6
coco       0  6  6 12 18 18
manga      0  6  9 15 18 21
{ levar: [ 'manga', 'coco' ], valor: 21 }
```

Cada linha acrescenta **um item** à conversa. Cada casa compara duas opções:

- **Não levar:** o número logo acima.
- **Levar:** o valor do item, mais o melhor que cabia no peso que **sobra**.

Veja a última casa, manga com 5 quilos. Sem ela, 18 (uva e coco). Com ela, 9 mais o melhor para 3 quilos sem a manga, que é 12: **21**. Coco e manga vencem.

Para saber o que foi levado, sobe-se a tabela: se o número **mudou** de uma linha para a outra, aquele item entrou.

| | Troco | Mochila |
| --- | --- | --- |
| Estado | O valor | Os itens vistos e o peso |
| Escolha | Qual a última moeda | Levar ou não |
| Repete item | Sim | Não |
| Tempo | O(valor × moedas) | O(itens × limite) |

Testar todas as combinações da mochila seria O(2ⁿ).

> [!nao] Onde isso aparece
>
> Escolher anúncios para um espaço fixo, tarefas para um prazo, arquivos para caber em um disco, projetos para um orçamento.

> [!atencao] O limite vira tamanho de tabela
>
> Se o peso for em gramas, um limite de 50 quilos dá 50.000 colunas. E a tabela só aceita **inteiros**: `antes[2.5]` é `undefined`. Use a maior unidade inteira que sirva. Dinheiro, sempre em centavos.
