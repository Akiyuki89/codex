> [!definicao]
>
> Um **desarranjo** (ou permutação caótica) é uma ordem em que **nenhum** objeto fica no lugar original. O número deles se escreve $D_n$ ou $!n$.

$$
D_n = n!\left(1 - \frac{1}{1!} + \frac{1}{2!} - \frac{1}{3!} + \cdots \pm \frac{1}{n!}\right)
$$

> [!analogia] O amigo secreto
>
> Todos põem o nome no saco e sorteiam. “Tirei eu mesmo!”, e lá vai todo mundo sortear de novo. Quantas vezes isso acontece? Mais do que se imagina: o sorteio só dá certo de primeira em **37%** das vezes, seja a turma de 10 ou de 1000 pessoas.

```figura
titulo: A chance de dar certo estaciona em 37%
plano: 0.4 10.6 -0.06 0.58
altura: 250
eixos: x
marcas: 1 0
controle: n 1 10 4 1
leitura: com {n} pessoas, a chance é {100*soma((-1)^k/fat(k),0,n)}%
segmento ambar: 0.5 0.367879 10.5 0.367879 | 36,8% @ 9.6 0.42
ponto neutro: 1 0
ponto neutro: 2 0.5
ponto neutro: 3 0.33333
ponto neutro: 4 0.375
ponto neutro: 5 0.36667
ponto neutro: 6 0.36806
ponto neutro: 7 0.36786
ponto neutro: 8 0.36788
ponto neutro: 9 0.36788
ponto neutro: 10 0.36788
ponto verde: n soma((-1)^k/fat(k),0,n)
```

## Contar com 3 pessoas

Das 6 ordens de ABC, em quais ninguém está no lugar? BCA e CAB. São $D_3 = 2$. Nas outras, alguém ficou parado: ABC, ACB, BAC, CBA.

| $n$ | $D_n$ | Chance |
| --- | --- | --- |
| 2 | 1 | 50% |
| 3 | 2 | 33,3% |
| 4 | 9 | 37,5% |
| 5 | 44 | 36,7% |
| 6 | 265 | 36,8% |

## De onde vem a fórmula

É [inclusão e exclusão](/conceitos/inclusao-e-exclusao), indo pelo contrário.

### 1. Todas as ordens

$n!$

### 2. Tire quem prende 1 pessoa

$\binom{n}{1}(n-1)! = \frac{n!}{1!}$

### 3. Devolva quem prende 2

$\binom{n}{2}(n-2)! = \frac{n!}{2!}$

### 4. E segue alternando

$-\frac{n!}{3!} + \frac{n!}{4!} - \cdots$

Por que cada termo encolhe para uma fração tão curta:

```conta
O termo de quem prende $k$ pessoas
\binom{n}{k}(n-k)! | escolha as $k$ presas; as outras $n - k$ ficam livres
= \frac{n!}{k!\,\cancel{(n-k)!}} \cdot \cancel{(n-k)!} | abra a combinação: $(n-k)!$ cancela
= \frac{n!}{k!} | o que sobra
D_n = n! - \frac{n!}{1!} + \frac{n!}{2!} - \cdots \pm \frac{n!}{n!} | sinais alternados, como na inclusão e exclusão
D_n = n!\left(1 - \frac{1}{1!} + \frac{1}{2!} - \cdots \pm \frac{1}{n!}\right) | ponha $n!$ em evidência
```

```conta
Com $n = 4$
4! = 24 | todas as ordens
\frac{24}{1!} = 24,\quad \frac{24}{2!} = 12,\quad \frac{24}{3!} = 4,\quad \frac{24}{4!} = 1 | cada termo da soma
24 - 24 + 12 - 4 + 1 = 9 | alterne os sinais: 9 desarranjos, como na tabela
```

## O número e aparece do nada

A soma $1 - \frac{1}{1!} + \frac{1}{2!} - \cdots$ é a [série](/conceitos/series-de-taylor-e-maclaurin) de $e^{-1}$. Por isso a chance é quase

$$
\frac{1}{e} \approx 0{,}3679
$$

```conta
Ver a soma chegar lá
1 - 1 = 0 | os dois primeiros termos se anulam
0 + \frac{1}{2} = 0,5 | some $\frac{1}{2!}$
0,5 - \frac{1}{6} \approx 0,3333 | tire $\frac{1}{3!}$
0,3333 + \frac{1}{24} \approx 0,3750 | some $\frac{1}{4!}$
0,3750 - \frac{1}{120} \approx 0,3667 | tire $\frac{1}{5!}$
0,3667 + \frac{1}{720} \approx 0,3681 | some $\frac{1}{6!}$: já está colado em $0,3679$
```

e existe um atalho: $D_n$ é $\frac{n!}{e}$ arredondado. Para $n = 5$: $120 \div 2{,}71828 = 44{,}15$, ou seja, 44.

## Subir de degrau em degrau

$$
D_n = (n-1)(D_{n-1} + D_{n-2})
$$

Isso é uma [recorrência](/conceitos/contar-com-recorrencia). Ela nasce de uma pergunta: onde foi parar a pessoa 1?

```conta
Dois casos
n - 1 | a pessoa 1 foi para o lugar de alguém, que chamamos de $k$
k \to 1:\quad D_{n-2} | $k$ foi para o lugar 1: os dois trocaram, e sobram $n - 2$ para desarranjar
k \not\to 1:\quad D_{n-1} | $k$ não foi para o lugar 1: ele vira o proibido de $k$, e há $n - 1$ para desarranjar
D_n = (n-1)(D_{n-1} + D_{n-2}) | some os casos e multiplique pelas escolhas de $k$
D_5 = 4 \cdot (9 + 2) = 44 | com $D_4 = 9$ e $D_3 = 2$
```

> [!atencao] “Nem todos certos” é outra coisa
>
> O contrário de “ninguém no lugar” é “**alguém** no lugar”, e não “todos no lugar”.

## Treine

**1.** Quantos desarranjos com 6 objetos, usando a recorrência?

> [!resposta] Ver a resposta
>
> Use $D_6 = (6-1)(D_5 + D_4)$, com $D_5 = 44$ e $D_4 = 9$.
>
> $$
> 5 \cdot (44 + 9) = 5 \cdot 53 = 265
> $$

**2.** Um garçom entrega 4 pratos ao acaso. Chance de errar todos?

> [!resposta] Ver a resposta
>
> Errar todos é um desarranjo: $D_4 = 9$. As entregas possíveis são $4! = 24$.
>
> $$
> \frac{9}{24} = \frac{3}{8} = 0,375
> $$
>
> Chance de **37,5%**.

**3.** Com 4 cartas e 4 envelopes, em quantos jeitos **exatamente uma** está certa?

> [!resposta] Ver a resposta
>
> Escolha qual carta está certa: 4 opções.
>
> As outras 3 precisam estar **todas** erradas: $D_3 = 2$.
>
> $$
> 4 \cdot 2 = 8
> $$
