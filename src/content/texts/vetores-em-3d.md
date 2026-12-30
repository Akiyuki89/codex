> [!definicao]
>
> Um **vetor no espaço** tem três componentes, $\vec{v} = (a, b, c)$. Com os passos unitários dos três eixos:

$$
\vec{v} = a\,\vec{i} + b\,\vec{j} + c\,\vec{k}
$$

> [!analogia] Empurrar uma pipa
>
> O vento leva a pipa para o leste. A linha a segura. E ela sobe. São três movimentos ao mesmo tempo, que não se atrapalham: **leste, norte, alto**. O vetor da pipa guarda os três. Quem olha de cima não vê a subida; quem olha do chão, de lado, não vê o quanto ela se afastou.

```figura
titulo: Uma seta é a soma de três
plano: -3 5.6 -2.8 5
altura: igual
eixos: nenhum
vista: 18 22
passo: O vetor (3, 4, 3).
eixos3 neutro: 4.4 4.8 4.4
seta3 ambar: 0 0 0 3 4 3
passo: Três pedaços: 3 para a frente…
eixos3 neutro: 4.4 4.8 4.4
seta3 verde: 0 0 0 3 0 0
seta3 ambar: 0 0 0 3 4 3
passo: …4 para a direita…
eixos3 neutro: 4.4 4.8 4.4
seta3 verde: 0 0 0 3 0 0
seta3 verde: 3 0 0 3 4 0
seta3 ambar: 0 0 0 3 4 3
passo: …e 3 para cima.
eixos3 neutro: 4.4 4.8 4.4
seta3 verde: 0 0 0 3 0 0
seta3 verde: 3 0 0 3 4 0
seta3 lilas: 3 4 0 3 4 3
seta3 ambar: 0 0 0 3 4 3
```

## Tudo o que continua igual

Com $\vec{u} = (1, 2, 2)$ e $\vec{v} = (4, 0, -3)$:

| Operação | Resultado |
| --- | --- |
| $\vec{u} + \vec{v}$ | $(5, 2, -1)$ |
| $3\vec{u}$ | $(3, 6, 6)$ |
| $\lVert \vec{u} \rVert$ | $\sqrt{1 + 4 + 4} = 3$ |
| $\lVert \vec{v} \rVert$ | $\sqrt{16 + 0 + 9} = 5$ |
| $\vec{u} \cdot \vec{v}$ | $4 + 0 - 6 = -2$ |

De $A$ a $B$ ainda é **chegada menos saída**. O unitário ainda é dividir pelo tamanho: $\hat{u} = \left(\frac{1}{3}, \frac{2}{3}, \frac{2}{3}\right)$.

## O ângulo

$$
\cos\theta = \frac{\vec{u} \cdot \vec{v}}{\lVert \vec{u} \rVert \lVert \vec{v} \rVert} = \frac{-2}{15} \approx -0,13 \quad\Rightarrow\quad \theta \approx 98°
$$

A fórmula é a do [plano](/conceitos/angulo-entre-vetores), e não por sorte: duas setas saindo do mesmo ponto sempre cabem em **uma folha**, mesmo que a folha esteja inclinada no espaço. O ângulo é medido nela.

## Paralelos e perpendiculares

- **Perpendiculares:** produto escalar zero. $(2, -1, 3) \cdot (1, 5, 1) = 2 - 5 + 3 = 0$. Sim.
- **Paralelos:** as três razões iguais. $(2, -4, 6)$ e $(-3, 6, -9)$: todas dão $-1,5$. Sim.

> [!nao] Confira as três razões
>
> $(1, 2, 3)$ e $(2, 4, 7)$ combinam nas duas primeiras e falham na última. No plano, uma igualdade bastava. Aqui são duas.

## O que muda

No plano, dada uma seta, havia **uma** direção perpendicular. No espaço há uma **roda inteira** delas: pense em todos os raios de uma bicicleta, perpendiculares ao eixo.

Por isso “vire a seta 90°” deixou de ter resposta única. Mas dadas **duas** setas, existe uma única direção perpendicular às duas ao mesmo tempo. Quem a encontra é o [produto vetorial](/conceitos/produto-vetorial), a operação que só o espaço tem.

## Três forças em equilíbrio

**Uma caixa é puxada por $(3, 1, 0)$, $(-1, 4, 2)$ e pelo peso $(0, 0, -5)$. Que força a segura parada?**

A soma é $(2, 5, -3)$. É preciso o oposto: $(-2, -5, 3)$. Três contas separadas, uma por eixo, e o problema acabou.

> [!sim] O 3D é menos assustador do que parece
>
> Se você sabe fazer no plano, sabe fazer aqui. Escreva a conta do plano e acrescente a terceira parcela. Depois pergunte só uma coisa: há alguma ideia nova? Quase sempre é o produto vetorial.

## Treine

**1.** Módulo de $(4, 4, 7)$.

> [!resposta] Ver a resposta
>
> $\sqrt{16 + 16 + 49} = 9$.

**2.** $(1, 2, 3) \cdot (3, 0, -1)$.

> [!resposta] Ver a resposta
>
> $3 - 3 = 0$: perpendiculares.

**3.** Ache $k$ para $(k, 3, -6)$ ser paralelo a $(2, -1, 2)$.

> [!resposta] Ver a resposta
>
> A razão é $-3$: $k = -6$.
