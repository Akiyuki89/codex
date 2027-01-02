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

## De onde elas vêm

```conta
Por que o $b$ some e o $a$ sai ao quadrado
E(aX + b) = a\mu + b | a média da nova variável
(aX + b) - (a\mu + b) = a(X - \mu) | a distância até a média: o $b$ cancela
\text{Var}(aX + b) = E[a^2(X - \mu)^2] | eleve ao quadrado: o $a$ também é elevado
= a^2\,E[(X - \mu)^2] = a^2\,\text{Var}(X) | $a^2$ é constante e sai da média
```

Para a soma, chame as distâncias de $D = X - \mu_X$ e $H = Y - \mu_Y$.

```conta
A variância da soma
(X + Y) - (\mu_X + \mu_Y) = D + H | a distância da soma é a soma das distâncias
(D + H)^2 = D^2 + 2DH + H^2 | abra o quadrado
\text{Var}(X + Y) = E(D^2) + 2E(DH) + E(H^2) | tire a média de cada parcela
= \text{Var}(X) + 2\,\text{Cov}(X, Y) + \text{Var}(Y) | $E(DH)$ é a covariância: a regra 6
E(DH) = E(D) \cdot E(H) = 0 \cdot 0 = 0 | se forem independentes, o termo do meio some
\text{Var}(X + Y) = \text{Var}(X) + \text{Var}(Y) | sobra a regra 4
```

```conta
Conferir com dois dados
\text{Var}(X) = \frac{35}{12} \approx 2,92 | a variância de um dado
\text{Var}(X + Y) = \frac{35}{12} + \frac{35}{12} = \frac{35}{6} \approx 5,83 | dois dados independentes
\text{Var}(3X + 10) = 9 \cdot \frac{35}{12} = 26,25 | o 10 não conta, e o 3 entra ao quadrado
```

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

Some $n$ parcelas independentes com desvio $\sigma$.

```conta
Da soma para a média
\text{Var}(X_1 + \cdots + X_n) = n\sigma^2 | independentes: some $\sigma^2$, $n$ vezes
\bar{X} = \frac{1}{n}(X_1 + \cdots + X_n) | a média é a soma multiplicada por $\frac{1}{n}$
\text{Var}(\bar{X}) = \frac{1}{n^2} \cdot n\sigma^2 = \frac{\sigma^2}{n} | o $\frac{1}{n}$ sai ao quadrado; um $n$ cancela
\sigma_{\text{média}} = \frac{\sigma}{\sqrt{n}} | tire a raiz
```

Com $\sigma = 10$: 25 dados dão $\frac{10}{5} = 2$, e 100 dados dão $\frac{10}{10} = 1$.

Quatro vezes mais dados dão **metade** do erro. Essa linha sustenta toda a estatística: é o [erro padrão](/conceitos/erro-padrao).

> [!atencao] 2X não é X + X'
>
> Dobrar **um** dado, $2X$, tem variância $4\,\text{Var}(X)$. Somar **dois** dados diferentes tem $2\,\text{Var}(X)$. A média é igual (7), mas dobrar arrisca mais: não há segundo dado para compensar. É a razão de não pôr todos os ovos na mesma cesta.

## Treine

**1.** $\text{Var}(X) = 5$. Quanto é $\text{Var}(3X - 7)$?

> [!resposta] Ver a resposta
>
> O $-7$ só desloca: não entra. O 3 entra ao quadrado.
>
> $$
> 3^2 \cdot 5 = 9 \cdot 5 = 45
> $$

**2.** $X$ e $Y$ independentes, com desvios 6 e 8. Desvio de $X - Y$?

> [!resposta] Ver a resposta
>
> Passe para variâncias: $6^2 = 36$ e $8^2 = 64$. Na diferença elas também somam.
>
> $$
> \sqrt{36 + 64} = \sqrt{100} = 10
> $$

**3.** A média de 25 medidas, cada uma com desvio 10, tem que desvio?

> [!resposta] Ver a resposta
>
> O desvio da média é $\frac{\sigma}{\sqrt{n}}$:
>
> $$
> \frac{10}{\sqrt{25}} = \frac{10}{5} = 2
> $$
