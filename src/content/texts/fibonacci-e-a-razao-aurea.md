> [!definicao]
>
> A sequência de **Fibonacci** é $F_1 = F_2 = 1$ e $F_n = F_{n-1} + F_{n-2}$: 1, 1, 2, 3, 5, 8, 13, 21, 34… A razão entre vizinhos tende à **razão áurea**, $\varphi = \frac{1 + \sqrt5}{2} \approx 1{,}618$.

> [!analogia] Subir a escada
>
> Você sobe degraus de um em um ou de dois em dois. De quantos jeitos chega ao degrau 5? O **último passo** foi de 1 (e você estava no 4) ou de 2 (e estava no 3). Então os jeitos do 5 são os do 4 **mais** os do 3. Sem querer, você inventou Fibonacci.

```figura
titulo: Quadrados que se encaixam
plano: -0.5 13.5 -0.6 8.6
altura: igual
eixos: nenhum
retangulo verde: 0 0 8 8 | 8
retangulo ambar: 8 3 5 5 | 5
retangulo lilas: 10 0 3 3 | 3
retangulo verde: 8 0 2 2 | 2
retangulo ambar: 8 2 1 1 | 1
retangulo lilas: 9 2 1 1 | 1
```

Cada quadrado tem como lado a soma dos dois anteriores. O retângulo todo é 13 por 8, quase “áureo”.

## A razão

| $n$ | $F_n$ | $F_n / F_{n-1}$ |
| --- | --- | --- |
| 5 | 5 | 1,667 |
| 8 | 21 | 1,615 |
| 12 | 144 | 1,618 |

Por que para em 1,618? Suponha que a razão entre vizinhos se estabiliza em um número $r$.

```conta
Qual número ela pode ser
F_n = F_{n-1} + F_{n-2} | a regra
\frac{F_n}{F_{n-1}} = 1 + \frac{F_{n-2}}{F_{n-1}} | divida tudo por $F_{n-1}$
r = 1 + \frac{1}{r} | a razão é $r$; a outra fração é ela **virada**, $\frac{1}{r}$
r^2 = r + 1 | multiplique tudo por $r$
r^2 - r - 1 = 0 | passe tudo para um lado
r = \frac{1 \pm \sqrt{1 + 4}}{2} | Bhaskara, com $a = 1$, $b = -1$, $c = -1$
r = \frac{1 + \sqrt5}{2} \approx 1{,}618 | fica o sinal de $+$: a razão é **positiva**
```

## Uma fórmula direta

$$
F_n = \frac{1}{\sqrt5}\left( \varphi^n - \psi^n \right), \quad \psi = \frac{1 - \sqrt5}{2} \approx -0{,}618
$$

```conta
Teste com $n = 3$
\varphi^2 = \varphi + 1 | é a equação de onde $\varphi$ saiu
\varphi^3 = \varphi^2 + \varphi = 2\varphi + 1 | multiplique por $\varphi$ e troque o $\varphi^2$
\psi^3 = 2\psi + 1 | $\psi$ é a outra raiz da mesma equação: mesma conta
\varphi^3 - \psi^3 = 2(\varphi - \psi) | o $+1$ cancela
\varphi - \psi = \frac{2\sqrt5}{2} = \sqrt5 | subtraia as duas frações: o 1 some
F_3 = \frac{2\sqrt5}{\sqrt5} = 2 | as raízes somem, e sobra o inteiro certo
```

É a **fórmula de Binet**. Cheia de $\sqrt5$, e o resultado é sempre **inteiro**. Como $\psi^n$ é minúsculo, vale o atalho: $F_n$ é o inteiro mais perto de $\frac{\varphi^n}{\sqrt5}$. De onde ela sai está em [recorrências lineares](/conceitos/recorrencias-lineares).

## Identidades que parecem mágica

- $F_1 + F_2 + \cdots + F_n = F_{n+2} - 1$
- $F_1^2 + F_2^2 + \cdots + F_n^2 = F_n \cdot F_{n+1}$ (é o desenho!)
- $F_{n-1}F_{n+1} - F_n^2 = \pm 1$

