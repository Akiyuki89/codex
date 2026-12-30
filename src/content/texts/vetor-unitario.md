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

> [!nao] $(1, 1)$ não é unitário
>
> Ele mede $\sqrt{2} \approx 1,41$. O unitário dessa direção é $\left(\frac{1}{\sqrt{2}}, \frac{1}{\sqrt{2}}\right) \approx (0,71;\; 0,71)$. Unitário fala do **tamanho da seta**, e não dos números dela.

## Construir uma seta com o tamanho que quiser

O unitário é o molde. Multiplique pelo tamanho desejado:

$$
\text{vetor} = \text{tamanho} \times \text{rumo}
$$

**Um vetor de tamanho 15 no rumo de $(3, 4)$:** o unitário é $(0,6;\; 0,8)$, e $15 \cdot (0,6;\; 0,8) = (9, 12)$.

Um personagem de jogo que persegue você faz isso a cada quadro: calcula a seta até você, normaliza, e multiplica pela velocidade **dele**. Sem normalizar, ele correria mais quanto mais longe estivesse.

> [!atencao] O bug da diagonal
>
> Em jogos antigos, apertar “direita” e “cima” juntos somava $(1, 0) + (0, 1) = (1, 1)$, que mede 1,41. O personagem andava **41% mais rápido** na diagonal. Normalizar conserta.

## O unitário é o ângulo disfarçado

Os vetores unitários têm a ponta no círculo de raio 1, o [ciclo trigonométrico](/conceitos/ciclo-trigonometrico). Então

$$
\hat{v} = (\cos\theta,\; \operatorname{sen}\theta)
$$

Normalizar $(6, -8)$ e achar $(0,6;\; -0,8)$ é descobrir, de graça, que $\cos\theta = 0,6$ e $\operatorname{sen}\theta = -0,8$.

## Sempre dois

Em cada reta há **dois** unitários: um para cada sentido. Se o problema diz “um vetor unitário paralelo a $(3, 4)$”, tanto $(0,6;\; 0,8)$ quanto $(-0,6;\; -0,8)$ servem.

E quem é o unitário **perpendicular**? Troque os números de lugar e o sinal de um: $(-0,8;\; 0,6)$. O tamanho não muda.

> [!nao] O vetor nulo não tem unitário
>
> Dividir por zero não dá. E faz sentido: quem está parado não tem rumo. Em programas, teste isso antes de normalizar.

## Treine

**1.** Normalize $(0, -7)$.

> [!resposta] Ver a resposta
>
> $(0, -1)$.

**2.** $\left(\frac{5}{13}, \frac{12}{13}\right)$ é unitário?

> [!resposta] Ver a resposta
>
> $\frac{25 + 144}{169} = 1$. **Sim.**

**3.** Um vetor de tamanho 20 no rumo **oposto** a $(4, 3)$.

> [!resposta] Ver a resposta
>
> $-20 \cdot (0,8;\; 0,6) = (-16, -12)$.
