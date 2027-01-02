> [!definicao]
>
> O **simétrico** de $P$ em relação ao plano $\vec{n} \cdot X = d$ é

$$
P' = P - 2\,\frac{\vec{n} \cdot P - d}{|\vec{n}|^2}\,\vec{n}
$$

> [!analogia] O lago parado
>
> A montanha tem 300 m acima da água. A imagem dela parece estar 300 m **abaixo**. A superfície do lago é o plano, e a imagem está em frente, do outro lado, à mesma distância. Trocou só a altura. Leste e norte continuam os mesmos.

```conta
De onde vem
F = P - t\,\vec{n} \quad\text{com}\quad t = \frac{\vec{n} \cdot P - d}{|\vec{n}|^2} | a projeção: até o espelho
\frac{P + P'}{2} = F | o espelho fica no meio do caminho
P' = 2F - P | multiplique por 2 e passe o $P$
P' = 2P - 2t\,\vec{n} - P | troque o $F$
P' = P - 2t\,\vec{n} | o **dobro** do caminho da projeção
```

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

```conta
Duas linhas da tabela pela fórmula
z = 5: \quad t = z - 5 | com $\vec{n} = (0, 0, 1)$ e $d = 5$
z' = z - 2(z - 5) = 10 - z | ande o dobro
x = y: \quad \vec{n} = (1, -1, 0),\; t = \frac{x - y}{2} | $|\vec{n}|^2 = 2$ e $d = 0$
x' = x - (x - y) = y | o $x$ vira o $y$
y' = y + (x - y) = x | e o $y$ vira o $x$
```

## Passo a passo

**$P(3, 4, 5)$ no plano $x + 2y + 2z = 3$.**

### 1. Quanto passa, sobre |n|²

$\frac{18}{9} = 2$

### 2. Ande o dobro

$P' = (3, 4, 5) - 4(1, 2, 2) = (-1, -4, -3)$

### 3. Confira o meio

$(1, 0, 1)$, que está no plano ✓

```conta
As contas do exemplo
\vec{n} \cdot P - d = 3 + 8 + 10 - 3 = 18 | quanto o ponto passa do plano
t = \frac{18}{1 + 4 + 4} = 2 | divida pelo tamanho ao quadrado
P' = (3, 4, 5) - 2 \cdot 2\,(1, 2, 2) | ande o dobro
P' = (3, 4, 5) - (4, 8, 8) | multiplique
P' = (-1, -4, -3) | o simétrico
\vec{n} \cdot P' - d = -1 - 8 - 6 - 3 = -18 | passa o mesmo tanto, **do outro lado**
```

> [!nao] Uma vez projeta, duas reflete
>
> Quem anda só uma vez para no espelho: é a [projeção](/conceitos/projetar-ponto-em-reta-ou-plano).

## A luz que bate

Uma **direção** $\vec{v}$ que chega ao espelho de normal unitário $\hat{n}$ sai com

$$
\vec{v}\,' = \vec{v} - 2(\vec{v} \cdot \hat{n})\,\hat{n}
$$

O $d$ sumiu: direção não tem lugar. **Bola com $(2, 3, -4)$ bate no chão:** $\hat{n} = (0, 0, 1)$, sai $(2, 3, 4)$ ✓.

```conta
A bola no chão
\vec{v} \cdot \hat{n} = 0 + 0 - 4 = -4 | a parte que vai contra o chão
(2, 3, -4) - 2(-4)(0, 0, 1) | ponha na fórmula
= (2, 3, -4) + (0, 0, 8) | menos com menos dá mais
= (2, 3, 4) | só a altura inverteu
```

É a linha mais executada de um programa que desenha reflexos, em cada metal, vidro e poça.

## Em matriz

$$
H = I - 2\hat{n}\hat{n}^T
$$

Simétrica, ortogonal, $\det = -1$, e $H^2 = I$. É a matriz de [Householder](/conceitos/reflexoes-de-householder), usada para resolver sistemas enormes: refletir é barato e não aumenta os erros.

```conta
Por que $H^2 = I$
H^2 = (I - 2\hat{n}\hat{n}^T)(I - 2\hat{n}\hat{n}^T) | refletir duas vezes
= I - 4\hat{n}\hat{n}^T + 4\hat{n}(\hat{n}^T\hat{n})\hat{n}^T | distribua
\hat{n}^T\hat{n} = 1 | é o tamanho ao quadrado
= I - 4\hat{n}\hat{n}^T + 4\hat{n}\hat{n}^T = I | os dois últimos se cancelam: o reflexo do reflexo é você
```

```conta
A matriz do espelho $x = y$
\hat{n} = \tfrac{1}{\sqrt{2}}(1, -1, 0) | o normal com tamanho 1
2\hat{n}\hat{n}^T = \begin{pmatrix} 1 & -1 & 0 \\ -1 & 1 & 0 \\ 0 & 0 & 0 \end{pmatrix} | cada casa é o produto de duas componentes, vezes 2
H = \begin{pmatrix} 0 & 1 & 0 \\ 1 & 0 & 0 \\ 0 & 0 & 1 \end{pmatrix} | $I$ menos ela: troca $x$ com $y$, como na tabela
```

## Simétrico em relação a uma reta, no espaço

Aí não é espelho: é **meia-volta** em torno dela. $P' = 2F - P$, com $F$ a projeção na reta. No eixo $z$: $(x, y, z) \to (-x, -y, z)$.

```conta
Meia-volta de $(3, 4, 5)$ em torno do eixo $z$
F = (0, 0, 5) | a projeção no eixo
P' = 2(0, 0, 5) - (3, 4, 5) | $2F - P$
P' = (-3, -4, 5) | trocaram os dois sinais do chão
```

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
> O normal é $(0, 1, 0)$ e $t = 2$.
>
> $(1, 2, 3) - 4(0, 1, 0) = (1, -2, 3)$: só o $y$ troca de sinal.

**2.** Origem no plano $x + y + z = 6$.

> [!resposta] Ver a resposta
>
> $t = \frac{0 - 6}{3} = -2$.
>
> $P' = (0, 0, 0) + 4(1, 1, 1) = (4, 4, 4)$.
>
> O meio é $(2, 2, 2)$, que está no plano.

**3.** $(1, -1, 0)$ bate em $\hat{n} = (0, 1, 0)$. Como sai?

> [!resposta] Ver a resposta
>
> $\vec{v} \cdot \hat{n} = -1$.
>
> $(1, -1, 0) + 2(0, 1, 0) = (1, 1, 0)$.
