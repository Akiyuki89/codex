> [!definicao]
>
> Um **emparelhamento** é um conjunto de arestas **sem vértice em comum**: cada um em no máximo uma dupla. É **máximo** se tem o maior número possível de arestas, e **perfeito** se cobre **todos** os vértices.

> [!analogia] Duplas no trabalho da escola
>
> Cada um diz com quem aceita fazer dupla. Se as primeiras duplas forem feitas no impulso, no fim sobram dois que não se topam. Às vezes a solução é pedir: “vocês dois trocam, e aí cabe todo mundo?”. Esse remanejamento tem nome: caminho aumentante.

```figura
titulo: Trocar para caber mais um
plano: -0.75 4.75 -0.75 4.35
altura: igual
eixos: nenhum
passo: No impulso: A com x, C com y. B ficou sem par.
segmento verde: 0.42 3.6 3.58 3.6
segmento neutro: 0.38 3.43 3.62 1.97
segmento neutro: 0.38 1.97 3.62 3.43
segmento verde: 0.38 0.17 3.62 1.63
segmento neutro: 0.42 0 3.58 0
segmento neutro: 0.42 1.8 3.58 1.8
disco verde: 0 3.6 0.42 | A
disco erro: 0 1.8 0.42 | B
disco verde: 0 0 0.42 | C
disco verde: 4 3.6 0.42 | x
disco verde: 4 1.8 0.42 | y
disco ambar: 4 0 0.42 | z
passo: O caminho B, y, C, z: fora, dentro, fora.
segmento verde: 0.42 3.6 3.58 3.6
segmento neutro: 0.38 3.43 3.62 1.97
segmento neutro: 0.38 1.97 3.62 3.43
segmento erro: 0.38 0.17 3.62 1.63
segmento ambar: 0.42 0 3.58 0
segmento ambar: 0.42 1.8 3.58 1.8
disco verde: 0 3.6 0.42 | A
disco ambar: 0 1.8 0.42 | B
disco ambar: 0 0 0.42 | C
disco verde: 4 3.6 0.42 | x
disco ambar: 4 1.8 0.42 | y
disco ambar: 4 0 0.42 | z
passo: Troque dentro por fora: três duplas.
segmento verde: 0.42 3.6 3.58 3.6
segmento neutro: 0.38 3.43 3.62 1.97
segmento neutro: 0.38 1.97 3.62 3.43
segmento neutro: 0.38 0.17 3.62 1.63
segmento verde: 0.42 0 3.58 0
segmento verde: 0.42 1.8 3.58 1.8
disco verde: 0 3.6 0.42 | A
disco verde: 0 1.8 0.42 | B
disco verde: 0 0 0.42 | C
disco verde: 4 3.6 0.42 | x
disco verde: 4 1.8 0.42 | y
disco verde: 4 0 0.42 | z
```

## Caminho aumentante

É um caminho que:

- começa e termina em quem está **sem par**;
- alterna aresta **de fora** e aresta **de dentro** do emparelhamento.

Ele tem uma aresta de fora **a mais**. Inverta todas (quem estava entra, quem entrava sai) e você ganha **uma dupla**.

**Teorema de Berge (1957):** um emparelhamento é máximo **exatamente** quando não existe caminho aumentante. Então o método é: procure um, inverta, repita. Quando não achar mais, acabou.

> [!atencao] Maximal não é máximo
>
> “Não cabe mais nenhuma dupla **sem mexer** nas atuais” é ser maximal. O primeiro quadro é maximal, com 2 duplas, e não é máximo: cabem 3.

## Perfeito

Só pode haver se o número de vértices for **par**. E isso não basta: uma estrela com 3 pontas tem 4 vértices, e só cabe uma dupla.

## Em bipartidos: König

**Teorema de König (1931):** em um grafo **bipartido**, o tamanho do emparelhamento máximo é igual ao menor número de vértices que **tocam todas as arestas** (a menor cobertura).

É uma conta com recibo: se alguém mostra 5 duplas e 5 vértices que tocam tudo, está **provado** que 5 é o máximo. Cada dupla precisa de um vértice só dela na cobertura.

> [!nao] Fora dos bipartidos
>
> O mesmo truque funciona, mas ciclos ímpares atrapalham a busca. Jack Edmonds resolveu em 1965, encolhendo esses ciclos em um ponto. O artigo se chama “Caminhos, árvores e flores”.

> [!sim] Onde aparece
>
> Doação de rins em pares, táxis e passageiros, professores e turmas, duplas de tênis.

## Treine

**1.** Qual o emparelhamento máximo de um caminho com 7 vértices?

> [!resposta] Ver a resposta
>
> **3** arestas.

**2.** $K_6$ tem emparelhamento perfeito? De quantos jeitos?

> [!resposta] Ver a resposta
>
> **Sim**: $5 \cdot 3 \cdot 1 = 15$ jeitos.

**3.** Um ciclo com 9 vértices pode ter um perfeito?

> [!resposta] Ver a resposta
>
> **Não**: 9 é ímpar.
