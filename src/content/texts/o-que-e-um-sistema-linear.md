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

No sistema da definição, comece eliminando o $z$: ele aparece com $+$ em duas equações e com $-$ na terceira, e some com uma soma.

```conta
Eliminar o $z$ em duas duplas
(2x - y + z) + (x + 2y - z) = 3 + 2 | some a segunda equação com a terceira
3x + y = 5 | $z$ e $-z$ se cancelam; $-y + 2y = y$
(x + y + z) + (x + 2y - z) = 6 + 2 | agora some a primeira com a terceira
2x + 3y = 8 | o $z$ sumiu de novo: sobrou um sistema de duas letras
```

```conta
Resolver o sistema menor e voltar
y = 5 - 3x | isole o $y$ em $3x + y = 5$
2x + 3(5 - 3x) = 8 | ponha no lugar do $y$ em $2x + 3y = 8$
2x + 15 - 9x = 8 | o 3 multiplica os dois de dentro
-7x = -7 | junte os $x$ e passe o 15: $8 - 15 = -7$
x = 1 | divida por $-7$
y = 5 - 3 \cdot 1 = 2 | volte à primeira linha
1 + 2 + z = 6 | volte à primeira equação do sistema
z = 3 | $6 - 3$: a solução é $(1, 2, 3)$, a mesma que conferimos acima
```

Com dez letras, esse jeito vira confusão. É preciso um **método**, e não esperteza. É o [escalonamento](/conceitos/escalonamento).

## Uma, nenhuma ou infinitas

Três finais, e não há um quarto. **Nunca** existem exatamente duas soluções. Por quê? Se dois pontos resolvem, todo ponto da **reta** entre eles também resolve: passou de duas, são infinitas. Veja com uma equação:

```conta
Duas soluções trazem uma terceira
4 + 2 = 6 | $(4, 2)$ resolve $x + y = 6$
0 + 6 = 6 | $(0, 6)$ também resolve
\left(\frac{4 + 0}{2}, \frac{2 + 6}{2}\right) = (2, 4) | o ponto do meio: a média de cada coordenada
2 + 4 = 6 | o ponto do meio resolve também
```

O assunto tem [tópico próprio](/conceitos/quantas-solucoes-tem-um-sistema).

## Montar a partir de uma história

**Em uma feira, 2 maçãs e 3 peras custam 13 reais. 4 maçãs e 1 pera, 11 reais.**

1. Dê letras: $m$ e $p$ são os preços.
2. Cada frase vira uma equação: $2m + 3p = 13$ e $4m + p = 11$.
3. Resolva:

```conta
O preço de cada fruta
p = 11 - 4m | isole o $p$ na segunda equação: ele está sozinho, sem número
2m + 3(11 - 4m) = 13 | troque o $p$ na primeira
2m + 33 - 12m = 13 | o 3 multiplica os dois de dentro
-10m = -20 | junte os $m$ e passe o 33: $13 - 33 = -20$
m = 2 | divida por $-10$
p = 11 - 4 \cdot 2 = 3 | maçã a 2 reais, pera a 3 reais
```

Confira na história: 2 maçãs e 3 peras dão $4 + 9 = 13$. 4 maçãs e 1 pera dão $8 + 3 = 11$.

> [!sim] Quantas equações?
>
> Em geral, uma para cada letra. Com menos, sobra liberdade. Com mais, é bem provável que se contradigam. São regras de bolso, e há exceções.

## Treine

**1.** $(2, -1)$ resolve $3x + 2y = 4$ e $x - y = 3$?

> [!resposta] Ver a resposta
>
> Troque $x$ por 2 e $y$ por $-1$.
>
> Na primeira: $3 \cdot 2 + 2 \cdot (-1) = 6 - 2 = 4$. Certo.
>
> Na segunda: $2 - (-1) = 2 + 1 = 3$. Certo.
>
> **Sim**: passou nas duas.

**2.** $2x + 3xy = 1$ é linear?

> [!resposta] Ver a resposta
>
> O termo $3xy$ tem $x$ vezes $y$: uma letra multiplicada por outra letra, e não por um número.
>
> **Não** é linear.

**3.** Três ingressos: 2 inteiras e 1 meia, 50 reais. A meia custa metade da inteira. Quanto é cada uma?

> [!resposta] Ver a resposta
>
> Duas inteiras e uma meia: $2i + m = 50$. A inteira é o dobro da meia: $i = 2m$.
>
> Troque o $i$: $2 \cdot 2m + m = 50$, ou seja, $5m = 50$ e $m = 10$.
>
> Então $i = 2 \cdot 10 = 20$. **Meia 10 reais, inteira 20.** Confira: $20 + 20 + 10 = 50$.
