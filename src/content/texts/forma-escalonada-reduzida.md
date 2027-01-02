> [!definicao]
>
> Uma matriz está na **forma escalonada reduzida** quando, além de ser escada, cada **pivô vale 1** e é o **único** número diferente de zero na sua coluna. Chegar até ela é o método de **Gauss-Jordan**.

> [!analogia] Lavar ou lavar e guardar
>
> O [escalonamento](/conceitos/escalonamento) lava a louça e deixa no escorredor: falta guardar. A forma reduzida lava, seca e **guarda**: abriu o armário, está tudo no lugar. Dá mais trabalho antes, e nenhum depois.

```figura
titulo: Limpar para baixo, depois para cima
plano: 0 8 -0.4 4.4
altura: igual
eixos: nenhum
passo: A escada: zeros só embaixo.
retangulo ambar: 1.5 3 1 1 | 1
retangulo neutro: 2.5 3 1 1 | 1
retangulo neutro: 3.5 3 1 1 | 1
retangulo lilas: 5 3 1 1 | 6
retangulo verde: 1.5 2 1 1 | 0
retangulo ambar: 2.5 2 1 1 | 1
retangulo neutro: 3.5 2 1 1 | −2
retangulo lilas: 5 2 1 1 | −4
retangulo verde: 1.5 1 1 1 | 0
retangulo verde: 2.5 1 1 1 | 0
retangulo ambar: 3.5 1 1 1 | −7
retangulo lilas: 5 1 1 1 | −21
passo: Divida a última por −7: pivô 1.
retangulo ambar: 1.5 3 1 1 | 1
retangulo neutro: 2.5 3 1 1 | 1
retangulo neutro: 3.5 3 1 1 | 1
retangulo lilas: 5 3 1 1 | 6
retangulo verde: 1.5 2 1 1 | 0
retangulo ambar: 2.5 2 1 1 | 1
retangulo neutro: 3.5 2 1 1 | −2
retangulo lilas: 5 2 1 1 | −4
retangulo verde: 1.5 1 1 1 | 0
retangulo verde: 2.5 1 1 1 | 0
retangulo ambar: 3.5 1 1 1 | 1
retangulo lilas: 5 1 1 1 | 3
passo: Zeros em cima do terceiro pivô.
retangulo ambar: 1.5 3 1 1 | 1
retangulo neutro: 2.5 3 1 1 | 1
retangulo verde: 3.5 3 1 1 | 0
retangulo lilas: 5 3 1 1 | 3
retangulo verde: 1.5 2 1 1 | 0
retangulo ambar: 2.5 2 1 1 | 1
retangulo verde: 3.5 2 1 1 | 0
retangulo lilas: 5 2 1 1 | 2
retangulo verde: 1.5 1 1 1 | 0
retangulo verde: 2.5 1 1 1 | 0
retangulo ambar: 3.5 1 1 1 | 1
retangulo lilas: 5 1 1 1 | 3
passo: E em cima do segundo. A resposta está escrita: 1, 2, 3.
retangulo ambar: 1.5 3 1 1 | 1
retangulo verde: 2.5 3 1 1 | 0
retangulo verde: 3.5 3 1 1 | 0
retangulo lilas: 5 3 1 1 | 1
retangulo verde: 1.5 2 1 1 | 0
retangulo ambar: 2.5 2 1 1 | 1
retangulo verde: 3.5 2 1 1 | 0
retangulo lilas: 5 2 1 1 | 2
retangulo verde: 1.5 1 1 1 | 0
retangulo verde: 2.5 1 1 1 | 0
retangulo ambar: 3.5 1 1 1 | 1
retangulo lilas: 5 1 1 1 | 3
```

Veja a conta completa com o sistema $x + 2y = 7$, $3x + 8y = 27$:

```conta
Da matriz até a resposta pronta
\left(\begin{array}{rr|r} 1 & 2 & 7 \\ 3 & 8 & 27 \end{array}\right) | o sistema em forma de matriz; o pivô é o 1
\left(\begin{array}{rr|r} 1 & 2 & 7 \\ 0 & 2 & 6 \end{array}\right) | $L_2 \to L_2 - 3L_1$: $3 - 3$, $8 - 6$ e $27 - 21$. Já é escada
\left(\begin{array}{rr|r} 1 & 2 & 7 \\ 0 & 1 & 3 \end{array}\right) | $L_2 \to \frac{1}{2}L_2$: o pivô passa a valer 1
\left(\begin{array}{rr|r} 1 & 0 & 1 \\ 0 & 1 & 3 \end{array}\right) | $L_1 \to L_1 - 2L_2$: zero **em cima** do pivô; $7 - 2 \cdot 3 = 1$
x = 1 \quad y = 3 | leia direto: cada linha só tem uma letra
```

Confira: $1 + 2 \cdot 3 = 7$ e $3 \cdot 1 + 8 \cdot 3 = 27$.

## O exemplo difícil: letras livres

**Resolva o sistema de matriz reduzida**

$$
\left(\begin{array}{rrrr|r} 1 & 2 & 0 & 3 & 4 \\ 0 & 0 & 1 & -1 & 5 \end{array}\right)
$$

### 1. Onde há pivô?

Colunas 1 e 3: $x$ e $z$

### 2. Quem é livre?

Colunas 2 e 4: $y$ e $w$

