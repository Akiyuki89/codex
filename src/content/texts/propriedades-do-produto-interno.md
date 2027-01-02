> [!definicao]
>
> Uma operação $\langle\;,\;\rangle$ é um **produto interno** se cumpre três regras:

1. **simetria:** $\langle \vec{u}, \vec{v} \rangle = \langle \vec{v}, \vec{u} \rangle$;
2. **linearidade:** $\langle a\vec{u} + b\vec{w}, \vec{v} \rangle = a\langle \vec{u}, \vec{v} \rangle + b\langle \vec{w}, \vec{v} \rangle$;
3. **positividade:** $\langle \vec{v}, \vec{v} \rangle \geq 0$, com zero **só** se $\vec{v} = \vec{0}$.

> [!analogia] A carteira de motorista
>
> Não importa o modelo do carro, a cor, o ano. Passou nas três provas, pode dirigir em qualquer rua. Qualquer operação que passe nas três regras pode usar **tudo**: tamanho, ângulo, projeção, Pitágoras. Ninguém pergunta de que ela é feita.

```figura
titulo: Lei do paralelogramo
plano: -1 7 -1.4 4.6
altura: igual
controle: a 1 4 3 0.5
controle: b 1 3 2.5 0.5
leitura: diagonais² = {(4+a-2)^2+b^2+(4-a+2)^2+b^2}   lados² = {2*16+2*((a-2)^2+b^2)}
poligono neutro: 0 0 4 0 4+a-2 b a-2 b
seta verde: 0 0 4 0 | u @ 2 -0.5
seta lilas: 0 0 a-2 b
segmento ambar: 0 0 4+a-2 b
segmento ambar: 4 0 a-2 b
```

## Abrir como um produto notável

$$
\lVert \vec{u} + \vec{v} \rVert^2 = \lVert \vec{u} \rVert^2 + 2\langle \vec{u}, \vec{v} \rangle + \lVert \vec{v} \rVert^2
$$

```conta
Abrir com as regras
\langle \vec{u} + \vec{v}, \; \vec{u} + \vec{v} \rangle | tamanho ao quadrado é o vetor com ele mesmo
= \langle \vec{u}, \vec{u} + \vec{v} \rangle + \langle \vec{v}, \vec{u} + \vec{v} \rangle | linearidade na primeira casa
= \langle \vec{u}, \vec{u} \rangle + \langle \vec{u}, \vec{v} \rangle + \langle \vec{v}, \vec{u} \rangle + \langle \vec{v}, \vec{v} \rangle | linearidade na segunda, que vem da simetria
= \lVert \vec{u} \rVert^2 + 2\langle \vec{u}, \vec{v} \rangle + \lVert \vec{v} \rVert^2 | os dois do meio são iguais, pela simetria
```

É o $(a + b)^2$ de sempre. Três resultados saem dela:

- **Pitágoras:** se $\langle \vec{u}, \vec{v} \rangle = 0$, o termo do meio some.
- **Lei do paralelogramo:** some a versão com $+$ e a com $-$: $\lVert \vec{u} + \vec{v} \rVert^2 + \lVert \vec{u} - \vec{v} \rVert^2 = 2\lVert \vec{u} \rVert^2 + 2\lVert \vec{v} \rVert^2$. É a figura: diagonais ao quadrado somam os quatro lados ao quadrado.
- **Polarização:** subtraia as duas: $\langle \vec{u}, \vec{v} \rangle = \frac{1}{4}\left(\lVert \vec{u} + \vec{v} \rVert^2 - \lVert \vec{u} - \vec{v} \rVert^2\right)$.

```conta
As duas últimas, somando e subtraindo
S = \lVert \vec{u} \rVert^2 + 2\langle \vec{u}, \vec{v} \rangle + \lVert \vec{v} \rVert^2 | $S$ é a versão com $+$
D = \lVert \vec{u} \rVert^2 - 2\langle \vec{u}, \vec{v} \rangle + \lVert \vec{v} \rVert^2 | $D$ é a versão com $-$: só o meio troca
S + D = 2\lVert \vec{u} \rVert^2 + 2\lVert \vec{v} \rVert^2 | some: o meio se cancela. É o paralelogramo
S - D = 4\langle \vec{u}, \vec{v} \rangle | subtraia: **só** o meio sobra. Divida por 4
```

