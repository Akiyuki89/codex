> [!definicao]
>
> **Arranjo** de $n$ objetos em $p$ lugares é uma escolha de $p$ deles **em ordem**, sem repetir.

$$
A_{n,p} = \frac{n!}{(n-p)!}
$$

> [!analogia] O pódio
>
> Oito corredores, três medalhas. O ouro pode ir para 8, a prata, para os 7 que sobraram, e o bronze, para 6. São $8 \cdot 7 \cdot 6 = 336$ pódios. Trocar o ouro com a prata muda tudo para os dois: a **ordem importa**. E ninguém liga para a ordem dos cinco que ficaram fora.

```figura
titulo: Três lugares para oito pessoas
plano: 0 9 -0.6 5.6
altura: 260
eixos: nenhum
passo: Ouro: 8 opções.
retangulo ambar: 3.2 0 2.4 4 | 8 @ 4.4 4.7
retangulo neutro: 0.7 0 2.4 2.8
retangulo neutro: 5.7 0 2.4 2
passo: Prata: sobraram 7.
retangulo ambar: 3.2 0 2.4 4 | 8 @ 4.4 4.7
retangulo lilas: 0.7 0 2.4 2.8 | 7 @ 1.9 3.5
retangulo neutro: 5.7 0 2.4 2
passo: Bronze: sobraram 6. Total 8 × 7 × 6 = 336.
retangulo ambar: 3.2 0 2.4 4 | 8 @ 4.4 4.7
retangulo lilas: 0.7 0 2.4 2.8 | 7 @ 1.9 3.5
retangulo verde: 5.7 0 2.4 2 | 6 @ 6.9 2.7
```

## Por que essa fórmula

A fração só serve para **parar** o fatorial no lugar certo:

$$
\frac{8!}{5!} = \frac{8 \cdot 7 \cdot 6 \cdot \cancel{5!}}{\cancel{5!}} = 336
$$

Na prática, ninguém precisa dela: comece em $n$ e multiplique para baixo $p$ vezes.

## Exemplo: diretoria

**Um clube de 12 pessoas escolhe presidente, vice e tesoureiro. Quantas chapas?**

### 1. A ordem importa?

sim, os cargos são diferentes

### 2. Repete?

não, uma pessoa por cargo

### 3. Conta

$12 \cdot 11 \cdot 10 = 1320$

## Quando pode repetir

Se cada lugar aceita qualquer um dos $n$, mesmo já usado, a conta é uma potência:

$$
n^p
$$

| Senha de 4 números | Conta | Total |
| --- | --- | --- |
| sem repetir | $10 \cdot 9 \cdot 8 \cdot 7$ | 5 040 |
| pode repetir | $10^4$ | 10 000 |

> [!sim] Permutação é um arranjo
>
> Se $p = n$, todos entram: $A_{n,n} = \frac{n!}{0!} = n!$. A [permutação](/conceitos/permutacao) é o arranjo em que ninguém fica de fora.

> [!atencao] Dupla não é arranjo
>
> “Escolher 2 entre 12 para lavar a louça” não tem cargo: Ana e Bia é o mesmo que Bia e Ana. A conta $12 \cdot 11 = 132$ contou cada dupla duas vezes. Isso é [combinação](/conceitos/combinacao): 66.

## Treine

**1.** Dez cavalos, 1º e 2º lugar: quantos resultados?

> [!resposta] Ver a resposta
>
> $10 \cdot 9 = 90$.

**2.** Bandeiras de 3 faixas, com cores diferentes, tendo 6 cores.

> [!resposta] Ver a resposta
>
> $6 \cdot 5 \cdot 4 = 120$.

**3.** E se só as faixas **vizinhas** precisarem ser diferentes?

> [!resposta] Ver a resposta
>
> $6 \cdot 5 \cdot 5 = 150$: a terceira pode repetir a primeira.
