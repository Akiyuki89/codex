> [!definicao]
>
> Esta é a página de **consulta** do pré-cálculo: as fórmulas, sem as explicações. Cada seção aponta para o tópico que mostra de onde elas vêm.

> [!analogia] A cola que não resolve a prova
>
> Um mapa na mão não ensina a dirigir, mas evita errar a entrada. Use esta página como mapa. Se uma fórmula parecer **mágica**, é sinal de que vale voltar ao tópico dela.

```figura
titulo: As curvas mais comuns, uma por vez
plano: -4 4 -4 4
altura: igual
passo: Reta: y = ax + b.
curva verde: 0.8*x+1
passo: Parábola: y = ax² + bx + c.
curva lilas: x^2-2
passo: Hipérbole: y = 1/x.
curva ambar: 1/x -4 -0.2
curva ambar: 1/x 0.2 4
passo: Módulo: y = |x|.
curva verde: abs(x)
passo: Raiz: y = √x.
curva lilas: raiz(x) 0 4
passo: Exponencial: y = 2ˣ.
curva ambar: 2^x
passo: Logaritmo: y = log₂ x.
curva verde: log2(x) 0.05 4
passo: Seno: y = sen x.
curva lilas: sen(x)
```

## Álgebra

| Nome | Fórmula |
| --- | --- |
| quadrado da soma | $(a + b)^2 = a^2 + 2ab + b^2$ |
| quadrado da diferença | $(a - b)^2 = a^2 - 2ab + b^2$ |
| diferença de quadrados | $a^2 - b^2 = (a + b)(a - b)$ |
| diferença de cubos | $a^3 - b^3 = (a - b)(a^2 + ab + b^2)$ |
| soma de cubos | $a^3 + b^3 = (a + b)(a^2 - ab + b^2)$ |

Detalhes em [Expressões algébricas e fatoração](/conceitos/expressoes-algebricas-e-fatoracao).

## Potências e raízes

| Regra | Regra |
| --- | --- |
| $a^m \cdot a^n = a^{m+n}$ | $\frac{a^m}{a^n} = a^{m-n}$ |
| $(a^m)^n = a^{mn}$ | $(ab)^n = a^nb^n$ |
| $a^0 = 1$ | $a^{-n} = \frac{1}{a^n}$ |
| $a^{\frac{m}{n}} = \sqrt[n]{a^m}$ | $\sqrt{x^2} = \lvert x \rvert$ |

Uma por uma em [Propriedades das potências](/conceitos/propriedades-das-potencias).

## Logaritmos

$$
\log_b a = x \quad\Leftrightarrow\quad b^x = a \qquad (a > 0,\; b > 0,\; b \neq 1)
$$

| Nome | Fórmula |
| --- | --- |
| produto | $\log_b(mn) = \log_b m + \log_b n$ |
| divisão | $\log_b\frac{m}{n} = \log_b m - \log_b n$ |
| potência | $\log_b m^k = k\log_b m$ |
| mudança de base | $\log_b m = \frac{\log_c m}{\log_c b}$ |
| casos fáceis | $\log_b 1 = 0$ e $\log_b b = 1$ |

Uma por uma em [Propriedades dos logaritmos](/conceitos/propriedades-dos-logaritmos).

## Equação do 2º grau

$$
x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a} \qquad x_1 + x_2 = -\frac{b}{a} \qquad x_1x_2 = \frac{c}{a}
$$

| $\Delta = b^2 - 4ac$ | Raízes reais |
| --- | --- |
| positivo | duas |
| zero | uma, repetida |
| negativo | nenhuma |

O vértice da parábola fica em $x_v = -\frac{b}{2a}$.

## Retas

- **Inclinação:** $a = \frac{y_2 - y_1}{x_2 - x_1}$
- **Por um ponto:** $y - y_0 = a(x - x_0)$
- **Paralelas:** $a_1 = a_2$
- **Perpendiculares:** $a_1a_2 = -1$
- **Distância entre dois pontos:** $\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$

## Mexer em gráficos

| Fórmula | O gráfico |
| --- | --- |
| $f(x) + k$ | sobe $k$ |
| $f(x - k)$ | anda $k$ para a direita |
| $k \cdot f(x)$ | estica $k$ vezes na vertical |
| $f(kx)$ | encolhe $k$ vezes na horizontal |
| $-f(x)$ | vira de cabeça para baixo |
| $f(-x)$ | espelha esquerda e direita |

Para $k > 0$. Explicado em [Deslocar, esticar e refletir gráficos](/conceitos/deslocar-esticar-e-refletir-graficos).

## Domínio: o que é proibido

- **Fração:** o de baixo não pode ser zero.
- **Raiz par:** o de dentro não pode ser negativo.
- **Logaritmo:** o de dentro precisa ser positivo.

## Trigonometria

O formulário completo está em [Cheat sheet de trigonometria](/conceitos/formulas-de-trigonometria).

$$
\operatorname{sen}\theta = \frac{\text{oposto}}{\text{hipotenusa}} \qquad \cos\theta = \frac{\text{adjacente}}{\text{hipotenusa}} \qquad \tg\theta = \frac{\operatorname{sen}\theta}{\cos\theta}
$$

