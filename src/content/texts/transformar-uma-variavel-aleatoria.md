> [!definicao]
>
> Se $Y = g(X)$, com $g$ sempre crescente ou sempre decrescente, a densidade de $Y$ é

$$
f_Y(y) = f_X\big(x\big) \cdot \left|\frac{dx}{dy}\right| \qquad \text{com } x = g^{-1}(y)
$$

> [!analogia] O elástico pintado
>
> Pinte um elástico com tinta uniforme e estique uma parte. Ali a tinta fica **mais rala**, porque a mesma quantidade cobre mais espaço. Onde você apertou, fica mais grossa. A tinta (a chance) não some nem aparece. O fator $\left|\frac{dx}{dy}\right|$ conta o quanto cada pedacinho foi esticado.

```figura
titulo: Tinta igual em X, desigual em Y = X²
plano: -0.12 1.12 -0.6 3.4
altura: 270
marcas: 0.5 1
controle: a 0 0.9 0.2 0.1
leitura: X entre {a} e {a+0.1} vira Y entre {a^2} e {(a+0.1)^2}: a mesma chance, 10%
curva lilas: 1/(2*raiz(x)) 0.022 1
area lilas: 1/(2*raiz(x+0.0001)) a^2+0.02*(1-sinal(a)) (a+0.1)^2
segmento verde: 0 -0.45 1 -0.45
segmento ambar: a -0.45 a+0.1 -0.45
```

## De onde vem a fórmula

```conta
Com $g$ crescente
F_Y(y) = P(Y \le y) = P(g(X) \le y) | comece pela acumulada de $Y$
= P\big(X \le g^{-1}(y)\big) = F_X(x) | desfaça o $g$; aqui $x = g^{-1}(y)$
f_Y(y) = \frac{d}{dy}F_X(x) | a densidade é a derivada da acumulada
= f_X(x) \cdot \frac{dx}{dy} | regra da cadeia: derive $F_X$ e multiplique pela derivada de dentro
```

Se $g$ é decrescente, a desigualdade vira e a derivada $\frac{dx}{dy}$ sai negativa. O módulo cuida dos dois casos.

## Passo a passo: o quadrado

**$X$ é uniforme entre 0 e 1. Qual a densidade de $Y = X^2$?**

### 1. Acumulada de Y

$F_Y(y) = P(X^2 \le y)$

### 2. Traduza para X

$P(X \le \sqrt{y}) = \sqrt{y}$

### 3. Derive

$f_Y(y) = \frac{1}{2\sqrt{y}}$

### 4. Confira

$\int_0^1 \frac{1}{2\sqrt{y}}\,dy = \left[\sqrt{y}\right]_0^1 = 1$ ✓

```conta
As mesmas contas, com o motivo
P(X^2 \le y) = P(X \le \sqrt{y}) | tire a raiz dos dois lados; $X$ nunca é negativo aqui
= \sqrt{y} | na uniforme de 0 a 1, a chance de ficar abaixo de $\sqrt{y}$ é o próprio $\sqrt{y}$
f_Y(y) = \left(y^{1/2}\right)' = \frac{1}{2}y^{-1/2} = \frac{1}{2\sqrt{y}} | derive a potência: desce o $\frac{1}{2}$
x = \sqrt{y},\quad \frac{dx}{dy} = \frac{1}{2\sqrt{y}} | pela fórmula de cima, com $f_X = 1$: o mesmo resultado
F_Y(0,25) = \sqrt{0,25} = 0,5 | metade dos quadrados fica abaixo de $0,25$
```

Quadrados de números entre 0 e 1 se amontoam perto do zero. Metade dos $X$ está abaixo de $0{,}5$, e esses viram $Y$ abaixo de $0{,}25$.

Esse caminho, **acumulada, traduz, deriva**, funciona sempre. A fórmula de cima é só o atalho.

## O caso linear

Se $Y = aX + b$:

$$
f_Y(y) = \frac{1}{|a|}\,f_X\left(\frac{y - b}{a}\right)
$$

```conta
Por que aparece o $\frac{1}{\lvert a \rvert}$
y = ax + b \Rightarrow x = \frac{y - b}{a} | isole o $x$: é a função inversa
\frac{dx}{dy} = \frac{1}{a} | derive em $y$; $a$ e $b$ são constantes
f_Y(y) = f_X\left(\frac{y - b}{a}\right) \cdot \frac{1}{\lvert a \rvert} | ponha na fórmula, com o módulo
```

