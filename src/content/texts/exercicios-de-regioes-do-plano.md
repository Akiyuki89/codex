> [!analogia] O orçamento da festa
>
> “No máximo R\$ 300” e “no mínimo 20 salgados” são cercas no terreno das escolhas. Cada regra corta um pedaço. O que sobra é o que você **pode** fazer. A melhor escolha fica encostada nas cercas, em um **canto**.

```figura
titulo: Empurre o lucro até o último canto
plano: -0.6 7.2 -0.6 7
altura: 260
controle: l 0 22 12 1
leitura: lucro 3x + 4y = {l}
poligono verde: 0 0 6 0 2 4 0 5
curva ambar: (l-3*x)/4
```

## Fácil

**1.** $(1, 1)$ cumpre $3x + 2y \le 6$?

> [!resposta] Ver a resolução
>
> $3 + 2 = 5 \le 6$: **sim**.

**2.** De que lado de $x + y = 4$ fica a região $x + y > 4$?

> [!resposta] Ver a resolução
>
> Teste a origem: $0 > 4$ é falso.
>
> É o lado **que não tem** a origem, sem incluir a reta.

**3.** Que região é $0 \le x \le 3$ e $0 \le y \le 2$?

> [!resposta] Ver a resolução
>
> Um **retângulo** de 3 por 2, com a borda.

**4.** Escreva como inequação: “cada bolo leva 3 ovos, cada torta leva 2, e tenho 24 ovos”.

> [!resposta] Ver a resolução
>
> Com $b$ bolos e $t$ tortas: $3b + 2t \le 24$, e $b, t \ge 0$.

**5.** Qual é o maior valor de $x + 2y$ no retângulo do exercício 3?

> [!resposta] Ver a resolução
>
> Nos cantos: 0, 3, 4 e 7.
>
> **7**, em $(3, 2)$.

## Médio

**6.** Ache os cantos da região $x + y \le 6$, $x + 2y \le 10$, $x, y \ge 0$.

> [!resposta] Ver a resolução
>
> As duas retas se cruzam em $(2, 4)$.
>
> Cantos: $(0, 0)$, $(6, 0)$, $(2, 4)$, $(0, 5)$.

**7.** Nessa região, qual é o máximo de $3x + 4y$?

> [!resposta] Ver a resolução
>
> $0$, $18$, $22$ e $20$.
>
> **22**, em $(2, 4)$.

**8.** E o máximo de $x + 3y$, na mesma região?

> [!resposta] Ver a resolução
>
> $0$, $6$, $14$ e $15$.
>
> Agora ganha $(0, 5)$. Mudou o lucro, mudou o canto.

**9.** Qual é a área dessa região?

> [!resposta] Ver a resolução
>
> Cadarço com $(0, 0)$, $(6, 0)$, $(2, 4)$, $(0, 5)$: $\frac{0 + 24 + 10 + 0}{2} = 17$

**10.** Descreva com inequações o interior do triângulo $(0, 0)$, $(4, 0)$, $(0, 3)$.

> [!resposta] Ver a resolução
>
> $x > 0$, $y > 0$ e $3x + 4y < 12$.

## Difícil

**11.** Uma marcenaria faz mesas (4 h de corte, 2 h de pintura, lucro R\$ 90) e bancos (2 h de corte, 2 h de pintura, lucro R\$ 60). Há 40 h de corte e 28 h de pintura. Quantos de cada?

> [!resposta] Ver a resolução
>
> $4m + 2b \le 40$ e $2m + 2b \le 28$. Cruzam em $m = 6$, $b = 8$.
>
> Cantos: $(10, 0)$ dá 900. $(6, 8)$ dá 1.020. $(0, 14)$ dá 840.
>
> **6 mesas e 8 bancos**: R\$ 1.020.

**12.** Com o corte valendo ouro: quanto o lucro sobe se houver 41 h de corte?

> [!resposta] Ver a resolução
>
> Novo canto: $4m + 2b = 41$ e $2m + 2b = 28$: $m = 6,5$, $b = 7,5$.
>
> Lucro: $585 + 450 = 1035$. Subiu **R\$ 15**.
>
> É o preço-sombra da hora de corte: vale pagar até isso por ela.

**13.** Dois alimentos: A tem 3 g de proteína e 1 g de fibra por porção, a R\$ 2. B tem 1 g e 1 g, a R\$ 1. Quero ao menos 9 g de proteína e 5 g de fibra. Qual é o mais barato?

