> [!definicao]
>
> Uma **árvore com raiz** é uma árvore em que um vértice foi escolhido como **raiz**. Cada outro vértice tem um **pai**: o vizinho no caminho até a raiz. Os que têm $v$ como pai são os **filhos** de $v$.

> [!analogia] Segure pelo pescoço
>
> Uma árvore sem raiz é um punhado de bolinhas ligadas por barbante, em cima da mesa. Pegue **uma** bolinha e levante. As outras caem penduradas, em andares. A que está na sua mão é a raiz. Pegue outra, e os andares mudam, com o mesmo barbante.

```figura
titulo: Os nomes
plano: -0.75 5.75 -0.75 6.15
altura: igual
eixos: nenhum
passo: Níveis 0, 1, 2 e 3. A altura é 3.
segmento neutro: 2.7 5.13 1.3 3.87
segmento neutro: 3.3 5.13 4.7 3.87
segmento neutro: 0.81 3.25 0.19 2.15
segmento neutro: 1.19 3.25 1.81 2.15
segmento neutro: 5 3.2 5 2.2
segmento neutro: 5 1.4 5 0.4
disco ambar: 3 5.4 0.4 | 0
disco verde: 1 3.6 0.4 | 1
disco verde: 5 3.6 0.4 | 1
disco lilas: 0 1.8 0.4 | 2
disco lilas: 2 1.8 0.4 | 2
disco lilas: 5 1.8 0.4 | 2
disco erro: 5 0 0.4 | 3
passo: b é filho de r e pai de e. Os ancestrais de f: e, b, r.
segmento neutro: 2.7 5.13 1.3 3.87
segmento verde: 3.3 5.13 4.7 3.87
segmento neutro: 0.81 3.25 0.19 2.15
segmento neutro: 1.19 3.25 1.81 2.15
segmento verde: 5 3.2 5 2.2
segmento verde: 5 1.4 5 0.4
disco verde: 3 5.4 0.4 | r
disco neutro: 1 3.6 0.4 | a
disco ambar: 5 3.6 0.4 | b
disco neutro: 0 1.8 0.4 | c
disco neutro: 2 1.8 0.4 | d
disco verde: 5 1.8 0.4 | e
disco neutro: 5 0 0.4 | f
passo: A subárvore de a: ele e tudo embaixo.
segmento neutro: 2.7 5.13 1.3 3.87
segmento neutro: 3.3 5.13 4.7 3.87
segmento verde: 0.81 3.25 0.19 2.15
segmento verde: 1.19 3.25 1.81 2.15
segmento neutro: 5 3.2 5 2.2
segmento neutro: 5 1.4 5 0.4
disco neutro: 3 5.4 0.4 | r
disco verde: 1 3.6 0.4 | a
disco neutro: 5 3.6 0.4 | b
disco verde: 0 1.8 0.4 | c
disco verde: 2 1.8 0.4 | d
disco neutro: 5 1.8 0.4 | e
disco neutro: 5 0 0.4 | f
```

## O dicionário

| Nome | Quem é |
| --- | --- |
| Raiz | não tem pai |
| Folha | não tem filhos |
| Interno | tem filhos |
| Irmãos | mesmo pai |
| Nível (ou profundidade) | arestas até a raiz |
| Altura | maior nível |
| Subárvore de $v$ | $v$ e seus descendentes |

> [!atencao] Folha e raiz
>
> Se a árvore é só um ponto, ele é raiz **e** folha, com altura 0. E há livros que contam o nível a partir de 1. Confira antes de comparar.

## Por que é tão útil

Cada subárvore é, ela mesma, uma **árvore com raiz**. Então quase tudo se define por [recursão](/conceitos/o-que-e-recursao):

- **Tamanho:** 1 mais os tamanhos dos filhos.
- **Altura:** 0 se é folha; senão, 1 mais a **maior** altura entre os filhos.

$$
h(v) = 1 + \max_{\text{filhos}} h
$$

E se prova por [indução estrutural](/conceitos/inducao-estrutural).

## $m$ filhos

Uma árvore é **$m$-ária** se cada vértice tem **no máximo** $m$ filhos, e **cheia** se cada interno tem **exatamente** $m$. Em uma $m$-ária cheia com $i$ internos:

$$
n = m \cdot i + 1
$$

Todo mundo, menos a raiz, é filho de alguém, e cada interno tem $m$ filhos.

**Exemplo.** Uma corrente em que cada pessoa repassa a mensagem para 5, ou não repassa. Se 100 repassaram, receberam $5 \cdot 100 = 500$ (fora quem começou).

> [!sim] O ancestral comum
>
> Dados dois vértices, o **ancestral comum mais baixo** é onde os caminhos deles até a raiz se encontram. É assim que se acha o chefe comum de dois funcionários, ou o parentesco de duas espécies.

## Treine

**1.** No desenho, qual a altura da subárvore de $b$?

> [!resposta] Ver a resposta
>
> **2** ($b$, $e$, $f$).

**2.** Em uma árvore ternária cheia com 7 internos, quantos vértices?

> [!resposta] Ver a resposta
>
> $3 \cdot 7 + 1 = 22$

**3.** Quem é o ancestral comum mais baixo de $c$ e $d$? E de $c$ e $f$?

> [!resposta] Ver a resposta
>
> $a$; e $r$.
