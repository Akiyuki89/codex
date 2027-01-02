> [!definicao]
>
> Dados dois subespaços $U$ e $W$:

- **interseção** $U \cap W$: os vetores que estão **nos dois**;
- **soma** $U + W$: todos os vetores $\vec{u} + \vec{w}$, com um de cada.

Os dois resultados são subespaços.

> [!analogia] Rua e avenida
>
> Quem só anda na rua Norte-Sul e quem só anda na avenida Leste-Oeste têm **um** ponto em comum: a esquina. É a interseção. Mas se você puder usar as duas, uma depois da outra, chega a **qualquer** quarteirão da cidade. É a soma. A cidade inteira é bem maior que “as duas ruas juntas”.

```figura
titulo: Duas ruas, a cidade inteira
plano: -4.4 5 -3 4
altura: igual
controle: a -1.5 1.5 1 0.25
controle: b -1.5 1.5 1 0.25
leitura: {a}·(2, 1) da rua verde + {b}·(−1, 2) da rua lilás
segmento verde: -4.4 -2.2 5 2.5
segmento lilas: 1.5 -3 -2 4
seta verde: 0 0 2*a a
seta lilas: 2*a a 2*a-b a+2*b
seta ambar: 0 0 2*a-b a+2*b
ponto neutro: 0 0
```

## A interseção

Se um vetor cumpre as regras de $U$ **e** as de $W$, junte as equações em um sistema. Dois planos pela origem se cortam em uma reta pela origem: é a [quina](/conceitos/dois-planos).

**$x + y + z = 0$ e $x - y + z = 0$:**

```conta
Achar a reta comum
(x + y + z) - (x - y + z) = 0 - 0 | subtraia a segunda da primeira
2y = 0 \;\Rightarrow\; y = 0 | $x$ e $z$ somem
x + 0 + z = 0 \;\Rightarrow\; z = -x | volte à primeira com $y = 0$
(x, y, z) = (x, 0, -x) | só o $x$ é livre
= x\,(1, 0, -1) | a interseção são os múltiplos desta seta: uma reta
```

A interseção **nunca é vazia**: o zero está sempre lá.

```conta
Por que a interseção é subespaço
\vec{p}, \vec{q} \in U \text{ e } \vec{p}, \vec{q} \in W | dois vetores que estão nos dois conjuntos
\vec{p} + \vec{q} \in U | porque $U$ é fechado para a soma
\vec{p} + \vec{q} \in W | porque $W$ também é
\vec{p} + \vec{q} \in U \cap W | está nos dois: a soma não escapou. Com múltiplos é igual
```

## A união falha

Os dois eixos juntos não formam um subespaço: $(1, 0) + (0, 1)$ está fora. A **soma** é o menor subespaço que contém os dois. Ela completa o que faltava.

> [!nao] Soma não é união
>
> $U + W$ contém a união e muito mais. Na figura, a união são as duas ruas, e a soma é o plano todo.

## Contar dimensões

$$
\dim(U + W) = \dim U + \dim W - \dim(U \cap W)
$$

É a mesma regra de contar pessoas: 20 falam inglês, 15 falam espanhol, 5 falam os dois. São $20 + 15 - 5 = 30$ pessoas. Quem está nos dois foi contado duas vezes.

Nos subespaços, o que se conta são as setas de uma [base](/conceitos/base-de-um-espaco-vetorial):

```conta
De onde vem a fórmula
\vec{i}_1, \ldots, \vec{i}_r | uma base da interseção, com $r$ setas
U: \; \vec{i}_1, \ldots, \vec{i}_r, \vec{u}_1, \ldots, \vec{u}_p | complete até uma base de $U$: $\dim U = r + p$
W: \; \vec{i}_1, \ldots, \vec{i}_r, \vec{w}_1, \ldots, \vec{w}_q | complete até uma base de $W$: $\dim W = r + q$
U + W: \; \vec{i}\text{s}, \vec{u}\text{s} \text{ e } \vec{w}\text{s} | juntas, estas geram a soma, e nenhuma sobra
r + p + q = (r + p) + (r + q) - r | conte: as setas da interseção não entram duas vezes
```

