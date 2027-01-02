> [!definicao]
>
> O **vetor de $A$ até $B$** é o que falta andar para sair de $A$ e chegar em $B$:

$$
\overrightarrow{AB} = B - A = (x_B - x_A,\; y_B - y_A)
$$

> [!analogia] Quanto falta para chegar
>
> Você está no quilômetro 30 e vai ao 100. Faltam $100 - 30 = 70$. **Chegada menos saída.** Na volta, $30 - 100 = -70$: a mesma distância, no outro sentido. No plano é a mesma conta, uma para o lado e outra para cima.

```figura
titulo: Arraste a chegada
plano: -1 7.6 -1 5.6
altura: igual
controle: p -0.5 7 6 0.5
controle: q -0.5 5 4 0.5
leitura: AB = ({p}, {q}) − (2, 1) = ({p-2}, {q-1})
tracejado lilas: 2 1 p 1
tracejado lilas: p 1 p q
seta verde: 2 1 p q
ponto ambar: 2 1 | A @ 1.6 0.7
ponto ambar: p q | B
```

## De onde vem a conta

```conta
O que falta para chegar
A + \overrightarrow{AB} = B | sair de $A$ e andar o vetor leva a $B$: é isso que ele significa
\overrightarrow{AB} = B - A | passe o $A$ para o outro lado
\overrightarrow{AB} = (x_B - x_A,\; y_B - y_A) | faça a conta em cada coordenada
```

## Passo a passo

**De $A(2, 1)$ a $B(6, 4)$.**

### 1. Horizontal

$6 - 2 = 4$

### 2. Vertical

$4 - 1 = 3$

### 3. O vetor

$\overrightarrow{AB} = (4, 3)$

### 4. O tamanho

$\sqrt{16 + 9} = 5$: a [distância](/conceitos/distancia-entre-dois-pontos) entre os dois

> [!nao] A ordem confunde
>
> $\overrightarrow{AB}$ começa em $A$, e a conta começa por $B$. É **fim menos começo**. Para conferir: some o vetor ao ponto de partida. $(2, 1) + (4, 3) = (6, 4)$ ✓. Se não chegou em $B$, inverteu.

## Ponto e vetor não são a mesma coisa

| | Ponto | Vetor |
| --- | --- | --- |
| responde | **onde**? | **quanto anda**? |
| exemplo | endereço | instrução |
| depende da origem | sim | não |

As contas que fazem sentido:

- ponto $-$ ponto $=$ vetor;
- ponto $+$ vetor $=$ ponto;
- vetor $+$ vetor $=$ vetor;
- ponto $+$ ponto: **nada**. Somar dois endereços não dá endereço.

> [!atencao] Vetor posição
>
> O vetor que vai da origem até $P$ tem as mesmas coordenadas de $P$. Por isso os livros misturam os dois. Funciona enquanto a origem não muda.

## Emendar

$$
\overrightarrow{AB} + \overrightarrow{BC} = \overrightarrow{AC}
$$

```conta
Por que a letra do meio some
\overrightarrow{AB} + \overrightarrow{BC} = (B - A) + (C - B) | chegada menos saída, duas vezes
= C - A | o $B$ cancela com o $-B$
= \overrightarrow{AC} | é a seta que vai direto
```

Com $A = (0, 1)$, $B = (3, 2)$ e $C = (4, 6)$: $(3, 1) + (1, 4) = (4, 5)$, e o caminho direto é $(4 - 0,\; 6 - 1) = (4, 5)$.

A letra do meio some. Conta de volta: $\overrightarrow{AC} - \overrightarrow{AB} = \overrightarrow{BC}$. E dando a volta em qualquer polígono, a soma é $\vec{0}$: você voltou para casa.

## O que dá para resolver só com isso

**É paralelogramo?** $ABCD$ é, se $\overrightarrow{AB} = \overrightarrow{DC}$ (note a ordem $D \to C$). Com $A(0, 0)$, $B(4, 1)$, $C(6, 4)$ e $D(2, 3)$: $\overrightarrow{AB} = (4, 1)$ e $\overrightarrow{DC} = (6 - 2,\; 4 - 3) = (4, 1)$. É.

**[Alinhados](/conceitos/tres-pontos-alinhados)?** Se $\overrightarrow{AC}$ é múltiplo de $\overrightarrow{AB}$. Com $A(1, 1)$, $B(3, 2)$ e $C(7, 4)$: $\overrightarrow{AB} = (2, 1)$ e $\overrightarrow{AC} = (6, 3) = 3\,(2, 1)$. Estão.

**Um ponto no caminho.** A 25% da ida, $P = A + 0,25\,\overrightarrow{AB}$.

```conta
A 25% do caminho de $(2, 1)$ a $(6, 4)$
\overrightarrow{AB} = (6 - 2,\; 4 - 1) = (4, 3) | o caminho todo
0,25 \cdot (4, 3) = (1;\; 0,75) | um quarto dele
P = (2 + 1;\; 1 + 0,75) | some à saída
P = (3;\; 1,75) | o ponto do caminho
```

É assim que um jogo anima um objeto indo de um lugar a outro.

> [!sim] Mirar
>
> Para o inimigo do jogo olhar para você: o vetor é **você menos ele**. Divida pelo tamanho e tem a [direção](/conceitos/vetor-unitario). Multiplique pela velocidade e ele te segue.

```conta
Perseguir a 2 unidades por segundo
\text{você} - \text{ele} = (7, 5) - (1, -3) = (6, 8) | a seta do inimigo em $(1, -3)$ até você em $(7, 5)$
\sqrt{6^2 + 8^2} = 10 | o tamanho dela
\frac{(6, 8)}{10} = (0,6;\; 0,8) | só o rumo, com tamanho 1
2 \cdot (0,6;\; 0,8) = (1,2;\; 1,6) | quanto ele anda em um segundo
```

## Treine

**1.** Vetor de $(5, -2)$ a $(1, 1)$.

> [!resposta] Ver a resposta
>
> Chegada menos saída:
>
> $$
> (1 - 5,\; 1 - (-2)) = (-4, 3)
> $$
>
> Confira: $(5, -2) + (-4, 3) = (1, 1)$.
>
> **$(-4, 3)$**.

**2.** $\overrightarrow{AB} = (3, 7)$ e $B = (4, 4)$. Quem é $A$?

> [!resposta] Ver a resposta
>
> De $\overrightarrow{AB} = B - A$ sai $A = B - \overrightarrow{AB}$.
>
> $$
> A = (4 - 3,\; 4 - 7)
> $$
>
> **$A = (1, -3)$**.

**3.** Simplifique $\overrightarrow{PQ} + \overrightarrow{QR} + \overrightarrow{RP}$.

> [!resposta] Ver a resposta
>
> $\overrightarrow{PQ} + \overrightarrow{QR} = \overrightarrow{PR}$: a letra do meio some.
>
> $\overrightarrow{PR} + \overrightarrow{RP} = \overrightarrow{PP}$, ida e volta.
>
> **$\vec{0}$**.
