> [!definicao]
>
> Ao deslizar uma janela de K itens, a **soma** se atualiza com uma conta. O **maior** não: quando ele sai, é preciso saber quem é o próximo. Um **deque** resolve, guardando só quem ainda pode vir a ser o maior, em ordem decrescente.

> [!analogia] Os candidatos mais altos na fila da foto
>
> Passa uma fila de crianças, e a foto pega sempre **três por vez**. Você quer saber o mais alto de cada foto. Chegou uma criança alta? Todas as **mais baixas que vieram antes** podem ser esquecidas: enquanto ela estiver na foto, nenhuma delas será a mais alta, e elas **saem antes**. Ficam na sua memória só os candidatos, do mais alto ao mais baixo.

```animacao
mais-alto-da-foto-js
```

## O jeito direto

```js direto.js
const vendas = [30, 10, 20, 50, 40, 10, 35]
const K = 3

const maiores = []
for (let i = 0; i + K <= vendas.length; i++) maiores.push(Math.max(...vendas.slice(i, i + K)))
console.log(maiores)
```

O resultado:

```text saída
[ 30, 50, 50, 50, 40 ]
```

Correto, e O(n × k). Com uma janela de dez mil medidas, cada passo olha dez mil números.

## Com o deque

```js deque.js
function maioresDaJanela(l, k) {
  const candidatos = []
  const maiores = []
  for (let i = 0; i < l.length; i++) {
    while (candidatos.length && l[candidatos.at(-1)] <= l[i]) candidatos.pop()
    candidatos.push(i)
    if (candidatos[0] <= i - k) candidatos.shift()
    if (i >= k - 1) maiores.push(l[candidatos[0]])
    console.log(String(l[i]).padStart(2), '| candidatos:', candidatos.map((c) => l[c]).join(' ').padEnd(9), i >= k - 1 ? `| maior ${l[candidatos[0]]}` : '')
  }
  return maiores
}

console.log(maioresDaJanela([30, 10, 20, 50, 40, 10, 35], 3))
```

O resultado:

```text saída
30 | candidatos: 30        
10 | candidatos: 30 10     
20 | candidatos: 30 20     | maior 30
50 | candidatos: 50        | maior 50
40 | candidatos: 50 40     | maior 50
10 | candidatos: 50 40 10  | maior 50
35 | candidatos: 40 35     | maior 40
[ 30, 50, 50, 50, 40 ]
```

O deque guarda **posições**, e não valores, para saber quando alguém saiu da janela. Linha a linha:

| Chega | O que acontece |
| --- | --- |
| 20 | Expulsa o 10, que veio antes e é menor |
| 50 | Expulsa todos: é o maior de todos até aqui |
| 10 | Entra no fundo. Hoje perde, mas pode ganhar quando os outros saírem |
| 35 | Expulsa o 10. O 50 **saiu da janela**, pela frente, e sobra o 40 |

## Por que é O(n)

Há um `while` dentro do `for`. Mesmo assim, cada posição **entra uma vez** e **sai no máximo uma vez**. Em n itens, são no máximo 2n operações no total, seja qual for o tamanho da janela.

O array serve de deque aqui porque a lista de candidatos costuma ser curta. Se a janela for enorme e os valores vierem sempre caindo, ela cresce, e vale usar um [deque de verdade](/conceitos/implementar-um-deque).

| | Tempo | Memória |
| --- | --- | --- |
| Olhar a janela inteira | O(n × k) | O(1) |
| [Heap](/conceitos/heap-binario) com as posições | O(n log n) | O(n) |
| Deque de candidatos | O(n) | O(k) |

## O menor, e outros usos

Para o **menor** da janela, troque `<=` por `>=`. Com dois deques, um para o maior e outro para o menor, dá para responder: "qual o maior período em que a temperatura do freezer variou no máximo 2 graus?".

A mesma ideia de **expulsar quem nunca mais vai importar** aparece em gráficos de bolsa, sensores e no problema do "próximo dia mais quente".

> [!atencao] Valor ou posição
>
> Guardar só os valores parece suficiente, até haver dois iguais: se saiu um 50, qual deles saiu? Com posições, a dúvida não existe. É o erro mais comum de quem escreve este algoritmo pela primeira vez.
