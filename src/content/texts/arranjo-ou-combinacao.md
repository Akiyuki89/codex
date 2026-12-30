> [!definicao]
>
> Os dois escolhem $p$ entre $n$ sem repetir. No **arranjo** a ordem importa. Na **combinação**, não.

$$
A_{n,p} = p! \cdot C_{n,p}
$$

> [!analogia] O teste da troca
>
> Escolha duas pessoas e troque as duas de lugar. No pódio, quem era prata virou ouro: **mudou**, é arranjo. Na van da excursão, as duas continuam indo: **não mudou**, é combinação. Faça sempre essa troca na cabeça antes de pegar a fórmula.

```figura
titulo: Cada grupo de 3 rende 6 pódios
plano: 0 9 0 6
altura: 260
eixos: nenhum
passo: Um grupo: Ana, Bia e Caio. Uma combinação.
disco verde: 1.7 3 1.3
texto verde: 1.7 3.5 | A B
texto verde: 1.7 2.5 | C
passo: Pondo em ordem, o mesmo grupo vira 3! = 6 arranjos.
disco verde: 1.7 3 1.3
texto verde: 1.7 3.5 | A B
texto verde: 1.7 2.5 | C
seta neutro: 3.2 3 4.6 3
texto lilas: 5.7 4.5 | A B C
texto lilas: 7.7 4.5 | A C B
texto lilas: 5.7 3 | B A C
texto lilas: 7.7 3 | B C A
texto lilas: 5.7 1.5 | C A B
texto lilas: 7.7 1.5 | C B A
```

## O mapa inteiro

| Ordem? | Repete? | Conta |
| --- | --- | --- |
| sim | não | $\frac{n!}{(n-p)!}$ |
| sim | sim | $n^p$ |
| não | não | $\binom{n}{p}$ |
| não | sim | $\binom{n+p-1}{p}$ |

Se todos entram e a ordem importa, a primeira linha vira $n!$: é a [permutação](/conceitos/permutacao).

## Treinar o olho

| Situação | O que é |
| --- | --- |
| Senha de 4 letras diferentes | arranjo |
| 4 ingredientes da pizza | combinação |
| Goleiro e capitão, entre 11 | arranjo |
| 2 livros emprestados | combinação |
| Mão de 5 cartas | combinação |

ROMA não abre o que AMOR abre: a senha é arranjo. Já a pizza é a mesma, seja qual for o ingrediente posto primeiro.

> [!nao] A palavra “combinação” engana
>
> A “combinação” do cadeado do cofre é, na matemática, um **arranjo** ou uma contagem com repetição: 1-2-3 abre, 3-2-1 não. O nome do dia a dia não decide nada. O teste da troca decide.

## Um problema com os dois

**Entre 10 pessoas, escolher um presidente e 3 ajudantes iguais. Quantos jeitos?**

### 1. O presidente

$10$

### 2. Os ajudantes, sem ordem

$\binom{9}{3} = 84$

### 3. Multiplique

$840$

**Confira por outro caminho:** escolha os 4 primeiro, $\binom{10}{4} = 210$, e depois quem deles é o presidente, $\times\, 4$. Também dá 840. Resolver de dois jeitos é o melhor detector de erro que existe.

> [!sim] Quando travar
>
> Resolva a versão minúscula listando: 3 pessoas, 2 vagas. Se a sua lista tem AB **e** BA, é arranjo (6). Se tem só AB, é combinação (3).

## Treine

**1.** Escolher 3 de 9 fotos para um álbum, na ordem das páginas.

> [!resposta] Ver a resposta
>
> Arranjo: $9 \cdot 8 \cdot 7 = 504$.

**2.** Escolher 3 de 9 fotos para apagar.

> [!resposta] Ver a resposta
>
> Combinação: $\frac{504}{6} = 84$.

**3.** Se $C_{n,4} = 70$, quanto é $A_{n,4}$?

> [!resposta] Ver a resposta
>
> $4! \cdot 70 = 1680$. E $n = 8$.
