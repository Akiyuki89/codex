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

Quadrados de números entre 0 e 1 se amontoam perto do zero. Metade dos $X$ está abaixo de $0{,}5$, e esses viram $Y$ abaixo de $0{,}25$.

Esse caminho, **acumulada, traduz, deriva**, funciona sempre. A fórmula de cima é só o atalho.

## O caso linear

Se $Y = aX + b$:

$$
f_Y(y) = \frac{1}{|a|}\,f_X\left(\frac{y - b}{a}\right)
$$

Esticou 3 vezes na largura, a altura cai a um terço: a área continua 1. É assim que se passa de qualquer normal para a padrão, com o [escore z](/conceitos/escore-z).

## Quando a função não é de mão única

**$X$ normal padrão, $Y = X^2$.** Agora $y = 4$ vem de $x = 2$ **e** de $x = -2$. Some as duas contribuições:

$$
F_Y(y) = P(-\sqrt{y} \le X \le \sqrt{y})
$$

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

$$
X = -\frac{\ln(1 - U)}{\lambda}
$$

**Com $\lambda = 2$ e $U = 0{,}75$:** $X = -\frac{\ln 0{,}25}{2} \approx 0{,}69$.

**Por que funciona:** sorteie uma **altura** no gráfico da acumulada e desça até o eixo. Onde a curva é íngreme, muitas alturas caem ali: há mais chance, como deve ser.

> [!sim] Duas variáveis
>
> Para trocar $(X, Y)$ por outro par, o fator de esticamento vira o determinante do [jacobiano](/conceitos/jacobiano). Mesma ideia, com áreas no lugar de comprimentos.

## Treine

**1.** $X$ uniforme entre 0 e 1. Distribuição de $Y = 5X + 2$?

> [!resposta] Ver a resposta
>
> Uniforme entre 2 e 7, com densidade $\frac{1}{5}$.

**2.** $X$ uniforme entre 0 e 1, $Y = \sqrt{X}$. Densidade?

> [!resposta] Ver a resposta
>
> $F_Y = P(X \le y^2) = y^2$: $f_Y = 2y$.

**3.** Como sortear de $F(x) = x^3$, em $[0, 1]$, a partir de $U$?

> [!resposta] Ver a resposta
>
> $X = \sqrt[3]{U}$.
