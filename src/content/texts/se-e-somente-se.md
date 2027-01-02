> [!definicao]
>
> **P se, e somente se, Q** ($P \leftrightarrow Q$) é verdadeira quando $P$ e $Q$ têm **o mesmo valor**: as duas V ou as duas F.

> [!analogia] Rua de mão dupla
>
> O “se… então” é rua de **mão única**: de cachorro você chega em animal, mas de animal não volta para cachorro. O “se, e somente se” é rua de **mão dupla**. “Hoje é véspera de Natal se, e somente se, amanhã é Natal”: sabendo um lado, você sabe o outro, para lá e para cá.

```figura
titulo: Mão única e mão dupla
plano: 0 10 0 4.6
altura: 200
eixos: nenhum
disco verde: 1.4 3.3 0.6 | P
disco neutro: 5 3.3 0.6 | Q
seta verde: 2.1 3.3 4.3 3.3
texto neutro: 7.8 3.3 | se… então
disco verde: 1.4 1.2 0.6 | P
disco verde: 5 1.2 0.6 | Q
seta verde: 2.1 1.4 4.3 1.4
seta verde: 4.3 1 2.1 1
texto neutro: 7.9 1.2 | se, e só se
```

## A tabela

$$
\begin{array}{cc|c} P & Q & P \leftrightarrow Q \\ \hline \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} \\ \verde{\text{V}} & \erro{\text{F}} & \erro{\text{F}} \\ \erro{\text{F}} & \verde{\text{V}} & \erro{\text{F}} \\ \erro{\text{F}} & \erro{\text{F}} & \verde{\text{V}} \end{array}
$$

Ela é o contrário do ou exclusivo: aqui se pergunta “são **iguais**?”.

## Duas promessas em uma

$$
P \leftrightarrow Q \;\equiv\; (P \to Q) \land (Q \to P)
$$

$$
\begin{array}{cc|cc|c} P & Q & P \to Q & Q \to P & \text{os dois} \\ \hline \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} \\ \verde{\text{V}} & \erro{\text{F}} & \erro{\text{F}} & \verde{\text{V}} & \erro{\text{F}} \\ \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} & \erro{\text{F}} & \erro{\text{F}} \\ \erro{\text{F}} & \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} \end{array}
$$

A última coluna é V só quando $P$ e $Q$ são iguais: é a tabela do $P \leftrightarrow Q$.

- “**se** $Q$” é a volta: $Q \to P$.
- “**somente se** $Q$” é a ida: $P \to Q$.

## Exemplos

- “Um número é par **se, e somente se,** termina em 0, 2, 4, 6 ou 8.” Verdadeira nos dois sentidos.
- “Um número é múltiplo de 4 se, e somente se, é par.” **Falsa**: a ida vale, mas a volta falha no 6.

## Como provar

Faça duas provas, uma para cada sentido.

**“$n$ é par se, e somente se, $n + 1$ é ímpar.”**

### Ida

```conta
$n$ par leva a $n + 1$ ímpar
n = 2k | é o que “par” quer dizer: o dobro de um inteiro
n + 1 = 2k + 1 | some 1 dos dois lados
n + 1 \text{ é ímpar} | o dobro de um inteiro, mais 1: é a definição de ímpar
```

### Volta

```conta
$n + 1$ ímpar leva a $n$ par
n + 1 = 2k + 1 | é o que “ímpar” quer dizer
n = 2k | tire 1 dos dois lados
n \text{ é par} | o dobro de um inteiro
```

Com números: $n = 6$ é par, e $7 = 2 \cdot 3 + 1$ é ímpar. Ao contrário: $15$ é ímpar, e $14 = 2 \cdot 7$ é par.

> [!atencao] Esquecer a volta
>
> É o erro número um. “Provei que todo quadrado é retângulo” não prova que todo retângulo é quadrado. Ao ver “se, e somente se”, escreva logo dois títulos no papel: **ida** e **volta**.

> [!nao] Definições são de mão dupla
>
> “Um número é primo **se** tem exatamente dois divisores.” Está escrito só “se”, mas, em uma definição, todo mundo lê “se, e somente se”.

## Treine

**1.** Verdadeira ou falsa: “$x = 3$ se, e somente se, $x^2 = 9$” (para $x$ real)?

> [!resposta] Ver a resposta
>
> Ida: se $x = 3$, então $x^2 = 9$. Vale.
>
> Volta: se $x^2 = 9$, então $x = 3$? Com $x = -3$, $(-3)^2 = 9$ e $x$ não é 3. Falhou.
>
> **Falsa**.

**2.** $P$ é F e $Q$ é F. Quanto vale $P \leftrightarrow Q$?

> [!resposta] Ver a resposta
>
> $(F \to F) \land (F \to F) = V \land V =$ **V**.
>
> Mais curto: as duas têm o mesmo valor.

**3.** “Um triângulo tem três lados iguais se, e somente se, tem três ângulos iguais.” Que duas frases é preciso provar?

> [!resposta] Ver a resposta
>
> Lados iguais **levam** a ângulos iguais; e ângulos iguais **levam** a lados iguais. (As duas são verdadeiras.)