```conta
Com números: $\vec{u} = (3, 1)$ e $\vec{v} = (1, 2)$
\vec{u} + \vec{v} = (4, 3) \;\to\; 16 + 9 = 25 | a diagonal comprida, ao quadrado
\vec{u} - \vec{v} = (2, -1) \;\to\; 4 + 1 = 5 | a diagonal curta, ao quadrado
25 + 5 = 30 | soma das diagonais ao quadrado
2 \cdot 10 + 2 \cdot 5 = 30 | os lados: $\lVert \vec{u} \rVert^2 = 10$ e $\lVert \vec{v} \rVert^2 = 5$. Bate
\frac{25 - 5}{4} = 5 | polarização
3 \cdot 1 + 1 \cdot 2 = 5 | o produto interno, direto: **igual**
```

A última é surpreendente. Quem sabe medir **tamanhos** sabe medir **ângulos**: não precisa de transferidor.

## Testar uma candidata

**$\langle \vec{u}, \vec{v} \rangle = 2u_1v_1 + u_1v_2 + u_2v_1 + 2u_2v_2$ serve?**

### 1. Simetria

Troque $u$ e $v$: fica igual ✓

### 2. Linearidade

Só há produtos de um $u$ por um $v$ ✓

### 3. Positividade

$2x^2 + 2xy + 2y^2 = x^2 + y^2 + (x + y)^2$ ✓

### 4. Resposta

**Serve**

---

```conta
A positividade, aberta
\langle \vec{v}, \vec{v} \rangle = 2x \cdot x + x \cdot y + y \cdot x + 2y \cdot y | ponha $\vec{v} = (x, y)$ nos dois lugares
= 2x^2 + 2xy + 2y^2 | junte os do meio
= x^2 + y^2 + (x^2 + 2xy + y^2) | separe um quadrado perfeito
= x^2 + y^2 + (x + y)^2 | três quadrados: nunca é negativo
x = 0 \quad y = 0 | e só é zero se todos forem zero: $\vec{v} = \vec{0}$
```

```conta
Nesse espaço, com $(1, 0)$ e $(1, -2)$
2 \cdot 1 \cdot 1 + 1 \cdot (-2) + 0 \cdot 1 + 2 \cdot 0 \cdot (-2) | os quatro termos da candidata
= 2 - 2 + 0 + 0 = 0 | aqui eles são **perpendiculares**, e no desenho comum não são
```

O truque da terceira é escrever como **soma de quadrados**.

## Candidatas que falham

| Candidata | O que falha |
| --- | --- |
| $u_1v_1 - u_2v_2$ | $(1, 1)$ dá zero |
| $u_1v_1$ | $(0, 1)$ dá zero |
| $u_1v_2$ | não é simétrica |
| $u_1^2v_1^2 + u_2^2v_2^2$ | não é linear |

As duas últimas, com números: em $u_1v_2$, $\langle (1, 0), (0, 1) \rangle = 1$ e $\langle (0, 1), (1, 0) \rangle = 0$, diferentes. Na de baixo, $\langle (1, 0), (1, 0) \rangle = 1$ e $\langle (2, 0), (1, 0) \rangle = 4$, quando deveria ser o dobro, $2$.

> [!nao] Zero dos dois jeitos
>
> $\langle \vec{u}, \vec{v} \rangle = 0$ **não** obriga um deles a ser zero: podem ser perpendiculares. Já $\langle \vec{v}, \vec{v} \rangle = 0$ obriga $\vec{v} = \vec{0}$.

## Cauchy-Schwarz, com prova de três linhas

$$
|\langle \vec{u}, \vec{v} \rangle| \leq \lVert \vec{u} \rVert\,\lVert \vec{v} \rVert
$$

Para todo número $t$, $\lVert \vec{u} - t\vec{v} \rVert^2 \geq 0$. Abrindo, é uma parábola em $t$ que nunca fica negativa:

