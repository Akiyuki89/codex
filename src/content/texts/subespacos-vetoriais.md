> [!definicao]
>
> Um **subespaço** é um subconjunto de um espaço vetorial que é, ele mesmo, um espaço vetorial. Basta testar três coisas:

1. o **zero** está nele;
2. a **soma** de dois dele está nele;
3. qualquer **múltiplo** de um dele está nele.

> [!analogia] O elevador e o prédio
>
> O prédio é o espaço. Quem está no elevador só anda para cima e para baixo, e nunca, por mais que aperte botões, sai andando pelo corredor. O poço do elevador é um mundo completo **dentro** do prédio. Um subespaço é isso: você se move à vontade, e continua nele.

```figura
titulo: Dentro do espaço cabem estes
plano: -3.8 4 -3 3.4
altura: igual
eixos: nenhum
passo: Só a origem.
eixos3 neutro: 3.4 3.4 3
ponto3 ambar: 0 0 0
passo: Uma reta pela origem.
eixos3 neutro: 3.4 3.4 3
segmento3 verde: 1.4 -2.4 -1.6 -1.4 2.4 1.6
ponto3 ambar: 0 0 0
passo: Um plano pela origem.
eixos3 neutro: 3.4 3.4 3
superficie3 verde: u v 0.3*v-0.2*u -2.4 2.4 -2.4 2.4
ponto3 ambar: 0 0 0
passo: Um plano que não passa pela origem: não é subespaço.
eixos3 neutro: 3.4 3.4 3
superficie3 erro: u v 1.6+0.3*v-0.2*u -2.4 2.4 -2.4 2.4
ponto3 ambar: 0 0 0
```

## A lista completa em 3D

- a origem sozinha;
- **retas** pela origem;
- **planos** pela origem;
- o espaço inteiro.

Não há mais nenhum. Uma esfera, um cubo, uma reta deslocada, um punhado de pontos: nenhum passa no teste.

## Testar com letras

**Os trios com $x + 2y - z = 0$.**

### 1. Zero

$0 + 0 - 0 = 0$ ✓

### 2. Soma

As duas contas dão 0, e $0 + 0 = 0$ ✓

### 3. Múltiplo

$k \cdot 0 = 0$ ✓

---

```conta
A soma, aberta
x_1 + 2y_1 - z_1 = 0 | o primeiro trio cumpre a condição
x_2 + 2y_2 - z_2 = 0 | o segundo também
(x_1 + x_2) + 2(y_1 + y_2) - (z_1 + z_2) | a condição, testada no trio somado
= (x_1 + 2y_1 - z_1) + (x_2 + 2y_2 - z_2) | arrume: o que é do primeiro, o que é do segundo
= 0 + 0 = 0 | o trio somado cumpre a condição
```

```conta
O múltiplo, aberto
kx_1 + 2(ky_1) - kz_1 | a condição, testada no trio multiplicado por $k$
= k(x_1 + 2y_1 - z_1) | o $k$ é comum às três parcelas
= k \cdot 0 = 0 | continua cumprindo
```

Com números: $(1, 1, 3)$ e $(2, 0, 2)$ cumprem a condição. A soma é $(3, 1, 5)$, e $3 + 2 - 5 = 0$.

**É subespaço.** E perceba por que funcionou: o lado direito era **zero**. Com $x + 2y - z = 5$, a soma daria $5 + 5 = 10$, e escaparia.

> [!sim] Reconhecer de longe
>
> Condições do tipo “conta linear **igual a zero**” sempre dão subespaço. Condições com número diferente de zero, com quadrado, com produto ou com $\geq$ quase nunca dão.

## Como reprovar

Para mostrar que **não é**, basta **um** exemplo que falhe.

| Conjunto | O que falha |
| --- | --- |
| $x + y = 2$ | não tem o zero |
| $x \geq 0$ | $(1, 0)$ vezes $-1$ |
| $xy = 0$ | $(1, 0) + (0, 1)$ |

As três reprovações, com as contas:

