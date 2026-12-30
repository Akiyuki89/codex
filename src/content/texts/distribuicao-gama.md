> [!definicao]
>
> A espera $X$ até o $k$-ésimo evento, com taxa $\lambda$, tem distribuição **gama**:

$$
f(x) = \frac{\lambda^k}{\Gamma(k)}\,x^{k-1}e^{-\lambda x} \quad (x > 0)
$$

$$
E(X) = \frac{k}{\lambda} \qquad \text{Var}(X) = \frac{k}{\lambda^2}
$$

> [!analogia] Encher a van
>
> A van só sai com 8 passageiros, e eles chegam ao acaso, um a cada 3 minutos em média. O primeiro intervalo é uma exponencial, o segundo, outra... A espera até a van sair é a **soma** de 8 esperas. Em média, 24 minutos. E é bem mais previsível do que a espera por um só: umas demoram, outras compensam.

```figura
titulo: De uma ladeira a um sino
plano: -0.6 20.6 -0.02 0.42
altura: 260
marcas: 5 0
controle: k 1 10 3 0.5
controle: l 0.5 2 1 0.25
leitura: forma {k}, taxa {l}: média {k/l}, desvio {raiz(k)/l}
curva verde: l^k/gama(k)*x^(k-1)*exp(-l*x) 0.02 20.6
segmento ambar: k/l 0 k/l l^k/gama(k)*(k/l)^(k-1)*exp(-k)
```

## Passo a passo

**Chamados chegam a 2 por hora. Quanto tempo até o 5º?**

### 1. Forma e taxa

$k = 5$ e $\lambda = 2$

### 2. Média

$\frac{5}{2} = 2{,}5$ horas

### 3. Desvio

$\frac{\sqrt{5}}{2} \approx 1{,}12$ hora

### 4. Chance de demorar mais de 4 horas

é o mesmo que ter **no máximo 4** chamados em 4 horas: [Poisson](/conceitos/distribuicao-de-poisson) com média 8

### 5. Some

$P(0) + \cdots + P(4) \approx 10{,}0\%$

Nenhuma integral foi necessária: a gama e a Poisson contam a mesma história.

## A função gama

O $\Gamma(k)$ do denominador é uma extensão do [fatorial](/conceitos/fatorial):

$$
\Gamma(k) = \int_0^\infty x^{k-1}e^{-x}\,dx \qquad \Gamma(k+1) = k\,\Gamma(k)
$$

Para inteiros, $\Gamma(k) = (k-1)!$. Assim $\Gamma(5) = 24$. E ela aceita quebrados: $\Gamma\left(\frac{1}{2}\right) = \sqrt{\pi}$.

> [!atencao] Cuidado com o menos 1
>
> $\Gamma(5)$ é $4!$, e não $5!$. O desencontro é histórico e pega todo mundo.

## A família

| Caso | Vira |
| --- | --- |
| $k = 1$ | [exponencial](/conceitos/distribuicao-exponencial) |
| $\lambda = \frac{1}{2}$, $k = \frac{\nu}{2}$ | [qui-quadrado](/conceitos/distribuicao-qui-quadrado) |
| $k$ grande | quase [normal](/conceitos/distribuicao-normal) |
| somar duas com o mesmo $\lambda$ | gama, com $k_1 + k_2$ |

> [!nao] Taxa ou escala?
>
> Alguns livros e programas usam $\theta = \frac{1}{\lambda}$, a **escala**. A média vira $k\theta$. Se o resultado sair absurdo, teste a outra convenção.

> [!sim] Além das filas
>
> A gama também descreve quantidades positivas e tortas para a direita: chuva em um mês, valor de sinistros de seguro, tempo de internação. E, em estatística bayesiana, guarda a incerteza sobre uma **taxa**.

## Treine

**1.** Gama com $k = 4$ e $\lambda = 0{,}5$. Média e desvio?

> [!resposta] Ver a resposta
>
> $8$ e $\frac{2}{0{,}5} = 4$.

**2.** Quanto é $\Gamma(6)$?

> [!resposta] Ver a resposta
>
> $5! = 120$.

**3.** Na van, qual o desvio da espera?

> [!resposta] Ver a resposta
>
> $3\sqrt{8} \approx 8{,}5$ minutos.
