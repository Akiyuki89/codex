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

$0$, $30$, $\mathbf{34}$, $28$

### 5. Resposta

2 mesas e 6 cadeiras

O produto de maior lucro por unidade é a mesa. Fazer só mesas dá 30. A melhor é a **mistura**, porque usa as duas máquinas até o fim.

## Por que sempre em um canto

As retas de mesmo lucro, $5x + 4y = k$, são [paralelas](/conceitos/feixe-de-retas). Aumentar $k$ é empurrar a reta. A região é convexa, sem reentrâncias. O último contato é um canto, ou, se a reta for paralela a um lado, o **lado inteiro**: várias respostas empatadas.

> [!nao] Pode não haver resposta
>
> Se os limites se contradizem, a região é **vazia**. Se ela é aberta para o lado do lucro, ele cresce **sem fim**: normalmente, sinal de que você esqueceu um limite.

## Com mil letras

São cantos demais para testar: 50 letras e 50 limites já dão mais de $10^{29}$ candidatos. O **simplex**, de 1947, começa em um canto e anda para um vizinho **melhor**, até não haver nenhum. Como a região é convexa, um canto melhor que todos os vizinhos é o melhor de todos. Na prática ele visita pouquíssimos.

Companhias aéreas, refinarias, escalas de hospital e grades de TV rodam isso todos os dias, com milhões de letras.

## Quanto vale uma hora a mais?

Se a máquina ganha 1 hora, o canto vira $(1,5;\; 6,75)$ e o lucro, $34,5$. Cada hora de máquina vale **0,50**. É o **preço-sombra**. Se alguém aluga hora por menos que isso, aceite.

> [!sim] Todo problema tem um gêmeo
>
> Os preços-sombra são a solução de outro problema linear, o **dual**: o de menor custo. As duas respostas dão o **mesmo** número. Aqui, $14 \cdot 0,5 + 18 \cdot 1,5 = 34$ ✓. Quem tem os dois tem a prova de que não dá para melhorar.

> [!nao] Número inteiro é outra história
>
> Se a resposta fosse 2,7 mesas, arredondar pode dar errado, e até sair da região. Exigir inteiros torna o problema muito mais difícil.

## Treine

**1.** Máximo de $x + y$ com $x \le 3$, $y \le 5$, $x, y \ge 0$.

> [!resposta] Ver a resposta
>
> $8$, em $(3, 5)$.

**2.** Mesma região: máximo de $2x - y$.

> [!resposta] Ver a resposta
>
> $6$, em $(3, 0)$.

**3.** Se o lucro fosse $3x + 2y$ na marcenaria?

> [!resposta] Ver a resposta
>
> $18$ em $(6, 0)$ e em $(2, 6)$: o **lado inteiro** empata.
