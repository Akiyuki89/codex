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

$$
\frac{4!}{4} = 3! \qquad \frac{3!}{3} = 2! \qquad \frac{2!}{2} = 1! \qquad \frac{1!}{1} = 0! = 1
$$

## Propriedades do fatorial

**Cada um guarda o anterior:**

$$
n! = n \cdot (n-1)!
$$

**Você para onde quiser:** $8! = 8 \cdot 7! = 8 \cdot 7 \cdot 6!$

**Isso cancela frações:**

$$
\frac{8!}{6!} = \frac{8 \cdot 7 \cdot \cancel{6!}}{\cancel{6!}} = 56
$$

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

**Resolva $\frac{n!}{(n-2)!} = 30$.** Fica $n(n-1) = 30$. As raízes são $6$ e $-5$, e fatorial de negativo não existe: $n = 6$.

> [!sim] O tamanho do monstro
>
> $52!$ é o número de ordens de um baralho: um 8 seguido de 67 algarismos. Um baralho bem embaralhado quase certamente está em uma ordem que nunca existiu antes no mundo.

## Treine

**1.** Calcule $\frac{10!}{8!}$.

> [!resposta] Ver a resposta
>
> $10 \cdot 9 = 90$.

**2.** Calcule $\frac{7!}{5! \cdot 2!}$.

> [!resposta] Ver a resposta
>
> $\frac{7 \cdot 6}{2} = 21$.

**3.** Escreva $9 \cdot 8 \cdot 7$ com fatoriais.

> [!resposta] Ver a resposta
>
> $\frac{9!}{6!}$.
