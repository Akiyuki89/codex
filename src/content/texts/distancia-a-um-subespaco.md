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

---

O tamanho ao quadrado da sombra em $\vec{u}$ é $\frac{\langle \vec{b}, \vec{u} \rangle^2}{\langle \vec{u}, \vec{u} \rangle}$. Nem foi preciso achar $\vec{p}$.

```conta
De onde vem esse tamanho
\vec{p} = t\,\vec{u} \quad t = \frac{\langle \vec{b}, \vec{u} \rangle}{\langle \vec{u}, \vec{u} \rangle} | a sombra em um vetor
\lVert \vec{p} \rVert^2 = t^2\langle \vec{u}, \vec{u} \rangle | tamanho ao quadrado de um múltiplo
= \frac{\langle \vec{b}, \vec{u} \rangle^2}{\langle \vec{u}, \vec{u} \rangle^2}\langle \vec{u}, \vec{u} \rangle | troque o $t$
= \frac{\langle \vec{b}, \vec{u} \rangle^2}{\langle \vec{u}, \vec{u} \rangle} | corte um fator de baixo
```

```conta
Os números do exemplo
1 + 2 + 3 + 4 = 10 \quad 1 + 1 + 1 + 1 = 4 | $\vec{b}$ com $\vec{u}_1$, e $\vec{u}_1$ com ele mesmo
1 - 2 + 3 - 4 = -2 \quad 1 + 1 + 1 + 1 = 4 | o mesmo com $\vec{u}_2$
1 + 4 + 9 + 16 = 30 | $\vec{b}$ ao quadrado
\vec{p} = \frac{10}{4}\vec{u}_1 - \frac{2}{4}\vec{u}_2 = (2, 3, 2, 3) | para conferir, a própria projeção
\vec{b} - \vec{p} = (-1, -1, 1, 1) | o erro
\sqrt{1 + 1 + 1 + 1} = 2 | o mesmo $d = 2$
```

## Pelo complemento

Se $U$ é grande e o [complemento](/conceitos/complemento-ortogonal) é pequeno, vá por ele: a distância a $U$ é o **tamanho da projeção em $U^\perp$**.

Um hiperplano $\vec{n} \cdot \vec{x} = 0$ tem complemento de dimensão 1, a reta de $\vec{n}$. Então

$$
d = \frac{|\vec{n} \cdot \vec{b}|}{\lVert \vec{n} \rVert}
$$

```conta
De onde vem, e um exemplo
d^2 = \frac{(\vec{n} \cdot \vec{b})^2}{\vec{n} \cdot \vec{n}} | o tamanho ao quadrado da sombra em $\vec{n}$
d = \frac{|\vec{n} \cdot \vec{b}|}{\lVert \vec{n} \rVert} | raiz dos dois lados
\vec{n} = (1, 2, 2, 4) \quad \vec{b} = (3, 1, 0, 5) | o hiperplano $x + 2y + 2z + 4w = 0$ em $\mathbb{R}^4$
\vec{n} \cdot \vec{b} = 3 + 2 + 0 + 20 = 25 | em cima
\sqrt{1 + 4 + 4 + 16} = 5 | embaixo
d = \frac{25}{5} = 5 | a distância
```

Eis a [distância de ponto a plano](/conceitos/distancia-de-ponto-a-plano), agora em qualquer dimensão.

## Quando não passa pela origem

Uma reta ou plano deslocado não é subespaço. Escolha um ponto $\vec{a}$ dele e **subtraia de tudo**: $\vec{b} - \vec{a}$ contra as direções.

**Distância de $(4, 1, 2)$ à reta $(1, 1, 0) + t(1, 0, 0)$:**

```conta
Primeiro subtraia, depois projete
(4, 1, 2) - (1, 1, 0) = (3, 0, 2) | $\vec{b} - \vec{a}$: agora a reta passa pela origem
3^2 + 0^2 + 2^2 = 13 | o tamanho ao quadrado
\frac{(3, 0, 2) \cdot (1, 0, 0)}{1} = 3 | a sombra na direção da reta
13 - 3^2 = 4 | Pitágoras
d = \sqrt{4} = 2 | a distância
```

> [!nao] Esquecer de subtrair
>
> Usar $(4, 1, 2)$ direto mede a distância à reta paralela que passa pela **origem**. É outra reta.

## Com volumes

Volume de uma caixa é base vezes altura. A altura é a distância que se quer:

$$
d^2 = \frac{\det G(\vec{u}_1, \dots, \vec{u}_k, \vec{b})}{\det G(\vec{u}_1, \dots, \vec{u}_k)}
$$

com [matrizes de Gram](/conceitos/matriz-de-gram). Não exige base ortogonal nem projeção. **Confira no exemplo:** embaixo, $4 \cdot 4 = 16$. Em cima, $\det = 64$. $d^2 = 4$ ✓.

```conta
O determinante de cima
\begin{vmatrix} 4 & 0 & 10 \\ 0 & 4 & -2 \\ 10 & -2 & 30 \end{vmatrix} | os encontros de $\vec{u}_1$, $\vec{u}_2$ e $\vec{b}$, dois a dois
4 \cdot (4 \cdot 30 - (-2) \cdot (-2)) = 4 \cdot 116 = 464 | o 4 do canto vezes o menor dele
0 | o segundo da linha 1 é zero
10 \cdot (0 \cdot (-2) - 4 \cdot 10) = -400 | o 10 vezes o menor dele
464 + 0 - 400 = 64 | some
d^2 = \frac{64}{16} = 4 \;\Rightarrow\; d = 2 | o mesmo de antes
```

## Entre dois objetos

Distância entre duas retas, uma reta e um plano, dois planos em $\mathbb{R}^5$: pegue um ponto de cada, faça a diferença, e meça a distância dela ao subespaço gerado por **todas** as direções juntas. As [retas reversas](/conceitos/distancia-entre-retas-reversas) são o caso mais famoso.

> [!sim] Distância como nota de estranheza
>
> Descreva o normal de uma máquina por um subespaço: “a temperatura e a pressão costumam andar juntas assim”. Meça a distância de cada leitura nova a ele. Longe demais? Algo está errado, mesmo que cada número sozinho pareça comum.

## Treine

**1.** Distância de $(3, 4, 12)$ ao plano $xy$.

> [!resposta] Ver a resposta
>
> Sombra no plano: $(3, 4, 0)$. Erro: $(0, 0, 12)$.
>
> A distância é $12$: a altura.

**2.** Distância de $(3, 4, 12)$ ao eixo $z$.

> [!resposta] Ver a resposta
>
> $\lVert \vec{b} \rVert^2 = 9 + 16 + 144 = 169$. Sombra no eixo $z$: $12$, ao quadrado $144$.
>
> $d = \sqrt{169 - 144} = \sqrt{25} = 5$.

**3.** $\lVert \vec{b} \rVert = 10$ e $\lVert \vec{p} \rVert = 10$. O que concluir?

> [!resposta] Ver a resposta
>
> $d = \sqrt{10^2 - 10^2} = 0$.
>
> Distância zero: $\vec{b}$ **está** em $U$.