```conta
Com números, no espaço
U: \; z = 0 \quad \text{base } (1, 0, 0), (0, 1, 0) | o chão: $\dim U = 2$
W: \; x = 0 \quad \text{base } (0, 1, 0), (0, 0, 1) | uma parede: $\dim W = 2$
U \cap W: \; (0, 1, 0) | o que está nos dois: 1 seta
U + W: \; (1, 0, 0), (0, 1, 0), (0, 0, 1) | juntas sem repetir: 3 setas, o espaço todo
2 + 2 - 1 = 3 | a fórmula confirma
```

**Dois planos diferentes pela origem, em 3D.** A soma é o espaço todo:

$$
3 = 2 + 2 - \dim(U \cap W)
$$

Logo a interseção tem dimensão 1: uma **reta**. Provado sem desenho e sem sistema.

> [!sim] Um resultado que ninguém enxerga
>
> Em $\mathbb{R}^4$, dois planos podem se cortar em **um ponto só**: $4 = 2 + 2 - 0$. No nosso mundo é impossível, e a conta garante.

## Soma direta

Quando a interseção é só o zero, a soma se chama **direta**, e se escreve $U \oplus W$. A vantagem é que cada vetor se parte de **um único** jeito.

```conta
Por que só há um jeito
\vec{u}_1 + \vec{w}_1 = \vec{u}_2 + \vec{w}_2 | suponha duas divisões do mesmo vetor
\vec{u}_1 - \vec{u}_2 = \vec{w}_2 - \vec{w}_1 | junte os de $U$ de um lado e os de $W$ do outro
\text{os dois lados estão em } U \cap W | o da esquerda é de $U$, o da direita é de $W$, e são iguais
\vec{u}_1 - \vec{u}_2 = \vec{0} \quad \vec{w}_2 - \vec{w}_1 = \vec{0} | a interseção só tem o zero
\vec{u}_1 = \vec{u}_2 \quad \vec{w}_1 = \vec{w}_2 | as duas divisões eram a mesma
```

No plano, com as ruas $(2, 1)$ e $(-1, 2)$:

```conta
Partir $(3, 4)$ nas duas ruas
a\,(2, 1) + b\,(-1, 2) = (3, 4) | quanto andar em cada rua
2a - b = 3 \quad a + 2b = 4 | uma equação por coordenada
b = 2a - 3 | isole $b$ na primeira
a + 4a - 6 = 4 \;\Rightarrow\; a = 2 | troque na segunda: $5a = 10$
b = 2 \cdot 2 - 3 = 1 | um só par de medidas: $(3, 4) = (4, 2) + (-1, 2)$
```

Exemplos conhecidos:

- o plano é a soma direta dos dois eixos;
- toda matriz quadrada se parte, de um só jeito, em [simétrica mais antissimétrica](/conceitos/tipos-de-matrizes);
- toda função se parte em par mais ímpar;
- um subespaço e o seu [complemento ortogonal](/conceitos/complemento-ortogonal).

**Quando não é direta:** com dois planos em 3D, um vetor da reta comum pode ser posto em um ou em outro. Há infinitas divisões. Com o chão $z = 0$ e a parede $x = 0$, o vetor $(1, 2, 3)$ é $(1, 2, 0) + (0, 0, 3)$, e também é $(1, 0, 0) + (0, 2, 3)$.

## Treine

**1.** Interseção de $y = 0$ com $x = 0$ no plano.

> [!resposta] Ver a resposta
>
> Um ponto nos dois tem $y = 0$ e $x = 0$: é $(0, 0)$.
>
> Só a **origem**. A soma dos dois eixos é direta, e dá o plano.

**2.** $\dim U = 3$, $\dim W = 4$, dentro de $\mathbb{R}^5$. O menor tamanho da interseção?

> [!resposta] Ver a resposta
>
> Isole a interseção na fórmula: $\dim(U \cap W) = 3 + 4 - \dim(U + W)$.
>
> A soma está dentro de $\mathbb{R}^5$: no máximo 5.
>
> No mínimo, $7 - 5 =$ **2**.

**3.** Uma reta e um plano pela origem, com a reta fora do plano. A soma é direta?

> [!resposta] Ver a resposta
>
> A reta fora do plano só o encontra na origem: a interseção tem dimensão 0.
>
> $\dim(U + W) = 1 + 2 - 0 = 3$.
>
> **Sim**, é direta, e dá o espaço inteiro.
