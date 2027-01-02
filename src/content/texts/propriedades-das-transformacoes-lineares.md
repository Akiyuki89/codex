> [!definicao]
>
> As duas regras da linearidade se juntam em uma:

$$
T(a\vec{u} + b\vec{v}) = a\,T(\vec{u}) + b\,T(\vec{v})
$$

A [mistura](/conceitos/combinacao-linear) passa **por dentro** de $T$, com os mesmos coeficientes.

```conta
As duas regras viram uma
T(a\vec{u} + b\vec{v}) | uma mistura entra em $T$
= T(a\vec{u}) + T(b\vec{v}) | regra da soma
= a\,T(\vec{u}) + b\,T(\vec{v}) | regra do múltiplo, em cada pedaço
```

> [!analogia] A tabela de câmbio
>
> Um dólar são 5 reais, um euro são 6. Quanto são 3 dólares e 2 euros? $3 \cdot 5 + 2 \cdot 6 = 27$. O banco não precisou publicar o preço de “3 dólares e 2 euros”: bastou o preço de **cada unidade**. O câmbio é linear, e as moedas são a base.

```figura
titulo: A mesma receita, antes e depois
plano: -1.4 7.4 -1 5.4
altura: igual
passo: Antes: v = 2 da verde + 1 da lilás.
seta verde: 0 0 1 0
seta verde: 1 0 2 0
seta lilas: 2 0 2 1
seta ambar: 0 0 2 1 | v @ 1 0.9
passo: Depois: T(v) = 2 da verde nova + 1 da lilás nova.
seta neutro: 0 0 2 1
seta verde: 0 0 2 1
seta verde: 2 1 4 2
seta lilas: 4 2 3 4
seta ambar: 0 0 3 4 | T(v) @ 1 2.6
```

Na figura, $\vec{v} = (2, 1)$: duas verdes e uma lilás. Depois de $T$, a verde é $(2, 1)$ e a lilás é $(-1, 2)$. A receita continua 2 e 1: $2(2, 1) + 1(-1, 2) = (3, 4)$.

## Descobrir o todo pela base

**$T(1, 0) = (2, 1)$ e $T(0, 1) = (-1, 2)$. Quanto é $T(5, 3)$?**

### 1. Escreva na base

$(5, 3) = 5(1, 0) + 3(0, 1)$

### 2. Passe por dentro

$5(2, 1) + 3(-1, 2)$

### 3. Some

$(7, 11)$

---

```conta
A conta inteira
T(5, 3) = T\big(5(1, 0) + 3(0, 1)\big) | escreva a entrada na base
= 5\,T(1, 0) + 3\,T(0, 1) | a mistura passa por dentro
= 5(2, 1) + 3(-1, 2) | troque pelos destinos conhecidos
= (10, 5) + (-3, 6) | multiplique cada um
= (7, 11) | some casa a casa
```

Trocando 5 e 3 por $x$ e $y$, sai a fórmula de $T$ para qualquer ponto: $x(2, 1) + y(-1, 2) = (2x - y, \; x + 2y)$. Confira: $(10 - 3, \; 5 + 6) = (7, 11)$ ✓.

## Com uma base diferente

**$T(1, 1) = (3, 0)$ e $T(1, -1) = (1, 2)$. Quanto é $T(4, 2)$?**

Primeiro, a receita de $(4, 2)$ nessa base. Depois, a mesma receita nos destinos.

```conta
Achar a receita
a(1, 1) + b(1, -1) = (4, 2) | quanto de cada vetor da base?
a + b = 4 | primeira coordenada
a - b = 2 | segunda coordenada
2a = 6 \;\Rightarrow\; a = 3 | some as duas: o $b$ se cancela
b = 4 - 3 = 1 | volte na primeira
```

```conta
Levar a receita para a saída
T(4, 2) = 3\,T(1, 1) + 1\,T(1, -1) | a mistura passa por dentro
= 3(3, 0) + (1, 2) | os destinos dados
= (9, 0) + (1, 2) = (10, 2) | some
```

Vale com **qualquer** [base](/conceitos/base-de-um-espaco-vetorial). E ao contrário: escolha destinos quaisquer para os vetores da base, e existe **uma e só uma** transformação linear que faz isso.

O motivo: cada vetor tem uma única receita na base, e a linearidade obriga a usar essa receita nos destinos. Não sobra nenhuma escolha a fazer.

