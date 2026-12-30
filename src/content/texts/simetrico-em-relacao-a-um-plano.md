> [!definicao]
>
> O **simétrico** de $P$ em relação ao plano $\vec{n} \cdot X = d$ é

$$
P' = P - 2\,\frac{\vec{n} \cdot P - d}{|\vec{n}|^2}\,\vec{n}
$$

> [!analogia] O lago parado
>
> A montanha tem 300 m acima da água. A imagem dela parece estar 300 m **abaixo**. A superfície do lago é o plano, e a imagem está em frente, do outro lado, à mesma distância. Trocou só a altura. Leste e norte continuam os mesmos.

```figura
titulo: A montanha e o lago
plano: -3.6 3.6 -3.2 3.4
altura: igual
eixos: nenhum
vista: 35 20
controle: h 0.4 2.4 1.6 0.2
leitura: altura {h}, imagem a {-h}
superficie3 neutro: u v 0 -2 2 -2 2
poligono3 verde: -0.9 0 0 0.9 0 0 0 0 h
poligono3 lilas: -0.9 0 0 0.9 0 0 0 0 -h
tracejado3 ambar: 0 0 h 0 0 -h
ponto3 ambar: 0 0 h
ponto3 ambar: 0 0 -h
```

## Os fáceis

| Espelho | $(x, y, z)$ vira |
| --- | --- |
| $z = 0$ | $(x, y, -z)$ |
| $x = 0$ | $(-x, y, z)$ |
| $x = y$ | $(y, x, z)$ |
| $z = 5$ | $(x, y, 10 - z)$ |
| a origem | $(-x, -y, -z)$ |

## Passo a passo

**$P(3, 4, 5)$ no plano $x + 2y + 2z = 3$.**

### 1. Quanto passa, sobre |n|²

$\frac{18}{9} = 2$

### 2. Ande o dobro

$P' = (3, 4, 5) - 4(1, 2, 2) = (-1, -4, -3)$

### 3. Confira o meio

$(1, 0, 1)$, que está no plano ✓

> [!nao] Uma vez projeta, duas reflete
>
> Quem anda só uma vez para no espelho: é a [projeção](/conceitos/projetar-ponto-em-reta-ou-plano).

## A luz que bate

Uma **direção** $\vec{v}$ que chega ao espelho de normal unitário $\hat{n}$ sai com

$$
\vec{v}\,' = \vec{v} - 2(\vec{v} \cdot \hat{n})\,\hat{n}
$$

O $d$ sumiu: direção não tem lugar. **Bola com $(2, 3, -4)$ bate no chão:** $\hat{n} = (0, 0, 1)$, sai $(2, 3, 4)$ ✓.

É a linha mais executada de um programa que desenha reflexos, em cada metal, vidro e poça.

## Em matriz

$$
H = I - 2\hat{n}\hat{n}^T
$$

Simétrica, ortogonal, $\det = -1$, e $H^2 = I$. É a matriz de [Householder](/conceitos/reflexoes-de-householder), usada para resolver sistemas enormes: refletir é barato e não aumenta os erros.

## Simétrico em relação a uma reta, no espaço

Aí não é espelho: é **meia-volta** em torno dela. $P' = 2F - P$, com $F$ a projeção na reta. No eixo $z$: $(x, y, z) \to (-x, -y, z)$.

> [!sim] Três espelhos em canto
>
> $z = 0$, $x = 0$ e $y = 0$ em sequência: $(v_1, v_2, v_3) \to (-v_1, -v_2, -v_3)$. **Todo** raio volta exatamente para a fonte, venha de onde vier. Na Lua há um painel com cem cantos desses. Cronometrando um laser que vai e volta, mede-se a distância da Lua com erro de centímetros. Ela se afasta 3,8 cm por ano.

> [!atencao] Molécula no espelho
>
> Muitas moléculas têm uma versão refletida que nenhum giro transforma na original, como luvas. O limoneno de um lado cheira a laranja; o do outro, a pinho.

## Treine

**1.** $(1, 2, 3)$ no plano $y = 0$.

> [!resposta] Ver a resposta
>
> $(1, -2, 3)$.

**2.** Origem no plano $x + y + z = 6$.

> [!resposta] Ver a resposta
>
> $(4, 4, 4)$.

**3.** $(1, -1, 0)$ bate em $\hat{n} = (0, 1, 0)$. Como sai?

> [!resposta] Ver a resposta
>
> $(1, 1, 0)$.
