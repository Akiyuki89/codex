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

## De onde vem a igualdade

Montar um pódio pode ser feito em duas etapas: escolher quem sobe e, depois, decidir a ordem.

```conta
Um arranjo em duas etapas
C_{n,p} | primeiro, escolha o grupo, sem ordem
C_{n,p} \cdot p! | depois, ponha os $p$ escolhidos em ordem: $p!$ jeitos para cada grupo
A_{n,p} = p! \cdot C_{n,p} | as duas etapas juntas montam um arranjo
```

```conta
Com 5 pessoas e 3 lugares
A_{5,3} = 5 \cdot 4 \cdot 3 = 60 | pódios: a ordem importa
C_{5,3} = \frac{5 \cdot 4 \cdot 3}{6} = 10 | grupos: a ordem não importa
3! \cdot C_{5,3} = 6 \cdot 10 = 60 | cada grupo rende 6 pódios: os números combinam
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

```conta
As contas abertas
\binom{9}{3} = \frac{9 \cdot 8 \cdot 7}{3 \cdot 2 \cdot 1} = \frac{504}{6} = 84 | com o presidente fora, sobram 9 para 3 vagas iguais
10 \cdot 84 = 840 | para cada presidente, 84 trios de ajudantes
```

**Confira por outro caminho:** escolha os 4 primeiro e, depois, quem deles é o presidente.

```conta
O outro caminho
\binom{10}{4} = \frac{10 \cdot 9 \cdot 8 \cdot 7}{24} = \frac{5\,040}{24} = 210 | os quatro escolhidos, sem cargo
210 \cdot 4 = 840 | qualquer um dos 4 pode ser o presidente: o mesmo total
```
 Resolver de dois jeitos é o melhor detector de erro que existe.

> [!sim] Quando travar
>
> Resolva a versão minúscula listando: 3 pessoas, 2 vagas. Se a sua lista tem AB **e** BA, é arranjo (6). Se tem só AB, é combinação (3).

## Treine

**1.** Escolher 3 de 9 fotos para um álbum, na ordem das páginas.

> [!resposta] Ver a resposta
>
> Trocar duas fotos de página muda o álbum: é **arranjo**.
>
> $$
> A_{9,3} = 9 \cdot 8 \cdot 7 = 504
> $$

**2.** Escolher 3 de 9 fotos para apagar.

> [!resposta] Ver a resposta
>
> Apagar A, B e C é o mesmo que apagar C, B e A: é **combinação**.
>
> Cada trio aparece $3! = 6$ vezes entre os 504 arranjos.
>
> $$
> \frac{504}{6} = 84
> $$

**3.** Se $C_{n,4} = 70$, quanto é $A_{n,4}$?

> [!resposta] Ver a resposta
>
> O arranjo é $p!$ vezes a combinação, com $p = 4$:
>
> $$
> A_{n,4} = 4! \cdot 70 = 24 \cdot 70 = 1\,680
> $$
>
> Quem é $n$? Teste: $8 \cdot 7 \cdot 6 \cdot 5 = 1\,680$. Logo, $n = 8$.
