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

O módulo é a distância da origem até a ponta da seta, e por isso usa [Pitágoras duas vezes](/conceitos/distancia-no-espaco):

```conta
As contas da tabela, abertas
3\vec{u} = (3 \cdot 1,\; 3 \cdot 2,\; 3 \cdot 2) = (3, 6, 6) | o número multiplica cada componente
\lVert \vec{u} \rVert = \sqrt{1^2 + 2^2 + 2^2} = \sqrt{9} = 3 | três quadrados, uma raiz
\lVert \vec{v} \rVert = \sqrt{4^2 + 0^2 + (-3)^2} = \sqrt{25} = 5 | o quadrado de $-3$ é $+9$
\vec{u} \cdot \vec{v} = 1 \cdot 4 + 2 \cdot 0 + 2 \cdot (-3) | multiplique em pares e some
\vec{u} \cdot \vec{v} = 4 + 0 - 6 = -2 | o resultado é um número
```

De $A$ a $B$ ainda é **chegada menos saída**. O unitário ainda é dividir pelo tamanho: $\hat{u} = \left(\frac{1}{3}, \frac{2}{3}, \frac{2}{3}\right)$. Confira o tamanho dele: $\frac{1}{9} + \frac{4}{9} + \frac{4}{9} = 1$.

## O ângulo

$$
\cos\theta = \frac{\vec{u} \cdot \vec{v}}{\lVert \vec{u} \rVert \lVert \vec{v} \rVert} = \frac{-2}{15} \approx -0,13 \quad\Rightarrow\quad \theta \approx 98°
$$

A fórmula é a do [plano](/conceitos/angulo-entre-vetores), e não por sorte: duas setas saindo do mesmo ponto sempre cabem em **uma folha**, mesmo que a folha esteja inclinada no espaço. O ângulo é medido nela.

Nessa folha, as duas setas e a ligação entre as pontas formam um triângulo. A [lei dos cossenos](/conceitos/lei-dos-cossenos) faz o resto:

```conta
De onde vem o cosseno
\lVert \vec{u} - \vec{v} \rVert^2 = \lVert \vec{u} \rVert^2 + \lVert \vec{v} \rVert^2 - 2\lVert \vec{u} \rVert \lVert \vec{v} \rVert \cos\theta | lei dos cossenos no triângulo
(u_1 - v_1)^2 = u_1^2 - 2u_1v_1 + v_1^2 | o lado esquerdo soma três destes, um por eixo
\lVert \vec{u} - \vec{v} \rVert^2 = \lVert \vec{u} \rVert^2 + \lVert \vec{v} \rVert^2 - 2\,\vec{u} \cdot \vec{v} | os do meio somam o produto escalar
-2\,\vec{u} \cdot \vec{v} = -2\lVert \vec{u} \rVert \lVert \vec{v} \rVert \cos\theta | compare as duas linhas: o resto é igual
\cos\theta = \frac{\vec{u} \cdot \vec{v}}{\lVert \vec{u} \rVert \lVert \vec{v} \rVert} | divida por $-2$ e pelos tamanhos
```

Nos números do exemplo, $\vec{u} - \vec{v} = (-3, 2, 5)$, de tamanho ao quadrado $9 + 4 + 25 = 38$. Do outro lado, $9 + 25 - 2 \cdot (-2) = 38$. Bate.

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

```conta
Somar eixo por eixo
x: \quad 3 - 1 + 0 = 2 | os três primeiros números
y: \quad 1 + 4 + 0 = 5 | os três do meio
z: \quad 0 + 2 - 5 = -3 | os três últimos
(2, 5, -3) + \vec{F} = (0, 0, 0) | parada quer dizer soma zero
\vec{F} = (-2, -5, 3) | o oposto da soma
```

Três contas separadas, uma por eixo, e o problema acabou.

> [!sim] O 3D é menos assustador do que parece
>
> Se você sabe fazer no plano, sabe fazer aqui. Escreva a conta do plano e acrescente a terceira parcela. Depois pergunte só uma coisa: há alguma ideia nova? Quase sempre é o produto vetorial.

## Treine

**1.** Módulo de $(4, 4, 7)$.

> [!resposta] Ver a resposta
>
> $4^2 + 4^2 + 7^2 = 16 + 16 + 49 = 81$.
>
> $\sqrt{81} = 9$.

**2.** $(1, 2, 3) \cdot (3, 0, -1)$.

> [!resposta] Ver a resposta
>
> $1 \cdot 3 + 2 \cdot 0 + 3 \cdot (-1) = 3 + 0 - 3 = 0$.
>
> Produto zero: são **perpendiculares**.

**3.** Ache $k$ para $(k, 3, -6)$ ser paralelo a $(2, -1, 2)$.

> [!resposta] Ver a resposta
>
> As razões conhecidas: $\frac{3}{-1} = -3$ e $\frac{-6}{2} = -3$. Combinam.
>
> O $k$ tem de seguir a mesma razão: $\frac{k}{2} = -3$.
>
> $k = -6$.