> [!resposta] Ver a resolução
>
> $3a + b \ge 9$ e $a + b \ge 5$. Cruzam em $(2, 3)$.
>
> Cantos: $(0, 9)$ custa 9. $(2, 3)$ custa 7. $(5, 0)$ custa 10.
>
> 2 porções de A e 3 de B: **R\$ 7**.

**14.** Pode haver mais de uma melhor escolha?

> [!resposta] Ver a resolução
>
> **Sim.** Se a reta do lucro é paralela a uma das cercas, o lado inteiro empata.
>
> Exemplo: máximo de $x + y$ na região do exercício 6 dá 6 em todo o lado de $(6, 0)$ a $(2, 4)$.

**15.** Por que o máximo não fica no meio da região?

> [!resposta] Ver a resolução
>
> No meio, dá para andar um pouco na direção em que o lucro cresce.
>
> Só para de crescer quando bate em uma cerca. E, andando pela cerca, ele ainda cresce até o próximo **canto** (ou empata).

## Muito difícil

**16.** Ache a área da região $\lvert x \rvert + \lvert y \rvert \le 3$ e a de $\lvert x - y \rvert + \lvert x + y \rvert \le 6$.

> [!resposta] Ver a resolução
>
> A primeira é um quadrado em pé, com diagonais 6: área $\frac{6 \cdot 6}{2} = 18$.
>
> Na segunda, $\lvert x - y \rvert + \lvert x + y \rvert$ é o dobro do **maior** entre $\lvert x \rvert$ e $\lvert y \rvert$. Então $\lvert x \rvert \le 3$ e $\lvert y \rvert \le 3$.
>
> Quadrado deitado de lado 6: área **36**.

**17.** Maximize $x + y$ com $2x + y \le 7$, $x + 3y \le 9$ e $x, y \ge 0$ **inteiros**.

> [!resposta] Ver a resolução
>
> Sem exigir inteiros, o canto é $\left(\frac{12}{5}, \frac{11}{5}\right)$, com soma $4,6$.
>
> A soma inteira pode ser no máximo 4. Teste $(2, 2)$: $6 \le 7$ e $8 \le 9$. Serve.
>
> Também $(3, 1)$. Resposta **4**. Cuidado: arredondar o canto nem sempre dá certo.

**18.** Prove que nenhuma mistura é melhor: com $x + 2y \le 10$ e $3x + y \le 15$, mostre que $2x + 3y \le 17$ usando só somas das duas regras.

> [!resposta] Ver a resolução
>
> Procure $a$ e $b$ com $a(1, 2) + b(3, 1) = (2, 3)$: $a = \frac{7}{5}$ e $b = \frac{1}{5}$.
>
> $2x + 3y \le \frac{7}{5} \cdot 10 + \frac{1}{5} \cdot 15 = 17$.
>
> E o canto $(4, 3)$ dá $8 + 9 = 17$: é o máximo. Esses pesos são os “preços” de cada recurso.

**19.** Quantas partes 5 retas podem formar no plano, no máximo? E $n$ retas?

> [!resposta] Ver a resolução
>
> A reta de número $n$ cruza as outras $n - 1$ e se parte em $n$ pedaços. Cada pedaço corta uma região em duas.
>
> Total: $1 + (1 + 2 + \cdots + n) = 1 + \frac{n(n + 1)}{2}$.
>
> Com 5: **16**.

**20.** Uma refinaria transporta de duas fábricas (com 30 e 20 caminhões) para duas lojas (que pedem 25 cada). Custos: F1→L1 4, F1→L2 6, F2→L1 5, F2→L2 3. Ache o mínimo.

> [!resposta] Ver a resolução
>
> Só há uma escolha: $x$ caminhões de F1 para L1. Então F1→L2 é $30 - x$, F2→L1 é $25 - x$ e F2→L2 é $x - 5$.
>
> Custo: $4x + 6(30 - x) + 5(25 - x) + 3(x - 5) = 290 - 4x$.
>
> O maior $x$ possível é 25: custo **190**.

## Errou algum? Volte aqui

- **1, 2, 3, 4, 9, 10, 16 e 19:** [Semiplanos: a reta como fronteira](/conceitos/semiplanos)
- **5, 6, 7, 8, 11, 12, 13, 14, 15, 17, 18 e 20:** [Programação linear: a melhor escolha](/conceitos/programacao-linear)
