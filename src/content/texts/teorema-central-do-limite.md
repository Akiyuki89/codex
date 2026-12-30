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

$$
\left(1 + \frac{t^2}{2n} + \cdots\right)^n \;\longrightarrow\; e^{t^2/2}
$$

O limite é o mesmo que define o número $e$. E $e^{t^2/2}$ é a geradora da normal padrão. Tudo o que era particular da distribuição ficou nos “$\cdots$” e sumiu.

> [!sim] Duas leis, dois papéis
>
> A [lei dos grandes números](/conceitos/lei-dos-grandes-numeros) diz **para onde** a média vai. O teorema central diz **como** ela balança no caminho.

## Treine

**1.** $\mu = 50$, $\sigma = 12$, $n = 36$. Distribuição da média?

> [!resposta] Ver a resposta
>
> Quase normal, com média 50 e desvio 2.

**2.** Nesse caso, chance de a média passar de 54?

> [!resposta] Ver a resposta
>
> $z = 2$: 2,3%.

**3.** Cem dados comuns: chance de a soma passar de 380?

> [!resposta] Ver a resposta
>
> Média 350, desvio 17,1, $z \approx 1{,}76$: uns 4%.
