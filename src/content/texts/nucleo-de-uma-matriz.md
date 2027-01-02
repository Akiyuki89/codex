> [!definicao]
>
> O **núcleo** de $A$, ou **espaço nulo**, é o conjunto de todos os $\vec{x}$ com $A\vec{x} = \vec{0}$. Ele é sempre um [subespaço](/conceitos/subespacos-vetoriais).

> [!analogia] A sombra no chão
>
> O Sol a pino projeta a sua sombra. Suba em um banquinho: a sombra **não muda**. A altura é invisível para a sombra. O núcleo é a coleção dos movimentos que a matriz não vê: aqui, tudo o que é vertical. E, olhando só a sombra, ninguém descobre a sua altura.

```figura
titulo: Alturas diferentes, a mesma sombra
plano: -3.6 4 -2.2 3.8
altura: igual
eixos: nenhum
controle: h 0 3 1.5 0.25
leitura: (1, 1.4, {h}) vai para (1, 1.4, 0), qualquer que seja a altura
superficie3 neutro: u v 0 -2.2 2.2 -2.2 2.2
segmento3 lilas: 0 0 0 0 0 3 | núcleo
seta3 verde: 0 0 0 1 1.4 h
tracejado3 neutro: 1 1.4 h 1 1.4 0
seta3 ambar: 0 0 0 1 1.4 0
```

```conta
Por que o núcleo é um subespaço
A\vec{0} = \vec{0} | o zero está lá
A(\vec{u} + \vec{v}) = A\vec{u} + A\vec{v} | some dois vetores do núcleo e aplique a matriz
= \vec{0} + \vec{0} = \vec{0} | a soma também vai para zero
A(k\vec{u}) = k\,A\vec{u} = k\vec{0} = \vec{0} | e o múltiplo também
```

## Achar o núcleo

**$A = \begin{pmatrix} 1 & 2 & 1 & 4 \\ 2 & 4 & 3 & 9 \end{pmatrix}$.**

### 1. Reduza

$\begin{pmatrix} 1 & 2 & 0 & 3 \\ 0 & 0 & 1 & 1 \end{pmatrix}$

### 2. Livres

Sem pivô: $x_2 = s$, $x_4 = t$

### 3. Isole as presas

$x_1 = -2s - 3t$ e $x_3 = -t$

### 4. Separe

$s(-2, 1, 0, 0) + t(-3, 0, -1, 1)$

---

```conta
Os passos 1 e 3, abertos
\begin{pmatrix} 1 & 2 & 1 & 4 \\ 2 & 4 & 3 & 9 \end{pmatrix} | a matriz $A$
\begin{pmatrix} 1 & 2 & 1 & 4 \\ 0 & 0 & 1 & 1 \end{pmatrix} | $L_2 \to L_2 - 2L_1$: $4 - 4$, $3 - 2$ e $9 - 8$
\begin{pmatrix} 1 & 2 & 0 & 3 \\ 0 & 0 & 1 & 1 \end{pmatrix} | $L_1 \to L_1 - L_2$: a forma reduzida
x_1 + 2x_2 + 3x_4 = 0 | linha 1, com o lado direito zero
x_1 = -2s - 3t | passe as livres, com o sinal trocado
x_3 + x_4 = 0 \;\Rightarrow\; x_3 = -t | linha 2
```

```conta
Separar e conferir
(-2s - 3t,\; s,\; -t,\; t) | as quatro letras, na ordem
= s\,(-2, 1, 0, 0) + t\,(-3, 0, -1, 1) | o que tem $s$ e o que tem $t$
\begin{pmatrix} 1 & 2 & 1 & 4 \\ 2 & 4 & 3 & 9 \end{pmatrix} \begin{pmatrix} -2 \\ 1 \\ 0 \\ 0 \end{pmatrix} = \begin{pmatrix} -2+2 \\ -4+4 \end{pmatrix} = \begin{pmatrix} 0 \\ 0 \end{pmatrix} | o primeiro vai para zero
\begin{pmatrix} 1 & 2 & 1 & 4 \\ 2 & 4 & 3 & 9 \end{pmatrix} \begin{pmatrix} -3 \\ 0 \\ -1 \\ 1 \end{pmatrix} = \begin{pmatrix} 0 \\ 0 \end{pmatrix} | $-3 - 1 + 4$ e $-6 - 3 + 9$: o segundo também
```

