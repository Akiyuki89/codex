> [!definicao]
>
> A **distância** de $\vec{b}$ a um subespaço $U$ é o tamanho do erro da [projeção](/conceitos/projecao-ortogonal):

$$
d = \lVert \vec{b} - \vec{p} \rVert = \sqrt{\lVert \vec{b} \rVert^2 - \lVert \vec{p} \rVert^2}
$$

> [!analogia] O tamanho do fio de prumo
>
> Você segura um fio com um peso na ponta até ele encostar no chão. O **comprimento** do fio é a distância. Não importa se o chão é uma tábua, um campo ou um salão de dimensão 50: o prumo cai reto e você mede o fio.

```figura
titulo: O triângulo que resolve
plano: -0.8 6 -0.9 4
altura: igual
controle: g 10 80 35 5
leitura: {25} − {25*cos(g*pi/180)^2} = {25*sen(g*pi/180)^2}   distância = {5*sen(g*pi/180)}
segmento neutro: -0.8 0 6 0 | U @ 5.6 0.4
seta lilas: 0 0 5*cos(g*pi/180) 5*sen(g*pi/180) | b
seta verde: 0 0 5*cos(g*pi/180) 0
segmento ambar: 5*cos(g*pi/180) 0 5*cos(g*pi/180) 5*sen(g*pi/180)
```

## Passo a passo

**Distância de $(1, 2, 3, 4)$ ao plano de $\vec{u}_1 = (1, 1, 1, 1)$ e $\vec{u}_2 = (1, -1, 1, -1)$, em $\mathbb{R}^4$.**

### 1. Ortogonais?

$1 - 1 + 1 - 1 = 0$ ✓

### 2. Tamanho de cada sombra, ao quadrado

$\frac{10^2}{4} = 25$ e $\frac{(-2)^2}{4} = 1$

### 3. Pitágoras

$30 - 26 = 4$

### 4. Raiz

$d = 2$

O tamanho ao quadrado da sombra em $\vec{u}$ é $\frac{\langle \vec{b}, \vec{u} \rangle^2}{\langle \vec{u}, \vec{u} \rangle}$. Nem foi preciso achar $\vec{p}$.

## Pelo complemento

Se $U$ é grande e o [complemento](/conceitos/complemento-ortogonal) é pequeno, vá por ele: a distância a $U$ é o **tamanho da projeção em $U^\perp$**.

Um hiperplano $\vec{n} \cdot \vec{x} = 0$ tem complemento de dimensão 1, a reta de $\vec{n}$. Então

$$
d = \frac{|\vec{n} \cdot \vec{b}|}{\lVert \vec{n} \rVert}
$$

Eis a [distância de ponto a plano](/conceitos/distancia-de-ponto-a-plano), agora em qualquer dimensão.

## Quando não passa pela origem

Uma reta ou plano deslocado não é subespaço. Escolha um ponto $\vec{a}$ dele e **subtraia de tudo**: $\vec{b} - \vec{a}$ contra as direções.

**Distância de $(4, 1, 2)$ à reta $(1, 1, 0) + t(1, 0, 0)$:** $\vec{b} - \vec{a} = (3, 0, 2)$. Sombra em $(1, 0, 0)$: 3. $13 - 9 = 4$, então $d = 2$.

> [!nao] Esquecer de subtrair
>
> Usar $(4, 1, 2)$ direto mede a distância à reta paralela que passa pela **origem**. É outra reta.

## Com volumes

Volume de uma caixa é base vezes altura. A altura é a distância que se quer:

$$
d^2 = \frac{\det G(\vec{u}_1, \dots, \vec{u}_k, \vec{b})}{\det G(\vec{u}_1, \dots, \vec{u}_k)}
$$

com [matrizes de Gram](/conceitos/matriz-de-gram). Não exige base ortogonal nem projeção. **Confira no exemplo:** embaixo, $4 \cdot 4 = 16$. Em cima, $\det = 64$. $d^2 = 4$ ✓.

## Entre dois objetos

Distância entre duas retas, uma reta e um plano, dois planos em $\mathbb{R}^5$: pegue um ponto de cada, faça a diferença, e meça a distância dela ao subespaço gerado por **todas** as direções juntas. As [retas reversas](/conceitos/distancia-entre-retas-reversas) são o caso mais famoso.

> [!sim] Distância como nota de estranheza
>
> Descreva o normal de uma máquina por um subespaço: “a temperatura e a pressão costumam andar juntas assim”. Meça a distância de cada leitura nova a ele. Longe demais? Algo está errado, mesmo que cada número sozinho pareça comum.

## Treine

**1.** Distância de $(3, 4, 12)$ ao plano $xy$.

> [!resposta] Ver a resposta
>
> $12$.

**2.** Distância de $(3, 4, 12)$ ao eixo $z$.

> [!resposta] Ver a resposta
>
> $\sqrt{169 - 144} = 5$.

**3.** $\lVert \vec{b} \rVert = 10$ e $\lVert \vec{p} \rVert = 10$. O que concluir?

> [!resposta] Ver a resposta
>
> Distância zero: $\vec{b}$ **está** em $U$.
