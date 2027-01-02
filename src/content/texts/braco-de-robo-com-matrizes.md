> [!definicao]
>
> Cada parte do braço é uma transformação em [coordenadas homogêneas](/conceitos/coordenadas-homogeneas): gire na junta, ande pelo osso. A posição da mão é o **produto** delas:

$$
T = R(\theta_1)\,D(\ell_1)\,R(\theta_2)\,D(\ell_2)
$$

> [!analogia] Dar instruções de olhos fechados
>
> “Vire 40 graus, ande 3 passos, vire mais 50, ande 2.” Cada ordem é dada a partir de **onde você está e para onde olha agora**. Quem quer saber onde você parou precisa compor tudo, na ordem. O braço do robô recebe as ordens assim.

```figura
titulo: Mexa nas duas juntas
plano: -5.4 5.4 -3 5.4
altura: igual
controle: a 0 180 40 5
controle: b -150 150 50 5
leitura: mão em ({3*cos(a*pi/180)+2*cos((a+b)*pi/180)}, {3*sen(a*pi/180)+2*sen((a+b)*pi/180)})
circulo neutro: 0 0 5
circulo neutro: 0 0 1
segmento verde: 0 0 3*cos(a*pi/180) 3*sen(a*pi/180)
segmento lilas: 3*cos(a*pi/180) 3*sen(a*pi/180) 3*cos(a*pi/180)+2*cos((a+b)*pi/180) 3*sen(a*pi/180)+2*sen((a+b)*pi/180)
ponto neutro: 0 0
ponto neutro: 3*cos(a*pi/180) 3*sen(a*pi/180)
ponto ambar: 3*cos(a*pi/180)+2*cos((a+b)*pi/180) 3*sen(a*pi/180)+2*sen((a+b)*pi/180)
```

Ossos de 3 e 2. A mão alcança tudo entre os círculos de raio 1 e 5.

## Direta: dos ângulos à mão

**$\theta_1 = 90°$, $\theta_2 = -90°$, ossos 3 e 2.**

### 1. Primeiro osso

aponta para 90°: vai a $(0, 3)$

### 2. Segundo

aponta para $90° - 90° = 0°$: soma $(2, 0)$

### 3. A mão

$(2, 3)$

Em fórmula:

$$
x = \ell_1\cos\theta_1 + \ell_2\cos(\theta_1 + \theta_2) \qquad y = \ell_1\operatorname{sen}\theta_1 + \ell_2\operatorname{sen}(\theta_1 + \theta_2)
$$

```conta
De onde vem a fórmula
R(\theta)D(\ell) = \begin{pmatrix} \cos\theta & -\operatorname{sen}\theta & \ell\cos\theta \\ \operatorname{sen}\theta & \cos\theta & \ell\operatorname{sen}\theta \\ 0 & 0 & 1 \end{pmatrix} | gire e ande $\ell$ para a frente; a última coluna é a posição
x = \cos\theta_1 \cdot \ell_2\cos\theta_2 - \operatorname{sen}\theta_1 \cdot \ell_2\operatorname{sen}\theta_2 + \ell_1\cos\theta_1 | linha 1 da primeira com a última coluna da segunda
\cos\theta_1\cos\theta_2 - \operatorname{sen}\theta_1\operatorname{sen}\theta_2 = \cos(\theta_1 + \theta_2) | o cosseno da soma
x = \ell_1\cos\theta_1 + \ell_2\cos(\theta_1 + \theta_2) | junte; para $y$, é o seno da soma
```

```conta
O exemplo, pelas matrizes
\begin{pmatrix} 0 & -1 & 0 \\ 1 & 0 & 3 \\ 0 & 0 & 1 \end{pmatrix} | giro de $90°$ e osso de 3
\begin{pmatrix} 0 & 1 & 0 \\ -1 & 0 & -2 \\ 0 & 0 & 1 \end{pmatrix} | giro de $-90°$ e osso de 2
x = 0 \cdot 0 + (-1)(-2) + 0 \cdot 1 = 2 | linha 1 com a última coluna $(0, -2, 1)$
y = 1 \cdot 0 + 0 \cdot (-2) + 3 \cdot 1 = 3 | linha 2 com a mesma coluna
(2, 3) | o mesmo ponto do passo a passo
```

