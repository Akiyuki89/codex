> [!definicao]
>
> Um **sistema linear** é um conjunto de equações do **primeiro grau** com as mesmas letras. A **solução** é o conjunto de valores que satisfaz **todas** ao mesmo tempo.

$$
\begin{cases} x + y + z = 6 \\ 2x - y + z = 3 \\ x + 2y - z = 2 \end{cases}
$$

> [!analogia] O detetive e as testemunhas
>
> A primeira diz: “era alto”. Sobram mil pessoas. A segunda: “tinha barba”. Sobram cem. A terceira: “mancava”. Sobra **um**. Nenhuma sabe quem é, mas juntas resolvem. Cada equação é uma testemunha. E, se duas se contradizem, não sobra ninguém.

```figura
titulo: Cada equação corta; o que sobra encolhe
plano: -4.4 4.6 -3.6 4
altura: igual
eixos: nenhum
passo: Uma equação com três letras: um plano inteiro de possibilidades.
superficie3 verde: u v 0 -2.6 2.6 -2.6 2.6
passo: Duas equações: só a linha em que os planos se cruzam.
superficie3 verde: u v 0 -2.6 2.6 -2.6 2.6
superficie3 lilas: u 0.4 v -2.6 2.6 -2 2.4
segmento3 ambar: -2.6 0.4 0 2.6 0.4 0
passo: Três equações: um único ponto.
superficie3 verde: u v 0 -2.6 2.6 -2.6 2.6
superficie3 lilas: u 0.4 v -2.6 2.6 -2 2.4
superficie3 neutro: 0.6 u v -2.6 2.6 -2 2.4
ponto3 ambar: 0.6 0.4 0
```

## O que é uma equação linear

Cada letra só pode aparecer **multiplicada por um número**, e somada às outras.

| Linear | Não é |
| --- | --- |
| $3x - 2y + z = 7$ | $x^2 + y = 7$ |
| $\frac{x}{2} + \sqrt{3}\,y = 0$ | $xy = 4$ |
| $x = 5$ | $\operatorname{sen} x + y = 1$ |

$\sqrt{3}\,y$ é linear, porque $\sqrt{3}$ é só um número. $\sqrt{y}$ não seria.

## Conferir uma solução

**$(1, 2, 3)$ resolve o sistema da definição?**

### 1. Na primeira

$1 + 2 + 3 = 6$ ✓

### 2. Na segunda

$2 - 2 + 3 = 3$ ✓

### 3. Na terceira

$1 + 4 - 3 = 2$ ✓

**Sim.** Se falhasse em uma só, não seria solução.

> [!nao] Todas, sem exceção
>
> $(6, 0, 0)$ satisfaz a primeira. Na segunda dá 12, e não 3. **Não** é solução. Uma testemunha contra já inocenta o suspeito.

## Resolver o pequeno

Com duas letras, você já sabe: isole e troque, ou some para uma letra sumir. São os [sistemas do Pré-Cálculo](/conceitos/sistemas-de-equacoes). Com três, a ideia é a mesma: elimine uma letra em **duas** duplas de equações, resolva o sistema menor e volte.

Some a segunda com a terceira: o $z$ some, e $3x + y = 5$. Some a primeira com a terceira: $2x + 3y = 8$. Do primeiro, $y = 5 - 3x$. Trocando: $2x + 15 - 9x = 8$, então $x = 1$, $y = 2$ e $z = 3$.

Com dez letras, esse jeito vira confusão. É preciso um **método**, e não esperteza. É o [escalonamento](/conceitos/escalonamento).

## Uma, nenhuma ou infinitas

Três finais, e não há um quarto. **Nunca** existem exatamente duas soluções. Por quê? Se dois pontos resolvem, todo ponto da **reta** entre eles também resolve: passou de duas, são infinitas.

O assunto tem [tópico próprio](/conceitos/quantas-solucoes-tem-um-sistema).

## Montar a partir de uma história

**Em uma feira, 2 maçãs e 3 peras custam 13 reais. 4 maçãs e 1 pera, 11 reais.**

1. Dê letras: $m$ e $p$ são os preços.
2. Cada frase vira uma equação: $2m + 3p = 13$ e $4m + p = 11$.
3. Resolva: $p = 11 - 4m$, então $2m + 33 - 12m = 13$, $m = 2$ e $p = 3$.

> [!sim] Quantas equações?
>
> Em geral, uma para cada letra. Com menos, sobra liberdade. Com mais, é bem provável que se contradigam. São regras de bolso, e há exceções.

## Treine

**1.** $(2, -1)$ resolve $3x + 2y = 4$ e $x - y = 3$?

> [!resposta] Ver a resposta
>
> $6 - 2 = 4$ e $2 + 1 = 3$. **Sim.**

**2.** $2x + 3xy = 1$ é linear?

> [!resposta] Ver a resposta
>
> **Não**: há $x$ vezes $y$.

**3.** Três ingressos: 2 inteiras e 1 meia, 50 reais. A meia custa metade da inteira. Quanto é cada uma?

> [!resposta] Ver a resposta
>
> $2i + m = 50$ e $i = 2m$: $5m = 50$. Meia 10, inteira 20.
