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

$$
\begin{aligned} 2x + 3 &= 11 \\ 2x + 3 \erro{{}-3} &= 11 \erro{{}-3} \\ 2x &= 8 \\ \frac{2x}{\lilas{2}} &= \frac{8}{\lilas{2}} \\ x &= 4 \end{aligned}
$$

Confira colocando o 4 no lugar do $x$: $2 \cdot 4 + 3 = 11$. Certo.

> [!atencao] “Passa para o outro lado e troca o sinal”
>
> É um atalho, e só funciona porque se fez a mesma conta dos dois lados. Quem decora o atalho sem saber de onde ele vem costuma errar assim: em $2x = 8$, passar o 2 “trocando o sinal” dá $x = 8 - 2$. O 2 estava **multiplicando**, então passa **dividindo**.

## A ordem certa

Vestir a meia e depois o sapato. Para desfazer, tire o sapato e depois a meia. Com o $x$ é igual: desfaça **na ordem inversa**.

Em $2x + 3$, o $x$ foi multiplicado por 2 e depois somou 3. Então tire o 3 primeiro e depois o 2.

## Quando há x dos dois lados

Junte os $x$ em um lado e os números no outro:

$$
\begin{aligned} 5x - 4 &= 2x + 11 \\ 5x - 2x &= 11 + 4 \\ 3x &= 15 \\ x &= 5 \end{aligned}
$$

## Com parênteses e frações

Parênteses: abra primeiro.

$$
3(x - 2) = x + 8 \;\Rightarrow\; 3x - 6 = x + 8 \;\Rightarrow\; 2x = 14 \;\Rightarrow\; x = 7
$$

Frações: multiplique **tudo** por um número que elimine os denominadores. Em $\frac{x}{2} + \frac{x}{3} = 10$, sirva-se do 6:

$$
\lilas{6} \cdot \frac{x}{2} + \lilas{6} \cdot \frac{x}{3} = \lilas{6} \cdot 10 \;\Rightarrow\; 3x + 2x = 60 \;\Rightarrow\; x = 12
$$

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

No primeiro caso, a balança nunca equilibra. No segundo, os dois pratos têm a mesma coisa escrita de dois jeitos.

## Indo mais fundo: isolar uma letra em uma fórmula

A temperatura em Fahrenheit é $F = \frac{9}{5}C + 32$. Para achar o Celsius, trate o $C$ como o $x$ da história:

$$
F - 32 = \frac{9}{5}C \quad\Rightarrow\quad C = \frac{5}{9}(F - 32)
$$

Com $F = 98,6$, sai $C = 37$. Quem isola uma letra qualquer não precisa decorar cada fórmula em três versões.

## Treine

**1.** Resolva $7x - 9 = 4x + 6$.

> [!resposta] Ver a resposta
>
> $3x = 15$, então $x = 5$. Confira: $26 = 26$.

**2.** Ana tem o triplo da idade de Bia. Juntas, têm 48 anos. Qual é a idade de cada uma?

> [!resposta] Ver a resposta
>
> Bia tem $x$ e Ana, $3x$. $4x = 48$, então $x = 12$. Bia tem **12** e Ana, **36**.

**3.** Resolva $\dfrac{x + 1}{3} = \dfrac{x - 2}{2}$.

> [!resposta] Ver a resposta
>
> Multiplique cruzado: $2(x + 1) = 3(x - 2)$. Então $2x + 2 = 3x - 6$ e $x = 8$. Confira: os dois lados dão 3.