### 3. Dê nomes

$y = s$ e $w = t$

### 4. Isole as presas

$x = 4 - 2s - 3t$, $z = 5 + t$

---

O passo 4, devagar:

```conta
Isolar as letras presas
x + 2y + 3w = 4 | a linha 1, com as letras de volta; o 0 apaga o $z$
x = 4 - 2y - 3w | passe as livres para a direita, com o sinal trocado
x = 4 - 2s - 3t | use os nomes $y = s$ e $w = t$
z - w = 5 | a linha 2
z = 5 + t | o $-w$ passa somando
```

Você escolhe $s$ e $t$ como quiser, e as outras duas se ajustam:

```conta
Duas escolhas, duas soluções
s = 1, \; t = 0 | primeira escolha
x = 4 - 2 - 0 = 2 \quad z = 5 + 0 = 5 | a solução é $(2, 1, 5, 0)$
2 + 2 \cdot 1 + 3 \cdot 0 = 4 \quad 5 - 0 = 5 | confira nas duas equações
s = 0, \; t = 1 | segunda escolha
x = 4 - 0 - 3 = 1 \quad z = 5 + 1 = 6 | a solução é $(1, 0, 6, 1)$
1 + 2 \cdot 0 + 3 \cdot 1 = 4 \quad 6 - 1 = 5 | confira de novo: as duas servem
```

**Infinitas** soluções, todas na mesma fórmula.

## Escrever em vetores

Separe o que é fixo, o que tem $s$ e o que tem $t$. Escreva cada letra com os três pedaços, mesmo quando algum é zero:

```conta
Separar os três pedaços
x = 4 - 2s - 3t | fixo 4, depois $-2$ de $s$ e $-3$ de $t$
y = 0 + 1s + 0t | $y = s$: nada fixo, nada de $t$
z = 5 + 0s + 1t | fixo 5 e uma vez o $t$
w = 0 + 0s + 1t | $w = t$
```

Agora leia cada pedaço em pé, como uma coluna:

$$
\begin{pmatrix} x \\ y \\ z \\ w \end{pmatrix} = \begin{pmatrix} 4 \\ 0 \\ 5 \\ 0 \end{pmatrix} + s\begin{pmatrix} -2 \\ 1 \\ 0 \\ 0 \end{pmatrix} + t\begin{pmatrix} -3 \\ 0 \\ 1 \\ 1 \end{pmatrix}
$$

Um ponto de partida e duas direções: é a [forma paramétrica](/conceitos/retas-no-espaco) de um **plano**. Duas letras livres, duas dimensões de liberdade.

> [!nao] O sinal troca ao isolar
>
> A linha diz $x + 2y + 3w = 4$. Passando para o outro lado, viram $-2y$ e $-3w$. O vetor da direção leva os **opostos** dos números da matriz.

> [!sim] Presa ou livre em um olhar
>
> Marque os pivôs com um círculo. Coluna com círculo, letra presa. Coluna sem círculo, letra **livre**.

## Só existe uma

Uma matriz tem muitas formas escalonadas: depende das jogadas de cada um. A forma **reduzida** é única. Dois alunos por caminhos diferentes chegam ao **mesmo** resultado. Por isso ela é boa para conferir e para comparar sistemas: mesma forma reduzida, mesmas soluções.

## Qual usar?

| Quero | Pare em |
| --- | --- |
| resolver uma vez | escada e substituição |
| ver letras livres | reduzida |
| achar a [inversa](/conceitos/calcular-a-matriz-inversa) | reduzida |
| contar pivôs | escada |

A reduzida faz cerca de 50% mais contas. Um computador que resolve um sistema grande prefere a escada.

## Treine

**1.** Está reduzida? $\begin{pmatrix} 1 & 4 & 0 \\ 0 & 0 & 1 \end{pmatrix}$

> [!resposta] Ver a resposta
>
> Os pivôs são o 1 da coluna 1 e o 1 da coluna 3.
>
> Coluna 1: $(1, 0)$, com zero embaixo. Coluna 3: $(0, 1)$, com zero em cima.
>
> **Sim**, está reduzida. O 4 não está em coluna de pivô, e pode ficar.

**2.** Está? $\begin{pmatrix} 1 & 0 & 2 \\ 0 & 3 & 1 \end{pmatrix}$

> [!resposta] Ver a resposta
>
> O segundo pivô é 3, e devia ser 1: **não** está.
>
> Falta $L_2 \to \frac{1}{3}L_2$:
>
> $$
> \begin{pmatrix} 1 & 0 & 2 \\ 0 & 1 & \frac{1}{3} \end{pmatrix}
> $$
>
> Agora sim.

**3.** Solução de $\left(\begin{array}{rrr|r} 1 & 0 & -2 & 3 \\ 0 & 1 & 1 & 4 \end{array}\right)$.

> [!resposta] Ver a resposta
>
> Há pivô nas colunas 1 e 2. A letra $z$ é livre: $z = t$.
>
> Linha 1: $x - 2t = 3$, então $x = 3 + 2t$.
>
> Linha 2: $y + t = 4$, então $y = 4 - t$.
>
> São os pontos $(3 + 2t,\; 4 - t,\; t)$: uma **reta**. Com $t = 1$, dá $(5, 3, 1)$, e $5 - 2 = 3$, $3 + 1 = 4$.
