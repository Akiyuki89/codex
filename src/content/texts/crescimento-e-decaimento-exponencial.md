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

É uma equação [separável](/conceitos/equacoes-separaveis):

```conta
De $y' = ky$ até $y_0e^{kt}$
\frac{dy}{y} = k\, dt | divida por $y$ e multiplique por $dt$
\ln y = kt + C | integre os dois lados, com $y$ positivo
y = e^{kt + C} = e^C e^{kt} | a exponencial desfaz o logaritmo
y_0 = e^C \cdot e^0 = e^C | em $t = 0$, a quantidade é a do começo
y = y_0\, e^{kt} | troque $e^C$ por $y_0$
y' = k\, y_0 e^{kt} = ky | prova real: derivar traz o $k$ para a frente
```

A exponencial é a única função que é proporcional à própria derivada.

## Dobrar e cair à metade

O tempo para dobrar **não depende** de quanto você tem:

$$
t_{\text{dobro}} = \frac{\ln 2}{k} \qquad\qquad t_{\text{meia-vida}} = \frac{\ln 2}{\lvert k \rvert}
$$

```conta
De onde vem o $\ln 2$
2y_0 = y_0\, e^{kt} | dobrar: a quantidade final é duas vezes a inicial
2 = e^{kt} | divida por $y_0$: ele **some**, e por isso o começo não importa
\ln 2 = kt | aplique o logaritmo dos dois lados
t = \frac{\ln 2}{k} | divida por $k$
k = 0,1 \Rightarrow t = \frac{0,693}{0,1} = 6,93 | crescendo 0,1 por ano, dobra em quase 7 anos
```

```conta
E a meia-vida
\frac{y_0}{2} = y_0\, e^{-\lvert k \rvert t} | cair à metade, com $k$ negativo
\frac{1}{2} = e^{-\lvert k \rvert t} | divida por $y_0$
-\ln 2 = -\lvert k \rvert t | $\ln\frac{1}{2} = -\ln 2$
t = \frac{\ln 2}{\lvert k \rvert} | troque os sinais e divida
```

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

```conta
As contas do meio
2000 = 500e^{3k} \Rightarrow e^{3k} = \frac{2000}{500} = 4 | em 3 horas, a colônia quadruplicou
3k = \ln 4 \approx 1,386 \Rightarrow k \approx 0,462 | logaritmo dos dois lados; divida por 3
e^{5k} = (e^{3k})^{5/3} = 4^{5/3} | $5k$ é $3k$ vezes $\frac{5}{3}$
4^{5/3} = \sqrt[3]{4^5} = \sqrt[3]{1024} \approx 10,08 | expoente quebrado é raiz
500 \cdot 10,08 \approx 5040 | vezes a quantidade do começo
```

Estimativa: quadruplicar em 3 horas é dobrar a cada 1,5 hora. Em 4,5 horas são três dobras, $4.000$. Em 5 horas, um pouco mais. Faz sentido.

## Idade de um fóssil

Todo ser vivo tem um pouco de carbono 14. Ao morrer, para de repor, e a quantidade cai à metade a cada **5.730 anos**.

**Um osso tem 30% do carbono 14 original:**

```conta
A idade do osso
y = y_0\, e^{-kt}, \quad k = \frac{\ln 2}{5730} \approx 0,000121 | o $k$ sai da meia-vida
0,30 = e^{-kt} | sobraram 30%: $\frac{y}{y_0} = 0,30$
\ln 0,30 = -kt | logaritmo dos dois lados
t = \frac{-\ln 0,30}{k} = \frac{1,204}{0,000121} | $\ln 0,30 \approx -1,204$; menos com menos dá mais
t \approx 9950 \text{ anos} | entre uma meia-vida, 50%, e duas, 25%: faz sentido
```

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

E quem toma uma dose **a cada** meia-vida? Antes da segunda dose, sobra metade da primeira.

```conta
O nível logo depois de cada dose de 100 mg
100 | primeira dose
\frac{100}{2} + 100 = 150 | sobrou metade, e entrou outra dose
\frac{150}{2} + 100 = 175 | o mesmo na terceira
\frac{175}{2} + 100 = 187,5 | e na quarta: os aumentos caem pela metade
N = \frac{N}{2} + 100 \Rightarrow \frac{N}{2} = 100 | no patamar, a dose repõe exatamente o que saiu
N = 200 | o dobro da dose
```

É uma [série geométrica](/conceitos/serie-geometrica), que não passa de **200**. Nem infinito, nem 100. É assim que se receitam remédios de uso contínuo. O intervalo da bula é escolhido para que o nível no sangue fique em uma faixa: acima do que faz efeito, abaixo do que faz mal. E explica por que muitos demoram alguns dias para “pegar”: são as quatro ou cinco meias-vidas até o patamar.

## Treine

**1.** $y' = 3y$, $y(0) = 2$. Quanto é $y(1)$?

> [!resposta] Ver a resposta
>
> $k = 3$ e $y_0 = 2$: $y = 2e^{3t}$.
>
> $y(1) = 2e^3 \approx 2 \cdot 20,09$ = **40,2**.

**2.** Um material tem meia-vida de 8 dias. Quanto sobra em 24 dias?

> [!resposta] Ver a resposta
>
> $\frac{24}{8} = 3$ meias-vidas.
>
> $\frac{1}{2} \cdot \frac{1}{2} \cdot \frac{1}{2}$ = **$\frac{1}{8}$**, ou 12,5%.

**3.** A 5% ao ano, em quanto tempo uma dívida dobra?

> [!resposta] Ver a resposta
>
> Pela regra dos 70: $\frac{70}{5}$ = **14 anos**.
>
> Exato: $1,05^t = 2$, então $t = \frac{\ln 2}{\ln 1,05} = \frac{0,693}{0,0488} \approx 14,2$.
