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

## De onde vem a fórmula

```conta
Sair de $A$ e andar só um pedaço
B - A | a seta do **caminho todo**: chegada menos saída
t\,(B - A) | uma fração $t$ dela: mesma direção, comprimento multiplicado por $t$
P = A + t\,(B - A) | comece em $A$ e some o pedaço andado
t = 0 \Rightarrow P = A + 0 = A | teste na saída: nada andado
t = 1 \Rightarrow P = A + B - A = B | teste na chegada: o $A$ cancela com o $-A$
```

E com $t = \frac{1}{2}$ volta a fórmula do [ponto médio](/conceitos/ponto-medio): $A + \frac{B - A}{2} = \frac{2A + B - A}{2} = \frac{A + B}{2}$.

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

```conta
Da razão para a fração do caminho
\frac{AP}{PB} = \frac{m}{n} | é o que a palavra “razão” diz: um pedaço dividido pelo outro
AP = m \cdot k \qquad PB = n \cdot k | chame de $k$ o tamanho de **uma parte**
AB = mk + nk = (m + n)k | o segmento inteiro é a soma dos dois pedaços
t = \frac{AP}{AB} = \frac{mk}{(m + n)k} | $t$ é o pedaço andado dividido pelo caminho todo
t = \frac{m}{m + n} | o $k$ cancela: o tamanho da parte não importa
```

**De $A = (1, 2)$ a $B = (7, 11)$, na razão 2 para 1:**

```conta
Com números
t = \frac{2}{2 + 1} = \frac{2}{3} | duas partes andadas, de um total de três
B - A = (7 - 1,\; 11 - 2) = (6, 9) | o caminho todo
\frac{2}{3}\,(6, 9) = (4, 6) | dois terços de 6 e dois terços de 9
P = (1 + 4,\; 2 + 6) = (5, 8) | some à saída
```

Confira: de $A$ a $P$ há $(4, 6)$, e de $P$ a $B$ há $(2, 3)$. O primeiro é o dobro do segundo.

> [!nao] Razão não é fração do caminho
>
> Razão 2 para 1 **não** é $t = 2$, nem $t = \frac{1}{2}$. Conte as partes **todas** primeiro. Razão 1 para 1 é que dá a metade.

## Outra forma da mesma fórmula

```conta
Abrir o parêntese
P = A + t\,(B - A) | a fórmula de antes
= A + tB - tA | o $t$ multiplica os dois de dentro
= A - tA + tB | junte os termos que têm $A$
= (1 - t)\,A + tB | ponha o $A$ em evidência
```

É uma **mistura**: $1 - t$ de $A$ com $t$ de $B$. Com $t = 0,25$, a receita leva 75% de $A$ e 25% de $B$. As porcentagens somam sempre 100%.

> [!sim] Serve para qualquer coisa que vá de um valor a outro
>
> Cores, volume, posição de um botão: entre 20 e 60, a 25% do caminho, está $20 + 0,25 \cdot 40 = 30$. Em animação, isso se chama **interpolação linear**, e é a operação mais usada de todas.

```conta
A mesma resposta pelas duas formas
20 + 0,25 \cdot (60 - 20) | saída mais 25% do caminho
= 20 + 10 = 30 | um quarto de 40 é 10
0,75 \cdot 20 + 0,25 \cdot 60 | a mistura: 75% da saída com 25% da chegada
= 15 + 15 = 30 | deu igual
```

## Descobrir a fração

**$P = (6, 5)$ está no segmento de $A = (2, 3)$ a $B = (12, 8)$. Em que fração do caminho?**

```conta
Isolar o $t$
x = x_A + t\,(x_B - x_A) | a fórmula, só para o $x$
6 = 2 + t\,(12 - 2) | ponha os números
4 = 10t | tire 2 dos dois lados
t = \frac{4}{10} = 0,4 | divida por 10: o ponto está a 40% do caminho
```

Confira pelo $y$: $\frac{5 - 3}{8 - 3} = \frac{2}{5} = 0,4$. **Deu igual**, então o ponto está mesmo no segmento. Se desse diferente, ele estaria fora da linha.

## Indo mais fundo: pesos e equilíbrio

Pendure um peso de 1 quilo em $A$ e um de 3 quilos em $B$. A vareta se equilibra **mais perto do pesado**.

```conta
Onde a vareta se equilibra
1 \cdot (P - A) = 3 \cdot (B - P) | equilíbrio: peso vezes distância é igual dos dois lados
P - A = 3B - 3P | abra o parêntese
4P = A + 3B | junte os $P$ à esquerda e mande o $A$ para a direita
P = \frac{A + 3B}{4} | divida por 4, que é o peso total
P = \frac{1}{4}A + \frac{3}{4}B | é a mistura com $t = \frac{3}{4}$
```

Com uma vareta de 0 a 8: $P = \frac{0 + 3 \cdot 8}{4} = 6$. O peso de 1 quilo está a 6 do apoio, e o de 3 quilos, a 2: $1 \cdot 6 = 3 \cdot 2$. A fórmula da divisão de um segmento é a fórmula do **centro de massa** de dois pesos. Com três pesos iguais, ela vira o [baricentro](/conceitos/baricentro-de-um-triangulo).

## Treine

**1.** De $(0, 0)$ a $(8, 12)$, o ponto a um quarto do caminho.

> [!resposta] Ver a resposta
>
> O caminho todo é $(8 - 0,\; 12 - 0) = (8, 12)$.
>
> Um quarto dele: $(8 \div 4,\; 12 \div 4) = (2, 3)$.
>
> Saindo de $(0, 0)$, chega-se a **$(2, 3)$**.

**2.** $P$ divide de $(1, 2)$ a $(11, 7)$ na razão 3 para 2. Ache $P$.

> [!resposta] Ver a resposta
>
> São $3 + 2 = 5$ partes, e andaram-se 3: $t = \frac{3}{5}$.
>
> O caminho todo é $(10, 5)$, e três quintos dele são $(6, 3)$.
>
> $$
> P = (1 + 6,\; 2 + 3)
> $$
>
> **$P = (7, 5)$**.

**3.** Partindo de $(2, 2)$ rumo a $(4, 3)$, que ponto se alcança com $t = 3$?

> [!resposta] Ver a resposta
>
> O caminho todo é $(4 - 2,\; 3 - 2) = (2, 1)$.
>
> Três vezes ele: $(6, 3)$.
>
> $(2 + 6,\; 2 + 3)$ = **$(8, 5)$**. Passou de $B$: é o prolongamento.