A base do núcleo tem dois vetores, **um para cada letra livre**.

> [!sim] O atalho
>
> Para cada letra livre, ponha 1 nela, 0 nas outras livres, e leia as presas na forma reduzida com o **sinal trocado**.

## O que ele revela

Se $A\vec{x} = \vec{b}$ e $\vec{n}$ está no núcleo, então

$$
A(\vec{x} + \vec{n}) = \vec{b} + \vec{0} = \vec{b}
$$

Duas entradas, a mesma saída. Todas as soluções de um sistema são **uma solução mais o núcleo**.

```conta
Com números: $A = \begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}$
A\begin{pmatrix} -2 \\ 1 \end{pmatrix} = \begin{pmatrix} -2+2 \\ -4+4 \end{pmatrix} = \begin{pmatrix} 0 \\ 0 \end{pmatrix} | $(-2, 1)$ está no núcleo
A\begin{pmatrix} 3 \\ 0 \end{pmatrix} = \begin{pmatrix} 3 \\ 6 \end{pmatrix} | uma entrada e a sua saída
A\begin{pmatrix} 1 \\ 1 \end{pmatrix} = \begin{pmatrix} 1+2 \\ 2+4 \end{pmatrix} = \begin{pmatrix} 3 \\ 6 \end{pmatrix} | $(3, 0) + (-2, 1) = (1, 1)$: outra entrada, a mesma saída
```

| Núcleo | O que significa |
| --- | --- |
| só $\vec{0}$ | nada se perde: no máximo uma solução |
| uma reta | entradas em retas inteiras se confundem |
| tudo | a matriz é a nula |

Para uma matriz quadrada, núcleo só com o zero é o mesmo que [ter inversa](/conceitos/teorema-da-matriz-inversivel).

> [!nao] O núcleo mora na entrada
>
> $A$ é $2 \times 4$: o núcleo está em $\mathbb{R}^4$, onde vivem os $\vec{x}$. O [espaço coluna](/conceitos/espaco-coluna-e-espaco-linha) está em $\mathbb{R}^2$, onde vivem os $\vec{b}$. São mundos diferentes.

## Ele conta quem sobra

Um vetor do núcleo é uma [relação entre as colunas](/conceitos/dependencia-linear). $(-2, 1, 0, 0)$ diz: $-2 \cdot$ coluna 1 $+$ coluna 2 $= \vec{0}$. A coluna 2 é o dobro da 1. Núcleo só com o zero significa **colunas independentes**.

## O nome do tamanho

A dimensão do núcleo se chama **nulidade**. É o número de letras livres. No exemplo, 2.

## Para que se usa

- **Conferir erros:** em uma mensagem com dígitos extras, as mensagens válidas são o núcleo de uma matriz. Se $H\vec{x} \neq \vec{0}$, algo se corrompeu no caminho.
- **Química:** [balancear uma reação](/conceitos/sistemas-homogeneos) é achar um vetor do núcleo.
- **Circuitos e trânsito:** os fluxos que entram e saem igual em cada esquina formam um núcleo.
- **Robôs:** um braço com juntas demais pode se mexer **sem mover a mão**. Esses movimentos são o núcleo, e servem para desviar de obstáculos.

## Treine

**1.** Núcleo de $\begin{pmatrix} 1 & -1 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $1x - 1y = 0$ dá $x = y$.
>
> Os vetores são $(y, y) = y\,(1, 1)$: a **reta de $(1, 1)$**.

**2.** Núcleo de $\begin{pmatrix} 1 & 2 \\ 3 & 7 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $\det = 1 \cdot 7 - 2 \cdot 3 = 1$: tem inversa.
>
> De $A\vec{x} = \vec{0}$ vem $\vec{x} = A^{-1}\vec{0} = \vec{0}$.
>
> O núcleo é só o **zero**.

**3.** $A$ tem 7 colunas e 4 pivôs. Nulidade?

> [!resposta] Ver a resposta
>
> Cada coluna sem pivô é uma letra livre: $7 - 4 =$ **3**.
