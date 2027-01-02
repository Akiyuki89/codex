> [!definicao]
>
> Uma **camada** de rede neural recebe $\vec{x}$ e devolve

$$
\vec{y} = \sigma(W\vec{x} + \vec{b})
$$

$W$ é a matriz de **pesos**, $\vec{b}$ o deslocamento, e $\sigma$ uma função simples, aplicada casa a casa. A rede é uma fila de camadas.

> [!analogia] Origami
>
> Você vira o papel, desloca e **dobra**. Vira de novo, desloca, dobra. Nenhum passo é difícil, e no fim há um pássaro. $W$ e $\vec{b}$ viram e deslocam o papel. $\sigma$ faz a dobra. Sem dobrar, por mais que se vire, continua sendo uma folha lisa.

```figura
titulo: Duas dobras somadas fazem uma forma
plano: -3.4 3.4 -1.6 3.4
altura: 300
eixos: xy
controle: a -2 2 1 0.25
controle: b -2 2 -2 0.25
controle: c -2 2 1 0.25
leitura: {a}·dobra em −1, {b}·dobra em 0, {c}·dobra em 1
curva neutro: a*(x+1+abs(x+1))/2
curva verde: a*(x+1+abs(x+1))/2+b*(x+abs(x))/2+c*(x-1+abs(x-1))/2
```

A dobra mais usada é a **ReLU**: $\sigma(z) = z$ se $z > 0$, e $0$ se não. Negativo vira zero.

## Uma camada na mão

**$W = \begin{pmatrix} 2 & -1 \\ 1 & 1 \\ -3 & 0 \end{pmatrix}$, $\vec{b} = (0, -1, 2)$, $\vec{x} = (1, 3)$.**

### 1. Multiplique

$2 \cdot 1 - 1 \cdot 3 = -1$; $\;1 \cdot 1 + 1 \cdot 3 = 4$; $\;-3 \cdot 1 + 0 \cdot 3 = -3$

Então $W\vec{x} = (-1, 4, -3)$

### 2. Some b

$(-1 + 0,\; 4 - 1,\; -3 + 2) = (-1, 3, -1)$

### 3. Dobre

os dois negativos viram zero: $\vec{y} = (0, 3, 0)$

Entraram 2 números, saíram 3. O formato de $W$ é (saídas) $\times$ (entradas). São $6 + 3 = 9$ números para aprender.

## Por que a dobra é obrigatória

Sem $\sigma$, duas camadas valem por uma:

```conta
Duas camadas sem dobra
\vec{y} = W_2(W_1\vec{x} + \vec{b}_1) + \vec{b}_2 | a saída da primeira entra na segunda
= W_2W_1\vec{x} + W_2\vec{b}_1 + \vec{b}_2 | distribua o $W_2$
= W\vec{x} + \vec{b} | chame $W_2W_1$ de $W$ e o resto de $\vec{b}$: é **uma** camada só
```

Com números: $W_1 = \begin{pmatrix} 1 & 2 \\ 0 & 1 \end{pmatrix}$ e $W_2 = \begin{pmatrix} 1 & 1 \end{pmatrix}$ dão $W_2W_1 = \begin{pmatrix} 1 & 3 \end{pmatrix}$. Em $(1, 1)$, passo a passo: $(3, 1)$ e depois $4$. Direto: $1 + 3 = 4$. É uma única transformação [afim](/conceitos/transformacoes-afins). Com a dobra, cada camada multiplica as possibilidades.

O clássico é o **ou exclusivo**: responder 1 em $(0, 1)$ e $(1, 0)$, e 0 em $(0, 0)$ e $(1, 1)$. Nenhuma reta separa os dois grupos. Com duas dobras, sai:

$$
y = \sigma(x_1 + x_2) - 2\,\sigma(x_1 + x_2 - 1)
$$

```conta
Conferindo os quatro casos
(0, 0):\; \sigma(0) - 2\sigma(-1) = 0 - 0 = 0 | as duas dobras ficam em zero
(1, 0):\; \sigma(1) - 2\sigma(0) = 1 - 0 = 1 | só a primeira acende
(0, 1):\; \sigma(1) - 2\sigma(0) = 1 | a soma é a mesma: deu igual
(1, 1):\; \sigma(2) - 2\sigma(1) = 2 - 2 = 0 | a segunda dobra acende e **cancela** a primeira
```

## Muitos exemplos de uma vez

Ponha 64 exemplos nas colunas de $X$: $WX$ calcula tudo em **um** produto de matrizes. É por isso que se usam placas de vídeo: elas nasceram para multiplicar matrizes, e os jogos também só fazem isso.

## Aprender

### 1. Ida

calcule a saída e o erro $E$

### 2. Volta

a [regra da cadeia](/conceitos/regra-da-cadeia-com-matrizes) dá $\frac{\partial E}{\partial W} = \vec{g}\,\vec{x}^{\,T}$

### 3. Passo

$W \leftarrow W - \eta\,\frac{\partial E}{\partial W}$, com $\eta$ pequeno

### 4. Repita

milhões de vezes, com exemplos diferentes

$\eta$ é o tamanho do passo. Pequeno demais, não chega nunca. Grande demais, pula o vale.

```conta
Uma volta completa, com um peso só
y = wx, \quad w = 1,\; x = 2,\; t = 3 | a rede mais simples possível; $t$ é a resposta certa
y = 1 \cdot 2 = 2, \quad E = (2 - 3)^2 = 1 | ida: a saída e o erro
\frac{\partial E}{\partial w} = 2(y - t) \cdot x | volta: regra da cadeia
= 2 \cdot (-1) \cdot 2 = -4 | negativo: aumentar $w$ diminui o erro
w \leftarrow 1 - 0,1 \cdot (-4) = 1,4 | passo, com $\eta = 0,1$
y = 2,8, \quad E = (-0,2)^2 = 0,04 | o erro caiu de 1 para $0,04$
```

Com $\eta = 1$, o passo seria $w = 1 + 4 = 5$, a saída $10$ e o erro $49$: pulou o vale.

> [!nao] “A rede entende”
>
> Ela é uma função com muitos números ajustáveis. Se os exemplos não cobrem uma situação, a resposta ali é um **chute** com cara de certeza. A matemática garante que ela pode imitar qualquer função contínua. Não garante que imitou a **certa**.

> [!sim] Quantos números tem?
>
> Some (saídas) $\times$ (entradas $+ 1$) de cada camada. Uma $784 \to 128 \to 10$, para ler algarismos escritos à mão: $128 \cdot 785 + 10 \cdot 129 = 101.770$. Os grandes modelos de linguagem têm **centenas de bilhões**.

## Outras camadas

São a mesma coisa com $W$ de formato especial. [Convolução](/conceitos/convolucao-como-matriz): linhas repetidas e deslocadas. [Atenção](/conceitos/atencao-em-matrizes): $W$ é calculada na hora, a partir da própria entrada.

## Treine

**1.** ReLU de $(-2, 0, 5)$.

> [!resposta] Ver a resposta
>
> $-2$ é negativo: vira 0. $0$ continua 0. $5$ é positivo: fica.
>
> **$(0, 0, 5)$**.

**2.** Formato de $W$ para ir de 100 entradas a 20 saídas.

> [!resposta] Ver a resposta
>
> (saídas) $\times$ (entradas): **$20 \times 100$**.
>
> Confira: $(20 \times 100)(100 \times 1) = 20 \times 1$.

**3.** Dez camadas sem dobra. Quantas camadas valem?

> [!resposta] Ver a resposta
>
> $W_{10} \cdots W_2W_1$ é uma matriz só.
>
> **Uma** camada.
