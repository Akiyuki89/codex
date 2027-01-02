> [!definicao]
>
> Dois vetores são **ortogonais** quando $\langle \vec{u}, \vec{v} \rangle = 0$. Escreve-se $\vec{u} \perp \vec{v}$. Um **conjunto ortogonal** é aquele em que todos os pares são ortogonais.

> [!analogia] Os botões da mesa de som
>
> Em uma mesa bem feita, o botão do grave só mexe no grave. Você ajusta um e depois o outro, sem voltar atrás. Em uma mal feita, girar o grave estraga o agudo, e você fica preso, corrigindo sem parar. Direções ortogonais são botões que **não se atrapalham**.

```figura
titulo: Pitágoras com três catetos
plano: -3.6 4 -2.2 3.6
altura: igual
eixos: nenhum
vista: 25 22
controle: a 0.5 2.5 2 0.25
controle: b 0.5 2.5 2 0.25
controle: c 0.5 2.5 1.5 0.25
leitura: {a}² + {b}² + {c}² = {a^2+b^2+c^2}   diagonal = {raiz(a^2+b^2+c^2)}
seta3 verde: 0 0 0 a 0 0
seta3 lilas: a 0 0 a b 0
seta3 neutro: a b 0 a b c
seta3 ambar: 0 0 0 a b c
tracejado3 neutro: 0 0 0 a b 0
```

## Em mais dimensões

**$(1, 2, -1, 3)$ e $(4, -1, 5, 1)$:** $4 - 2 - 5 + 3 = 0$. São ortogonais em $\mathbb{R}^4$. Não dá para ver, e dá para garantir.

## Pitágoras geral

Se $\vec{v}_1, \dots, \vec{v}_k$ são ortogonais entre si:

$$
\lVert \vec{v}_1 + \dots + \vec{v}_k \rVert^2 = \lVert \vec{v}_1 \rVert^2 + \dots + \lVert \vec{v}_k \rVert^2
$$

```conta
Com dois, e depois com três
\lVert \vec{u} + \vec{v} \rVert^2 = \lVert \vec{u} \rVert^2 + 2\langle \vec{u}, \vec{v} \rangle + \lVert \vec{v} \rVert^2 | abra o quadrado
= \lVert \vec{u} \rVert^2 + \lVert \vec{v} \rVert^2 | o do meio é zero: são ortogonais
\langle \vec{u} + \vec{v}, \; \vec{w} \rangle = 0 + 0 | o terceiro é ortogonal aos dois, e à soma deles
\lVert (\vec{u} + \vec{v}) + \vec{w} \rVert^2 = \lVert \vec{u} + \vec{v} \rVert^2 + \lVert \vec{w} \rVert^2 | use de novo o caso de dois
= \lVert \vec{u} \rVert^2 + \lVert \vec{v} \rVert^2 + \lVert \vec{w} \rVert^2 | e assim por diante, para quantos houver
```

```conta
Com os dois vetores de $\mathbb{R}^4$ acima
1 + 4 + 1 + 9 = 15 | o primeiro, ao quadrado
16 + 1 + 25 + 1 = 43 | o segundo
(1, 2, -1, 3) + (4, -1, 5, 1) = (5, 1, 4, 4) | a soma
25 + 1 + 16 + 16 = 58 | a soma, ao quadrado
15 + 43 = 58 | **Pitágoras**, em quatro dimensões
```

Os termos cruzados são todos zero e somem. Em estatística, o mesmo teorema se chama “a variância da soma é a soma das variâncias”, para coisas sem relação entre si.

## Ortogonais são independentes

Suponha $a\vec{u} + b\vec{v} + c\vec{w} = \vec{0}$, com os três ortogonais e não nulos. Faça o produto interno dos dois lados com $\vec{u}$:

$$
a\,\lVert \vec{u} \rVert^2 + 0 + 0 = 0 \;\Rightarrow\; a = 0
$$

```conta
De onde vêm os dois zeros
\langle a\vec{u} + b\vec{v} + c\vec{w}, \; \vec{u} \rangle = \langle \vec{0}, \vec{u} \rangle | os dois lados com $\vec{u}$
a\langle \vec{u}, \vec{u} \rangle + b\langle \vec{v}, \vec{u} \rangle + c\langle \vec{w}, \vec{u} \rangle = 0 | linearidade
a\lVert \vec{u} \rVert^2 + b \cdot 0 + c \cdot 0 = 0 | $\vec{v}$ e $\vec{w}$ são ortogonais a $\vec{u}$
a = 0 | $\lVert \vec{u} \rVert^2$ não é zero: pode dividir
```

