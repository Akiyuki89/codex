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

> [!nao] Não comuta, e ainda bem
>
> $ij = k$ e $ji = -k$. Giros no espaço também não comutam. Um número que comutasse não serviria para descrevê-los.

## Girar

Eixo **unitário** $\hat{n}$, ângulo $\theta$:

$$
q = \cos\frac{\theta}{2} + \operatorname{sen}\frac{\theta}{2}\,\hat{n} \qquad \vec{v}\,' = q\,\vec{v}\,q^*
$$

$q^*$ troca o sinal de $x, y, z$.

**Gire $\hat{\imath}$ de 90° em torno do eixo $z$.**

### 1. O quatérnio

$q = \frac{\sqrt{2}}{2}(1 + k)$

### 2. Pela esquerda

$q\,i = \frac{\sqrt{2}}{2}(i + j)$

### 3. Pela direita

$\frac{1}{2}(i + j)(1 - k) = \frac{1}{2}(i + j + j - i) = j$

### 4. Confira

$x$ foi para $y$ ✓

> [!nao] Metade do ângulo
>
> O $q$ entra **duas** vezes, uma de cada lado, e cada vez faz meio giro. Usar $\theta$ inteiro dá o dobro da rotação.

## Juntar giros

Primeiro $p$, depois $q$: o produto $qp$. São 16 multiplicações, contra 27 das matrizes. E depois de um milhão de giros, o erro do computador deforma a matriz. No quatérnio, basta dividir pelo tamanho e ele volta a ser um giro perfeito.

## Ir de uma pose a outra

Animar é passar de $q_0$ a $q_1$ sem trancos. A receita se chama **slerp**:

$$
q(t) = \frac{\operatorname{sen}((1 - t)\Omega)}{\operatorname{sen}\Omega}\,q_0 + \frac{\operatorname{sen}(t\,\Omega)}{\operatorname{sen}\Omega}\,q_1
$$

com $\cos\Omega = q_0 \cdot q_1$. Gira em torno de **um** eixo, com velocidade constante. Misturar matrizes pela média faria o personagem murchar no meio do caminho.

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
> $\cos\frac{\theta}{2} = 0$: **180°** em torno de $z$.

**2.** $q$ do giro de 60° em torno do eixo $x$.

> [!resposta] Ver a resposta
>
> $\frac{\sqrt{3}}{2} + \frac{1}{2}i$.

**3.** $j \cdot i$?

> [!resposta] Ver a resposta
>
> $-k$.
