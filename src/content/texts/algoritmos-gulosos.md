> [!definicao]
>
> Um **algoritmo guloso** constrói a resposta aos poucos, escolhendo **a melhor opção daquele instante**, sem nunca voltar atrás. Em alguns problemas isso chega à melhor resposta possível. Em outros, chega a uma resposta ruim.

> [!analogia] Subir a montanha no nevoeiro
>
> No nevoeiro, você só vê um passo à frente. A regra gulosa é: "sempre para **onde sobe mais**". Em uma montanha de um pico só, você chega ao topo. Em uma serra com várias, pode parar no alto de um **morrinho**: dali, todo lado desce, e o pico de verdade está lá adiante, escondido.

```animacao
montanha-no-nevoeiro-js
```

## Quando dá certo: o máximo de festas

O salão da Bia recebe pedidos de festas. Quantas cabem, sem choque de horário?

```js festas.js
const festas = [
  { nome: 'Léo', inicio: 9, fim: 15 },
  { nome: 'Ana', inicio: 10, fim: 12 },
  { nome: 'Rui', inicio: 12, fim: 14 },
  { nome: 'Eva', inicio: 13, fim: 16 },
  { nome: 'Bia', inicio: 14, fim: 17 },
]

function encaixar(festas) {
  const aceitas = []
  let livreEm = 0
  for (const f of festas.toSorted((a, b) => a.fim - b.fim)) {
    const cabe = f.inicio >= livreEm
    console.log(`${f.nome} ${f.inicio}-${f.fim}:`, cabe ? 'aceita' : `não, ocupado até ${livreEm}`)
    if (cabe) {
      aceitas.push(f.nome)
      livreEm = f.fim
    }
  }
  return aceitas
}

console.log(encaixar(festas))
```

O resultado:

```text saída
Ana 10-12: aceita
Rui 12-14: aceita
Léo 9-15: não, ocupado até 14
Eva 13-16: não, ocupado até 14
Bia 14-17: aceita
[ 'Ana', 'Rui', 'Bia' ]
```

A regra é: aceite a que **termina primeiro**. Ela deixa o máximo de tempo livre para as outras, e dá para provar que nenhuma outra escolha encaixa mais festas.

Trocar a regra estraga. "A que começa primeiro" pegaria a do Léo, das 9 às 15, e sobraria **nenhuma** outra.

## Quando dá errado: o troco

```js troco.js
function trocoGuloso(moedas, valor) {
  const usadas = []
  for (const m of moedas.toSorted((a, b) => b - a)) {
    while (valor >= m) {
      usadas.push(m)
      valor -= m
    }
  }
  return valor === 0 ? usadas : null
}

console.log('moedas de verdade:', trocoGuloso([1, 5, 10, 25, 50], 30))
console.log('com 1, 3 e 4:     ', trocoGuloso([1, 3, 4], 6))
console.log('só 3 e 4:         ', trocoGuloso([3, 4], 6))
```

O resultado:

```text saída
moedas de verdade: [ 25, 5 ]
com 1, 3 e 4:      [ 4, 1, 1 ]
só 3 e 4:          null
```

Com as moedas do real, "a maior que couber" funciona. Com moedas de 1, 3 e 4, ela dá três moedas, quando **3 + 3** resolvia com duas. E com 3 e 4, diz que **não há** como, e há. Ao pegar o 4, o guloso fechou a porta da solução certa.

## Como saber

**Antes de confiar**

```fluxo
Invente a regra | termina primeiro, a maior, a mais barata
Procure um contraexemplo | casos pequenos, feitos para quebrar a regra
Compare com a força bruta | teste todas as combinações em entradas curtas
Quebrou? | programação dinâmica ou backtracking
```

| Problema | Guloso acerta? | Regra |
| --- | --- | --- |
| Máximo de festas | Sim | A que termina primeiro |
| [Menor caminho](/conceitos/dijkstra-em-javascript), sem pesos negativos | Sim | O ponto mais próximo |
| [Ligar tudo com menos fio](/conceitos/kruskal-e-prim) | Sim | A ligação mais barata |
| Mochila em que se pode cortar o item | Sim | O maior valor por quilo |
| Mochila com itens inteiros | **Não** | Use programação dinâmica |
| Troco com moedas quaisquer | **Não** | Use programação dinâmica |

> [!atencao] Funcionou no exemplo não prova nada
>
> O troco guloso acerta com as moedas do dia a dia, e por isso parece correto para sempre. No dia em que alguém criar um cupom de 3 reais, ele erra em silêncio, devolvendo uma resposta **válida** e pior.
