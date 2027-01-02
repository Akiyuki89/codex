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

## De onde vem a densidade

Veja com $k = 2$: a espera até o **segundo** evento. Ela passa de $x$ quando, até $x$, houve 0 ou 1 evento.

```conta
A densidade da gama com $k = 2$
P(X > x) = e^{-\lambda x} + \lambda x\,e^{-\lambda x} | Poisson de média $\lambda x$: nenhum evento, ou um
F(x) = 1 - e^{-\lambda x} - \lambda x\,e^{-\lambda x} | a acumulada é o contrário
F'(x) = \lambda e^{-\lambda x} - \lambda e^{-\lambda x} + \lambda^2x\,e^{-\lambda x} | derive; no último termo, regra do produto
f(x) = \lambda^2\,x\,e^{-\lambda x} | os dois primeiros cancelam: é a fórmula, com $\Gamma(2) = 1$
```

Com $k$ maior, o mesmo cancelamento em fila deixa $\frac{\lambda^k x^{k-1}}{(k-1)!}e^{-\lambda x}$.

```conta
A média e a variância
X = T_1 + T_2 + \cdots + T_k | a soma de $k$ esperas exponenciais
E(X) = \frac{1}{\lambda} + \cdots + \frac{1}{\lambda} = \frac{k}{\lambda} | médias se somam
\text{Var}(X) = \frac{1}{\lambda^2} + \cdots + \frac{1}{\lambda^2} = \frac{k}{\lambda^2} | esperas independentes: variâncias se somam
E = 8 \cdot 3 = 24, \qquad \sigma = 3\sqrt{8} \approx 8,5 | a van: $k = 8$ e $\frac{1}{\lambda} = 3$ minutos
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

```conta
Somar a Poisson de média 8
2 \text{ por hora} \cdot 4 \text{ horas} = 8 | a média do intervalo da pergunta
e^{-8}\left(1 + 8 + \frac{8^2}{2} + \frac{8^3}{6} + \frac{8^4}{24}\right) | de 0 a 4 chamados, com $e^{-8}$ em evidência
= e^{-8}(1 + 8 + 32 + 85,33 + 170,67) | faça cada termo
= 0,0003355 \cdot 297 \approx 0,0996 | quase 10%
```

Nenhuma integral foi necessária: a gama e a Poisson contam a mesma história.

## A função gama

O $\Gamma(k)$ do denominador é uma extensão do [fatorial](/conceitos/fatorial):

$$
\Gamma(k) = \int_0^\infty x^{k-1}e^{-x}\,dx \qquad \Gamma(k+1) = k\,\Gamma(k)
$$

```conta
Por que ela imita o fatorial
\Gamma(k+1) = \int_0^{\infty} x^k e^{-x}\,dx | a definição, com $k + 1$ no lugar de $k$
= \big[-x^ke^{-x}\big]_0^{\infty} + k\int_0^{\infty} x^{k-1}e^{-x}\,dx | por partes: $u = x^k$ e $v = -e^{-x}$
= 0 + k\,\Gamma(k) | nas pontas dá zero; a integral que sobrou é $\Gamma(k)$
\Gamma(1) = \int_0^{\infty} e^{-x}\,dx = 1 | o começo da escada
\Gamma(5) = 4 \cdot 3 \cdot 2 \cdot 1 \cdot \Gamma(1) = 24 | desça degrau por degrau
```

Para inteiros, $\Gamma(k) = (k-1)!$. Assim $\Gamma(5) = 24$. E ela aceita quebrados: $\Gamma\left(\frac{1}{2}\right) = \sqrt{\pi}$.

```conta
De onde vem o $\sqrt{\pi}$
\Gamma\left(\tfrac{1}{2}\right) = \int_0^{\infty} x^{-1/2}e^{-x}\,dx | ponha $k = \frac{1}{2}$
x = \frac{u^2}{2} \Rightarrow dx = u\,du, \quad x^{-1/2} = \frac{\sqrt{2}}{u} | troque a variável
= \sqrt{2}\int_0^{\infty} e^{-u^2/2}\,du | o $u$ cancela
= \sqrt{2} \cdot \frac{\sqrt{2\pi}}{2} = \sqrt{\pi} | metade da área da curva normal
```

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
> Média: $\frac{k}{\lambda} = \frac{4}{0{,}5} = 8$.
>
> $$
> \sigma = \frac{\sqrt{k}}{\lambda} = \frac{2}{0{,}5} = 4
> $$

**2.** Quanto é $\Gamma(6)$?

> [!resposta] Ver a resposta
>
> Para inteiros, $\Gamma(k) = (k-1)!$:
>
> $$
> \Gamma(6) = 5! = 5 \cdot 4 \cdot 3 \cdot 2 \cdot 1 = 120
> $$

**3.** Na van, qual o desvio da espera?

> [!resposta] Ver a resposta
>
> Cada espera tem média e desvio de 3 minutos: variância 9.
>
> Oito esperas: $8 \cdot 9 = 72$.
>
> $$
> \sigma = \sqrt{72} = 3\sqrt{8} \approx 8{,}5 \text{ minutos}
> $$
