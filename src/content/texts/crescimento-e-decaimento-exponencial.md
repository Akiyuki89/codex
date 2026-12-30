> [!definicao]
>
> Se a **velocidade** de crescimento é proporcional à quantidade que já existe:

$$
y' = ky \qquad\Rightarrow\qquad y = y_0\, e^{kt}
$$

> [!analogia] Bola de neve ladeira abaixo
>
> Quanto maior a bola, mais neve ela gruda a cada volta. Com mais neve, fica maior, e gruda ainda mais. O crescimento alimenta o crescimento. Ao contrário, um gelo derretendo perde menos à medida que sobra menos. As duas histórias têm a mesma equação, e só muda o sinal do $k$.

```figura
titulo: O sinal de k muda tudo
plano: -0.4 5 -0.6 6
altura: 300
controle: k -1 0.8 0.4 0.1
leitura: k = {k}   em t = 2: {exp(2*k)}
curva verde: exp(k*x) 0 5
ponto ambar: 0 1
tracejado neutro: 0 1 5 1
```

## Por que é uma exponencial

[Separe](/conceitos/equacoes-separaveis): $\frac{dy}{y} = k\, dt$, logo $\ln y = kt + C$ e $y = y_0 e^{kt}$. A exponencial é a única função que é proporcional à própria derivada.

## Dobrar e cair à metade

O tempo para dobrar **não depende** de quanto você tem:

$$
t_{\text{dobro}} = \frac{\ln 2}{k} \qquad\qquad t_{\text{meia-vida}} = \frac{\ln 2}{\lvert k \rvert}
$$

De 100 para 200 leva o mesmo que de 1 milhão para 2 milhões.

> [!sim] A regra dos 70
>
> $\ln 2 \approx 0,70$. Então, crescendo $p\%$ por período, dobra em cerca de $\frac{70}{p}$ períodos. Inflação de 7% ao ano: preços dobram em 10 anos. A 2%, em 35.

```figura
titulo: A cada meia-vida, metade do que restava
plano: -0.4 5.4 -0.15 1.15
altura: 290
marcas: 1 0.25
curva lilas: exp(-0.6931*x) 0 5.4
passo: Uma meia-vida: sobra 1/2.
segmento verde: 1 0 1 0.5
ponto verde: 1 0.5 | 1/2 @ 1.35 0.58
passo: Duas: 1/4. E não zero!
segmento verde: 2 0 2 0.25
ponto verde: 2 0.25 | 1/4 @ 2.35 0.35
passo: Cinco: sobram 3%.
segmento verde: 5 0 5 0.03125
ponto verde: 5 0.03125 | 1/32 @ 4.9 0.16
```

## Resolver um problema

**Uma colônia tem 500 bactérias e, em 3 horas, 2.000. Quantas em 5 horas?**

### 1. Fator

$2000 = 500e^{3k}$: $e^{3k} = 4$

### 2. Ache k

$k = \frac{\ln 4}{3} \approx 0,462$

### 3. Substitua

$500e^{5k} = 500 \cdot 4^{5/3}$

### 4. Resultado

$\approx 5.040$

## Idade de um fóssil

Todo ser vivo tem um pouco de carbono 14. Ao morrer, para de repor, e a quantidade cai à metade a cada **5.730 anos**.

**Um osso tem 30% do carbono 14 original:**

$$
t = 5730 \cdot \frac{\ln(1/0,30)}{\ln 2} \approx 9.950 \text{ anos}
$$

Depois de umas dez meias-vidas, sobra um milésimo, e não dá mais para medir. Por isso, o método não data dinossauros.

## Juros contínuos

R\$ 1.000 a 10% ao ano. Rendendo uma vez por ano: R\$ 1.100. Rendendo a **cada instante**: $1000e^{0,1} \approx$ R\$ 1.105,17. O número $e$ nasceu [dessa pergunta](/conceitos/funcao-exponencial).

> [!nao] Duas meias-vidas não zeram
>
> Metade mais metade não é tudo: é metade **da metade**. Sobra um quarto.

> [!nao] Misturar unidades de tempo
>
> Se $k$ é por hora, $t$ é em horas. Um $k$ por hora com $t$ em minutos é o erro que mais derruba.

> [!atencao] k não é a porcentagem
>
> “Cresce 10% ao ano” quer dizer $e^k = 1,10$, logo $k = \ln 1,10 \approx 0,095$. Para taxas pequenas, são quase iguais.

## Até onde vai

Nada cresce assim para sempre. Uma bactéria que dobra a cada 20 minutos pesaria mais que a Terra em cerca de dois dias. Falta comida bem antes. O modelo que leva isso em conta é a [equação logística](/conceitos/equacao-logistica).

## Indo mais fundo: o café das quatro da tarde

A cafeína tem meia-vida de cerca de **5 horas** em um adulto, com muita variação de pessoa para pessoa. Um café de 100 mg às 16 h deixa, às 23 h, $100 \cdot 2^{-7/5} \approx 38$ mg. É como tomar um terço de um café na hora de deitar.

E quem toma uma dose **a cada** meia-vida? Antes da segunda dose, sobra metade da primeira. Logo depois das doses, há 100, 150, 175, 187… Uma [série geométrica](/conceitos/serie-geometrica), que não passa de **200**: o dobro da dose. Nem infinito, nem 100. É assim que se receitam remédios de uso contínuo. O intervalo da bula é escolhido para que o nível no sangue fique em uma faixa: acima do que faz efeito, abaixo do que faz mal. E explica por que muitos demoram alguns dias para “pegar”: são as quatro ou cinco meias-vidas até o patamar.

## Treine

**1.** $y' = 3y$, $y(0) = 2$. Quanto é $y(1)$?

> [!resposta] Ver a resposta
>
> $2e^3 \approx 40,2$.

**2.** Um material tem meia-vida de 8 dias. Quanto sobra em 24 dias?

> [!resposta] Ver a resposta
>
> Três meias-vidas: $\frac{1}{8}$.

**3.** A 5% ao ano, em quanto tempo uma dívida dobra?

> [!resposta] Ver a resposta
>
> $\frac{70}{5} = 14$ anos.
