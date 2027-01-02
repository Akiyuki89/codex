> [!definicao]
>
> Um problema de **programação linear** pede o maior (ou menor) valor de uma conta linear, respeitando limites que são [semiplanos](/conceitos/semiplanos).

> [!analogia] Empurrar a régua até a beira da mesa
>
> Ponha uma régua sobre uma mesa de tampo irregular e vá empurrando, sem girar. O último ponto do tampo que ela toca, antes de cair, é um **canto**. A régua é o lucro. O tampo é o que é possível.

```figura
titulo: Empurre a reta do lucro
plano: -0.8 9 -0.8 8.4
altura: igual
controle: k 0 40 20 1
leitura: lucro 5x + 4y = {k}. O último a tocar é o canto, em 34
poligono verde: 0 0 6 0 2 6 0 7
curva neutro: 7-x/2
curva neutro: 9-1.5*x
curva ambar: (k-5*x)/4
ponto lilas: 0 0
ponto lilas: 6 0
ponto lilas: 0 7
ponto erro: 2 6 | (2, 6) @ 2.9 6.5
```

## Passo a passo

**Uma marcenaria faz mesas (lucro 5) e cadeiras (lucro 4). Mesa gasta 1 h de máquina e 3 de mão; cadeira, 2 h e 2 h. Há 14 h de máquina e 18 de mão.**

### 1. Letras

$x$ mesas, $y$ cadeiras

### 2. Limites

$x + 2y \le 14$; $3x + 2y \le 18$; $x, y \ge 0$

### 3. Cantos da região

$(0, 0)$, $(6, 0)$, $(2, 6)$, $(0, 7)$

### 4. Lucro em cada um

$0$, $30$, $\mathbf{34}$, $28$ (as contas estão logo abaixo)

### 5. Resposta

2 mesas e 6 cadeiras

O produto de maior lucro por unidade é a mesa. Fazer só mesas dá 30. A melhor é a **mistura**, porque usa as duas máquinas até o fim.

```conta
De onde vem o canto $(2, 6)$
x + 2y = 14 \qquad 3x + 2y = 18 | as duas fronteiras, com as horas usadas até o fim
(3x + 2y) - (x + 2y) = 18 - 14 | subtraia: o $2y$ some
2x = 4 \;\Rightarrow\; x = 2 | mesas
2 + 2y = 14 \;\Rightarrow\; y = 6 | volte na primeira: cadeiras
```

```conta
O lucro $5x + 4y$ em cada canto
(0, 0): \quad 0 + 0 = 0 | nada feito
(6, 0): \quad 5 \cdot 6 + 0 = 30 | só mesas: $3x = 18$ acaba com a mão de obra
(2, 6): \quad 10 + 24 = 34 | a mistura: o maior
(0, 7): \quad 0 + 4 \cdot 7 = 28 | só cadeiras: $2y = 14$ acaba com a máquina
```

## Por que sempre em um canto

As retas de mesmo lucro, $5x + 4y = k$, são [paralelas](/conceitos/feixe-de-retas). Aumentar $k$ é empurrar a reta. A região é convexa, sem reentrâncias. O último contato é um canto, ou, se a reta for paralela a um lado, o **lado inteiro**: várias respostas empatadas.

> [!nao] Pode não haver resposta
>
> Se os limites se contradizem, a região é **vazia**. Se ela é aberta para o lado do lucro, ele cresce **sem fim**: normalmente, sinal de que você esqueceu um limite.

## Com mil letras

São cantos demais para testar: 50 letras e 50 limites já dão mais de $10^{29}$ candidatos. O **simplex**, de 1947, começa em um canto e anda para um vizinho **melhor**, até não haver nenhum. Como a região é convexa, um canto melhor que todos os vizinhos é o melhor de todos. Na prática ele visita pouquíssimos.

Companhias aéreas, refinarias, escalas de hospital e grades de TV rodam isso todos os dias, com milhões de letras.

## Quanto vale uma hora a mais?

```conta
A máquina passa de 14 para 15 horas
x + 2y = 15 \qquad 3x + 2y = 18 | só o primeiro limite mudou
2x = 3 \;\Rightarrow\; x = 1,5 | subtraia uma da outra
y = \frac{15 - 1,5}{2} = 6,75 | volte na primeira
5 \cdot 1,5 + 4 \cdot 6,75 = 7,5 + 27 = 34,5 | o lucro novo
34,5 - 34 = 0,5 | o que a hora a mais trouxe
```

Cada hora de máquina vale **0,50**. É o **preço-sombra**. Se alguém aluga hora por menos que isso, aceite.

> [!sim] Todo problema tem um gêmeo
>
> Os preços-sombra são a solução de outro problema linear, o **dual**: o de menor custo. As duas respostas dão o **mesmo** número. Aqui, $14 \cdot 0,5 + 18 \cdot 1,5 = 34$ ✓. Quem tem os dois tem a prova de que não dá para melhorar.

```conta
Por que 34 não pode ser batido
0,5 \cdot (x + 2y) \le 0,5 \cdot 14 | o limite da máquina, vezes o preço-sombra dela
1,5 \cdot (3x + 2y) \le 1,5 \cdot 18 | o da mão de obra, vezes 1,5
5x + 4y \le 7 + 27 | some: $0,5x + 4,5x = 5x$ e $y + 3y = 4y$
5x + 4y \le 34 | nenhuma escolha permitida passa de 34, e $(2, 6)$ chega lá
```

> [!nao] Número inteiro é outra história
>
> Se a resposta fosse 2,7 mesas, arredondar pode dar errado, e até sair da região. Exigir inteiros torna o problema muito mais difícil.

## Treine

**1.** Máximo de $x + y$ com $x \le 3$, $y \le 5$, $x, y \ge 0$.

> [!resposta] Ver a resposta
>
> Os cantos são $(0, 0)$, $(3, 0)$, $(3, 5)$ e $(0, 5)$.
>
> $x + y$ vale $0$, $3$, $8$ e $5$.
>
> O máximo é **8**, em $(3, 5)$.

**2.** Mesma região: máximo de $2x - y$.

> [!resposta] Ver a resposta
>
> Nos mesmos cantos, $2x - y$ vale $0$, $6$, $6 - 5 = 1$ e $-5$.
>
> O máximo é **6**, em $(3, 0)$.

**3.** Se o lucro fosse $3x + 2y$ na marcenaria?

> [!resposta] Ver a resposta
>
> $(6, 0)$: $18 + 0 = 18$. $(2, 6)$: $6 + 12 = 18$. $(0, 7)$: $14$.
>
> Empate em 18: a reta do lucro é paralela ao limite $3x + 2y = 18$.
>
> O **lado inteiro** entre $(6, 0)$ e $(2, 6)$ serve.
