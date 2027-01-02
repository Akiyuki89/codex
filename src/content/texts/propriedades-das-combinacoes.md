> [!definicao]
>
> As **propriedades das combinações** são igualdades que valem para todo $n$ e $p$. Todas têm uma história de escolher gente por trás.

> [!analogia] O carro de cinco lugares
>
> São 7 amigos e cabem 5. Você pode escolher quem **vai**: 5 nomes. Ou escolher quem **fica**: 2 nomes. É a mesma decisão, então o número de jeitos é igual. Prefira a conta menor.

```figura
titulo: A linha 8 é um espelho
plano: -0.8 8.8 -8 82
altura: 250
eixos: x
marcas: 1 0
controle: p 0 8 3 1
leitura: C(8, {p}) = C(8, {8-p}) = {fat(8)/(fat(p)*fat(8-p))}
retangulos neutro: fat(8)/(fat(x)*fat(8-x)) -0.5 8.5 9 0.5
retangulos verde: fat(8)/(fat(x)*fat(8-x)) p-0.5 p+0.5 1 0.5
retangulos lilas: fat(8)/(fat(x)*fat(8-x)) 8-p-0.5 8-p+0.5 1 0.5
```

## 1. As pontas

$$
\binom{n}{0} = 1 \qquad \binom{n}{n} = 1 \qquad \binom{n}{1} = n
$$

Há um só jeito de não levar ninguém, e um só de levar todos. A fórmula concorda:

```conta
As pontas pela fórmula
\binom{n}{0} = \frac{n!}{0!\,(n-0)!} = \frac{n!}{1 \cdot n!} = 1 | lembre que $0! = 1$; o $n!$ cancela
\binom{n}{n} = \frac{n!}{n!\,0!} = 1 | os mesmos fatoriais, com os lugares trocados
\binom{n}{1} = \frac{n \cdot \cancel{(n-1)!}}{1! \cdot \cancel{(n-1)!}} = n | abra o $n!$ em $n \cdot (n-1)!$ e cancele
```

## 2. Complementares

$$
\binom{n}{p} = \binom{n}{n-p}
$$

```conta
Por que os dois são iguais
\binom{n}{n-p} = \frac{n!}{(n-p)!\,(n-(n-p))!} | ponha $n - p$ no lugar de $p$ na fórmula
n - (n - p) = n - n + p = p | menos com menos dá mais
\binom{n}{n-p} = \frac{n!}{(n-p)!\,p!} = \binom{n}{p} | a ordem dos fatores de baixo não muda o produto
```

```conta
Com números: $\binom{50}{48}$
\binom{50}{48} = \binom{50}{2} | escolher 48 que entram é escolher 2 que ficam fora
= \frac{50 \cdot 49}{2 \cdot 1} | dois fatores em cima, no lugar de 48
= \frac{2\,450}{2} = 1\,225 | divida por 2
```

## 3. Relação de Stifel

$$
\binom{n}{p} + \binom{n}{p+1} = \binom{n+1}{p+1}
$$

**Por quê:** chega um novato na turma, a Zoe. Os grupos de $p+1$ na turma nova ou têm a Zoe (faltam $p$ entre os antigos) ou não têm (são $p+1$ entre os antigos). Some os dois casos. É ela que monta o [triângulo de Pascal](/conceitos/triangulo-de-pascal).

A mesma coisa sai pelas frações, igualando os denominadores:

```conta
Stifel, com as fórmulas
\frac{n!}{p!\,(n-p)!} + \frac{n!}{(p+1)!\,(n-p-1)!} | escreva as duas combinações
= \frac{n!\,\verde{(p+1)}}{(p+1)!\,(n-p)!} + \frac{n!\,\lilas{(n-p)}}{(p+1)!\,(n-p)!} | multiplique em cima e embaixo pelo fator que falta a cada uma
= \frac{n!\,\left[\verde{(p+1)} + \lilas{(n-p)}\right]}{(p+1)!\,(n-p)!} | mesmo denominador: some em cima, com $n!$ em evidência
= \frac{n!\,(n+1)}{(p+1)!\,(n-p)!} | $p + 1 + n - p = n + 1$: o $p$ some
= \frac{(n+1)!}{(p+1)!\,(n-p)!} = \binom{n+1}{p+1} | $(n+1) \cdot n!$ é $(n+1)!$
```

