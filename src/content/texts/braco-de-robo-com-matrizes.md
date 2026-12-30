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

> [!nao] Os ângulos se acumulam
>
> O segundo ângulo é medido a partir do **primeiro osso**, e não do chão. Esquecer de somar é o erro clássico.

Em um braço de 6 juntas no espaço, ninguém escreve a fórmula: multiplicam-se seis matrizes $4 \times 4$.

## Inversa: da mão aos ângulos

**A mão deve ir a $(3, 2)$.** A distância à base é $r = \sqrt{13}$. Pela [lei dos cossenos](/conceitos/lei-dos-cossenos):

$$
\cos\theta_2 = \frac{r^2 - \ell_1^2 - \ell_2^2}{2\ell_1\ell_2} = \frac{13 - 9 - 4}{12} = 0
$$

Então $\theta_2 = \pm 90°$: **duas** respostas, cotovelo para cima ou para baixo. Com $\theta_2 = 90°$, sai $\theta_1 = 0°$: a mão está em $(3, 0) + (0, 2)$ ✓.

A inversa pode ter duas soluções, infinitas, ou **nenhuma**, se o ponto está longe demais.

## Velocidades: a jacobiana

Quanto a mão anda se cada junta girar um pouquinho? $\dot{\vec{p}} = J\dot{\vec{\theta}}$, com $J$ a [jacobiana](/conceitos/jacobiano). E

$$
\det J = \ell_1\ell_2\operatorname{sen}\theta_2
$$

Com $\theta_2 = 0$, o braço está **esticado** e o determinante zera. É uma **singularidade**: nenhum giro faz a mão avançar mais naquele rumo. Perto dela, para andar um milímetro a junta precisaria girar rapidíssimo. Estique o seu braço todo e tente empurrar algo mais longe: é isso.

> [!sim] Resolver a inversa sem fórmula
>
> Olhe o erro entre a mão e o alvo, e ande $\Delta\vec{\theta} = J^+\,\vec{e}$, com a [pseudoinversa](/conceitos/pseudoinversa). Repita umas vezes. É o [método de Newton](/conceitos/metodo-de-newton) para robôs. Se há juntas de sobra, ela escolhe o movimento **mais curto**. Perto de singularidade, some um $\lambda$, como na [regularização](/conceitos/regularizacao-de-minimos-quadrados), para a junta não disparar.

## Forças, com a transposta

$$
\vec{\tau} = J^T\vec{F}
$$

O esforço em cada motor para que a mão empurre com força $\vec{F}$. A mesma matriz, virada. Com o braço esticado, você sustenta um peso puxando para fora quase sem esforço das juntas: os ossos aguentam.

## Além dos robôs

Personagens de jogos têm “esqueletos” com a mesma conta: o pé precisa pousar no degrau, e a perna se ajeita sozinha. O guindaste, a escavadeira e a prótese de mão, também.

## Treine

**1.** Ossos 3 e 2, $\theta_1 = 0°$, $\theta_2 = 0°$. Onde está a mão?

> [!resposta] Ver a resposta
>
> $(5, 0)$: esticado, em singularidade.

**2.** Ossos 4 e 4. A mão alcança $(9, 0)$?

> [!resposta] Ver a resposta
>
> **Não**: o máximo é 8.

**3.** Ossos 3 e 2, $\theta_1 = 90°$, $\theta_2 = 90°$.

> [!resposta] Ver a resposta
>
> $(0, 3) + (-2, 0) = (-2, 3)$.
