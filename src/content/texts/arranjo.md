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

Comece pelos lugares e veja a fração aparecer.

```conta
Do princípio da contagem à fórmula
n \cdot (n-1) \cdot (n-2) \cdots | 1º lugar: $n$ opções; 2º: uma a menos; 3º: duas a menos
\text{último fator: } n - (p - 1) | no lugar $p$, já saíram $p - 1$ pessoas
A_{n,p} = n(n-1) \cdots (n-p+1) | o produto dos $p$ lugares
= \frac{n(n-1) \cdots (n-p+1) \cdot \verde{(n-p)!}}{\verde{(n-p)!}} | multiplique e divida por $(n-p)!$: o valor não muda
= \frac{n!}{(n-p)!} | em cima, o produto agora desce até 1: é $n!$
```

A fração só serve para **parar** o fatorial no lugar certo. Com 8 corredores e 3 medalhas:

```conta
O pódio pela fórmula
A_{8,3} = \frac{8!}{(8-3)!} = \frac{8!}{5!} | ponha $n = 8$ e $p = 3$
= \frac{8 \cdot 7 \cdot 6 \cdot \cancel{5!}}{\cancel{5!}} | abra o $8!$ até o $5!$ e cancele
= 8 \cdot 7 \cdot 6 = 336 | os três lugares do pódio, como na analogia
```

Na prática, ninguém precisa dela: comece em $n$ e multiplique para baixo $p$ vezes.

## Exemplo: diretoria

**Um clube de 12 pessoas escolhe presidente, vice e tesoureiro. Quantas chapas?**

### 1. A ordem importa?

sim, os cargos são diferentes

### 2. Repete?

não, uma pessoa por cargo

### 3. Conta

$12 \cdot 11 \cdot 10 = 1320$

```conta
A mesma conta pela fórmula
A_{12,3} = \frac{12!}{(12-3)!} = \frac{12!}{9!} | 12 pessoas, 3 cargos
= \frac{12 \cdot 11 \cdot 10 \cdot \cancel{9!}}{\cancel{9!}} | abra até o $9!$ e cancele
= 132 \cdot 10 = 1\,320 | $12 \cdot 11 = 132$
```

## Quando pode repetir

Se cada lugar aceita qualquer um dos $n$, mesmo já usado, a conta é uma potência:

$$
n^p
$$

O motivo: nenhum lugar perde opção.

```conta
Por que vira potência
\underbrace{n \cdot n \cdots n}_{p \text{ lugares}} | o objeto usado volta para a caixa: sempre $n$ opções
= n^p | o mesmo fator repetido $p$ vezes
10 \cdot 10 \cdot 10 \cdot 10 = 10^4 = 10\,000 | senha de 4 números, com 10 opções por casa
```

| Senha de 4 números | Conta | Total |
| --- | --- | --- |
| sem repetir | $10 \cdot 9 \cdot 8 \cdot 7$ | 5 040 |
| pode repetir | $10^4$ | 10 000 |

> [!sim] Permutação é um arranjo
>
> Se $p = n$, todos entram: $A_{n,n} = \frac{n!}{0!} = n!$. A [permutação](/conceitos/permutacao) é o arranjo em que ninguém fica de fora.

> [!atencao] Dupla não é arranjo
>
> “Escolher 2 entre 12 para lavar a louça” não tem cargo: Ana e Bia é o mesmo que Bia e Ana. A conta $12 \cdot 11 = 132$ contou cada dupla duas vezes. Isso é [combinação](/conceitos/combinacao): $132 \div 2 = 66$.

## Treine

**1.** Dez cavalos, 1º e 2º lugar: quantos resultados?

> [!resposta] Ver a resposta
>
> O 1º e o 2º são lugares diferentes, então a ordem importa.
>
> $$
> A_{10,2} = \frac{10!}{8!} = 10 \cdot 9 = 90
> $$

**2.** Bandeiras de 3 faixas, com cores diferentes, tendo 6 cores.

> [!resposta] Ver a resposta
>
> 1ª faixa: 6 cores. 2ª: sobram 5. 3ª: sobram 4.
>
> $$
> 6 \cdot 5 \cdot 4 = 30 \cdot 4 = 120
> $$

**3.** E se só as faixas **vizinhas** precisarem ser diferentes?

> [!resposta] Ver a resposta
>
> 1ª faixa: 6 cores. 2ª: qualquer uma menos a da 1ª, 5.
>
> 3ª: qualquer uma menos a da 2ª, 5 de novo. Ela **pode** repetir a primeira.
>
> $$
> 6 \cdot 5 \cdot 5 = 150
> $$
