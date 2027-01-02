> [!definicao]
>
> O **fecho convexo** de um conjunto de pontos é a menor região **convexa** que contém todos. Convexa: o segmento entre dois pontos dela nunca sai dela.

> [!analogia] Pregos e elástico
>
> Bata pregos em uma tábua, estique um elástico em volta de todos e solte. Ele se agarra aos de fora e ignora os de dentro. A forma do elástico é o fecho convexo. Falta ensinar isso a quem não tem elástico.

```figura
titulo: Virar para a direita é proibido
plano: -0.6 9.6 -0.6 6.6
altura: igual
eixos: nenhum
passo: Os pregos, em ordem da esquerda para a direita.
ponto ambar: 0.5 3
ponto ambar: 2 2.5
ponto ambar: 2.5 5.5
ponto ambar: 3.5 0.5
ponto ambar: 5 3.5
ponto ambar: 6.5 6
ponto ambar: 7 1
ponto ambar: 9 3.5
ponto ambar: 4 4.5
ponto ambar: 6 2.5
passo: Parte de baixo: em 3 vira para a direita, então o 2 sai.
ponto ambar: 0.5 3
ponto ambar: 2 2.5
ponto ambar: 2.5 5.5
ponto ambar: 3.5 0.5
ponto ambar: 5 3.5
ponto ambar: 6.5 6
ponto ambar: 7 1
ponto ambar: 9 3.5
ponto ambar: 4 4.5
ponto ambar: 6 2.5
segmento erro: 0.5 3 2 2.5
segmento erro: 2 2.5 3.5 0.5
passo: Sem ele, siga até o último.
ponto ambar: 0.5 3
ponto ambar: 2 2.5
ponto ambar: 2.5 5.5
ponto ambar: 3.5 0.5
ponto ambar: 5 3.5
ponto ambar: 6.5 6
ponto ambar: 7 1
ponto ambar: 9 3.5
ponto ambar: 4 4.5
ponto ambar: 6 2.5
segmento verde: 0.5 3 3.5 0.5
segmento verde: 3.5 0.5 7 1
segmento verde: 7 1 9 3.5
passo: Volte por cima do mesmo jeito. Fechou.
ponto ambar: 0.5 3
ponto ambar: 2 2.5
ponto ambar: 2.5 5.5
ponto ambar: 3.5 0.5
ponto ambar: 5 3.5
ponto ambar: 6.5 6
ponto ambar: 7 1
ponto ambar: 9 3.5
ponto ambar: 4 4.5
ponto ambar: 6 2.5
poligono verde: 0.5 3 3.5 0.5 7 1 9 3.5 6.5 6 2.5 5.5
```

## A receita

### 1. Ordene

por $x$ (empate, por $y$)

### 2. Vá pegando os pontos

da esquerda para a direita

### 3. Olhe os três últimos

se a [orientação](/conceitos/orientacao-de-tres-pontos) não é para a **esquerda**, tire o do meio e olhe de novo

### 4. Chegou ao fim

é a parte de **baixo**

### 5. Repita de trás para a frente

é a parte de **cima**

Cada ponto entra uma vez e sai no máximo uma. O trabalho pesado é **ordenar**. Um milhão de pontos, em menos de um segundo.

## Na mão

**$(0, 0)$, $(1, 2)$, $(2, 1)$, $(3, 3)$, $(4, 0)$.** Embaixo: de $(0, 0)$ ao $(4, 0)$, todos os outros acabam fora. Em cima, voltando: $(4, 0)$, $(3, 3)$, $(2, 1)$: vira à esquerda, fica por enquanto. Chega $(1, 2)$: em $(3, 3), (2, 1), (1, 2)$ vira à direita, sai o $(2, 1)$. Termina em $(0, 0)$. Fecho: $(0, 0)$, $(4, 0)$, $(3, 3)$, $(1, 2)$.

Agora com todas as contas. Cada linha é uma [orientação](/conceitos/orientacao-de-tres-pontos) dos três últimos pontos pegos:

