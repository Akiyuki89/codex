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

Você escolhe $s$ e $t$ como quiser, e as outras duas se ajustam. Com $s = 1$, $t = 0$: $(2, 1, 5, 0)$. Com $s = 0$, $t = 1$: $(1, 0, 6, 1)$. **Infinitas** soluções, todas na mesma fórmula.

## Escrever em vetores

Separe o que é fixo, o que tem $s$ e o que tem $t$:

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
> **Sim.** O 4 não está em coluna de pivô, e pode ficar.

**2.** Está? $\begin{pmatrix} 1 & 0 & 2 \\ 0 & 3 & 1 \end{pmatrix}$

> [!resposta] Ver a resposta
>
> **Não**: o segundo pivô é 3, e devia ser 1.

**3.** Solução de $\left(\begin{array}{rrr|r} 1 & 0 & -2 & 3 \\ 0 & 1 & 1 & 4 \end{array}\right)$.

> [!resposta] Ver a resposta
>
> $z = t$, $x = 3 + 2t$, $y = 4 - t$: uma reta.
