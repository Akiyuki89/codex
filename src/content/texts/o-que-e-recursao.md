> [!definicao]
>
> Uma definição é **recursiva** quando diz (1) quanto valem os primeiros casos, a **base**, e (2) como obter cada caso a partir de **menores**, o **passo**.

> [!analogia] Que lugar da fila é o meu?
>
> Fila enorme no cinema, no escuro. Você cutuca a pessoa da frente: “qual é o seu lugar?”. Ela não sabe, e cutuca a da frente dela. E assim vai, até a **primeira**, que responde sem pensar: “1”. Aí a resposta volta: 2, 3, 4… até você. Ninguém contou a fila. Cada um só somou 1.

```figura
titulo: Desce perguntando, volta respondendo
plano: 0 10 0 5.6
altura: 240
eixos: nenhum
passo: A pergunta desce até a base.
retangulo neutro: 0.8 2.3 2.1 1.2
texto neutro: 1.85 2.9 | 4!
retangulo neutro: 2.9 2.3 2.1 1.2
texto neutro: 3.95 2.9 | 3!
retangulo neutro: 5 2.3 2.1 1.2
texto neutro: 6.05 2.9 | 2!
retangulo erro: 7.1 2.3 2.1 1.2
texto erro: 8.15 2.9 | 1!
seta ambar: 1.85 4.3 8.2 4.3
texto ambar: 5 4.9 | quanto vale o menor?
passo: A resposta volta, multiplicando.
retangulo verde: 0.8 2.3 2.1 1.2
texto verde: 1.85 2.9 | 24
retangulo verde: 2.9 2.3 2.1 1.2
texto verde: 3.95 2.9 | 6
retangulo verde: 5 2.3 2.1 1.2
texto verde: 6.05 2.9 | 2
retangulo verde: 7.1 2.3 2.1 1.2
texto verde: 8.15 2.9 | 1
seta verde: 8.2 1.6 1.85 1.6
texto verde: 5 0.9 | vezes 2, vezes 3, vezes 4
```

## O fatorial

$$
0! = 1 \qquad n! = n \cdot (n-1)!
$$

A primeira parte é a base. A segunda, o passo. Então:

```conta
Desça até a base
4! = 4 \cdot 3! | o passo, com $n = 4$: falta saber o $3!$
3! = 3 \cdot 2! | o passo, com $n = 3$
2! = 2 \cdot 1! | o passo, com $n = 2$
1! = 1 \cdot 0! | o passo, com $n = 1$
0! = 1 | a **base**: daqui não se desce mais
```

```conta
Volte trocando cada resposta
1! = 1 \cdot 1 = 1 | o $0!$ acabou de virar 1
2! = 2 \cdot 1 = 2 | troque o $1!$ por 1
3! = 3 \cdot 2 = 6 | troque o $2!$ por 2
4! = 4 \cdot 6 = 24 | troque o $3!$ por 6: **pronto**
```

## Quase tudo tem uma versão assim

| Coisa | Base | Passo |
| --- | --- | --- |
| Potência | $a^0 = 1$ | $a^n = a \cdot a^{n-1}$ |
| Soma $1 + \cdots + n$ | $S_0 = 0$ | $S_n = S_{n-1} + n$ |
| MDC | $(a, 0) = a$ | $(a, b) = (b, a \bmod b)$ |

As três linhas da tabela, cada uma com números:

```conta
A potência $2^4$ pela regra
2^4 = 2 \cdot 2^3 | o passo: uma potência menor
2^3 = 2 \cdot 2^2 | de novo
2^2 = 2 \cdot 2^1 | de novo
2^1 = 2 \cdot 2^0 = 2 \cdot 1 = 2 | chegou na base, $2^0 = 1$
2^2 = 4, \quad 2^3 = 8, \quad 2^4 = 16 | na volta, cada um dobra o anterior
```

```conta
O MDC de 48 e 18 pela regra
(48, 18) = (18, 12) | $48 = 2 \cdot 18 + 12$: o resto é 12
(18, 12) = (12, 6) | $18 = 1 \cdot 12 + 6$: o resto é 6
(12, 6) = (6, 0) | $12 = 2 \cdot 6 + 0$: o resto é 0
(6, 0) = 6 | a **base**: o MDC é 6
```

E não são só números: uma **pasta** é um lugar com arquivos e outras **pastas**. Um **ancestral** é um pai, uma mãe, ou o ancestral de um deles.

## As duas obrigações

> [!atencao] Sem base, não tem fim
>
> $f(n) = f(n - 1) + 1$, sozinho, não define nada: quanto vale $f(0)$? Vale o que você quiser. A fila do cinema seria infinita.

> [!atencao] O passo tem de diminuir
>
> $f(n) = f(n + 1) - 1$ foge da base. E $f(n) = 2 f(n - 2)$ com base só em $f(0)$ não diz nada dos ímpares: eles pulam a base e continuam caindo.

## Recursão e indução

São irmãs. A recursão **constrói** degrau por degrau. A [indução](/conceitos/inducao-matematica) **prova** degrau por degrau. Por isso, quase tudo que se define por recursão se prova por indução.

**Prove que $S_n = \frac{n(n+1)}{2}$.**

```conta
Base e passo
S_0 = 0 = \frac{0 \cdot 1}{2} | **base:** a fórmula acerta o primeiro
S_{n-1} = \frac{(n-1)n}{2} | **hipótese:** suponha a fórmula certa no anterior
S_n = S_{n-1} + n | a definição recursiva
S_n = \frac{(n-1)n}{2} + n | use a hipótese
S_n = \frac{n^2 - n + 2n}{2} | mesmo denominador: $n = \frac{2n}{2}$
S_n = \frac{n^2 + n}{2} = \frac{n(n+1)}{2} | é a fórmula no degrau $n$ $\blacksquare$
```

Confira com $n = 4$: $1 + 2 + 3 + 4 = 10$, e $\frac{4 \cdot 5}{2} = 10$.

## Pensar recursivo

A pergunta mágica: **“se alguém me desse pronta a resposta do caso menor, eu terminaria como?”**. Você não precisa saber como a pessoa fez. Confie, e só cuide do último passo.

> [!sim] Recorrência
>
> Quando a definição recursiva é de uma **sequência** de números, ela ganha o nome de **relação de recorrência**. São o assunto do resto deste submódulo.

## Treine

**1.** $a_0 = 3$ e $a_n = 2a_{n-1}$. Ache $a_4$.

> [!resposta] Ver a resposta
>
> $a_1 = 2 \cdot 3 = 6$
>
> $a_2 = 2 \cdot 6 = 12$
>
> $a_3 = 2 \cdot 12 = 24$
>
> $a_4 = 2 \cdot 24 =$ **48**

**2.** $a_1 = 1$ e $a_n = a_{n-1} + 2n - 1$. Quem são esses números?

> [!resposta] Ver a resposta
>
> $a_2 = 1 + 3 = 4$, $a_3 = 4 + 5 = 9$, $a_4 = 9 + 7 = 16$: os **quadrados**.
>
> O motivo: $(n-1)^2 + 2n - 1 = n^2 - 2n + 1 + 2n - 1 = n^2$.

**3.** Defina “número de dígitos de $n$” por recursão.

> [!resposta] Ver a resposta
>
> Base: se $n < 10$, é 1. Passo: 1 mais os dígitos de $n$ sem o último.
>
> Com 507: $1 + (\text{dígitos de } 50) = 1 + 1 + (\text{dígitos de } 5) = 1 + 1 + 1 =$ **3**.