| | $0°$ | $30°$ | $45°$ | $60°$ | $90°$ |
| --- | --- | --- | --- | --- | --- |
| rad | $0$ | $\frac{\pi}{6}$ | $\frac{\pi}{4}$ | $\frac{\pi}{3}$ | $\frac{\pi}{2}$ |
| sen | $0$ | $\frac{1}{2}$ | $\frac{\sqrt{2}}{2}$ | $\frac{\sqrt{3}}{2}$ | $1$ |
| cos | $1$ | $\frac{\sqrt{3}}{2}$ | $\frac{\sqrt{2}}{2}$ | $\frac{1}{2}$ | $0$ |
| tg | $0$ | $\frac{\sqrt{3}}{3}$ | $1$ | $\sqrt{3}$ | não há |

$$
180° = \pi \text{ rad} \qquad\qquad \text{arco} = r\theta
$$

**Identidades:**

$$
\operatorname{sen}^2\theta + \cos^2\theta = 1 \qquad \tg^2\theta + 1 = \sec^2\theta
$$

$$
\operatorname{sen}(a \pm b) = \operatorname{sen} a\cos b \pm \cos a\operatorname{sen} b
$$

$$
\cos(a \pm b) = \cos a\cos b \mp \operatorname{sen} a\operatorname{sen} b
$$

$$
\operatorname{sen} 2a = 2\operatorname{sen} a\cos a \qquad \cos 2a = \cos^2 a - \operatorname{sen}^2 a
$$

**Em qualquer triângulo:**

$$
\frac{a}{\operatorname{sen} A} = \frac{b}{\operatorname{sen} B} = \frac{c}{\operatorname{sen} C} \qquad a^2 = b^2 + c^2 - 2bc\cos A
$$

**Onda** $y = A\operatorname{sen}(B(x - C)) + D$: amplitude $\lvert A \rvert$, período $\frac{2\pi}{\lvert B \rvert}$, meio em $D$.

## Progressões e somas

| | PA | PG |
| --- | --- | --- |
| termo | $a_1 + (n-1)r$ | $a_1q^{n-1}$ |
| soma | $\frac{(a_1 + a_n)n}{2}$ | $a_1\frac{q^n - 1}{q - 1}$ |

$$
S_\infty = \frac{a_1}{1 - q}, \text{ se } \lvert q \rvert < 1
$$

$$
\sum_{k=1}^{n} k = \frac{n(n+1)}{2} \qquad \sum_{k=1}^{n} k^2 = \frac{n(n+1)(2n+1)}{6}
$$

$$
(a + b)^n = \sum_{k=0}^{n}\binom{n}{k}a^{n-k}b^k \qquad \binom{n}{k} = \frac{n!}{k!\,(n-k)!}
$$

## Complexos e polares

- $i^2 = -1$ e $\lvert a + bi \rvert = \sqrt{a^2 + b^2}$
- $x = r\cos\theta$ e $y = r\operatorname{sen}\theta$
- $r = \sqrt{x^2 + y^2}$, e o ângulo sai de $\frac{y}{x}$, conferindo o quadrante
- $e^{i\theta} = \cos\theta + i\operatorname{sen}\theta$

## Inteiros

- $a = bq + r$, com $0 \le r < b$ e $q = \left\lfloor\frac{a}{b}\right\rfloor$
- $\mdc(a, b) \cdot \mmc(a, b) = ab$, para $a$ e $b$ positivos
- $a \equiv b \pmod{m}$ quando $m$ divide $a - b$

## Quem cresce mais

$$
1 \prec \log x \prec \sqrt{x} \prec x \prec x\log x \prec x^2 \prec 2^x \prec x!
$$

## As dez pegadinhas

> [!nao] Nenhuma destas é verdade
>
> Todas aparecem em provas, e todas caem com um teste de números pequenos.

| Errado | Certo |
| --- | --- |
| $\erro{(a + b)^2 = a^2 + b^2}$ | falta o $2ab$ |
| $\erro{\sqrt{a + b} = \sqrt{a} + \sqrt{b}}$ | não se separa |
| $\erro{\frac{1}{a + b} = \frac{1}{a} + \frac{1}{b}}$ | não se separa |
| $\erro{\log(a + b) = \log a + \log b}$ | é o log do produto |
| $\erro{-3^2 = 9}$ | $-9$ |
| $\erro{a^{-n} = -a^n}$ | $\frac{1}{a^n}$ |
| $\erro{\operatorname{sen} 2x = 2\operatorname{sen} x}$ | $2\operatorname{sen} x\cos x$ |
| $\erro{f^{-1}(x) = \frac{1}{f(x)}}$ | é a função inversa |
| $\erro{x^2 = 9 \Rightarrow x = 3}$ | $x = \pm 3$ |
| $\erro{-2x < 6 \Rightarrow x < -3}$ | $x > -3$ |

## E agora

Os três assuntos que mais voltam no Cálculo são [funções](/conceitos/o-que-e-uma-funcao-matematica), [fatoração](/conceitos/expressoes-algebricas-e-fatoracao) e [limites](/conceitos/a-ideia-de-limite). Se esses estão firmes, você está pronto.