O mesmo com $\vec{v}$ e $\vec{w}$. Todos zero: [independentes](/conceitos/dependencia-linear). Sem escalonar nada.

> [!nao] A volta não vale
>
> $(1, 0)$ e $(1, 1)$ são independentes e **não** são ortogonais. Ortogonal é a versão mais forte: independente **e** em ângulo reto.

> [!sim] Limite de lugares
>
> Em $\mathbb{R}^n$ cabem no máximo $n$ vetores não nulos ortogonais entre si. No plano, dois. No espaço, três.

## Separar uma mistura

**$\vec{w} = (7, 4)$ é mistura de $\vec{u} = (2, 1)$ e $\vec{v} = (-1, 2)$. Quanto de cada?** Eles são ortogonais, então:

### 1. Quanto de u

$\frac{\vec{w} \cdot \vec{u}}{\vec{u} \cdot \vec{u}} = \frac{18}{5} = 3,6$

### 2. Quanto de v

$\frac{\vec{w} \cdot \vec{v}}{\vec{v} \cdot \vec{v}} = \frac{1}{5} = 0,2$

### 3. Confira

$(7,2 - 0,2;\; 3,6 + 0,4) = (7, 4)$ ✓

---

```conta
Por que o coeficiente sai sozinho
\vec{w} = a\vec{u} + b\vec{v} | o que se procura
\vec{w} \cdot \vec{u} = a(\vec{u} \cdot \vec{u}) + b(\vec{v} \cdot \vec{u}) | produto escalar com $\vec{u}$ nos dois lados
\vec{w} \cdot \vec{u} = a(\vec{u} \cdot \vec{u}) | $\vec{v} \cdot \vec{u} = -2 + 2 = 0$: o $b$ sumiu
a = \frac{7 \cdot 2 + 4 \cdot 1}{2^2 + 1^2} = \frac{18}{5} = 3,6 | isole o $a$
b = \frac{7 \cdot (-1) + 4 \cdot 2}{(-1)^2 + 2^2} = \frac{1}{5} = 0,2 | o mesmo com $\vec{v}$
```

Cada coeficiente saiu **sozinho**, sem sistema. Se os vetores não fossem ortogonais, isso daria errado. Com $(1, 0)$ e $(1, 1)$, por exemplo, $(7, 4)$ é $3(1, 0) + 4(1, 1)$, mas o atalho daria $7$ e $5,5$.

## Quase ortogonais

Em dimensões altas acontece algo que a intuição não espera: vetores **ao acaso** são quase ortogonais. Em 1000 dimensões, o ângulo entre dois sorteados fica quase sempre entre 85° e 95°. É espaço demais para que se encontrem. Isso permite a um modelo de linguagem guardar muito mais assuntos do que tem de coordenadas.

## Onde aparece

- **Celular:** aparelhos vizinhos usam códigos ortogonais, e a antena separa um do outro com produtos internos.
- **[Som](/conceitos/produto-interno-de-funcoes):** ondas de frequências diferentes são ortogonais.
- **Experimentos:** um bom plano de testes muda os fatores em direções ortogonais, para saber qual deles fez efeito.

## Treine

**1.** Para que $k$ os vetores $(k, 2, 1)$ e $(3, -1, 5)$ são ortogonais?

> [!resposta] Ver a resposta
>
> Produto escalar: $k \cdot 3 + 2 \cdot (-1) + 1 \cdot 5 = 3k + 3$.
>
> $3k + 3 = 0$, então $k = -1$.
>
> Confira: $-3 - 2 + 5 = 0$ ✓.

**2.** $\vec{u} \perp \vec{v}$, com tamanhos 5 e 12. Tamanho de $\vec{u} - \vec{v}$?

> [!resposta] Ver a resposta
>
> $\lVert \vec{u} - \vec{v} \rVert^2 = 5^2 - 2 \cdot 0 + 12^2 = 25 + 144 = 169$.
>
> Tamanho: $\sqrt{169} = 13$. O mesmo de $\vec{u} + \vec{v}$.

**3.** Um vetor ortogonal a si mesmo?

> [!resposta] Ver a resposta
>
> $\langle \vec{v}, \vec{v} \rangle = \lVert \vec{v} \rVert^2 = 0$ pede tamanho zero.
>
> Só o **zero**.
