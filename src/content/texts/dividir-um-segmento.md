> [!definicao]
>
> O ponto que fica a uma **fração** $t$ do caminho de $A$ até $B$ é

$$
P = A + t\,(B - A)
$$

Faça a conta uma vez para o $x$ e outra para o $y$.

> [!analogia] A barra de carregamento
>
> Um arquivo está em 25%. A barra começou no zero, vai até o fim, e está **um quarto** do caminho andada. Troque a barra por um segmento qualquer: com 25%, você sabe exatamente em que ponto a pintura parou. O $t$ é essa porcentagem, escrita como fração.

```figura
titulo: Quanto do caminho já foi andado?
plano: -0.8 9.4 -0.8 6
altura: igual
controle: t -0.1 1.1 0.25 0.05
leitura: t = {t}   P = ({1+7*t}; {1+4*t})
tracejado neutro: 0.3 0.6 8.7 5.4
segmento neutro: 1 1 8 5
segmento verde: 1 1 1+7*t 1+4*t
ponto neutro: 1 1 | A
ponto neutro: 8 5 | B
ponto ambar: 1+7*t 1+4*t | P @ 1+7*t+0.3 1+4*t-0.6
```

Com $t = 0$, você está em $A$. Com $t = 1$, em $B$. Fora desse intervalo, o ponto continua na reta, mas **fora** do segmento.

## Passo a passo

**De $A = (2, 1)$ a $B = (11, 7)$: o ponto a um terço do caminho.**

### 1. O caminho todo

$B - A = (9, 6)$

### 2. Um terço dele

$(3, 2)$

### 3. Some à saída

$(2 + 3,\; 1 + 2)$

### 4. Resposta

$(5, 3)$

Para o ponto a **dois** terços, some $(3, 2)$ mais uma vez: $(8, 5)$. E mais uma chega a $(11, 7)$, que é $B$.

## Quando o enunciado fala em razão

“$P$ divide $AB$ na **razão 2 para 1**” quer dizer: o pedaço $AP$ é o **dobro** do pedaço $PB$.

```figura
titulo: Razão 2 para 1: são três partes no total
plano: -0.6 9.6 -1.6 1.6
altura: 130
eixos: nenhum
segmento verde: 0 0 6 0 | 2 partes @ 3 0.7
segmento lilas: 6 0 9 0 | 1 parte @ 7.5 0.7
ponto neutro: 0 0 | A @ 0 -1
ponto neutro: 3 0
ponto ambar: 6 0 | P @ 6 -1
ponto neutro: 9 0 | B @ 9 -1
```

São $2 + 1 = 3$ partes, e $P$ andou 2 delas. Então $t = \frac{2}{3}$.

$$
\text{razão } m : n \quad\Rightarrow\quad t = \frac{m}{m + n}
$$

> [!nao] Razão não é fração do caminho
>
> Razão 2 para 1 **não** é $t = 2$, nem $t = \frac{1}{2}$. Conte as partes **todas** primeiro. Razão 1 para 1 é que dá a metade.

## Outra forma da mesma fórmula

Abrindo a conta, $P = (1 - t)\,A + t\,B$. É uma **mistura**: $1 - t$ de $A$ com $t$ de $B$. Com $t = 0,25$, a receita leva 75% de $A$ e 25% de $B$. As porcentagens somam sempre 100%.

> [!sim] Serve para qualquer coisa que vá de um valor a outro
>
> Cores, volume, posição de um botão: entre 20 e 60, a 25% do caminho, está $20 + 0,25 \cdot 40 = 30$. Em animação, isso se chama **interpolação linear**, e é a operação mais usada de todas.

## Descobrir a fração

**$P = (6, 5)$ está no segmento de $A = (2, 3)$ a $B = (12, 8)$. Em que fração do caminho?**

$$
t = \frac{6 - 2}{12 - 2} = \frac{4}{10} = 0,4
$$

Confira pelo $y$: $\frac{5 - 3}{8 - 3} = \frac{2}{5} = 0,4$. **Deu igual**, então o ponto está mesmo no segmento. Se desse diferente, ele estaria fora da linha.

## Indo mais fundo: pesos e equilíbrio

Pendure um peso de 1 quilo em $A$ e um de 3 quilos em $B$. A vareta se equilibra **mais perto do pesado**: em $\frac{1 \cdot A + 3 \cdot B}{4}$, isto é, com $t = \frac{3}{4}$. A fórmula da divisão de um segmento é a fórmula do **centro de massa** de dois pesos. Com três pesos iguais, ela vira o [baricentro](/conceitos/baricentro-de-um-triangulo).

## Treine

**1.** De $(0, 0)$ a $(8, 12)$, o ponto a um quarto do caminho.

> [!resposta] Ver a resposta
>
> $(2, 3)$.

**2.** $P$ divide de $(1, 2)$ a $(11, 7)$ na razão 3 para 2. Ache $P$.

> [!resposta] Ver a resposta
>
> $t = \frac{3}{5}$. $P = (1 + 6,\; 2 + 3) = (7, 5)$.

**3.** Partindo de $(2, 2)$ rumo a $(4, 3)$, que ponto se alcança com $t = 3$?

> [!resposta] Ver a resposta
>
> $(2 + 6,\; 2 + 3) = (8, 5)$. Passou de $B$: é o prolongamento.
