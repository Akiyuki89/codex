> [!definicao]
>
> O **erro padrão** é o desvio padrão de uma estimativa. Para a média e para uma proporção:

$$
EP(\bar{x}) = \frac{s}{\sqrt{n}} \qquad EP(\hat{p}) = \sqrt{\frac{\hat{p}(1 - \hat{p})}{n}}
$$

> [!analogia] Cem pesquisadores
>
> Cem pessoas saem, cada uma sorteia 25 alunos e volta com uma altura média. Voltam com 168,2, 169,5, 167,9, 170,1... Os números quase batem, mas não são iguais. O **espalhamento desses cem números** é o erro padrão. O mágico é que dá para calculá-lo com **uma** amostra só, sem mandar os outros 99.

```figura
titulo: As pessoas variam muito; as médias, pouco
plano: 144 196 -0.025 0.46
altura: 270
eixos: x
marcas: 10 0
controle: n 1 50 16 1
leitura: pessoas: desvio 8 cm. Médias de {n}: erro padrão {8/raiz(n)} cm
curva neutro: 0.3989/8*exp(-((x-170)/8)^2/2)
curva verde: 0.3989*raiz(n)/8*exp(-n*((x-170)/8)^2/2) 144 196
```

## Passo a passo

**64 pessoas, altura média de 169 cm, desvio de 8 cm.**

### 1. Raiz de n

$8$

### 2. Divida

$\frac{8}{8} = 1$ cm

### 3. Leia

a média verdadeira deve estar a 1 ou 2 cm de 169

**E uma proporção?** Em 400 pessoas, 25% disseram sim: $\sqrt{\frac{0{,}25 \cdot 0{,}75}{400}} \approx 0{,}022$, uns 2 pontos.

## De onde vem a raiz

A média é a soma dividida por $n$. A [variância da soma](/conceitos/propriedades-da-variancia) de independentes é $n\sigma^2$, e dividir por $n$ divide a variância por $n^2$:

$$
\text{Var}(\bar{x}) = \frac{n\sigma^2}{n^2} = \frac{\sigma^2}{n}
$$

Os erros para cima e para baixo se **cancelam em parte**. Não totalmente, e por isso é $\sqrt{n}$, e não $n$.

## O preço da precisão

| $n$ | Erro padrão |
| --- | --- |
| 25 | $s/5$ |
| 100 | $s/10$ |
| 400 | $s/20$ |
| 10 000 | $s/100$ |

Os primeiros dados valem ouro. Os últimos, quase nada.

> [!atencao] Desvio padrão ou erro padrão?
>
> O **desvio** (8 cm) descreve as pessoas, e não encolhe por mais que você meça. O **erro padrão** (1 cm) descreve a sua ignorância sobre a média, e encolhe. Quer mostrar como as pessoas são diferentes? Desvio. Quer mostrar a confiança na média? Erro padrão.

> [!atencao] Ele não vê viés
>
> Se a balança marca 2 kg a mais, um milhão de pesagens dão erro padrão quase zero em torno do número **errado**.

> [!nao] Dados dependentes
>
> A fórmula pede independência. Medidas seguidas no [tempo](/conceitos/autocorrelacao) ou alunos da mesma sala trazem menos informação do que $n$ promete.

## Treine

**1.** $s = 15$, $n = 225$. Erro padrão?

> [!resposta] Ver a resposta
>
> 1.

**2.** O erro padrão é 6 com $n = 50$. Quanto precisa ser $n$ para cair a 2?

> [!resposta] Ver a resposta
>
> $50 \cdot 9 = 450$.

**3.** Proporção de 50% com $n = 100$?

> [!resposta] Ver a resposta
>
> $\sqrt{\frac{0{,}25}{100}} = 5\%$.