> [!nao] Tem de ser base
>
> Saber $T(1, 2)$ e $T(2, 4)$ não decide nada sobre $(1, 0)$: são a mesma informação. E destinos **contraditórios**, como $T(1, 2) = (1, 1)$ e $T(2, 4) = (5, 0)$, não têm transformação linear nenhuma: $(2, 4) = 2(1, 2)$ obriga $T(2, 4) = 2(1, 1) = (2, 2)$, e não $(5, 0)$.

## Propriedades que saem de graça

| Fato | Por quê |
| --- | --- |
| $T(\vec{0}) = \vec{0}$ | use $k = 0$ |
| $T(-\vec{v}) = -T(\vec{v})$ | use $k = -1$ |
| $T(\vec{u} - \vec{v}) = T(\vec{u}) - T(\vec{v})$ | junte as duas |
| subespaço vai em subespaço | misturas vão em misturas |
| dependentes vão em dependentes | a relação passa por dentro |

```conta
As três primeiras, por dentro
T(0 \cdot \vec{v}) = 0 \cdot T(\vec{v}) = \vec{0} | zero vezes qualquer vetor é o vetor zero
T(-1 \cdot \vec{v}) = -1 \cdot T(\vec{v}) | o sinal é um múltiplo, e sai
T(\vec{u} - \vec{v}) = T(\vec{u}) + T(-\vec{v}) | subtrair é somar o oposto
= T(\vec{u}) - T(\vec{v}) | use a linha anterior
```

```conta
Dependentes continuam dependentes
\vec{w} = 2\vec{u} + 3\vec{v} | $\vec{w}$ é mistura dos outros dois
T(\vec{w}) = 2\,T(\vec{u}) + 3\,T(\vec{v}) | aplique $T$ dos dois lados
T(\vec{w}) \text{ é mistura dos outros dois} | a mesma relação, com os mesmos números
```

A volta da última é falsa: independentes **podem** virar dependentes. É o que faz a sombra. Com $T(x, y) = (x, 0)$, os vetores $(1, 0)$ e $(1, 1)$ são independentes, e os dois vão para $(1, 0)$.

## Construir umas com as outras

Se $S$ e $T$ são lineares, também são:

- a soma, $(S + T)(\vec{v}) = S(\vec{v}) + T(\vec{v})$;
- o múltiplo, $(kT)(\vec{v}) = k\,T(\vec{v})$;
- a **composta**, $S(T(\vec{v}))$: uma [depois da outra](/conceitos/compor-e-desfazer-transformacoes);
- a **inversa**, quando existe.

```conta
A composta é linear
S(T(a\vec{u} + b\vec{v})) | $T$ trabalha primeiro
= S(a\,T(\vec{u}) + b\,T(\vec{v})) | $T$ é linear: a mistura passa
= a\,S(T(\vec{u})) + b\,S(T(\vec{v})) | $S$ é linear: passa de novo
```

As próprias transformações formam um espaço vetorial.

> [!sim] Onde isso economiza
>
> Um programa de 3D não transforma cada ponto de uma reta. Transforma as duas pontas e **liga**. A linearidade garante que o meio cairá no lugar. Com um triângulo, três pontos bastam para milhares de pixels.

## Superposição

Em física, o nome disso é **princípio da superposição**: o efeito de duas causas juntas é a soma dos efeitos. Duas caixas de som, duas lâmpadas, duas forças em uma viga. Onde ele vale, resolve-se cada causa separada e soma-se no fim. Onde não vale, tudo fica muito mais difícil.

## Treine

**1.** $T(1, 0) = (0, 1)$ e $T(0, 1) = (-1, 0)$. Quanto é $T(3, 2)$?

> [!resposta] Ver a resposta
>
> Na base: $(3, 2) = 3(1, 0) + 2(0, 1)$.
>
> $T(3, 2) = 3(0, 1) + 2(-1, 0) = (0, 3) + (-2, 0)$
>
> $= (-2, 3)$: um giro de 90°.

**2.** $T(2, 0) = (6, 4)$. Quanto é $T(1, 0)$?

> [!resposta] Ver a resposta
>
> $(1, 0) = \frac{1}{2}(2, 0)$, e o $\frac{1}{2}$ sai de $T$.
>
> $T(1, 0) = \frac{1}{2}(6, 4) = (3, 2)$.

**3.** Existe $T$ linear com $T(1, 0) = (1, 1)$, $T(0, 1) = (2, 0)$ e $T(1, 1) = (5, 5)$?

> [!resposta] Ver a resposta
>
> Os dois primeiros formam uma base e já decidem tudo: $(1, 1) = (1, 0) + (0, 1)$.
>
> Então $T(1, 1) = (1, 1) + (2, 0) = (3, 1)$, e não $(5, 5)$.
>
> **Não** existe.
