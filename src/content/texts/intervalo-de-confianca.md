> [!definicao]
>
> Um **intervalo de confiança** de 95% é uma faixa calculada por um método que, repetido muitas vezes, contém o valor verdadeiro em 95% delas. Para uma média:

$$
\bar{x} \pm z\,\frac{\sigma}{\sqrt{n}} \qquad z = 1{,}96 \text{ para } 95\%
$$

> [!analogia] A rede e o peixe
>
> O peixe (a média verdadeira) está **parado** no fundo do lago, e você não o vê. Você joga a rede. Às vezes ela cai em cima, às vezes não. Uma rede boa pega o peixe em 95 de cada 100 lançamentos. Depois de jogada, **esta** rede pegou ou não pegou: não há mais chance nenhuma. O que tem 95% é o **seu jeito de jogar**.

```figura
titulo: Vinte pesquisas, vinte intervalos
plano: 43.5 56.5 -0.8 21.4
altura: 330
eixos: x
marcas: 2 0
segmento ambar: 50 0 50 20.8
segmento verde: 48.54 20 52.46 20
segmento verde: 47.39 19 51.31 19
segmento verde: 49.35 18 53.27 18
segmento verde: 48.75 17 52.67 17
segmento verde: 46.84 16 50.76 16
segmento verde: 48.73 15 52.65 15
segmento verde: 49.15 14 53.07 14
segmento verde: 47.57 13 51.49 13
segmento verde: 48.82 12 52.74 12
segmento verde: 47.71 11 51.63 11
segmento verde: 46.14 10 50.06 10
segmento verde: 47.38 9 51.30 9
segmento verde: 47.61 8 51.53 8
segmento erro: 51.34 7 55.26 7
segmento verde: 48.49 6 52.41 6
segmento verde: 49.29 5 53.21 5
segmento verde: 47.59 4 51.51 4
segmento verde: 47.60 3 51.52 3
segmento verde: 48.08 2 52.00 2
segmento verde: 47.41 1 51.33 1
```

Cada traço é uma amostra diferente. A linha âmbar é a verdade. Os verdes pegaram, e o vermelho não. Quem fez a pesquisa do vermelho **não sabe** que errou.

## Passo a passo

**Média 82, desvio conhecido 12, 36 pessoas.**

### 1. Erro padrão

$\frac{12}{\sqrt{36}} = 2$

### 2. Multiplique por 1,96

$3{,}92$

### 3. Some e subtraia

de $78{,}1$ a $85{,}9$

### 4. Diga

“a média está entre 78 e 86, com 95% de confiança”

## De onde vem a fórmula

A média da amostra é quase [normal](/conceitos/teorema-central-do-limite), com centro $\mu$ e desvio $\frac{\sigma}{\sqrt{n}}$. Comece por ela e isole o $\mu$.

```conta
Isolar a média verdadeira
P\left(-1,96 \le \frac{\bar{x} - \mu}{\sigma/\sqrt{n}} \le 1,96\right) = 0,95 | o miolo da normal padrão tem 95%
-1,96\frac{\sigma}{\sqrt{n}} \le \bar{x} - \mu \le 1,96\frac{\sigma}{\sqrt{n}} | multiplique tudo pelo erro padrão
-\bar{x} - 1,96\frac{\sigma}{\sqrt{n}} \le -\mu \le -\bar{x} + 1,96\frac{\sigma}{\sqrt{n}} | tire $\bar{x}$ dos três lados
\bar{x} + 1,96\frac{\sigma}{\sqrt{n}} \ge \mu \ge \bar{x} - 1,96\frac{\sigma}{\sqrt{n}} | vezes $-1$: os sinais de desigualdade viram
\mu \ \text{ entre } \ \bar{x} \pm 1,96\frac{\sigma}{\sqrt{n}} | a faixa depende da amostra; o $\mu$ está parado
```