```conta
A parte de baixo, da esquerda para a direita
1 \cdot 1 - 2 \cdot 2 = -3 | $(0, 0)$, $(1, 2)$, $(2, 1)$: direita, sai o $(1, 2)$
2 \cdot 3 - 1 \cdot 3 = 3 | $(0, 0)$, $(2, 1)$, $(3, 3)$: esquerda, fica
1 \cdot (-1) - 2 \cdot 2 = -5 | $(2, 1)$, $(3, 3)$, $(4, 0)$: direita, sai o $(3, 3)$
2 \cdot 0 - 1 \cdot 4 = -4 | $(0, 0)$, $(2, 1)$, $(4, 0)$: olhe de novo, sai o $(2, 1)$
(0, 0) \to (4, 0) | a parte de baixo
```

```conta
A parte de cima, voltando
(-1) \cdot 1 - 3 \cdot (-2) = 5 | $(4, 0)$, $(3, 3)$, $(2, 1)$: esquerda, fica por enquanto
(-1)(-1) - (-2)(-2) = -3 | $(3, 3)$, $(2, 1)$, $(1, 2)$: direita, sai o $(2, 1)$
(-1) \cdot 2 - 3 \cdot (-3) = 7 | $(4, 0)$, $(3, 3)$, $(1, 2)$: esquerda, fica
(-2)(-3) - (-1)(-3) = 3 | $(3, 3)$, $(1, 2)$, $(0, 0)$: esquerda, fica
(4, 0) \to (3, 3) \to (1, 2) \to (0, 0) | a parte de cima
```

> [!nao] Pontos alinhados
>
> No meio de um lado do fecho, um ponto dá orientação **zero**. Ficar ou sair? Decida pelo sinal: “menor que zero” deixa ficar; “menor ou igual” tira. Quase sempre se tira.

## Para que serve

- **[Colisão](/conceitos/colisao-entre-formas):** antes da forma complicada, teste o fecho. Se os fechos não encostam, as formas também não.
- **O par mais distante:** os dois pontos mais afastados estão sempre no fecho. Em vez de um milhão, olhe vinte.
- **Área de vida de um animal:** os biólogos marcam onde a onça foi vista e medem o fecho.
- **Embalagem:** a área do papel-filme.

> [!sim] As duas definições
>
> O fecho também é o conjunto de **todas as médias com pesos** dos pontos ([pesos](/conceitos/coordenadas-baricentricas) positivos que somam 1), e a interseção de todos os [semiplanos](/conceitos/semiplanos) que os contêm. De dentro para fora, ou de fora para dentro: a mesma figura. Por isso uma curva de [Bézier](/conceitos/curvas-de-bezier) nunca sai do fecho dos seus pontos de controle.

```conta
O $(2, 1)$ do exemplo é uma média dos outros
(2, 1) = \alpha(0, 0) + \beta(4, 0) + \gamma(3, 3) | procure pesos com três pontos do fecho
3\gamma = 1 \;\Rightarrow\; \gamma = \tfrac{1}{3} | do $y$
4\beta + 1 = 2 \;\Rightarrow\; \beta = \tfrac{1}{4} | do $x$
\alpha = 1 - \tfrac{1}{3} - \tfrac{1}{4} = \tfrac{5}{12} | todos positivos: está **dentro**, e por isso saiu
```

> [!atencao] Em 3D
>
> O mesmo problema com papel de embrulho no lugar do elástico. Continua rápido. Em muitas dimensões, o fecho pode ter um número absurdo de faces, e a conta deixa de ser viável.

## Treine

**1.** Fecho dos cantos de um quadrado mais o centro.

> [!resposta] Ver a resposta
>
> O centro é a média dos quatro cantos: está dentro.
>
> O fecho é o **quadrado**, e o centro sai.

**2.** Quantos pontos do fecho tem uma nuvem em que todos estão em uma circunferência?

> [!resposta] Ver a resposta
>
> Um ponto da circunferência nunca é média de outros pontos dela: o segmento entre dois passa por dentro.
>
> **Todos** ficam.

**3.** $(0, 0)$, $(2, 0)$, $(4, 0)$, $(2, 5)$. Fecho, tirando os alinhados?

> [!resposta] Ver a resposta
>
> $(0, 0)$, $(2, 0)$, $(4, 0)$: $2 \cdot 0 - 0 \cdot 4 = 0$. Alinhados: sai o do meio.
>
> Fecho: $(0, 0)$, $(4, 0)$, $(2, 5)$.