```conta
Um exemplo que falha em cada um
0 + 0 = 0 \neq 2 | $x + y = 2$: o zero não cumpre a condição
-1 \cdot (1, 0) = (-1, 0) | $x \geq 0$: o múltiplo tem $x = -1$, que é negativo
(1, 0) + (0, 1) = (1, 1) | $xy = 0$: os dois estão no conjunto, porque $1 \cdot 0 = 0$
1 \cdot 1 = 1 \neq 0 | e a soma não está
```

A terceira é traiçoeira. O conjunto são os **dois eixos** juntos. Tem o zero e é fechado para múltiplos. Mas a soma de um vetor de cada eixo cai fora dos dois.

```figura
titulo: Os dois eixos juntos não bastam
plano: -3 3.6 -1.6 3
altura: igual
segmento verde: -3 0 3.6 0
segmento verde: 0 -1.6 0 3
seta lilas: 0 0 2 0
seta lilas: 0 0 0 2
seta erro: 0 0 2 2 | escapou @ 2.6 2.3
```

> [!nao] Um exemplo que dá certo não prova nada
>
> $(1, 0) + (3, 0)$ fica nos eixos. Isso não salva o conjunto. Para **aprovar**, é preciso argumentar com letras, para todos.

## De onde eles aparecem

Há duas fábricas de subespaços:

1. **Soluções de $A\vec{x} = \vec{0}$.** É o [núcleo](/conceitos/nucleo-de-uma-matriz).
2. **Todas as misturas** de alguns vetores. É o [conjunto gerado](/conceitos/conjunto-gerador) por eles.

O mesmo plano pode sair das duas:

```conta
Da equação para as setas
x + 2y - z = 0 | o plano, por equação
z = x + 2y | isole uma letra; $x$ e $y$ ficam livres
(x, y, z) = (x,\; y,\; x + 2y) | troque o $z$
= (x, 0, x) + (0, y, 2y) | separe o que tem $x$ do que tem $y$
= x\,(1, 0, 1) + y\,(0, 1, 2) | ponha as letras em evidência: são as misturas de duas setas
```

```conta
Por que as misturas formam subespaço
0\,\vec{u} + 0\,\vec{v} = \vec{0} | o zero é uma mistura, com medidas zero
(a\vec{u} + b\vec{v}) + (c\vec{u} + d\vec{v}) | some duas misturas
= (a + c)\vec{u} + (b + d)\vec{v} | junte: é outra mistura dos mesmos dois
k(a\vec{u} + b\vec{v}) = (ka)\vec{u} + (kb)\vec{v} | o múltiplo também é mistura
```

Por equação ou por setas: duas descrições do mesmo lugar, como nas [equações do plano](/conceitos/equacao-do-plano).

## Em outros espaços

- Dentro das matrizes $2 \times 2$: as **simétricas**, as diagonais, as de diagonal somando zero.
- Dentro das funções: as que valem 0 em $x = 1$; as pares; os polinômios.
- Matrizes **inversíveis**: não. A nula não é inversível.

## Treine

**1.** $y = 2x + 1$ é subespaço do plano?

> [!resposta] Ver a resposta
>
> Teste o zero: $2 \cdot 0 + 1 = 1$, e não 0.
>
> O ponto $(0, 0)$ não está na reta: **não** é subespaço.

**2.** Os trios $(a, b, a + b)$?

> [!resposta] Ver a resposta
>
> Separe as letras: $(a, b, a + b) = a\,(1, 0, 1) + b\,(0, 1, 1)$.
>
> São todas as misturas de duas setas. **Sim**: é o plano $z = x + y$.

**3.** As matrizes com $\det = 0$?

> [!resposta] Ver a resposta
>
> As duas abaixo têm determinante $1 \cdot 0 - 0 \cdot 0 = 0$ e $0 \cdot 1 - 0 \cdot 0 = 0$:
>
> $$
> \begin{pmatrix} 1 & 0 \\ 0 & 0 \end{pmatrix} + \begin{pmatrix} 0 & 0 \\ 0 & 1 \end{pmatrix} = \begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix}
> $$
>
> A soma tem $\det = 1$. **Não** é subespaço.
