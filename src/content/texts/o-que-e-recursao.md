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

$$
4! = 4 \cdot 3! = 4 \cdot 3 \cdot 2! = 4 \cdot 3 \cdot 2 \cdot 1! = 24
$$

## Quase tudo tem uma versão assim

| Coisa | Base | Passo |
| --- | --- | --- |
| Potência | $a^0 = 1$ | $a^n = a \cdot a^{n-1}$ |
| Soma $1 + \cdots + n$ | $S_0 = 0$ | $S_n = S_{n-1} + n$ |
| MDC | $(a, 0) = a$ | $(a, b) = (b, a \bmod b)$ |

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

**Prove que $S_n = \frac{n(n+1)}{2}$.** Base: $S_0 = 0$. Passo: $S_n = S_{n-1} + n = \frac{(n-1)n}{2} + n = \frac{n(n+1)}{2}$. $\blacksquare$

## Pensar recursivo

A pergunta mágica: **“se alguém me desse pronta a resposta do caso menor, eu terminaria como?”**. Você não precisa saber como a pessoa fez. Confie, e só cuide do último passo.

> [!sim] Recorrência
>
> Quando a definição recursiva é de uma **sequência** de números, ela ganha o nome de **relação de recorrência**. São o assunto do resto deste submódulo.

## Treine

**1.** $a_0 = 3$ e $a_n = 2a_{n-1}$. Ache $a_4$.

> [!resposta] Ver a resposta
>
> 3, 6, 12, 24, **48**

**2.** $a_1 = 1$ e $a_n = a_{n-1} + 2n - 1$. Quem são esses números?

> [!resposta] Ver a resposta
>
> 1, 4, 9, 16…: os **quadrados**.

**3.** Defina “número de dígitos de $n$” por recursão.

> [!resposta] Ver a resposta
>
> Base: se $n < 10$, é 1. Passo: 1 mais os dígitos de $n$ sem o último.