Esticou 3 vezes na largura, a altura cai a um terço: a área continua 1. É assim que se passa de qualquer normal para a padrão, com o [escore z](/conceitos/escore-z).

## Quando a função não é de mão única

**$X$ normal padrão, $Y = X^2$.** Agora $y = 4$ vem de $x = 2$ **e** de $x = -2$. Some as duas contribuições:

```conta
O quadrado da normal
F_Y(y) = P(-\sqrt{y} \le X \le \sqrt{y}) | $X^2 \le y$ aceita os dois lados do zero
= 2\,F_X(\sqrt{y}) - 1 | pela simetria da normal: o dobro do lado direito, menos 1
f_Y(y) = 2\,f_X(\sqrt{y}) \cdot \frac{1}{2\sqrt{y}} | derive, com a regra da cadeia
= \frac{1}{\sqrt{2\pi y}}\,e^{-y/2} | $f_X(x) = \frac{1}{\sqrt{2\pi}}e^{-x^2/2}$, com $x^2 = y$
```

O resultado tem nome: é a [qui-quadrado](/conceitos/distribuicao-qui-quadrado) com 1 grau de liberdade.

> [!atencao] Esquecer o fator
>
> Só trocar $x$ por $g^{-1}(y)$ em $f_X$ dá uma curva com área errada. Sempre confira se a área nova é 1.

## O truque que gera qualquer sorteio

Todo programa sabe sortear $U$ uniforme entre 0 e 1. Para obter uma variável com acumulada $F$, use a [inversa](/conceitos/funcao-inversa):

$$
X = F^{-1}(U)
$$

**Exponencial com taxa $\lambda$:** $F(x) = 1 - e^{-\lambda x}$. Iguale a $U$ e isole:

```conta
Inverter a acumulada
1 - e^{-\lambda X} = U | a altura sorteada é $U$
e^{-\lambda X} = 1 - U | troque os dois de lado
-\lambda X = \ln(1 - U) | o logaritmo desfaz a exponencial
X = -\frac{\ln(1 - U)}{\lambda} | divida por $-\lambda$
X = -\frac{\ln 0,25}{2} = \frac{1,386}{2} \approx 0,69 | com $\lambda = 2$ e $U = 0,75$
```

Confira: $F(0{,}693) = 1 - e^{-1{,}386} = 1 - 0{,}25 = 0{,}75$ ✓

**Por que funciona:** sorteie uma **altura** no gráfico da acumulada e desça até o eixo. Onde a curva é íngreme, muitas alturas caem ali: há mais chance, como deve ser.

> [!sim] Duas variáveis
>
> Para trocar $(X, Y)$ por outro par, o fator de esticamento vira o determinante do [jacobiano](/conceitos/jacobiano). Mesma ideia, com áreas no lugar de comprimentos.

## Treine

**1.** $X$ uniforme entre 0 e 1. Distribuição de $Y = 5X + 2$?

> [!resposta] Ver a resposta
>
> $X = 0$ vira 2 e $X = 1$ vira $5 + 2 = 7$: $Y$ fica entre 2 e 7.
>
> Densidade: $f_Y = \frac{1}{5} \cdot 1 = \frac{1}{5}$.
>
> $$
> (7 - 2) \cdot \frac{1}{5} = 1
> $$
>
> A área fecha: **uniforme entre 2 e 7**.

**2.** $X$ uniforme entre 0 e 1, $Y = \sqrt{X}$. Densidade?

> [!resposta] Ver a resposta
>
> Acumulada: $P(\sqrt{X} \le y) = P(X \le y^2) = y^2$.
>
> Derive:
>
> $$
> f_Y(y) = 2y
> $$
>
> Confira: $\int_0^1 2y\,dy = 1$ ✓

**3.** Como sortear de $F(x) = x^3$, em $[0, 1]$, a partir de $U$?

> [!resposta] Ver a resposta
>
> Iguale a acumulada a $U$ e isole:
>
> $$
> X^3 = U \quad\Rightarrow\quad X = \sqrt[3]{U}
> $$
>
> Se $U = 0{,}125$, sai $X = 0{,}5$, pois $0{,}5^3 = 0{,}125$.
