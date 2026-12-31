> [!definicao]
>
> Uma função $f: A \to B$ é **injetora** se nunca repete a saída; **sobrejetora** se **todo** elemento de $B$ é saída de alguém; **bijetora** se é as duas coisas.

> [!analogia] Pessoas e cadeiras
>
> Cada pessoa senta em uma cadeira. **Injetora:** ninguém no colo de ninguém. **Sobrejetora:** nenhuma cadeira vazia. **Bijetora:** uma pessoa para cada cadeira, uma cadeira para cada pessoa. A festa perfeita.

```figura
titulo: Três jeitos de sentar
plano: 0 10 0 6
altura: 250
eixos: nenhum
passo: Injetora: ninguém divide, mas sobra cadeira.
seta verde: 3.4 4.64 6.56 4.96
seta verde: 3.4 1.96 6.56 1.64
disco verde: 3 4.6 0.4 | a
disco verde: 3 2 0.4 | b
disco ambar: 7 5 0.4 | p
disco erro: 7 3.3 0.4 | q
disco ambar: 7 1.6 0.4 | r
passo: Sobrejetora: cadeira nenhuma sobra, mas duas pessoas dividem.
seta verde: 3.4 4.96 6.56 4.64
seta erro: 3.38 3.18 6.58 2.14
seta erro: 3.4 1.64 6.56 1.96
disco verde: 3 5 0.4 | a
disco erro: 3 3.3 0.4 | b
disco ambar: 7 4.6 0.4 | p
disco ambar: 7 2 0.4 | q
disco erro: 3 1.6 0.4 | c
passo: Bijetora: pares perfeitos.
seta verde: 3.37 4.84 6.6 3.47
seta verde: 3.37 3.46 6.6 4.83
seta verde: 3.4 1.6 6.56 1.6
disco verde: 3 5 0.4 | a
disco verde: 3 3.3 0.4 | b
disco ambar: 7 5 0.4 | p
disco ambar: 7 3.3 0.4 | q
disco ambar: 7 1.6 0.4 | r
disco verde: 3 1.6 0.4 | c
```

## Como provar

**Injetora:** suponha $f(a) = f(b)$ e conclua $a = b$.

$f(x) = 3x + 1$: se $3a + 1 = 3b + 1$, então $a = b$. Injetora.

**Sobrejetora:** pegue um $y$ qualquer do destino e **fabrique** um $x$ que chegue nele.

$f(x) = 3x + 1$ nos reais: dado $y$, use $x = \frac{y - 1}{3}$. Sobrejetora.

## Como derrubar

- $x^2$ nos reais **não é injetora**: $f(2) = f(-2)$.
- $x^2$ nos reais **não é sobrejetora**: ninguém vai para $-1$.

> [!atencao] Depende de onde sai e onde chega
>
> $x^2$ de $[0, \infty)$ para $[0, \infty)$ é **bijetora**. A mesma fórmula, com outros conjuntos, muda tudo. E $3x + 1$ de $\mathbb{Z}$ para $\mathbb{Z}$ não é sobrejetora: ninguém chega no 2.

## Para conjuntos finitos

| Se $f: A \to B$ é | Então |
| --- | --- |
| injetora | $\lvert A \rvert \le \lvert B \rvert$ |
| sobrejetora | $\lvert A \rvert \ge \lvert B \rvert$ |
| bijetora | $\lvert A \rvert = \lvert B \rvert$ |

A primeira, ao contrário, é a [casa dos pombos](/conceitos/principio-da-casa-dos-pombos): com mais gente que cadeira, alguém divide.

E um presente: se $A$ e $B$ são finitos e do **mesmo tamanho**, injetora e sobrejetora são a mesma coisa. Provou uma, ganhou a outra.

## A inversa

Só dá para virar todas as setas se nenhum destino tem duas (senão, para qual voltar?) e nenhum fica sem (de onde sairia?). Por isso **$f$ tem [inversa](/conceitos/funcao-inversa) exatamente quando é bijetora**.

> [!sim] No dia a dia
>
> CPF para pessoa: injetora, uma senha para cada um. Resumo de arquivo (hash): **não** é injetora, pois há infinitos arquivos e um número finito de resumos. Criptografia: tem de ser bijetora, ou ninguém decifra.

## Treine

**1.** $f(x) = x^3$ nos reais: qual tipo?

> [!resposta] Ver a resposta
>
> **Bijetora**.

**2.** De 5 elementos para 3, pode ser injetora?

> [!resposta] Ver a resposta
>
> **Não**: algum destino se repete.

**3.** “Pessoa → mês em que nasceu”, em uma escola grande: qual tipo?

> [!resposta] Ver a resposta
>
> **Sobrejetora** (provavelmente) e não injetora.
