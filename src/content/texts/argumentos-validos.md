> [!definicao]
>
> Um **argumento** tem **premissas** e uma **conclusão**. Ele é **válido** se é impossível as premissas serem todas verdadeiras e a conclusão, falsa.

> [!analogia] O trilho do trem
>
> A premissa é a estação de partida, a regra é o trilho, a conclusão é a estação de chegada. Se o trilho é bom e o trem saiu, ele **tem** de chegar. A validade fala do trilho. Se o trem nunca saiu da estação, porque a premissa era falsa, não culpe o trilho.

```figura
titulo: Modus ponens e modus tollens
plano: 0 10 0 5
altura: 220
eixos: nenhum
passo: Tenho P e a seta: chego em Q.
disco verde: 1.6 2.5 0.8 | P
seta verde: 2.6 2.5 7.2 2.5
disco verde: 8.3 2.5 0.8 | Q
texto verde: 5 3.3 | se P, então Q
passo: Q falhou: volto pela mesma seta e derrubo P.
disco erro: 1.6 2.5 0.8 | ¬P
seta erro: 7.2 2.5 2.6 2.5
disco erro: 8.3 2.5 0.8 | ¬Q
texto erro: 5 3.3 | se não Q, então não P
```

## As regras de ouro

**Modus ponens** (seguir a seta):

$$
P \to Q, \quad P \quad\therefore\quad Q
$$

Se chove, a rua molha. Chove. Logo, a rua molha.

**Modus tollens** (voltar derrubando):

$$
P \to Q, \quad \neg Q \quad\therefore\quad \neg P
$$

Se chove, a rua molha. A rua está seca. Logo, não chove.

**Silogismo hipotético** (emendar setas):

$$
P \to Q, \quad Q \to R \quad\therefore\quad P \to R
$$

Se chove, a rua molha. Se a rua molha, o trânsito para. Logo, se chove, o trânsito para.

**Silogismo disjuntivo** (eliminar):

$$
P \lor Q, \quad \neg P \quad\therefore\quad Q
$$

A chave está na bolsa ou na mesa. Na bolsa, não está. Logo, na mesa.

## Como testar

Procure uma linha da tabela em que **todas** as premissas são V e a conclusão é F. Achou? Inválido. Não existe? Válido.

**Modus tollens, testado.** Premissas: $P \to Q$ e $\neg Q$. Conclusão: $\neg P$.

$$
\begin{array}{cc|cc|c} P & Q & P \to Q & \neg Q & \neg P \\ \hline \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \erro{\text{F}} & \erro{\text{F}} \\ \verde{\text{V}} & \erro{\text{F}} & \erro{\text{F}} & \verde{\text{V}} & \erro{\text{F}} \\ \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} & \erro{\text{F}} & \verde{\text{V}} \\ \erro{\text{F}} & \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} \end{array}
$$

Só a última linha tem as duas premissas V, e nela a conclusão também é V. **Válido.**

```conta
O silogismo hipotético, sem montar oito linhas
\text{suponha } P \to R \text{ falsa} | procure uma linha ruim: conclusão F
P = V, \quad R = F | é o único jeito de uma seta ser falsa
P \to Q = V \Rightarrow Q = V | a primeira premissa tem de ser V, e $P$ é V
(Q \to R) = V \to F = F | a segunda premissa ficou **falsa**
\text{não existe linha ruim} | nunca as duas premissas são V com a conclusão F: válido
```

**Um inválido, testado.** “Se estudo, passo. Passei. Logo, estudei.” Na linha $P = F$, $Q = V$: $P \to Q = V$, $Q = V$, e a conclusão $P = F$. Achamos uma linha ruim.

## Válido e verdadeiro são coisas diferentes

“Todo peixe voa. A sardinha é um peixe. Logo, a sardinha voa.” O trilho está perfeito: argumento **válido**. A premissa é maluca, e a conclusão saiu maluca.

Para confiar na conclusão, você precisa das duas coisas: forma válida **e** premissas verdadeiras. A isso se chama argumento **correto** (ou sólido).

> [!sim] Encadear é demonstrar
>
> Uma [demonstração](/conceitos/o-que-e-uma-demonstracao) é uma fila desses passos. Cada um, sozinho, é bobo. Juntos, chegam longe.

## Treine

**1.** “Se é feriado, o banco fecha. O banco abriu.” O que se conclui? Com que regra?

> [!resposta] Ver a resposta
>
> $P$: é feriado. $Q$: o banco fecha. Temos $P \to Q$ e $\neg Q$.
>
> Pelo modus tollens, $\neg P$: **não** é feriado.

**2.** “Vou de carro ou de metrô. O carro quebrou.” E agora?

> [!resposta] Ver a resposta
>
> $C \lor M$ e $\neg C$.
>
> Sobra $M$: vou de **metrô**. É o silogismo disjuntivo.

**3.** “Se estudo, passo. Passei. Logo, estudei.” É válido?

> [!resposta] Ver a resposta
>
> **Não**: pode ter passado por sorte. É uma [falácia](/conceitos/falacias-logicas).
