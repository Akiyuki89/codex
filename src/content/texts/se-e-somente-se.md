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

- “**se** $Q$” é a volta: $Q \to P$.
- “**somente se** $Q$” é a ida: $P \to Q$.

## Exemplos

- “Um número é par **se, e somente se,** termina em 0, 2, 4, 6 ou 8.” Verdadeira nos dois sentidos.
- “Um número é múltiplo de 4 se, e somente se, é par.” **Falsa**: a ida vale, mas a volta falha no 6.

## Como provar

Faça duas provas, uma para cada sentido.

**“$n$ é par se, e somente se, $n + 1$ é ímpar.”**

### Ida

Se $n$ é par, $n = 2k$. Então $n + 1 = 2k + 1$, que é ímpar.

### Volta

Se $n + 1$ é ímpar, $n + 1 = 2k + 1$. Então $n = 2k$, que é par.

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
> **Falsa**: a volta falha, porque $x$ poderia ser $-3$.

**2.** $P$ é F e $Q$ é F. Quanto vale $P \leftrightarrow Q$?

> [!resposta] Ver a resposta
>
> **V**: são iguais.

**3.** “Um triângulo tem três lados iguais se, e somente se, tem três ângulos iguais.” Que duas frases é preciso provar?

> [!resposta] Ver a resposta
>
> Lados iguais **levam** a ângulos iguais; e ângulos iguais **levam** a lados iguais. (As duas são verdadeiras.)
