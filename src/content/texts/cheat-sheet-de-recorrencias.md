> [!definicao]
>
> Olhe **o que a regra usa**: o termo anterior, dois anteriores, uma sobra ou um pedaço do tamanho. Isso escolhe o método.

> [!analogia] O chaveiro
>
> Quatro fechaduras, quatro chaves. O segredo não é forçar: é olhar o formato do buraco antes.

```figura
titulo: Qual chave?
plano: 0 10 0 5.6
altura: 240
eixos: nenhum
retangulo verde: 0.3 4.2 4.4 1.1 | aₙ₋₁
retangulo ambar: 0.3 2.9 4.4 1.1 | aₙ₋₁ e aₙ₋₂
retangulo lilas: 0.3 1.6 4.4 1.1 | sobra f(n)
retangulo erro: 0.3 0.3 4.4 1.1 | T(n/b)
texto neutro: 7.3 4.75 | desenrole
texto neutro: 7.3 3.45 | característica
texto neutro: 7.3 2.15 | particular
texto neutro: 7.3 0.85 | teorema mestre
```

## As mais comuns

| Regra | Resposta |
| --- | --- |
| $a_n = a_{n-1} + d$ | $a_0 + nd$ |
| $a_n = r\,a_{n-1}$ | $a_0 r^n$ |
| $a_n = a_{n-1} + n$ | $a_0 + \frac{n(n+1)}{2}$ |
| $a_n = 2a_{n-1} + 1$ | $2^n(a_0 + 1) - 1$ |
| $a_n = n\,a_{n-1}$ | $a_0\,n!$ |
| $F_n = F_{n-1} + F_{n-2}$ | $\frac{\varphi^n - \psi^n}{\sqrt5}$ |

## Linear de ordem 2

$a_n = p\,a_{n-1} + q\,a_{n-2}$. Resolva $r^2 = pr + q$.

| Raízes | Solução |
| --- | --- |
| $r_1 \ne r_2$ | $A r_1^n + B r_2^n$ |
| $r$ dupla | $(A + Bn)\,r^n$ |

## Com sobra

$a_n = p\,a_{n-1} + s$, com $p \ne 1$. Empate em $x = \frac{s}{1 - p}$:

$$
a_n = x + (a_0 - x)\,p^n
$$

## Teorema mestre

$T(n) = a\,T(n/b) + n^d$, com $c = \log_b a$:

- $d < c$: $n^c$
- $d = c$: $n^d \log n$
- $d > c$: $n^d$

## Ordem de crescimento

$$
\log n \prec \sqrt n \prec n \prec n \log n \prec n^2 \prec 2^n \prec n!
$$

| Notação | Papel |
| --- | --- |
| $O$ | teto |
| $\Omega$ | piso |
| $\Theta$ | os dois |

> [!atencao] Os três tropeços
>
> Esquecer a **base**. Usar o chute que já é da homogênea, sem o $n$. Aplicar o teorema mestre a $T(n - 1)$.

## Treine

**1.** Qual método para $a_n = 4a_{n-1} - 3a_{n-2}$?

> [!resposta] Ver a resposta
>
> Característica: $r^2 = 4r - 3$, ou $r^2 - 4r + 3 = 0$.
>
> Somam 4 e multiplicam 3: raízes 1 e 3.
>
> $a_n = A \cdot 1^n + B \cdot 3^n =$ **$A + B \cdot 3^n$**

**2.** E para $T(n) = T(n - 1) + n^2$?

> [!resposta] Ver a resposta
>
> Desenrolar: $T(n) = T(0) + 1^2 + 2^2 + \cdots + n^2$.
>
> A soma dos quadrados é $\frac{n(n+1)(2n+1)}{6}$, que cresce como $\frac{2n^3}{6}$.
>
> **$\Theta(n^3)$**

**3.** $a_n = \frac{1}{3}a_{n-1} + 4$ se aproxima de quê?

> [!resposta] Ver a resposta
>
> Empate: $x = \frac13 x + 4$, então $\frac23 x = 4$.
>
> $x = 4 \cdot \frac32 =$ **6**. Como $\frac13 < 1$, a distância encolhe.
