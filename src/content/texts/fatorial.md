> [!definicao]
>
> O **fatorial** de $n$, escrito $n!$, é o produto de todos os inteiros de $n$ até 1.

$$
n! = n \cdot (n-1) \cdot (n-2) \cdots 2 \cdot 1
$$

> [!analogia] A fila do ônibus
>
> Cinco pessoas vão formar uma fila. Para o 1º lugar há 5 candidatos. Para o 2º, sobraram 4. Depois 3, depois 2, e o último não escolhe nada: vai no que sobrou. São $5 \cdot 4 \cdot 3 \cdot 2 \cdot 1 = 120$ filas. O fatorial é a fila que vai acabando.

```figura
titulo: O fatorial dispara
plano: 0.4 6.6 -60 760
altura: 260
eixos: x
marcas: 1 0
controle: n 1 6 4 1
leitura: {n}! = {fat(n)}
retangulos neutro: fat(x) 0.5 6.5 6 0.5
retangulos verde: fat(x) n-0.5 n+0.5 1 0.5
```

| $n$ | $n!$ |
| --- | --- |
| 1 | 1 |
| 2 | 2 |
| 3 | 6 |
| 4 | 24 |
| 5 | 120 |
| 6 | 720 |
| 10 | 3 628 800 |

## Por que 0! é 1

De quantos jeitos arrumar **zero** livros em uma prateleira? De um: deixar como está. E a escada confirma. Para descer um degrau, divida:

```conta
Descer a escada até o zero
3! = \frac{4!}{4} = \frac{24}{4} = 6 | tirar o 4 do produto $4 \cdot 3 \cdot 2 \cdot 1$ é dividir por 4
2! = \frac{3!}{3} = \frac{6}{3} = 2 | agora tire o 3
1! = \frac{2!}{2} = \frac{2}{2} = 1 | agora tire o 2
0! = \frac{1!}{1} = \frac{1}{1} = 1 | o mesmo passo, mais uma vez: 0! tem de ser 1
```

## Propriedades do fatorial

**Cada um guarda o anterior:**

```conta
Um fatorial dentro do outro
n! = n \cdot \verde{(n-1) \cdot (n-2) \cdots 2 \cdot 1} | a definição: de $n$ até 1
\verde{(n-1) \cdot (n-2) \cdots 2 \cdot 1} = (n-1)! | o trecho verde é o fatorial do número anterior
n! = n \cdot (n-1)! | troque o trecho pelo nome dele
5! = 5 \cdot 4! = 5 \cdot 24 = 120 | com números: quem sabe $4!$ chega a $5!$ em uma conta
```

**Você para onde quiser:** $8! = 8 \cdot 7! = 8 \cdot 7 \cdot 6!$

**Isso cancela frações:**

```conta
Cancelar em vez de calcular
\frac{8!}{6!} = \frac{8 \cdot 7 \cdot 6!}{6!} | abra o maior até aparecer o $6!$ de baixo
= \frac{8 \cdot 7 \cdot \cancel{6!}}{\cancel{6!}} | o mesmo fator em cima e embaixo se cancela
= 8 \cdot 7 = 56 | sobraram dois números
\frac{40\,320}{720} = 56 | pelo caminho longo, com os dois fatoriais inteiros, dá igual
```

Nunca calcule os dois fatoriais inteiros para depois dividir. Abra o **maior** até aparecer o menor.

> [!nao] O que não vale
>
> $3! + 2! = 8$, e não $5!$. Também $(2 \cdot 3)! = 720$, e não $2! \cdot 3! = 12$. O fatorial não se espalha nem na soma nem no produto.

## Com letras

**Simplifique $\frac{(n+1)!}{(n-1)!}$.**

### 1. Quem é maior

$(n+1)!$

### 2. Abra até o menor

$(n+1) \cdot n \cdot (n-1)!$

### 3. Cancele

$n(n+1)$

**Resolva $\frac{n!}{(n-2)!} = 30$.**

```conta
Uma equação com fatorial
\frac{n \cdot (n-1) \cdot \cancel{(n-2)!}}{\cancel{(n-2)!}} = 30 | abra $n!$ até o $(n-2)!$ e cancele
n(n-1) = 30 | sobram dois fatores
n^2 - n - 30 = 0 | distribua o $n$ e traga o 30 para a esquerda
\Delta = (-1)^2 - 4 \cdot 1 \cdot (-30) = 121 | o discriminante, com $a = 1$, $b = -1$, $c = -30$
n = \frac{1 \pm 11}{2} | a raiz de 121 é 11
n = 6 \quad \text{ou} \quad \erro{n = -5} | $\frac{12}{2}$ e $\frac{-10}{2}$
n = 6 | fatorial de negativo não existe: descarte o $-5$
```

Prova: $\frac{6!}{4!} = 6 \cdot 5 = 30$.

> [!sim] O tamanho do monstro
>
> $52!$ é o número de ordens de um baralho: um 8 seguido de 67 algarismos. Um baralho bem embaralhado quase certamente está em uma ordem que nunca existiu antes no mundo.

## Treine

**1.** Calcule $\frac{10!}{8!}$.

> [!resposta] Ver a resposta
>
> Abra o maior até chegar em $8!$:
>
> $$
> \frac{10!}{8!} = \frac{10 \cdot 9 \cdot \cancel{8!}}{\cancel{8!}}
> $$
>
> Sobra $10 \cdot 9$ = **90**.

**2.** Calcule $\frac{7!}{5! \cdot 2!}$.

> [!resposta] Ver a resposta
>
> Abra o $7!$ até o $5!$, que é o maior de baixo:
>
> $$
> \frac{7 \cdot 6 \cdot \cancel{5!}}{\cancel{5!} \cdot 2!} = \frac{7 \cdot 6}{2 \cdot 1}
> $$
>
> $$
> \frac{42}{2} = 21
> $$

**3.** Escreva $9 \cdot 8 \cdot 7$ com fatoriais.

> [!resposta] Ver a resposta
>
> O produto começa em 9 e parou antes do 6. Falta $6!$ para completar $9!$. Multiplique e divida por $6!$:
>
> $$
> 9 \cdot 8 \cdot 7 = \frac{9 \cdot 8 \cdot 7 \cdot 6!}{6!} = \frac{9!}{6!}
> $$
>
> Os dois lados valem 504.
