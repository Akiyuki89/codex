> [!definicao]
>
> Um **quatérnio** é $q = w + xi + yj + zk$, em que

$$
i^2 = j^2 = k^2 = ijk = -1
$$

Com tamanho 1, ele representa uma **rotação** no espaço.

> [!analogia] Eixo e quanto torcer
>
> Para dizer como girar uma maçaneta bastam duas coisas: em torno de **que eixo** e **quanto**. O quatérnio guarda isso: três números apontam o eixo, o quarto diz quanto. Uma matriz de rotação guarda o mesmo giro em nove números que têm de concordar entre si.

```figura
titulo: Um eixo, um ângulo, quatro números
plano: -3.2 3.2 -2.2 2.8
altura: igual
eixos: nenhum
vista: 35 22
controle: g 0 360 80 5
leitura: giro de {g}° no eixo z: q = {cos(g*pi/360)} + {sen(g*pi/360)}·k
curva3 neutro: 1.8*cos(t) 1.8*sen(t) 0 0 6.2832
segmento3 lilas: 0 0 -1.6 0 0 2.2
seta3 neutro: 0 0 0 1.8 0 0
seta3 ambar: 0 0 0 1.8*cos(g*pi/180) 1.8*sen(g*pi/180) 0
```

## A tabela

| $\times$ | $i$ | $j$ | $k$ |
| --- | --- | --- | --- |
| $i$ | $-1$ | $k$ | $-j$ |
| $j$ | $-k$ | $-1$ | $i$ |
| $k$ | $j$ | $-i$ | $-1$ |

Em roda, $i \to j \to k \to i$, dá positivo. Contra a roda, negativo. É o [produto vetorial](/conceitos/produto-vetorial), mais o $-1$ do produto escalar:

$$
(a, \vec{u})(b, \vec{v}) = (ab - \vec{u} \cdot \vec{v},\; a\vec{v} + b\vec{u} + \vec{u} \times \vec{v})
$$

As casas da tabela saem da regra de Hamilton:

```conta
Por que $ij = k$
ijk = -1 | a regra de Hamilton
ijk \cdot k = -k | multiplique por $k$ pela direita
ij \cdot (-1) = -k | porque $k^2 = -1$
ij = k | troque os sinais
```

```conta
E por que $ji = -k$
(ij)(ij) = k^2 = -1 | acabamos de ver que $ij = k$
i(ji)j = -1 | a mesma conta, com outros parênteses
i \cdot i(ji)j \cdot j = -i \cdot j | multiplique por $i$ na esquerda e por $j$ na direita
(-1)(ji)(-1) = -k | $i^2 = -1$, $j^2 = -1$ e $ij = k$
ji = -k | menos com menos dá mais: **a ordem troca o sinal**
```

> [!nao] Não comuta, e ainda bem
>
> $ij = k$ e $ji = -k$. Giros no espaço também não comutam. Um número que comutasse não serviria para descrevê-los.

## Girar

Eixo **unitário** $\hat{n}$, ângulo $\theta$:

$$
q = \cos\frac{\theta}{2} + \operatorname{sen}\frac{\theta}{2}\,\hat{n} \qquad \vec{v}\,' = q\,\vec{v}\,q^*
$$

$q^*$ troca o sinal de $x, y, z$.

De onde vem o meio ângulo? Chame $c = \cos\frac{\theta}{2}$ e $s = \operatorname{sen}\frac{\theta}{2}$, e gire um $\vec{v}$ perpendicular ao eixo. Seja $\vec{w} = \hat{n} \times \vec{v}$, a seta $\vec{v}$ virada de 90°.

```conta
O giro sai da conta
q\,\vec{v} = (c + s\hat{n})\vec{v} = c\vec{v} + s\vec{w} | o escalar $\hat{n} \cdot \vec{v}$ é zero: sobra o vetorial
q\,\vec{v}\,q^* = (c\vec{v} + s\vec{w})(c - s\hat{n}) | agora pela direita
\vec{v}\,\hat{n} = -\vec{w} \qquad \vec{w}\,\hat{n} = \vec{v} | vetoriais na outra ordem; $\vec{w}$ virado de volta
= c^2\vec{v} + cs\vec{w} + cs\vec{w} - s^2\vec{v} | distribua com essas duas trocas
= (c^2 - s^2)\vec{v} + 2cs\,\vec{w} | junte
= \cos\theta\,\vec{v} + \operatorname{sen}\theta\,\vec{w} | cosseno e seno do **dobro**: o giro de $\theta$ inteiro
```

A parte de $\vec{v}$ ao longo do eixo não muda, porque ela comuta com $q$, e $q\,q^* = 1$.

**Gire $\hat{\imath}$ de 90° em torno do eixo $z$.**

### 1. O quatérnio

