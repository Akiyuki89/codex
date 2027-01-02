> [!definicao]
>
> Uma **equação** é uma igualdade com um número escondido, a **incógnita**. É do **1º grau** quando o $x$ aparece sem expoente, sem raiz e fora do denominador. Resolver é descobrir quanto ele vale.

> [!analogia] A balança de dois pratos
>
> Os dois pratos estão equilibrados. Se você tira 3 quilos de um lado, ela pende. Tire 3 quilos **dos dois**, e o equilíbrio volta. Vá tirando com cuidado até sobrar só o saco misterioso em um prato. O outro prato mostra o peso dele.

```figura
titulo: Resolver 2x + 3 = 11 na balança
plano: 0 12 0 7
altura: igual
eixos: nenhum
segmento neutro: 2 2 10 2
segmento neutro: 6 2 6 0.7
segmento neutro: 4.8 0.7 7.2 0.7
passo: Dois sacos iguais e 3 quilos, contra 11 quilos.
retangulo lilas: 2 2 1.3 1.3 | x
retangulo lilas: 3.3 2 1.3 1.3 | x
retangulo verde: 2.6 3.3 1.4 1 | 3
retangulo verde: 7.6 2 2.4 2.4 | 11
texto neutro: 6 6 | 2x + 3 = 11
passo: Tire 3 quilos dos dois pratos.
retangulo lilas: 2 2 1.3 1.3 | x
retangulo lilas: 3.3 2 1.3 1.3 | x
retangulo verde: 7.8 2 2 2 | 8
texto neutro: 6 6 | 2x = 8
passo: Divida os dois pratos em duas partes iguais.
retangulo lilas: 2.8 2 1.3 1.3 | x
retangulo verde: 8.1 2 1.4 1.4 | 4
texto neutro: 6 6 | x = 4
```

## O jeito de resolver

A única regra: **a mesma conta dos dois lados**.

```conta
Resolver $2x + 3 = 11$
2x + 3 \erro{{}- 3} = 11 \erro{{}- 3} | tire 3 **dos dois** lados, para apagar o $+3$
2x = 8 | faça as contas
\frac{2x}{\lilas{2}} = \frac{8}{\lilas{2}} | divida os dois lados por 2, para apagar o “vezes 2”
x = 4 | o $x$ ficou sozinho
```

Confira colocando o 4 no lugar do $x$: $2 \cdot 4 + 3 = 11$. Certo.

> [!atencao] “Passa para o outro lado e troca o sinal”
>
> É um atalho, e só funciona porque se fez a mesma conta dos dois lados. Quem decora o atalho sem saber de onde ele vem costuma errar assim: em $2x = 8$, passar o 2 “trocando o sinal” dá $x = 8 - 2$. O 2 estava **multiplicando**, então passa **dividindo**.

## A ordem certa

Vestir a meia e depois o sapato. Para desfazer, tire o sapato e depois a meia. Com o $x$ é igual: desfaça **na ordem inversa**.

Em $2x + 3$, o $x$ foi multiplicado por 2 e depois somou 3. Então tire o 3 primeiro e depois o 2.

## Quando há x dos dois lados

Junte os $x$ em um lado e os números no outro:

```conta
Resolver $5x - 4 = 2x + 11$
5x - 4 - 2x = 11 | tire $2x$ dos dois lados
3x - 4 = 11 | $5x - 2x = 3x$
3x = 11 + 4 = 15 | some 4 dos dois lados
x = 5 | divida por 3
5 \cdot 5 - 4 = 21 \quad 2 \cdot 5 + 11 = 21 | prova: os dois lados dão 21
```

## Com parênteses e frações

Parênteses: abra primeiro.

```conta
Resolver $3(x - 2) = x + 8$
3x - 6 = x + 8 | o 3 multiplica os dois de dentro
2x - 6 = 8 | tire $x$ dos dois lados
2x = 14 | some 6
x = 7 | divida por 2
3(7 - 2) = 15 \quad 7 + 8 = 15 | prova
```

Frações: multiplique **tudo** por um número que elimine os denominadores. Em $\frac{x}{2} + \frac{x}{3} = 10$, sirva-se do 6:

```conta
Resolver $\frac{x}{2} + \frac{x}{3} = 10$
\lilas{6} \cdot \frac{x}{2} + \lilas{6} \cdot \frac{x}{3} = \lilas{6} \cdot 10 | o 6 é múltiplo de 2 e de 3
3x + 2x = 60 | $\frac{6}{2} = 3$ e $\frac{6}{3} = 2$: sumiram os denominadores
5x = 60 | junte
x = 12 | divida por 5
\frac{12}{2} + \frac{12}{3} = 6 + 4 = 10 | prova
```

## Da história para a equação

**A soma de três números seguidos é 72. Quais são?**

### 1. Dê nome

Chame o primeiro de $x$. Os outros são $x + 1$ e $x + 2$.

### 2. Traduza

“A soma é 72” vira $x + (x + 1) + (x + 2) = 72$.

### 3. Resolva

$3x + 3 = 72$, então $3x = 69$ e $x = 23$.

### 4. Responda à pergunta

São **23, 24 e 25**. Confira: $23 + 24 + 25 = 72$.

O passo mais esquecido é o último. A pergunta era sobre os três números, e não sobre $x$.

## Nem sempre há uma resposta

Tudo o que é do 1º grau pode ser arrumado na forma $ax + b = 0$. Daí:

$$
ax + b = 0 \quad\Rightarrow\quad x = -\frac{b}{a} \qquad (a \neq 0)
$$

E se o $x$ sumir no meio da conta?

| O que sobra | Significa | Exemplo |
| --- | --- | --- |
| $0 = 5$ | **nenhuma** solução | $2x + 5 = 2x$ |
| $0 = 0$ | **qualquer** número serve | $2(x + 1) = 2x + 2$ |

```conta
As duas contas da tabela
2x + 5 = 2x \Rightarrow 5 = 0 | tire $2x$ dos dois lados: uma mentira, seja qual for o $x$
2(x + 1) = 2x + 2 \Rightarrow 2x + 2 = 2x + 2 | abra o parêntese: os lados são idênticos
0 = 0 | tire tudo: uma verdade, seja qual for o $x$
```

No primeiro caso, a balança nunca equilibra. No segundo, os dois pratos têm a mesma coisa escrita de dois jeitos.

## Indo mais fundo: isolar uma letra em uma fórmula

A temperatura em Fahrenheit é $F = \frac{9}{5}C + 32$. Para achar o Celsius, trate o $C$ como o $x$ da história:

```conta
Isolar o $C$
F - 32 = \frac{9}{5}C | tire 32 dos dois lados
5(F - 32) = 9C | multiplique por 5
C = \frac{5}{9}(F - 32) | divida por 9
C = \frac{5}{9}(98,6 - 32) = \frac{5 \cdot 66,6}{9} = \frac{333}{9} = 37 | com $F = 98,6$: a temperatura do corpo
```

Quem isola uma letra qualquer não precisa decorar cada fórmula em três versões.

## Treine

**1.** Resolva $7x - 9 = 4x + 6$.

> [!resposta] Ver a resposta
>
> Tire $4x$ dos dois lados: $3x - 9 = 6$.
>
> Some 9: $3x = 15$. Divida por 3: **$x = 5$**.
>
> Prova: $7 \cdot 5 - 9 = 26$ e $4 \cdot 5 + 6 = 26$.

**2.** Ana tem o triplo da idade de Bia. Juntas, têm 48 anos. Qual é a idade de cada uma?

> [!resposta] Ver a resposta
>
> Bia tem $x$ e Ana, $3x$.
>
> $x + 3x = 48$, então $4x = 48$ e $x = 12$.
>
> Bia tem **12** e Ana, $3 \cdot 12 =$ **36**. Prova: $12 + 36 = 48$.

**3.** Resolva $\dfrac{x + 1}{3} = \dfrac{x - 2}{2}$.

> [!resposta] Ver a resposta
>
> Multiplique cruzado: $2(x + 1) = 3(x - 2)$.
>
> Abra: $2x + 2 = 3x - 6$.
>
> Tire $2x$ e some 6: $8 = x$, ou seja, **$x = 8$**.
>
> Prova: $\frac{9}{3} = 3$ e $\frac{6}{2} = 3$.
