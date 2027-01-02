> [!definicao]
>
> Um **ciclo de Hamilton** passa por **todos os vértices** exatamente uma vez e volta ao começo. Sem voltar, é um **caminho de Hamilton**.

> [!analogia] Turista contra carteiro
>
> O carteiro tem de passar por toda **rua**: é Euler. O turista quer ver todo **monumento** uma vez e voltar ao hotel: é Hamilton. Ele não liga se deixou ruas sem pisar. Parece mais folgado, e é muito mais difícil de planejar.

```figura
titulo: O cubo tem um ciclo de Hamilton
plano: -0.75 5.15 -0.75 5.15
altura: igual
eixos: nenhum
passo: Um cubo visto de cima.
segmento neutro: 0.35 0 4.05 0
segmento neutro: 4.4 0.35 4.4 4.05
segmento neutro: 4.05 4.4 0.35 4.4
segmento neutro: 0 4.05 0 0.35
segmento neutro: 1.75 1.4 2.65 1.4
segmento neutro: 3 1.75 3 2.65
segmento neutro: 2.65 3 1.75 3
segmento neutro: 1.4 2.65 1.4 1.75
segmento neutro: 0.25 0.25 1.15 1.15
segmento neutro: 4.15 0.25 3.25 1.15
segmento neutro: 4.15 4.15 3.25 3.25
segmento neutro: 0.25 4.15 1.15 3.25
disco neutro: 0 0 0.35 | 1
disco neutro: 4.4 0 0.35 | 2
disco neutro: 4.4 4.4 0.35 | 3
disco neutro: 0 4.4 0.35 | 4
disco neutro: 1.4 1.4 0.35 | 8
disco neutro: 3 1.4 0.35 | 7
disco neutro: 3 3 0.35 | 6
disco neutro: 1.4 3 0.35 | 5
passo: Todas as pontas, uma vez cada, e de volta.
segmento verde: 0.35 0 4.05 0
segmento verde: 4.4 0.35 4.4 4.05
segmento verde: 4.05 4.4 0.35 4.4
segmento neutro: 0 4.05 0 0.35
segmento verde: 1.75 1.4 2.65 1.4
segmento verde: 3 1.75 3 2.65
segmento verde: 2.65 3 1.75 3
segmento neutro: 1.4 2.65 1.4 1.75
segmento verde: 0.25 0.25 1.15 1.15
segmento neutro: 4.15 0.25 3.25 1.15
segmento neutro: 4.15 4.15 3.25 3.25
segmento verde: 0.25 4.15 1.15 3.25
disco verde: 0 0 0.35 | 1
disco verde: 4.4 0 0.35 | 2
disco verde: 4.4 4.4 0.35 | 3
disco verde: 0 4.4 0.35 | 4
disco verde: 1.4 1.4 0.35 | 8
disco verde: 3 1.4 0.35 | 7
disco verde: 3 3 0.35 | 6
disco verde: 1.4 3 0.35 | 5
```

## Euler e Hamilton

| | Euler | Hamilton |
| --- | --- | --- |
| Passa por | todas as arestas | todos os vértices |
| Teste | conte os ímpares | **ninguém conhece um rápido** |
| Dificuldade | fácil | muito difícil |

Achar um teste rápido para Hamilton resolveria a pergunta “P é igual a NP?”, que vale um milhão de dólares.

## Garantir que existe

**Teorema de Dirac (1952):** em um grafo simples com $n \ge 3$ vértices, se todo grau é **ao menos $\frac{n}{2}$**, há um ciclo de Hamilton.

Uma mesa redonda para 10 pessoas em que cada uma se dá bem com ao menos 5: dá para sentar todos entre amigos.

```conta
O teorema em ação, e o seu limite
n = 10: \; \frac{10}{2} = 5 | com grau 5 ou mais em todos, a mesa existe
n = 5: \; \frac{5}{2} = 2{,}5 | com 5 vértices, o grau precisa ser 3 ou mais
2 < 2{,}5 | na gravata-borboleta (dois triângulos grudados), o menor grau é 2
\text{centro: 2 vezes} | e ela **não** tem ciclo: para trocar de triângulo, só pelo centro
```

> [!atencao] É garantia, não exigência
>
> O ciclo $C_{100}$ tem graus 2, muito abaixo de 50, e **tem** ciclo de Hamilton: ele mesmo. O teorema só diz “se sim, então sim”.

## Garantir que não existe

- Tem uma **folha** (grau 1): entrou, não sai.
- Tem **ponto de corte**: seria preciso passar por ele duas vezes.
- Tire $k$ vértices e sobram **mais** que $k$ pedaços: impossível, porque um ciclo sem $k$ vértices se parte em no máximo $k$.
- Bipartido com lados de tamanhos **diferentes**: o ciclo alterna os lados.

```conta
O terceiro teste no $K_{3,4}$
k = 3 | tire os 3 vértices do lado menor
4 | sobram os 4 do outro lado, soltos: não há ligação entre eles
4 > 3 | mais pedaços que vértices tirados
\text{ciclo} - 3 \to \text{até } 3 \text{ pedaços} | cada corte em uma roda cria no máximo um pedaço
\text{não há ciclo} | um ciclo não daria conta de ligar os 4
```

## O passeio do cavalo

O cavalo do xadrez pode visitar as 64 casas, uma vez cada, e voltar? **Pode**, e de trilhões de jeitos. E no tabuleiro 5 por 5?

```conta
O tabuleiro 5 por 5
5 \cdot 5 = 25 = 13 + 12 | 13 casas de uma cor, 12 da outra
\text{claro, escuro, claro}, \dots | cada pulo do cavalo troca a cor
\text{lances da volta} = \text{par} | para terminar na cor em que começou
25 \text{ casas} \to 25 \text{ lances} | um ciclo por 25 casas tem 25 pulos
25 \text{ é ímpar} | contradição: **não há** ciclo
```

Mas há caminho: sem voltar, ele começa e termina na cor que tem 13.

> [!nao] O jogo
>
> Em 1857, Hamilton vendeu um brinquedo: um dodecaedro de madeira com 20 cidades nas pontas. O desafio era dar a volta ao mundo. O brinquedo encalhou; o nome ficou.

> [!sim] O de Petersen
>
> Não tem ciclo de Hamilton, mas tire **qualquer** vértice e passa a ter. Um dos motivos da fama.

## Treine

**1.** $K_n$, com $n \ge 3$, tem ciclo de Hamilton?

> [!resposta] Ver a resposta
>
> Todos são vizinhos de todos: $1, 2, \dots, n$ e de volta ao 1.
>
> **Sim**, qualquer ordem serve.

**2.** $K_{3,4}$ tem?

> [!resposta] Ver a resposta
>
> O ciclo alterna os lados, então usaria a mesma quantidade de cada.
>
> $3 \ne 4$: **não**.

**3.** Um grafo de 8 vértices, todos de grau 4, tem?

> [!resposta] Ver a resposta
>
> $\frac{n}{2} = \frac{8}{2} = 4$, e todo grau é 4.
>
> $4 \ge 4$: **sim**, por Dirac.