> [!nao] Os ângulos se acumulam
>
> O segundo ângulo é medido a partir do **primeiro osso**, e não do chão. Esquecer de somar é o erro clássico.

Em um braço de 6 juntas no espaço, ninguém escreve a fórmula: multiplicam-se seis matrizes $4 \times 4$.

## Inversa: da mão aos ângulos

**A mão deve ir a $(3, 2)$.** A distância à base é $r = \sqrt{13}$. Pela [lei dos cossenos](/conceitos/lei-dos-cossenos):

$$
\cos\theta_2 = \frac{r^2 - \ell_1^2 - \ell_2^2}{2\ell_1\ell_2} = \frac{13 - 9 - 4}{12} = 0
$$

```conta
De onde vem esse cosseno
r^2 = x^2 + y^2 | distância da base à mão, ao quadrado
= \ell_1^2 + \ell_2^2 + 2\ell_1\ell_2\cos\theta_2 | quadrado de cada osso, mais duas vezes o produto escalar dos dois
r^2 - \ell_1^2 - \ell_2^2 = 2\ell_1\ell_2\cos\theta_2 | o ângulo entre os ossos é $\theta_2$; passe os quadrados
\cos\theta_2 = \frac{r^2 - \ell_1^2 - \ell_2^2}{2\ell_1\ell_2} | divida
```

Então $\theta_2 = \pm 90°$: **duas** respostas, cotovelo para cima ou para baixo. Com $\theta_2 = 90°$, sai $\theta_1 = 0°$: a mão está em $(3, 0) + (0, 2)$ ✓.

```conta
A outra resposta, com $\theta_2 = -90°$
\cos(\theta_1 - 90°) = \operatorname{sen}\theta_1, \quad \operatorname{sen}(\theta_1 - 90°) = -\cos\theta_1 | girar $-90°$ troca seno e cosseno
3\cos\theta_1 + 2\operatorname{sen}\theta_1 = 3 | o $x$ da mão
3\operatorname{sen}\theta_1 - 2\cos\theta_1 = 2 | o $y$ da mão
\cos\theta_1 = \frac{9 - 4}{13} = \frac{5}{13}, \quad \operatorname{sen}\theta_1 = \frac{6 + 6}{13} = \frac{12}{13} | sistema de duas equações, com determinante $9 + 4 = 13$
\theta_1 \approx 67,4° | o ângulo desse seno e desse cosseno
```

A inversa pode ter duas soluções, infinitas, ou **nenhuma**, se o ponto está longe demais.

## Velocidades: a jacobiana

Quanto a mão anda se cada junta girar um pouquinho? $\dot{\vec{p}} = J\dot{\vec{\theta}}$, com $J$ a [jacobiana](/conceitos/jacobiano). E

$$
\det J = \ell_1\ell_2\operatorname{sen}\theta_2
$$

```conta
De onde vem o determinante
J = \begin{pmatrix} -\ell_1s_1 - \ell_2s_{12} & -\ell_2s_{12} \\ \ell_1c_1 + \ell_2c_{12} & \ell_2c_{12} \end{pmatrix} | derive $x$ e $y$ em cada ângulo; $s_{12}$ é $\operatorname{sen}(\theta_1 + \theta_2)$, e $c_{12}$ o cosseno
(-\ell_1s_1 - \ell_2s_{12})\,\ell_2c_{12} | produto da diagonal
+\,\ell_2s_{12}\,(\ell_1c_1 + \ell_2c_{12}) | menos o produto da outra, que já era negativa
= \ell_1\ell_2(s_{12}c_1 - c_{12}s_1) | os termos com $\ell_2^2$ cancelam
= \ell_1\ell_2\operatorname{sen}(\theta_1 + \theta_2 - \theta_1) | o seno da diferença
= \ell_1\ell_2\operatorname{sen}\theta_2 | o $\theta_1$ cancela: só o **cotovelo** importa
```

