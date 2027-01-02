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

## De onde vem a regra

```conta
Para qualquer expoente inteiro positivo
(x + h)^n = x^n + nx^{n-1}h + h^2(\ldots) | de $n$ parênteses, há $n$ jeitos de pegar $h$ de um só; o resto tem $h^2$
(x + h)^n - x^n = nx^{n-1}h + h^2(\ldots) | tire $f(x)$: o $x^n$ cancela
\frac{nx^{n-1}h + h^2(\ldots)}{h} = nx^{n-1} + h(\ldots) | divida por $h$
h \to 0 \Rightarrow nx^{n-1} | tudo o que ainda tem $h$ some
```

Com números: $x^5$ em $x = 2$. A regra dá $5 \cdot 2^4 = 80$. De 2 a $2,001$, a potência vai de 32 a $32,08008$. Subiu $0,08008$ em $0,001$: inclinação $80,08$.

## Expoentes inteiros

| Função | Derivada |
| --- | --- |
| $x^2$ | $2x$ |
| $x^5$ | $5x^4$ |
| $x$, ou $x^1$ | $1 \cdot x^0 = 1$ |
| $7x^3$ | $21x^2$ |

Um **polinômio** inteiro sai termo a termo:

```conta
Derivar $2x^4 - 3x^2 + 8x - 1$
2 \cdot 4x^3 - 3 \cdot 2x^1 + 8 \cdot 1x^0 - 0 | em cada termo, o expoente desce e perde 1
= 8x^3 - 6x + 8 | multiplique; $x^0 = 1$
x = 1: \; 8 - 6 + 8 = 10 | usando: a inclinação em $x = 1$
```

## Negativos: frações

Escreva a fração como [potência negativa](/conceitos/propriedades-das-potencias) **antes** de derivar:

```conta
Derivar $\frac{1}{x^3}$
\frac{1}{x^3} = x^{-3} | passou para cima: o sinal do expoente troca
-3 \cdot x^{-3 - 1} = -3x^{-4} | desce o $-3$; um a menos é $-4$
= -\frac{3}{x^4} | volte para fração
x = 2: \; -\frac{3}{16} | usando: em 2 ela desce cerca de $0,19$ para cada 1
```

A regra vale para negativos porque bate com a do quociente: $\left(\frac{1}{x^3}\right)' = \frac{0 \cdot x^3 - 1 \cdot 3x^2}{x^6} = -\frac{3}{x^4}$.

> [!atencao] Um a menos de um negativo
>
> $-3 - 1 = -4$, e não $-2$. O número fica **mais** negativo.

## Fracionários: raízes

```conta
Derivar $\sqrt{x}$
\sqrt{x} = x^{\frac{1}{2}} | raiz quadrada é expoente $\frac{1}{2}$
\frac{1}{2}x^{\frac{1}{2} - 1} = \frac{1}{2}x^{-\frac{1}{2}} | desce o $\frac{1}{2}$; $\frac{1}{2} - 1 = -\frac{1}{2}$
= \frac{1}{2} \cdot \frac{1}{x^{\frac{1}{2}}} = \frac{1}{2\sqrt{x}} | expoente negativo vai para baixo e volta a ser raiz
```

```conta
Derivar $\sqrt[3]{x^2}$
\sqrt[3]{x^2} = x^{\frac{2}{3}} | o índice da raiz vai para baixo no expoente
\frac{2}{3}x^{\frac{2}{3} - 1} = \frac{2}{3}x^{-\frac{1}{3}} | $\frac{2}{3} - \frac{3}{3} = -\frac{1}{3}$
= \frac{2}{3\sqrt[3]{x}} | volte para raiz
x = 8: \; \frac{2}{3 \cdot 2} = \frac{1}{3} | usando: $\sqrt[3]{8} = 2$
```

## Arrumar antes de derivar

Quase sempre vale a pena reescrever:

| Assim é difícil | Assim é fácil | Derivada |
| --- | --- | --- |
| $x^2(x + 3)$ | $x^3 + 3x^2$ | $3x^2 + 6x$ |
| $\frac{x^3 + 5}{x}$ | $x^2 + 5x^{-1}$ | $2x - \frac{5}{x^2}$ |
| $\frac{4}{\sqrt{x}}$ | $4x^{-\frac{1}{2}}$ | $-\frac{2}{x\sqrt{x}}$ |

A última linha, aberta:

```conta
Derivar $\frac{4}{\sqrt{x}}$
\frac{4}{x^{\frac{1}{2}}} = 4x^{-\frac{1}{2}} | raiz vira expoente, e sobe com o sinal trocado
4 \cdot \left(-\frac{1}{2}\right)x^{-\frac{3}{2}} = -2x^{-\frac{3}{2}} | $-\frac{1}{2} - 1 = -\frac{3}{2}$
= -\frac{2}{x^{\frac{3}{2}}} = -\frac{2}{x\sqrt{x}} | $x^{\frac{3}{2}} = x^1 \cdot x^{\frac{1}{2}}$
```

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
> Reescreva: $3x^4 - 2x^{-1}$. Derive cada termo:
>
> $$
> 3 \cdot 4x^3 - 2 \cdot (-1)x^{-2} = 12x^3 + \frac{2}{x^2}
> $$

**2.** Derive $x\sqrt{x}$.

> [!resposta] Ver a resposta
>
> $x \cdot x^{\frac{1}{2}} = x^{1 + \frac{1}{2}} = x^{\frac{3}{2}}$. Desce o $\frac{3}{2}$, e $\frac{3}{2} - 1 = \frac{1}{2}$:
>
> $$
> \frac{3}{2}x^{\frac{1}{2}} = \frac{3}{2}\sqrt{x}
> $$

**3.** Qual é a inclinação de $y = x^3 - 2x$ em $x = 2$?

> [!resposta] Ver a resposta
>
> $y' = 3x^2 - 2$. Em $x = 2$: $3 \cdot 4 - 2$ = **10**.