$$
\lVert \vec{v} \rVert^2 t^2 - 2\langle \vec{u}, \vec{v} \rangle t + \lVert \vec{u} \rVert^2 \geq 0
$$

Então o [delta](/conceitos/equacoes-do-segundo-grau) não é positivo: $4\langle \vec{u}, \vec{v} \rangle^2 \leq 4\lVert \vec{u} \rVert^2\lVert \vec{v} \rVert^2$. Pronto. Isso garante que o cosseno fique entre $-1$ e $1$, e portanto que **falar em ângulo faça sentido** em qualquer dimensão. No plano, já [vimos com desenho](/conceitos/desigualdade-de-cauchy-schwarz).

```conta
O delta, com calma
a = \lVert \vec{v} \rVert^2 \quad b = -2\langle \vec{u}, \vec{v} \rangle \quad c = \lVert \vec{u} \rVert^2 | os coeficientes da parábola em $t$
b^2 - 4ac \leq 0 | uma parábola que nunca fica negativa toca o eixo no máximo uma vez
4\langle \vec{u}, \vec{v} \rangle^2 - 4\lVert \vec{v} \rVert^2\lVert \vec{u} \rVert^2 \leq 0 | troque as letras
\langle \vec{u}, \vec{v} \rangle^2 \leq \lVert \vec{u} \rVert^2\lVert \vec{v} \rVert^2 | divida por 4 e passe para o outro lado
|\langle \vec{u}, \vec{v} \rangle| \leq \lVert \vec{u} \rVert\,\lVert \vec{v} \rVert | raiz dos dois lados
```

```conta
Com $\vec{u} = (1, 2, 3)$ e $\vec{v} = (4, 0, -1)$
4 + 0 - 3 = 1 | o produto interno
1 + 4 + 9 = 14 \quad 16 + 0 + 1 = 17 | os tamanhos ao quadrado
1^2 \leq 14 \cdot 17 = 238 | cumpre com folga: os vetores são quase perpendiculares
```

A igualdade só acontece quando os dois são paralelos: com $(1, 2)$ e $(3, 6)$, $15^2 = 225$ e $5 \cdot 45 = 225$.

> [!sim] Uma consequência prática
>
> Se $\langle \vec{u}, \vec{x} \rangle = \langle \vec{v}, \vec{x} \rangle$ para **todo** $\vec{x}$, então $\vec{u} = \vec{v}$. Use $\vec{x} = \vec{u} - \vec{v}$: a diferença dos dois lados é $\langle \vec{u} - \vec{v}, \vec{u} - \vec{v} \rangle = 0$, e a positividade obriga $\vec{u} - \vec{v} = \vec{0}$. Um vetor é conhecido por como ele se compara com os outros.

## Treine

**1.** $\lVert \vec{u} \rVert = 3$, $\lVert \vec{v} \rVert = 4$, $\langle \vec{u}, \vec{v} \rangle = 2$. Quanto é $\lVert \vec{u} + \vec{v} \rVert^2$?

> [!resposta] Ver a resposta
>
> $\lVert \vec{u} \rVert^2 + 2\langle \vec{u}, \vec{v} \rangle + \lVert \vec{v} \rVert^2 = 3^2 + 2 \cdot 2 + 4^2$
>
> $= 9 + 4 + 16 = 29$.

**2.** Nos mesmos vetores, $\langle 2\vec{u} - \vec{v}, \vec{v} \rangle$.

> [!resposta] Ver a resposta
>
> Linearidade: $2\langle \vec{u}, \vec{v} \rangle - \langle \vec{v}, \vec{v} \rangle$.
>
> O segundo é $\lVert \vec{v} \rVert^2 = 16$.
>
> $2 \cdot 2 - 16 = -12$.

**3.** Pode haver $\lVert \vec{u} \rVert = 2$, $\lVert \vec{v} \rVert = 3$ e produto interno $7$?

> [!resposta] Ver a resposta
>
> O máximo é $\lVert \vec{u} \rVert\,\lVert \vec{v} \rVert = 2 \cdot 3 = 6$, e $7 > 6$.
>
> **Não**: o cosseno seria $\frac{7}{6}$, maior que 1.
