> [!definicao]
>
> As duas regras da linearidade se juntam em uma:

$$
T(a\vec{u} + b\vec{v}) = a\,T(\vec{u}) + b\,T(\vec{v})
$$

A [mistura](/conceitos/combinacao-linear) passa **por dentro** de $T$, com os mesmos coeficientes.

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

## Descobrir o todo pela base

**$T(1, 0) = (2, 1)$ e $T(0, 1) = (-1, 2)$. Quanto é $T(5, 3)$?**

### 1. Escreva na base

$(5, 3) = 5(1, 0) + 3(0, 1)$

### 2. Passe por dentro

$5(2, 1) + 3(-1, 2)$

### 3. Some

$(7, 11)$

## Com uma base diferente

**$T(1, 1) = (3, 0)$ e $T(1, -1) = (1, 2)$. Quanto é $T(4, 2)$?**

Ache a receita: $a + b = 4$ e $a - b = 2$, então $a = 3$ e $b = 1$. Agora, $3(3, 0) + (1, 2) = (10, 2)$.

Vale com **qualquer** [base](/conceitos/base-de-um-espaco-vetorial). E ao contrário: escolha destinos quaisquer para os vetores da base, e existe **uma e só uma** transformação linear que faz isso.

> [!nao] Tem de ser base
>
> Saber $T(1, 2)$ e $T(2, 4)$ não decide nada sobre $(1, 0)$: são a mesma informação. E destinos **contraditórios**, como $T(1, 2) = (1, 1)$ e $T(2, 4) = (5, 0)$, não têm transformação linear nenhuma.

## Propriedades que saem de graça

| Fato | Por quê |
| --- | --- |
| $T(\vec{0}) = \vec{0}$ | use $k = 0$ |
| $T(-\vec{v}) = -T(\vec{v})$ | use $k = -1$ |
| $T(\vec{u} - \vec{v}) = T(\vec{u}) - T(\vec{v})$ | junte as duas |
| subespaço vai em subespaço | misturas vão em misturas |
| dependentes vão em dependentes | a relação passa por dentro |

A volta da última é falsa: independentes **podem** virar dependentes. É o que faz a sombra.

## Construir umas com as outras

Se $S$ e $T$ são lineares, também são:

- a soma, $(S + T)(\vec{v}) = S(\vec{v}) + T(\vec{v})$;
- o múltiplo, $(kT)(\vec{v}) = k\,T(\vec{v})$;
- a **composta**, $S(T(\vec{v}))$: uma [depois da outra](/conceitos/compor-e-desfazer-transformacoes);
- a **inversa**, quando existe.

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
> $3(0, 1) + 2(-1, 0) = (-2, 3)$: um giro de 90°.

**2.** $T(2, 0) = (6, 4)$. Quanto é $T(1, 0)$?

> [!resposta] Ver a resposta
>
> Metade: $(3, 2)$.

**3.** Existe $T$ linear com $T(1, 0) = (1, 1)$, $T(0, 1) = (2, 0)$ e $T(1, 1) = (5, 5)$?

> [!resposta] Ver a resposta
>
> **Não**: $T(1, 1)$ teria de ser $(3, 1)$.
