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

**$x + y + z = 0$ e $x - y + z = 0$.** Subtraia: $2y = 0$, e $z = -x$. A interseção são os múltiplos de $(1, 0, -1)$.

A interseção **nunca é vazia**: o zero está sempre lá.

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

No plano, com as ruas $(2, 1)$ e $(-1, 2)$: $(3, 4) = 2(2, 1) + 1(-1, 2)$, e não há outra forma.

Exemplos conhecidos:

- o plano é a soma direta dos dois eixos;
- toda matriz quadrada se parte, de um só jeito, em [simétrica mais antissimétrica](/conceitos/tipos-de-matrizes);
- toda função se parte em par mais ímpar;
- um subespaço e o seu [complemento ortogonal](/conceitos/complemento-ortogonal).

**Quando não é direta:** com dois planos em 3D, um vetor da reta comum pode ser posto em um ou em outro. Há infinitas divisões.

## Treine

**1.** Interseção de $y = 0$ com $x = 0$ no plano.

> [!resposta] Ver a resposta
>
> Só a **origem**.

**2.** $\dim U = 3$, $\dim W = 4$, dentro de $\mathbb{R}^5$. O menor tamanho da interseção?

> [!resposta] Ver a resposta
>
> A soma tem no máximo 5: $3 + 4 - 5 = 2$.

**3.** Uma reta e um plano pela origem, com a reta fora do plano. A soma é direta?

> [!resposta] Ver a resposta
>
> **Sim**, e dá o espaço inteiro: $1 + 2 = 3$.