Com ossos 3 e 2 e cotovelo a $90°$, $\det J = 6$, o maior possível. A $0°$, é $6 \cdot 0 = 0$.

Com $\theta_2 = 0$, o braço está **esticado** e o determinante zera. É uma **singularidade**: nenhum giro faz a mão avançar mais naquele rumo. Perto dela, para andar um milímetro a junta precisaria girar rapidíssimo. Estique o seu braço todo e tente empurrar algo mais longe: é isso.

> [!sim] Resolver a inversa sem fórmula
>
> Olhe o erro entre a mão e o alvo, e ande $\Delta\vec{\theta} = J^+\,\vec{e}$, com a [pseudoinversa](/conceitos/pseudoinversa). Repita umas vezes. É o [método de Newton](/conceitos/metodo-de-newton) para robôs. Se há juntas de sobra, ela escolhe o movimento **mais curto**. Perto de singularidade, some um $\lambda$, como na [regularização](/conceitos/regularizacao-de-minimos-quadrados), para a junta não disparar.

## Forças, com a transposta

$$
\vec{\tau} = J^T\vec{F}
$$

```conta
Por que aparece a transposta
\vec{\tau} \cdot \dot{\vec{\theta}} = \vec{F} \cdot \dot{\vec{p}} | a potência dos motores é a potência que sai na mão
= \vec{F}^{\,T}J\,\dot{\vec{\theta}} | troque $\dot{\vec{p}}$ por $J\dot{\vec{\theta}}$
= (J^T\vec{F}) \cdot \dot{\vec{\theta}} | passe $J$ para o outro lado do produto escalar: ela vira
\vec{\tau} = J^T\vec{F} | vale para qualquer movimento, então os vetores são iguais
```

**Braço esticado para a direita, ossos 3 e 2:** $J = \begin{pmatrix} 0 & 0 \\ 5 & 2 \end{pmatrix}$. Uma força de 10 para **fora**, $(10, 0)$, dá $\vec{\tau} = (0, 0)$: nenhum esforço. Uma força de 10 para **cima**, $(0, 10)$, dá $\vec{\tau} = (50, 20)$.

O esforço em cada motor para que a mão empurre com força $\vec{F}$. A mesma matriz, virada. Com o braço esticado, você sustenta um peso puxando para fora quase sem esforço das juntas: os ossos aguentam.

## Além dos robôs

Personagens de jogos têm “esqueletos” com a mesma conta: o pé precisa pousar no degrau, e a perna se ajeita sozinha. O guindaste, a escavadeira e a prótese de mão, também.

## Treine

**1.** Ossos 3 e 2, $\theta_1 = 0°$, $\theta_2 = 0°$. Onde está a mão?

> [!resposta] Ver a resposta
>
> $x = 3\cos 0° + 2\cos 0° = 3 + 2 = 5$ e $y = 3 \cdot 0 + 2 \cdot 0 = 0$.
>
> **$(5, 0)$**: esticado, em singularidade.

**2.** Ossos 4 e 4. A mão alcança $(9, 0)$?

> [!resposta] Ver a resposta
>
> O alcance máximo é com o braço esticado: $4 + 4 = 8$.
>
> $9 > 8$: **não** alcança. Pela fórmula, $\cos\theta_2 = \frac{81 - 32}{32} \approx 1,53$, e cosseno não passa de 1.

**3.** Ossos 3 e 2, $\theta_1 = 90°$, $\theta_2 = 90°$.

> [!resposta] Ver a resposta
>
> Primeiro osso a $90°$: $(0, 3)$.
>
> Segundo a $90° + 90° = 180°$: $(-2, 0)$.
>
> Soma: **$(-2, 3)$**.