```conta
Com $n = 6$ e $p = 2$
\binom{6}{2} = \frac{6 \cdot 5}{2} = 15 | os trios que têm a Zoe: faltam 2 entre os 6 antigos
\binom{6}{3} = \frac{6 \cdot 5 \cdot 4}{6} = 20 | os trios sem a Zoe: 3 entre os 6 antigos
15 + 20 = 35 | some os dois casos
\binom{7}{3} = \frac{7 \cdot 6 \cdot 5}{6} = 35 | a conta direta com a turma de 7 confirma
```

## 4. Soma da linha

$$
\binom{n}{0} + \binom{n}{1} + \cdots + \binom{n}{n} = 2^n
$$

**Por quê:** cada um dos $n$ ingredientes entra ou não entra. São 2 opções para cada: $2^n$ pizzas. Contar por tamanho dá a mesma coisa.

**Exemplo:** com 5 ingredientes, $1 + 5 + 10 + 10 + 5 + 1 = 32$.

## 5. Tirar o capitão

$$
p\binom{n}{p} = n\binom{n-1}{p-1}
$$

**Por quê:** escolher o time e depois o capitão dele, ou escolher o capitão e depois completar o time.

```conta
A mesma igualdade, pela fórmula
p\binom{n}{p} = \frac{p \cdot n!}{p!\,(n-p)!} | escreva a combinação aberta
= \frac{\cancel{p} \cdot n!}{\cancel{p}\,(p-1)!\,(n-p)!} | $p! = p \cdot (p-1)!$: o $p$ cancela
= n \cdot \frac{(n-1)!}{(p-1)!\,(n-p)!} | $n! = n \cdot (n-1)!$: tire o $n$ para fora
= n\binom{n-1}{p-1} | sobrou a combinação de $n-1$ em $p-1$, pois $(n-1)-(p-1) = n-p$
```

**Exemplo:** 9 pessoas, time de 3. De um lado, $3 \cdot \binom{9}{3} = 3 \cdot 84 = 252$. Do outro, $9 \cdot \binom{8}{2} = 9 \cdot 28 = 252$.

## 6. Vandermonde

$$
\binom{m+n}{r} = \sum_{k=0}^{r} \binom{m}{k}\binom{n}{r-k}
$$

**Por quê:** para tirar $r$ pessoas de $m$ mulheres e $n$ homens, some os casos com 0, 1, 2... mulheres.

```conta
Trios entre 4 mulheres e 5 homens
\binom{4}{0}\binom{5}{3} = 1 \cdot 10 = 10 | nenhuma mulher
\binom{4}{1}\binom{5}{2} = 4 \cdot 10 = 40 | uma mulher e dois homens
\binom{4}{2}\binom{5}{1} = 6 \cdot 5 = 30 | duas mulheres e um homem
\binom{4}{3}\binom{5}{0} = 4 \cdot 1 = 4 | três mulheres
10 + 40 + 30 + 4 = 84 = \binom{9}{3} | os casos somados são todos os trios entre 9 pessoas
```

> [!atencao] Igualdade com duas soluções
>
> Se $\binom{10}{x} = \binom{10}{3}$, então $x = 3$ **ou** $x = 7$. Quem esquece o complementar perde metade da resposta.

## Treine

**1.** Calcule $\binom{100}{98}$.

> [!resposta] Ver a resposta
>
> Troque pelo complementar: $100 - 98 = 2$.
>
> $$
> \binom{100}{98} = \binom{100}{2} = \frac{100 \cdot 99}{2}
> $$
>
> $$
> 50 \cdot 99 = 4\,950
> $$

**2.** Com 6 opcionais, quantos carros diferentes a loja pode montar?

> [!resposta] Ver a resposta
>
> Cada opcional entra ou não entra: 2 opções, 6 vezes.
>
> $$
> 2^6 = 64
> $$
>
> Pela soma da linha: $1 + 6 + 15 + 20 + 15 + 6 + 1 = 64$. O primeiro 1 é o carro sem nada.

**3.** Resolva $\binom{12}{x} = \binom{12}{x+2}$.

> [!resposta] Ver a resposta
>
> $x$ e $x + 2$ nunca são iguais, então eles têm de ser **complementares**: somam 12.
>
> $$
> x + (x + 2) = 12
> $$
>
> $$
> 2x = 10 \quad\Rightarrow\quad x = 5
> $$
>
> Prova: $\binom{12}{5} = \binom{12}{7} = 792$.