$q = \frac{\sqrt{2}}{2}(1 + k)$

### 2. Pela esquerda

$q\,i = \frac{\sqrt{2}}{2}(i + j)$

### 3. Pela direita

$\frac{1}{2}(i + j)(1 - k) = \frac{1}{2}(i + j + j - i) = j$

### 4. Confira

$x$ foi para $y$ ✓

```conta
Os passos, termo a termo
q = \cos 45° + \operatorname{sen}45°\,k = \tfrac{\sqrt{2}}{2}(1 + k) | metade de 90° é 45°
(1 + k)\,i = i + ki = i + j | na roda, $ki = j$
(i + j)(1 - k) = i - ik + j - jk | distribua, sem trocar a ordem
= i + j + j - i = 2j | $ik = -j$ e $jk = i$
\tfrac{\sqrt{2}}{2} \cdot \tfrac{\sqrt{2}}{2} \cdot 2j = j | os dois fatores dão $\frac{1}{2}$
```

> [!nao] Metade do ângulo
>
> O $q$ entra **duas** vezes, uma de cada lado, e cada vez faz meio giro. Usar $\theta$ inteiro dá o dobro da rotação.

## Juntar giros

Primeiro $p$, depois $q$: o produto $qp$. São 16 multiplicações, contra 27 das matrizes. E depois de um milhão de giros, o erro do computador deforma a matriz. No quatérnio, basta dividir pelo tamanho e ele volta a ser um giro perfeito.

```conta
Dois giros de 90° em torno de $z$
q(p\,\vec{v}\,p^*)q^* = (qp)\,\vec{v}\,(qp)^* | o primeiro giro fica por dentro
\tfrac{\sqrt{2}}{2}(1 + k) \cdot \tfrac{\sqrt{2}}{2}(1 + k) | os dois são iguais
= \tfrac{1}{2}(1 + 2k + k^2) | abra o quadrado
= \tfrac{1}{2}(1 + 2k - 1) = k | $k^2 = -1$
\cos\tfrac{\theta}{2} = 0 \;\Rightarrow\; \theta = 180° | $90° + 90°$: certo
```

## Ir de uma pose a outra

Animar é passar de $q_0$ a $q_1$ sem trancos. A receita se chama **slerp**:

$$
q(t) = \frac{\operatorname{sen}((1 - t)\Omega)}{\operatorname{sen}\Omega}\,q_0 + \frac{\operatorname{sen}(t\,\Omega)}{\operatorname{sen}\Omega}\,q_1
$$

com $\cos\Omega = q_0 \cdot q_1$. Gira em torno de **um** eixo, com velocidade constante. Misturar matrizes pela média faria o personagem murchar no meio do caminho.

```conta
No meio do caminho entre “parado” e 90° em $z$
q_0 = 1 \qquad q_1 \approx 0,707 + 0,707k | sem giro, e giro de 90°
\cos\Omega = 0,707 \;\Rightarrow\; \Omega = 45° | o escalar das quatro casas
\frac{\operatorname{sen}22,5°}{\operatorname{sen}45°} \approx 0,541 | em $t = 0,5$ os dois pesos são iguais
0,541(1 + 0,707) + 0,541 \cdot 0,707k | misture
\approx 0,924 + 0,383k | é $\cos 22,5° + \operatorname{sen}22,5°\,k$: o giro de **45°**
```

> [!nao] q e −q
>
> São o **mesmo** giro. Antes do slerp, se $q_0 \cdot q_1 < 0$, troque o sinal de um. Sem isso, a câmera dá a volta pelo lado comprido: um clássico dos defeitos de jogo.

> [!sim] A ponte de Dublin
>
> Hamilton procurou por dez anos números de **três** partes que girassem o espaço. Os filhos perguntavam no café da manhã: “já sabe multiplicar trincas?”. Em 16 de outubro de 1843, passeando com a mulher, percebeu que precisava de **quatro**, e riscou a fórmula com um canivete na pedra da ponte. Hoje ela gira celulares, drones e naves.

## Treine

**1.** Que giro é $q = k$?

> [!resposta] Ver a resposta
>
> A parte sem letra é zero: $\cos\frac{\theta}{2} = 0$.
>
> $\frac{\theta}{2} = 90°$, então $\theta = 180°$.
>
> **180°** em torno de $z$.

**2.** $q$ do giro de 60° em torno do eixo $x$.

> [!resposta] Ver a resposta
>
> Metade de 60° é 30°.
>
> $q = \cos 30° + \operatorname{sen}30°\,i$.
>
> $q = \frac{\sqrt{3}}{2} + \frac{1}{2}i$.

**3.** $j \cdot i$?

> [!resposta] Ver a resposta
>
> Na roda, $i \to j$ dá $k$.
>
> De $j$ para $i$ é contra a roda: $-k$.
