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

É o $(a + b)^2$ de sempre. Três resultados saem dela:

- **Pitágoras:** se $\langle \vec{u}, \vec{v} \rangle = 0$, o termo do meio some.
- **Lei do paralelogramo:** some a versão com $+$ e a com $-$: $\lVert \vec{u} + \vec{v} \rVert^2 + \lVert \vec{u} - \vec{v} \rVert^2 = 2\lVert \vec{u} \rVert^2 + 2\lVert \vec{v} \rVert^2$. É a figura: diagonais ao quadrado somam os quatro lados ao quadrado.
- **Polarização:** subtraia as duas: $\langle \vec{u}, \vec{v} \rangle = \frac{1}{4}\left(\lVert \vec{u} + \vec{v} \rVert^2 - \lVert \vec{u} - \vec{v} \rVert^2\right)$.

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

O truque da terceira é escrever como **soma de quadrados**.

## Candidatas que falham

| Candidata | O que falha |
| --- | --- |
| $u_1v_1 - u_2v_2$ | $(1, 1)$ dá zero |
| $u_1v_1$ | $(0, 1)$ dá zero |
| $u_1v_2$ | não é simétrica |
| $u_1^2v_1^2 + u_2^2v_2^2$ | não é linear |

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

> [!sim] Uma consequência prática
>
> Se $\langle \vec{u}, \vec{x} \rangle = \langle \vec{v}, \vec{x} \rangle$ para **todo** $\vec{x}$, então $\vec{u} = \vec{v}$. Basta usar $\vec{x} = \vec{u} - \vec{v}$. Um vetor é conhecido por como ele se compara com os outros.

## Treine

**1.** $\lVert \vec{u} \rVert = 3$, $\lVert \vec{v} \rVert = 4$, $\langle \vec{u}, \vec{v} \rangle = 2$. Quanto é $\lVert \vec{u} + \vec{v} \rVert^2$?

> [!resposta] Ver a resposta
>
> $9 + 4 + 16 = 29$.

**2.** Nos mesmos vetores, $\langle 2\vec{u} - \vec{v}, \vec{v} \rangle$.

> [!resposta] Ver a resposta
>
> $2 \cdot 2 - 16 = -12$.

**3.** Pode haver $\lVert \vec{u} \rVert = 2$, $\lVert \vec{v} \rVert = 3$ e produto interno $7$?

> [!resposta] Ver a resposta
>
> **Não**: Cauchy-Schwarz limita a 6.
