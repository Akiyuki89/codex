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

A letra do meio some. Conta de volta: $\overrightarrow{AC} - \overrightarrow{AB} = \overrightarrow{BC}$. E dando a volta em qualquer polígono, a soma é $\vec{0}$: você voltou para casa.

## O que dá para resolver só com isso

**É paralelogramo?** $ABCD$ é, se $\overrightarrow{AB} = \overrightarrow{DC}$ (note a ordem $D \to C$).

**[Alinhados](/conceitos/tres-pontos-alinhados)?** Se $\overrightarrow{AC}$ é múltiplo de $\overrightarrow{AB}$.

**Um ponto no caminho.** A 25% da ida, $P = A + 0,25\,\overrightarrow{AB}$. De $(2, 1)$ a $(6, 4)$: $(3,\; 1,75)$. É assim que um jogo anima um objeto indo de um lugar a outro.

> [!sim] Mirar
>
> Para o inimigo do jogo olhar para você: o vetor é **você menos ele**. Divida pelo tamanho e tem a [direção](/conceitos/vetor-unitario). Multiplique pela velocidade e ele te segue.

## Treine

**1.** Vetor de $(5, -2)$ a $(1, 1)$.

> [!resposta] Ver a resposta
>
> $(-4, 3)$.

**2.** $\overrightarrow{AB} = (3, 7)$ e $B = (4, 4)$. Quem é $A$?

> [!resposta] Ver a resposta
>
> $(1, -3)$.

**3.** Simplifique $\overrightarrow{PQ} + \overrightarrow{QR} + \overrightarrow{RP}$.

> [!resposta] Ver a resposta
>
> $\vec{0}$.
