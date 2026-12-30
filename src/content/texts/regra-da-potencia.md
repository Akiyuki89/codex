> [!definicao]
>
> Para derivar $x$ elevado a um número, o expoente **desce** multiplicando, e o novo expoente é **um a menos**:

$$
\frac{d}{dx} x^{\verde{n}} = \verde{n} \cdot x^{\verde{n} - 1}
$$

> [!analogia] O tombo
>
> Imagine o expoente em pé, no alto do $x$. Ele **tomba** para a frente e vira um multiplicador. Na queda, perde um pedacinho: 1. Por isso muita gente chama de **regra do tombo**: $x^5$ tomba e vira $5x^4$.

```figura
titulo: O expoente tomba
plano: 0 10 0 5
altura: 190
eixos: nenhum
passo: x elevado a 5.
retangulo neutro: 4.2 1 1.6 2 | x
retangulo verde: 5.9 2.8 0.9 1.2 | 5
passo: O 5 desce e fica na frente, multiplicando.
retangulo neutro: 4.2 1 1.6 2 | x
retangulo verde: 2.8 1 1.2 2 | 5
retangulo lilas: 5.9 2.8 1.8 1.2 | 5 − 1
passo: Em cima, sobra um a menos: 5x⁴.
retangulo neutro: 4.2 1 1.6 2 | x
retangulo verde: 2.8 1 1.2 2 | 5
retangulo lilas: 5.9 2.8 0.9 1.2 | 4
```

## Expoentes inteiros

| Função | Derivada |
| --- | --- |
| $x^2$ | $2x$ |
| $x^5$ | $5x^4$ |
| $x$, ou $x^1$ | $1 \cdot x^0 = 1$ |
| $7x^3$ | $21x^2$ |

Um **polinômio** inteiro sai termo a termo:

$$
\frac{d}{dx}(2x^4 - 3x^2 + 8x - 1) = 8x^3 - 6x + 8
$$

## Negativos: frações

Escreva a fração como [potência negativa](/conceitos/propriedades-das-potencias) **antes** de derivar:

$$
\frac{1}{x^3} = x^{-3} \;\to\; -3x^{-4} = -\frac{3}{x^4}
$$

> [!atencao] Um a menos de um negativo
>
> $-3 - 1 = -4$, e não $-2$. O número fica **mais** negativo.

## Fracionários: raízes

$$
\sqrt{x} = x^{\frac{1}{2}} \;\to\; \frac{1}{2}x^{-\frac{1}{2}} = \frac{1}{2\sqrt{x}}
$$

$$
\sqrt[3]{x^2} = x^{\frac{2}{3}} \;\to\; \frac{2}{3}x^{-\frac{1}{3}} = \frac{2}{3\sqrt[3]{x}}
$$

## Arrumar antes de derivar

Quase sempre vale a pena reescrever:

| Assim é difícil | Assim é fácil | Derivada |
| --- | --- | --- |
| $x^2(x + 3)$ | $x^3 + 3x^2$ | $3x^2 + 6x$ |
| $\frac{x^3 + 5}{x}$ | $x^2 + 5x^{-1}$ | $2x - \frac{5}{x^2}$ |
| $\frac{4}{\sqrt{x}}$ | $4x^{-\frac{1}{2}}$ | $-\frac{2}{x\sqrt{x}}$ |

> [!nao] O x no expoente
>
> $2^x$ **não** é $x \cdot 2^{x - 1}$. A regra da potência é para base variável e expoente **fixo**. Com expoente variável, veja a [exponencial](/conceitos/derivada-da-exponencial-e-do-logaritmo).

> [!nao] Uma função dentro da potência
>
> $(3x + 1)^5$ não é só $5(3x + 1)^4$. Falta multiplicar pela derivada de dentro. É a [regra da cadeia](/conceitos/regra-da-cadeia).

## Um olhar no desenho

```figura
titulo: Escolha o expoente: função em verde, derivada em lilás
plano: -2 2 -4 6
altura: 280
controle: n 1 6 2 1
leitura: x^{n} tem derivada {n}·x^{n-1}
curva verde: x^n
curva lilas: n*x^(n-1)
```

Expoente par dá derivada ímpar, e vice-versa. A parábola é igual dos dois lados. As inclinações dela são **opostas**.

## Indo mais fundo: por que o quadrado dá 2x

Pense em $x^2$ como a **área** de um quadrado de lado $x$. Aumente o lado um tiquinho, $h$. O que se acrescenta?

```figura
titulo: O quadrado cresce por dois lados
plano: -0.6 5.6 -0.6 4.6
altura: igual
eixos: nenhum
passo: Um quadrado de lado x. Área x².
retangulo neutro: 0.5 0 3.2 3.2 | x²
passo: Lado x + h: aparecem duas tiras de x por h…
retangulo neutro: 0.5 0 3.2 3.2 | x²
retangulo verde: 3.7 0 0.6 3.2 | xh
retangulo verde: 0.5 3.2 3.2 0.6 | xh
passo: …e um cantinho h por h, que some quando h encolhe.
retangulo neutro: 0.5 0 3.2 3.2 | x²
retangulo verde: 3.7 0 0.6 3.2 | xh
retangulo verde: 0.5 3.2 3.2 0.6 | xh
retangulo ambar: 3.7 3.2 0.6 0.6 | h²
```

A área aumentou $2xh + h^2$. Dividindo por $h$: $2x + h$, que vai para $2x$. As **duas tiras** são o 2 da fórmula. Em um cubo, seriam três placas de $x^2$, e daí vem $3x^2$.

## Treine

**1.** Derive $3x^4 - \frac{2}{x}$.

> [!resposta] Ver a resposta
>
> $12x^3 + \frac{2}{x^2}$.

**2.** Derive $x\sqrt{x}$.

> [!resposta] Ver a resposta
>
> $x^{\frac{3}{2}} \to \frac{3}{2}\sqrt{x}$.

**3.** Qual é a inclinação de $y = x^3 - 2x$ em $x = 2$?

> [!resposta] Ver a resposta
>
> $3 \cdot 4 - 2 = 10$.
