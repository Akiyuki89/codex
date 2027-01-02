> [!definicao]
>
> Um **grafo** $G = (V, E)$ é um conjunto $V$ de **vértices** (pontos) e um conjunto $E$ de **arestas** (ligações entre dois vértices). Dois vértices ligados são **vizinhos**.

> [!analogia] O mapa do metrô
>
> O mapa do metrô mente nas distâncias, nas curvas e até no tamanho da cidade. E ninguém reclama! Porque ele responde ao que importa: **qual estação se liga a qual**. Um grafo é isso: jogue fora a geografia, fique com as ligações.

```figura
titulo: Quem é amigo de quem
plano: -0.75 5.95 0.05 4.75
altura: igual
eixos: nenhum
passo: 5 pessoas e 6 amizades.
segmento neutro: 0.42 3.16 2.18 3.84
segmento neutro: 3.02 3.84 4.78 3.16
segmento neutro: 0.22 2.6 0.98 1.2
segmento neutro: 2.78 3.59 3.82 1.21
segmento neutro: 4.98 2.6 4.22 1.2
segmento neutro: 1.65 0.8 3.55 0.8
disco neutro: 0 3 0.45 | Ana
disco neutro: 2.6 4 0.45 | Bia
disco neutro: 5.2 3 0.45 | Caio
disco neutro: 1.2 0.8 0.45 | Davi
disco neutro: 4 0.8 0.45 | Eva
passo: Os vizinhos de Bia: Ana, Caio e Eva.
segmento verde: 0.42 3.16 2.18 3.84
segmento verde: 3.02 3.84 4.78 3.16
segmento neutro: 0.22 2.6 0.98 1.2
segmento verde: 2.78 3.59 3.82 1.21
segmento neutro: 4.98 2.6 4.22 1.2
segmento neutro: 1.65 0.8 3.55 0.8
disco verde: 0 3 0.45 | Ana
disco ambar: 2.6 4 0.45 | Bia
disco verde: 5.2 3 0.45 | Caio
disco neutro: 1.2 0.8 0.45 | Davi
disco verde: 4 0.8 0.45 | Eva
```

## Escrever sem desenhar

$V = \{A, B, C, D, E\}$ e $E = \{AB, BC, AD, BE, CE, DE\}$.

O desenho é só uma ajuda. **O grafo é a lista.** Se você mudar os pontos de lugar e mantiver as ligações, é o mesmo grafo.

> [!atencao] Cruzamento não é vértice
>
> Quando duas linhas se cruzam no papel sem um ponto marcado, elas passam uma **por cima** da outra, como viadutos.

## Exemplos por aí

| Vértices | Arestas |
| --- | --- |
| Cidades | Estradas |
| Pessoas | Amizades |
| Páginas da internet | Links |
| Átomos | Ligações químicas |
| Países | Fronteiras |
| Matérias | “Tem aluno em comum” |

O último é o pulo do gato: a aresta pode ser **qualquer relação** que você precise estudar.

## Tipos de grafo

- **Simples:** no máximo uma aresta entre dois pontos, e ninguém se liga a si mesmo. É o normal deste módulo.
- **Multigrafo:** pode ter duas estradas entre as mesmas cidades, e laços.
- **Dirigido:** a aresta tem sentido, como em “segue”.
- **Com pesos:** cada aresta tem um número, como a distância.

## Quantas arestas cabem

Em um grafo simples com $n$ vértices, cada par é uma possível aresta:

$$
\binom{n}{2} = \frac{n(n-1)}{2}
$$

```conta
De onde vem a fórmula
n \cdot (n - 1) | cada vértice pode se ligar aos outros $n - 1$
\frac{n(n-1)}{2} | cada aresta foi contada **duas vezes**, uma por ponta
\frac{5 \cdot 4}{2} = 10 | com 5 pessoas
4 + 3 + 2 + 1 = 10 | na mão: Ana com 4, Bia com mais 3, Caio com mais 2, Davi com mais 1
2^{10} = 1.024 | cada uma das 10 existe ou não: são os **grafos possíveis**
```

## Guardar em uma tabela

A [matriz de adjacência](/conceitos/matriz-de-adjacencia) põe 1 onde há aresta e 0 onde não há. A outra opção é a **lista de vizinhos** de cada vértice, que gasta menos quando há poucas arestas.

A tabela do nosso desenho, com as arestas $AB$, $BC$, $AD$, $BE$, $CE$ e $DE$:

| | A | B | C | D | E | Soma |
| --- | --- | --- | --- | --- | --- | --- |
| **A** | 0 | 1 | 0 | 1 | 0 | 2 |
| **B** | 1 | 0 | 1 | 0 | 1 | 3 |
| **C** | 0 | 1 | 0 | 0 | 1 | 2 |
| **D** | 1 | 0 | 0 | 0 | 1 | 2 |
| **E** | 0 | 1 | 1 | 1 | 0 | 3 |

Cada aresta aparece duas vezes: $AB$ está na linha A e na linha B. Por isso a soma de tudo é $2 + 3 + 2 + 2 + 3 = 12$, o dobro das 6 arestas.

> [!sim] A pergunta certa
>
> Ao modelar um problema, decida em voz alta: “um vértice é **o quê**? Uma aresta quer dizer **o quê**?”. Metade da solução está nessas duas frases.

## Treine

**1.** No desenho, Ana e Eva são vizinhas?

> [!resposta] Ver a resposta
>
> Procure $AE$ na lista $\{AB, BC, AD, BE, CE, DE\}$: **não** está.
>
> Elas têm uma vizinha em comum, Bia, mas isso não cria a aresta.

**2.** Quantas arestas, no máximo, com 8 vértices?

> [!resposta] Ver a resposta
>
> $\binom{8}{2} = \frac{8 \cdot 7}{2} = \frac{56}{2} =$ **28**

**3.** Modele um campeonato: quem são vértices e arestas?

> [!resposta] Ver a resposta
>
> Vértices: **times**. Arestas: **jogos**.
>
> Com 4 times, todos contra todos uma vez, dá $\frac{4 \cdot 3}{2} = 6$ jogos.