```conta
De onde vem o $1,96$
1 - 0,95 = 0,05 | o que fica de fora
\frac{0,05}{2} = 0,025 | metade em cada ponta
\Phi(z) = 1 - 0,025 = 0,975 | a área até o limite de cima
z = 1,96 | na tabela da normal, lida ao contrário
```

## A largura

$$
\text{largura} = 2 \cdot z \cdot \frac{\sigma}{\sqrt{n}}
$$

| Confiança | $z$ | Intervalo do exemplo |
| --- | --- | --- |
| 90% | 1,645 | 78,7 a 85,3 |
| 95% | 1,96 | 78,1 a 85,9 |
| 99% | 2,576 | 76,8 a 87,2 |

Quer **100%** de confiança? “A média está entre menos infinito e mais infinito.” Certíssimo e inútil. Só mais dados estreitam a faixa sem perder confiança.

> [!atencao] As frases erradas
>
> “Há 95% de chance de a média estar **neste** intervalo.” Não: ela está ou não está. “95% das **pessoas** estão entre 78 e 86.” Também não: isso é sobre os dados, e a faixa das pessoas é muito maior (de 58 a 106). “95% das próximas médias cairão aqui.” Nem isso.

> [!nao] Na prática, a diferença importa?
>
> Se você não sabia nada antes, agir como se a primeira frase fosse verdade costuma dar certo. Quem quer dizê-la com rigor usa o [intervalo de credibilidade](/conceitos/intervalo-de-credibilidade).

## O que ele não cobre

A margem trata só do **acaso do sorteio**. Pergunta mal feita, amostra torta, gente que mentiu: nada disso está no $\pm$. O erro real costuma ser maior.

## Para uma proporção

$$
\hat{p} \pm 1{,}96\sqrt{\frac{\hat{p}(1-\hat{p})}{n}}
$$

**60 de 100 aprovaram:** $0{,}6 \pm 0{,}096$, de 50% a 70%.

```conta
A conta dos 60 de 100
\hat{p} = \frac{60}{100} = 0,6 | a fração na amostra
\sqrt{\frac{0,6 \cdot 0,4}{100}} = \sqrt{0,0024} \approx 0,049 | o erro padrão
1,96 \cdot 0,049 \approx 0,096 | a margem
0,6 \pm 0,096 \to 0,504 \text{ a } 0,696 | de 50,4% a 69,6%
```

> [!sim] A regra de três
>
> Zero problemas em $n$ tentativas não quer dizer risco zero. O limite superior de 95% é cerca de $\frac{3}{n}$. Nenhum defeito em 300 peças: a taxa pode ser de até 1%.

```conta
De onde vem o $\frac{3}{n}$
(1 - p)^n = 0,05 | a maior taxa $p$ que ainda daria zero defeitos em 5% das vezes
n\ln(1 - p) = \ln 0,05 \approx -3,0 | logaritmo dos dois lados
\ln(1 - p) \approx -p | vale quando $p$ é pequeno
-np \approx -3 \Rightarrow p \approx \frac{3}{n} | isole o $p$
\frac{3}{300} = 0,01 | com 300 peças: 1%
```

## Treine

**1.** Média 50, erro padrão 3. Intervalo de 95%?

> [!resposta] Ver a resposta
>
> Margem: $1{,}96 \cdot 3 = 5{,}88$.
>
> $50 - 5{,}88 = 44{,}12$ e $50 + 5{,}88 = 55{,}88$.
>
> **De 44,1 a 55,9.**

**2.** Com 4 vezes mais dados, como fica a largura?

> [!resposta] Ver a resposta
>
> $$
> 2z\frac{\sigma}{\sqrt{4n}} = \frac{1}{2} \cdot 2z\frac{\sigma}{\sqrt{n}}
> $$
>
> **Metade**: a raiz de 4 é 2.

**3.** O intervalo da diferença entre dois remédios vai de $-1$ a 5. O que se conclui?

> [!resposta] Ver a resposta
>
> Que zero é possível: não dá para afirmar que há diferença.