A primeira vem de trocar cada termo por uma diferença:

```conta
A soma dos primeiros
F_k = F_{k+2} - F_{k+1} | a regra, com o termo do meio passado para o outro lado
F_1 = F_3 - F_2 | $k = 1$
F_2 = F_4 - F_3 | $k = 2$
F_3 = F_5 - F_4 | $k = 3$, e assim até o $n$
F_1 + \cdots + F_n = F_{n+2} - F_2 | some: o $F_3$ de uma linha cancela o da outra
F_1 + \cdots + F_n = F_{n+2} - 1 | $F_2 = 1$
```

Com 5 termos: $1 + 1 + 2 + 3 + 5 = 12$, e $F_7 - 1 = 13 - 1 = 12$.

```conta
A soma dos quadrados, por indução
F_1^2 = 1 = F_1 \cdot F_2 | **base:** $1 = 1 \cdot 1$
F_1^2 + \cdots + F_n^2 = F_n F_{n+1} | **hipótese**
F_n F_{n+1} + F_{n+1}^2 | some o próximo quadrado dos dois lados
= F_{n+1}(F_n + F_{n+1}) | ponha $F_{n+1}$ em evidência
= F_{n+1} F_{n+2} | a regra: é a fórmula no degrau seguinte $\blacksquare$
```

Com 6 quadrados, os da figura: $1 + 1 + 4 + 9 + 25 + 64 = 104 = 8 \cdot 13$.

```conta
O $\pm 1$ que troca de sinal
F_{n-1}F_{n+1} - F_n^2 | o ponto de partida
= F_{n-1}(F_n + F_{n-1}) - F_n^2 | abra o $F_{n+1}$
= F_{n-1}^2 - F_n(F_n - F_{n-1}) | junte os termos que têm $F_n$
= F_{n-1}^2 - F_n F_{n-2} | a diferença de vizinhos é o termo de trás
= -(F_{n-2}F_n - F_{n-1}^2) | é a **mesma** expressão um degrau antes, com o sinal trocado
F_1F_3 - F_2^2 = 2 - 1 = 1 | começa em 1: depois $-1$, $1$, $-1$…
```

> [!atencao] Mito e verdade
>
> **Verdade:** as espirais do girassol e da pinha costumam vir em números de Fibonacci, pelo jeito como as sementes se acomodam. **Mito:** que o Partenon, a Mona Lisa ou o rosto bonito foram medidos em 1,618. Com uma régua e boa vontade, acha-se qualquer número em qualquer lugar.

> [!nao] Os coelhos
>
> Em 1202, Leonardo de Pisa, o Fibonacci, propôs: um casal de coelhos gera outro por mês, a partir do segundo mês, e ninguém morre. Quantos casais em um ano? 144. Na Índia, a mesma sequência já contava ritmos de poesia séculos antes.

## Treine

**1.** De quantos jeitos se sobe uma escada de 6 degraus, de 1 em 1 ou 2 em 2?

> [!resposta] Ver a resposta
>
> Degrau 1: 1 jeito. Degrau 2: 2 jeitos.
>
> $2 + 1 = 3$, $3 + 2 = 5$, $5 + 3 = 8$, $8 + 5 =$ **13**

**2.** Ache $F_{10}$.

> [!resposta] Ver a resposta
>
> $F_7 = 5 + 8 = 13$, $F_8 = 8 + 13 = 21$
>
> $F_9 = 13 + 21 = 34$, $F_{10} = 21 + 34 =$ **55**

**3.** De quantos jeitos se cobre um corredor 2 por 5 com dominós?

> [!resposta] Ver a resposta
>
> O último é um em pé (sobra $2 \times 4$) ou dois deitados (sobra $2 \times 3$): a regra de Fibonacci.
>
> Com 1 coluna há 1 jeito, com 2 há 2. Depois $3$, $5$, **8**.
