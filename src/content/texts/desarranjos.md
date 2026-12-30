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

**Com $n = 4$:** $24 - 24 + 12 - 4 + 1 = 9$ ✓

## O número e aparece do nada

A soma $1 - \frac{1}{1!} + \frac{1}{2!} - \cdots$ é a [série](/conceitos/series-de-taylor-e-maclaurin) de $e^{-1}$. Por isso a chance é quase

$$
\frac{1}{e} \approx 0{,}3679
$$

e existe um atalho: $D_n$ é $\frac{n!}{e}$ arredondado. Para $n = 5$: $120 \div 2{,}71828 = 44{,}15$, ou seja, 44.

## Subir de degrau em degrau

$$
D_n = (n-1)(D_{n-1} + D_{n-2})
$$

$D_5 = 4(9 + 2) = 44$ ✓. Isso é uma [recorrência](/conceitos/contar-com-recorrencia).

> [!atencao] “Nem todos certos” é outra coisa
>
> O contrário de “ninguém no lugar” é “**alguém** no lugar”, e não “todos no lugar”.

## Treine

**1.** Quantos desarranjos com 6 objetos, usando a recorrência?

> [!resposta] Ver a resposta
>
> $5(44 + 9) = 265$.

**2.** Um garçom entrega 4 pratos ao acaso. Chance de errar todos?

> [!resposta] Ver a resposta
>
> $\frac{9}{24} = 37{,}5\%$.

**3.** Com 4 cartas e 4 envelopes, em quantos jeitos **exatamente uma** está certa?

> [!resposta] Ver a resposta
>
> Escolha a certa, 4, e desarranje 3: $4 \cdot 2 = 8$.
