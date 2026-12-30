> [!definicao]
>
> As **propriedades da variância**:

$$
\text{Var}(aX + b) = a^2\,\text{Var}(X)
$$

$$
\text{Var}(X \pm Y) = \text{Var}(X) + \text{Var}(Y) \;\text{ se independentes}
$$

> [!analogia] A foto e o zoom
>
> Mude a foto de lugar na parede: as pessoas continuam à mesma distância umas das outras. Somar $b$ é isso. Agora amplie a foto 3 vezes: todas as distâncias triplicam, e as **áreas** crescem 9. A variância é uma medida de “área”: por isso o $a^2$.

```figura
titulo: Desvios se juntam como catetos
plano: -0.6 9 -0.7 6.6
altura: igual
eixos: nenhum
controle: a 1 8 4 0.5
controle: b 1 6 3 0.5
leitura: desvios {a} e {b}: a soma tem desvio {raiz(a^2+b^2)}, e não {a+b}
poligono neutro: 0 0 a 0 a b
segmento verde: 0 0 a 0 | X @ a/2 -0.4
segmento lilas: a 0 a b | Y @ a+0.4 b/2
segmento ambar: 0 0 a b
```

## A lista

**1.** $\text{Var}(c) = 0$: constante não varia.

**2.** $\text{Var}(X + b) = \text{Var}(X)$.

**3.** $\text{Var}(aX) = a^2\,\text{Var}(X)$, e o desvio multiplica por $|a|$.

**4.** Independentes: $\text{Var}(X + Y) = \text{Var}(X) + \text{Var}(Y)$.

**5.** Independentes: $\text{Var}(X - Y) = \text{Var}(X) \mathbf{+} \text{Var}(Y)$.

**6.** Em geral, entra a [covariância](/conceitos/covariancia):

$$
\text{Var}(X + Y) = \text{Var}(X) + \text{Var}(Y) + 2\,\text{Cov}(X, Y)
$$

## Passo a passo

**Uma etapa leva 30 min, com desvio 4. A seguinte, 20 min, com desvio 3. São independentes. E o total?**

### 1. Média

$30 + 20 = 50$

### 2. Variâncias

$16 + 9 = 25$

### 3. Desvio

$\sqrt{25} = 5$

E não 7! Quando uma atrasa, a outra às vezes adianta. É o teorema de [Pitágoras](/conceitos/teorema-de-pitagoras) dos desvios: 3, 4, 5.

## Por que a diferença também soma

Se $X$ e $Y$ balançam cada um por si, a distância entre eles balança **por causa dos dois**. Subtrair não cancela o acaso: junta mais. Pela regra 3, $\text{Var}(-Y) = (-1)^2\,\text{Var}(Y) = \text{Var}(Y)$.

## A regra da raiz de n

Some $n$ parcelas independentes com desvio $\sigma$. A variância é $n\sigma^2$, então o desvio da **soma** é $\sigma\sqrt{n}$. Na **média**, divida por $n$:

$$
\sigma_{\text{média}} = \frac{\sigma}{\sqrt{n}}
$$

Quatro vezes mais dados dão **metade** do erro. Essa linha sustenta toda a estatística: é o [erro padrão](/conceitos/erro-padrao).

> [!atencao] 2X não é X + X'
>
> Dobrar **um** dado, $2X$, tem variância $4\,\text{Var}(X)$. Somar **dois** dados diferentes tem $2\,\text{Var}(X)$. A média é igual (7), mas dobrar arrisca mais: não há segundo dado para compensar. É a razão de não pôr todos os ovos na mesma cesta.

## Treine

**1.** $\text{Var}(X) = 5$. Quanto é $\text{Var}(3X - 7)$?

> [!resposta] Ver a resposta
>
> $9 \cdot 5 = 45$.

**2.** $X$ e $Y$ independentes, com desvios 6 e 8. Desvio de $X - Y$?

> [!resposta] Ver a resposta
>
> $\sqrt{36 + 64} = 10$.

**3.** A média de 25 medidas, cada uma com desvio 10, tem que desvio?

> [!resposta] Ver a resposta
>
> $\frac{10}{5} = 2$.
