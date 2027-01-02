> [!definicao]
>
> Se $X_1, \dots, X_n$ são independentes, com a mesma distribuição, média $\mu$ e desvio $\sigma$ finito, então para $n$ grande

$$
\bar{X} \approx N\left(\mu, \frac{\sigma^2}{n}\right) \qquad \frac{\bar{X} - \mu}{\sigma/\sqrt{n}} \approx N(0, 1)
$$

> [!analogia] A vitamina de tudo
>
> Banana tem gosto de banana, e mamão, de mamão. Bata trinta frutas juntas, e a vitamina tem sempre o mesmo gosto: “de vitamina”. O gosto de cada uma se perde. A **soma** de muitas coisas esquece de onde veio, e o que sobra é sempre a mesma forma: o sino.

```figura
titulo: Uma ladeira vira um sino
plano: -0.12 3.6 -0.12 4.2
altura: 280
eixos: x
marcas: 1 0
controle: n 1 60 4 1
leitura: média de {n} esperas exponenciais: desvio {1/raiz(n)}
curva neutro: exp(-x) 0 3.6
curva verde: n*exp((n-1)*ln(n*x)-n*x-((n-0.5)*ln(n)-n+0.918939+1/(12*n)-1/(360*n^3))) 0.005 3.6
curva lilas: 0.398942*raiz(n)*exp(-n*(x-1)^2/2) 0 3.6
```

A curva cinza é a distribuição de **um** dado: uma ladeira, nada parecida com sino. A verde é a da **média** de $n$ dados. Suba o $n$ e veja a verde vestir a lilás, que é a normal.

## Passo a passo

**Um elevador leva 16 pessoas e aguenta 1200 kg. As pessoas pesam em média 70 kg, com desvio 14. Qual a chance de passar do limite?**

### 1. Média do total

$16 \cdot 70 = 1120$ kg

### 2. Desvio do total

$14\sqrt{16} = 56$ kg

### 3. Escore z

$\frac{1200 - 1120}{56} \approx 1{,}43$

### 4. Tabela

$\approx 7{,}7\%$

```conta
As contas do elevador
\mu_{\text{total}} = 16 \cdot 70 = 1\,120 | médias se somam
\text{Var} = 16 \cdot 14^2 = 16 \cdot 196 = 3\,136 | variâncias se somam, com pesos independentes
\sigma_{\text{total}} = \sqrt{3\,136} = 56 | a raiz: o mesmo que $14 \cdot \sqrt{16}$
z = \frac{1\,200 - 1\,120}{56} = \frac{80}{56} \approx 1,43 | quantos desvios até o limite
1 - \Phi(1,43) \approx 1 - 0,924 = 0,076 | a área à direita; sem arredondar o z, 7,7%
```

Não foi preciso saber o formato da distribuição dos pesos.

## Os dois desvios

| Você quer | Média | Desvio |
| --- | --- | --- |
| soma de $n$ | $n\mu$ | $\sigma\sqrt{n}$ |
| média de $n$ | $\mu$ | $\frac{\sigma}{\sqrt{n}}$ |

O segundo é o **[erro padrão](/conceitos/erro-padrao)**, a peça central dos intervalos e testes.

## Quantos são “muitos”?

| Os dados são | $n$ suficiente |
| --- | --- |
| quase um sino | 5 |
| simétricos | 10 a 15 |
| um pouco tortos | 30 |
| muito tortos | 100 ou mais |

O famoso “30” é uma regra de bolso, e não uma lei.

> [!atencao] Os dados não viram normais
>
> Coletar um milhão de salários **não** transforma os salários em um sino. O histograma dos dados fica cada vez mais parecido com a distribuição torta deles. Quem vira sino é a **média**, se você repetir a coleta muitas vezes.

> [!nao] Quando falha
>
> Se a variância é infinita ([Pareto](/conceitos/distribuicao-de-pareto) com $\alpha \le 2$), não há sino. E se os dados dependem uns dos outros, como preços dia após dia, o $\sqrt{n}$ promete precisão demais.

## A ideia da prova

A [geradora de momentos](/conceitos/funcao-geradora-de-momentos) de uma soma padronizada é um produto de $n$ fatores iguais:

```conta
O esboço da prova
Z_n = \frac{Y_1 + Y_2 + \cdots + Y_n}{\sqrt{n}} | $Y_i$ são os dados padronizados: média 0 e variância 1
M_{Z_n}(t) = \left[M_Y\left(\tfrac{t}{\sqrt{n}}\right)\right]^n | geradora de soma independente é produto; são $n$ fatores iguais
M_Y(s) = 1 + s \cdot 0 + \frac{s^2}{2} \cdot 1 + \cdots | a série: os coeficientes são a média e a média dos quadrados
M_Y\left(\tfrac{t}{\sqrt{n}}\right) = 1 + \frac{t^2}{2n} + \cdots | com $s = \frac{t}{\sqrt{n}}$; o resto é menor ainda
\left(1 + \frac{t^2/2}{n} + \cdots\right)^n \to e^{t^2/2} | o limite $\left(1 + \frac{a}{n}\right)^n \to e^a$, com $a = \frac{t^2}{2}$
```

O limite é o mesmo que define o número $e$. E $e^{t^2/2}$ é a geradora da normal padrão. Tudo o que era particular da distribuição ficou nos “$\cdots$” e sumiu.

```conta
Ver acontecer, com a média de 2 e de 3 dados
1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1 | os 36 casos de dois dados, por soma: um triângulo
1, 3, 6, 10, 15, 21, \allowbreak 25, 27, 27, 25, 21, \ldots | os 216 casos de três dados: já curva nas pontas
\frac{27}{216} = 0,125 | chance de três dados somarem 10
\frac{1}{\sqrt{8,75} \cdot \sqrt{2\pi}}e^{-\frac{0,5^2}{2 \cdot 8,75}} \approx 0,133 | a altura da normal com média 10,5 e variância $3 \cdot \frac{35}{12} = 8,75$
```

> [!sim] Duas leis, dois papéis
>
> A [lei dos grandes números](/conceitos/lei-dos-grandes-numeros) diz **para onde** a média vai. O teorema central diz **como** ela balança no caminho.

## Treine

**1.** $\mu = 50$, $\sigma = 12$, $n = 36$. Distribuição da média?

> [!resposta] Ver a resposta
>
> O centro continua em 50. O desvio da média:
>
> $$
> \frac{12}{\sqrt{36}} = \frac{12}{6} = 2
> $$
>
> **Quase normal**, com média 50 e desvio 2.

**2.** Nesse caso, chance de a média passar de 54?

> [!resposta] Ver a resposta
>
> $$
> z = \frac{54 - 50}{2} = 2
> $$
>
> $1 - \Phi(2) = 1 - 0{,}977$ = **2,3%**.

**3.** Cem dados comuns: chance de a soma passar de 380?

> [!resposta] Ver a resposta
>
> Média da soma: $100 \cdot 3{,}5 = 350$. Variância: $100 \cdot \frac{35}{12} \approx 291{,}7$, desvio $17{,}1$.
>
> $$
> z = \frac{380 - 350}{17{,}1} \approx 1{,}76
> $$
>
> $1 - \Phi(1{,}76) \approx 1 - 0{,}961$: **uns 4%**.
