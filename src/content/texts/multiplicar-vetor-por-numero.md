> [!definicao]
>
> Multiplicar um vetor por um número $k$, chamado **escalar**, é multiplicar cada componente:

$$
k\,(a, b) = (ka,\; kb)
$$

> [!analogia] O botão de velocidade
>
> O vídeo mostra um carro indo para a direita. Em 2×, ele vai para o mesmo lado, com o dobro da pressa. Em 0,5×, metade. Em 0×, congela. E em −1×, ele anda **de ré**. O botão muda o quanto e, se for negativo, inverte. A estrada é a mesma.

```figura
titulo: Um botão para a seta
plano: -6 6 -4.2 4.2
altura: igual
controle: k -2 2 1.5 0.25
leitura: {k} · (2, 1) = ({2*k}; {k})
tracejado neutro: -6 -3 6 3
seta verde: 0 0 2*k k
seta neutro: 0 0 2 1
```

A seta nunca sai da linha tracejada. É por isso que o número se chama **escalar**: ele muda a **escala**.

## Passo a passo

**Quanto é $3\vec{v} - 2\vec{u}$, com $\vec{v} = (2, -1)$ e $\vec{u} = (1, 4)$?**

### 1. Estique v

$3\vec{v} = (6, -3)$

### 2. Estique u

$2\vec{u} = (2, 8)$

### 3. Subtraia

$(6 - 2,\; -3 - 8)$

### 4. Resposta

$(4, -11)$

## O que cada número faz

| $k$ | Efeito |
| --- | --- |
| $k > 1$ | estica |
| $k = 1$ | nada |
| $0 < k < 1$ | encolhe |
| $k = 0$ | some: vetor nulo |
| $k = -1$ | inverte |
| $k < -1$ | inverte e estica |

O tamanho é multiplicado pelo valor **sem o sinal**:

$$
\lVert k\vec{v} \rVert = |k| \cdot \lVert \vec{v} \rVert
$$

```conta
Por que o tamanho é multiplicado por $|k|$
\lVert k\vec{v} \rVert = \sqrt{(ka)^2 + (kb)^2} | o tamanho de $(ka, kb)$, por Pitágoras
= \sqrt{k^2a^2 + k^2b^2} | o quadrado de um produto é o produto dos quadrados
= \sqrt{k^2(a^2 + b^2)} | $k^2$ está nas duas parcelas: ponha em evidência
= \sqrt{k^2}\,\sqrt{a^2 + b^2} | a raiz de um produto é o produto das raízes
= |k| \cdot \lVert \vec{v} \rVert | $\sqrt{k^2}$ é $k$ **sem o sinal**: $\sqrt{(-2)^2} = \sqrt{4} = 2$
```

```conta
Com números: $\vec{v} = (3, 4)$ e $k = -2$
\lVert \vec{v} \rVert = \sqrt{9 + 16} = 5 | o tamanho de antes
-2\vec{v} = (-6, -8) | multiplique as duas componentes
\sqrt{36 + 64} = \sqrt{100} = 10 | o tamanho de depois, pela conta longa
|-2| \cdot 5 = 10 | pela regra: o mesmo
```

Tamanho nunca é negativo.

> [!nao] Multiplique as duas
>
> $3\,(2, -1)$ é $(6, -3)$, e não $(6, -1)$. Mexer em uma componente só **entorta** a seta: ela sai da linha.

## Múltiplos são paralelos

Se $\vec{w} = k\vec{v}$, os dois estão na mesma direção. E o contrário vale: vetores paralelos são **sempre** múltiplos um do outro. $(6, -9)$ e $(-2, 3)$ são paralelos, porque $(6, -9) = -3\,(-2, 3)$.

```conta
Achar o número que liga os dois
(6, -9) = k\,(-2, 3) | se forem paralelos, existe um $k$
6 = -2k \;\Rightarrow\; k = -3 | iguale os $x$ e divida por $-2$
-9 = 3k \;\Rightarrow\; k = -3 | iguale os $y$ e divida por 3
k = -3 \text{ nas duas} | o mesmo $k$ serve para as duas: são paralelos, em sentidos opostos
```

Se os dois $k$ saíssem diferentes, as setas não seriam paralelas.

Isso transforma uma pergunta de desenho em uma pergunta de tabuada.

## Dividir um vetor

Dividir por 5 é multiplicar por $\frac{1}{5}$: $\frac{(10, -5)}{5} = (2, -1)$. É assim que se acha o [vetor unitário](/conceitos/vetor-unitario).

Já dividir um vetor **por outro vetor** não existe. A pergunta “quantas vezes a seta $(1, 0)$ cabe na seta $(0, 1)$?” não tem resposta.

## Combinar as duas operações

Com soma e escalar, dá para construir muito. Se $\vec{u} = (1, 0)$ e $\vec{v} = (1, 1)$, então

$$
2\vec{u} + 3\vec{v} = (2, 0) + (3, 3) = (5, 3)
$$

Mudando o 2 e o 3, chega-se a **qualquer** ponto do plano. Para chegar a $(7, 4)$, por exemplo:

```conta
Que medidas levam a $(7, 4)$?
x\,(1, 0) + y\,(1, 1) = (7, 4) | $x$ partes de $\vec{u}$ e $y$ partes de $\vec{v}$
(x + y,\; y) = (7, 4) | multiplique e some
y = 4 | iguale os segundos números
x + 4 = 7 \;\Rightarrow\; x = 3 | iguale os primeiros e passe o 4
3\,(1, 0) + 4\,(1, 1) = (7, 4) | confira: $(3, 0) + (4, 4)$
```

Isso se chama [combinação linear](/conceitos/combinacao-linear) e é a semente da Álgebra Linear inteira.

> [!sim] Pense em receita
>
> “Duas partes de $\vec{u}$ e três de $\vec{v}$.” Os vetores são os ingredientes, os números são as medidas.

## Onde aparece

- **Física:** $\vec{F} = m\vec{a}$. A força aponta para onde a aceleração aponta, com outra escala.
- **Jogos:** posição nova = posição + velocidade × tempo. Se passou $0,5$ segundo com velocidade $(4, 2)$, anda $(2, 1)$.
- **Média:** $\frac{1}{2}(\vec{u} + \vec{v})$ aponta para o meio dos dois.

## Treine

**1.** $-3\,(2, -5)$.

> [!resposta] Ver a resposta
>
> Multiplique as duas: $-3 \cdot 2 = -6$ e $-3 \cdot (-5) = 15$.
>
> **$(-6, 15)$**.

**2.** $\vec{v}$ tem tamanho 8. Qual é o tamanho de $-\frac{1}{2}\vec{v}$?

> [!resposta] Ver a resposta
>
> O tamanho é multiplicado pelo número **sem o sinal**:
>
> $$
> \left|-\frac{1}{2}\right| \cdot 8 = \frac{1}{2} \cdot 8 = 4
> $$
>
> **4**.

**3.** Ache $k$ para que $(12, -20) = k\,(-3, 5)$.

> [!resposta] Ver a resposta
>
> Nos $x$: $12 = -3k$, então $k = -4$.
>
> Nos $y$: $-20 = 5k$, então $k = -4$.
>
> O mesmo número nas duas: **$k = -4$**.
