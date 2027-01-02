> [!definicao]
>
> Um **vetor unitário** tem módulo **1**. Para achar o unitário de $\vec{v}$, divida-o pelo próprio tamanho:

$$
\hat{v} = \frac{\vec{v}}{\lVert \vec{v} \rVert}
$$

O chapéu avisa que o tamanho é 1. Também se diz **versor**, e o ato se chama **normalizar**.

> [!analogia] A placa de trânsito
>
> A placa “Praia →” aponta o rumo. Ela tem um tamanho qualquer, de lata, que não significa nada: a praia não fica a um metro. Todas as placas têm o mesmo tamanho, e só a **direção** informa. Normalizar é transformar uma seta em placa.

```figura
titulo: Encolher ou esticar até medir 1
plano: -2.2 4.4 -1.7 3.6
altura: igual
controle: g 0 180 37 1
controle: m 0.3 4 3 0.1
leitura: módulo {m} → unitário ({cos(g*pi/180)}; {sen(g*pi/180)})
circulo neutro: 0 0 1
seta neutro: 0 0 m*cos(g*pi/180) m*sen(g*pi/180)
seta verde: 0 0 cos(g*pi/180) sen(g*pi/180)
```

O círculo cinza tem raio 1. Mude o tamanho da seta: a verde não se mexe. Mude o ângulo: ela passeia pelo círculo.

## Passo a passo

**Normalize $\vec{v} = (6, -8)$.**

### 1. O tamanho

$\sqrt{36 + 64} = 10$

### 2. Divida x

$6 \div 10 = 0,6$

### 3. Divida y

$-8 \div 10 = -0,8$

### 4. Confira

$0,36 + 0,64 = 1$

$\hat{v} = (0,6;\; -0,8)$.

## Por que dividir pelo tamanho dá sempre 1

```conta
O tamanho depois da divisão
\hat{v} = \frac{1}{\lVert \vec{v} \rVert}\,\vec{v} | dividir é multiplicar pelo inverso
\lVert \hat{v} \rVert = \frac{1}{\lVert \vec{v} \rVert} \cdot \lVert \vec{v} \rVert | multiplicar por um número multiplica o tamanho por ele; $\frac{1}{\lVert \vec{v} \rVert}$ é positivo
\lVert \hat{v} \rVert = 1 | um número vezes o seu inverso dá 1
```

Com $(6, -8)$: o tamanho 10 foi multiplicado por $\frac{1}{10}$, e $10 \cdot \frac{1}{10} = 1$. O rumo não mudou, porque o número é positivo.

> [!nao] $(1, 1)$ não é unitário
>
> Ele mede $\sqrt{2} \approx 1,41$. O unitário dessa direção é $\left(\frac{1}{\sqrt{2}}, \frac{1}{\sqrt{2}}\right) \approx (0,71;\; 0,71)$. Unitário fala do **tamanho da seta**, e não dos números dela.

```conta
Normalizar $(1, 1)$
\sqrt{1^2 + 1^2} = \sqrt{2} \approx 1,41 | o tamanho da seta
\hat{v} = \left(\frac{1}{\sqrt{2}},\; \frac{1}{\sqrt{2}}\right) | divida as duas componentes por ele
\left(\frac{1}{\sqrt{2}}\right)^2 + \left(\frac{1}{\sqrt{2}}\right)^2 = \frac{1}{2} + \frac{1}{2} = 1 | confira: agora mede 1
```

## Construir uma seta com o tamanho que quiser

O unitário é o molde. Multiplique pelo tamanho desejado:

$$
\text{vetor} = \text{tamanho} \times \text{rumo}
$$

```conta
Um vetor de tamanho 15 no rumo de $(3, 4)$
\sqrt{3^2 + 4^2} = 5 | quanto mede a seta dada
\hat{v} = \left(\frac{3}{5},\; \frac{4}{5}\right) = (0,6;\; 0,8) | divida por 5: agora mede 1
15 \cdot (0,6;\; 0,8) = (9, 12) | estique até o tamanho pedido
\sqrt{81 + 144} = \sqrt{225} = 15 | confira o tamanho
```

Um personagem de jogo que persegue você faz isso a cada quadro: calcula a seta até você, normaliza, e multiplica pela velocidade **dele**. Sem normalizar, ele correria mais quanto mais longe estivesse.

> [!atencao] O bug da diagonal
>
> Em jogos antigos, apertar “direita” e “cima” juntos somava $(1, 0) + (0, 1) = (1, 1)$, que mede 1,41. O personagem andava **41% mais rápido** na diagonal. Normalizar conserta.

## O unitário é o ângulo disfarçado

Os vetores unitários têm a ponta no círculo de raio 1, o [ciclo trigonométrico](/conceitos/ciclo-trigonometrico). Então

$$
\hat{v} = (\cos\theta,\; \operatorname{sen}\theta)
$$

```conta
De onde vêm o cosseno e o seno
\vec{v} = (\lVert \vec{v} \rVert\cos\theta,\; \lVert \vec{v} \rVert\operatorname{sen}\theta) | as componentes a partir do tamanho e do ângulo
\hat{v} = \frac{\vec{v}}{\lVert \vec{v} \rVert} | divida tudo pelo tamanho
\hat{v} = (\cos\theta,\; \operatorname{sen}\theta) | o tamanho cancela nas duas componentes
```

Normalizar $(6, -8)$ e achar $(0,6;\; -0,8)$ é descobrir, de graça, que $\cos\theta = 0,6$ e $\operatorname{sen}\theta = -0,8$.

## Sempre dois

Em cada reta há **dois** unitários: um para cada sentido. Se o problema diz “um vetor unitário paralelo a $(3, 4)$”, tanto $(0,6;\; 0,8)$ quanto $(-0,6;\; -0,8)$ servem.

E quem é o unitário **perpendicular**? Troque os números de lugar e o sinal de um: $(-0,8;\; 0,6)$. O tamanho não muda.

```conta
Conferir o perpendicular
(-0,8)^2 + 0,6^2 = 0,64 + 0,36 = 1 | o tamanho continua 1
0,6 \cdot (-0,8) + 0,8 \cdot 0,6 | multiplique $x$ com $x$ e $y$ com $y$: é o produto escalar
= -0,48 + 0,48 = 0 | zero quer dizer ângulo reto
```

> [!nao] O vetor nulo não tem unitário
>
> Dividir por zero não dá. E faz sentido: quem está parado não tem rumo. Em programas, teste isso antes de normalizar.

## Treine

**1.** Normalize $(0, -7)$.

> [!resposta] Ver a resposta
>
> O tamanho é $\sqrt{0^2 + (-7)^2} = \sqrt{49} = 7$.
>
> Divida por 7: $\left(\frac{0}{7},\; \frac{-7}{7}\right)$.
>
> **$(0, -1)$**.

**2.** $\left(\frac{5}{13}, \frac{12}{13}\right)$ é unitário?

> [!resposta] Ver a resposta
>
> Some os quadrados:
>
> $$
> \frac{25}{169} + \frac{144}{169} = \frac{169}{169} = 1
> $$
>
> O tamanho é $\sqrt{1} = 1$: **sim**, é unitário.

**3.** Um vetor de tamanho 20 no rumo **oposto** a $(4, 3)$.

> [!resposta] Ver a resposta
>
> O tamanho de $(4, 3)$ é $\sqrt{16 + 9} = 5$, e o unitário é $(0,8;\; 0,6)$.
>
> O rumo oposto troca os sinais: $(-0,8;\; -0,6)$.
>
> $20 \cdot (-0,8;\; -0,6)$ = **$(-16, -12)$**.
