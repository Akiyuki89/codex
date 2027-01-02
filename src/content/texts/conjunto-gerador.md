> [!definicao]
>
> O **espaço gerado** por alguns vetores é o conjunto de **todas** as [combinações lineares](/conceitos/combinacao-linear) deles:

$$
\text{ger}\{\vec{u}, \vec{v}\} = \{\,a\vec{u} + b\vec{v} \;:\; a, b \text{ quaisquer}\,\}
$$

Se ele é o espaço $V$ inteiro, os vetores **geram** $V$, e formam um **conjunto gerador**.

> [!analogia] O que sai da sua despensa
>
> Com farinha, água e sal, há uma porção de coisas possíveis: pão, massa, bolacha. Bolo de chocolate, não. O conjunto do que **dá para fazer** é o gerado pela despensa. Comprar outra marca de farinha não acrescenta prato nenhum. Comprar chocolate, sim.

```figura
titulo: O alcance cresce, ou não
plano: -3.6 3.8 -2.8 3.2
altura: igual
eixos: nenhum
passo: Um vetor: alcança uma reta.
eixos3 neutro: 3 3 2.6
seta3 ambar: 0 0 0 -0.6 1.6 0.6
segmento3 verde: 0.96 -2.56 -0.96 -0.96 2.56 0.96
passo: Outro, fora da reta: agora alcança um plano.
eixos3 neutro: 3 3 2.6
superficie3 verde: -0.6*u+1.6*v 1.6*u+0.4*v 0.6*u -1.4 1.4 -1.4 1.4
seta3 ambar: 0 0 0 -0.6 1.6 0.6
seta3 lilas: 0 0 0 1.6 0.4 0
passo: Um terceiro dentro do plano: não mudou nada.
eixos3 neutro: 3 3 2.6
superficie3 verde: -0.6*u+1.6*v 1.6*u+0.4*v 0.6*u -1.4 1.4 -1.4 1.4
seta3 ambar: 0 0 0 -0.6 1.6 0.6
seta3 lilas: 0 0 0 1.6 0.4 0
seta3 erro: 0 0 0 1 2 0.6
passo: Um terceiro que sai do plano: alcança o espaço todo.
eixos3 neutro: 3 3 2.6
superficie3 verde: -0.6*u+1.6*v 1.6*u+0.4*v 0.6*u -1.4 1.4 -1.4 1.4
seta3 ambar: 0 0 0 -0.6 1.6 0.6
seta3 lilas: 0 0 0 1.6 0.4 0
seta3 verde: 0 0 0 0.2 -0.3 2.4
```

## Está dentro?

**$(5, 4, 3)$ está no gerado por $(1, 2, 1)$ e $(2, 1, 1)$?**

### 1. Monte a receita

$a(1, 2, 1) + b(2, 1, 1) = (5, 4, 3)$

### 2. Resolva duas

$a + 2b = 5$ e $2a + b = 4$: $a = 1$, $b = 2$

### 3. Confira a terceira

$1 + 2 = 3$ ✓

### 4. Resposta

**Está.** Se a terceira falhasse, não estaria

---

```conta
A conta do passo 2, com as três equações
a + 2b = 5 \quad 2a + b = 4 \quad a + b = 3 | uma equação para cada coordenada
a = 5 - 2b | isole o $a$ na primeira
2(5 - 2b) + b = 4 | ponha na segunda
10 - 3b = 4 \;\Rightarrow\; b = 2 | $-4b + b = -3b$; depois $3b = 6$
a = 5 - 2 \cdot 2 = 1 | volte à primeira
1 + 2 = 3 | a terceira equação também vale: está no gerado
```

Troque o alvo por $(5, 4, 9)$ e as duas primeiras dão os mesmos $a = 1$ e $b = 2$. Mas a terceira pediria $1 + 2 = 9$: esse vetor **não** está no gerado.

É a pergunta “o [sistema](/conceitos/sistema-como-matriz) tem solução?” com outra roupa. As colunas da matriz são os geradores.

## Gera tudo?

**$(1, 1)$ e $(1, -1)$ geram o plano?** Tente alcançar um $(x, y)$ qualquer:

```conta
Alcançar qualquer ponto
a\,(1, 1) + b\,(1, -1) = (x, y) | a mistura que procuramos
a + b = x \quad a - b = y | uma equação por coordenada
2a = x + y \;\Rightarrow\; a = \frac{x + y}{2} | some as duas
2b = x - y \;\Rightarrow\; b = \frac{x - y}{2} | subtraia a segunda da primeira
(x, y) = (7, 3): \; a = 5, \; b = 2 | um teste: $5\,(1, 1) + 2\,(1, -1) = (7, 3)$
```

As fórmulas de $a$ e $b$ funcionam para todo $x$ e todo $y$. **Geram.**

Em geral, ponha os vetores como colunas e escalone. Se houver um **pivô em cada linha**, eles geram.

```conta
O teste por pivôs, nos dois casos
\begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix} \to \begin{pmatrix} 1 & 1 \\ 0 & -2 \end{pmatrix} | $L_2 - L_1$: um pivô em cada linha, **geram** o plano
\begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix} \to \begin{pmatrix} 1 & 2 \\ 0 & 0 \end{pmatrix} | $L_2 - 2L_1$, com $(1, 2)$ e $(2, 4)$: a linha 2 ficou sem pivô
\left(\begin{array}{rr|r} 1 & 2 & 3 \\ 0 & 0 & 1 \end{array}\right) | uma linha sem pivô pode virar $0 = 1$: há alvos impossíveis
```

| Vetores em $\mathbb{R}^3$ | Podem gerar tudo? |
| --- | --- |
| 1 ou 2 | nunca |
| 3 | se não forem coplanares |
| 4 ou mais | se 3 deles gerarem |

> [!nao] Muitos vetores não é sinal de gerar
>
> Mil setas, todas na mesma mesa, continuam gerando só a mesa. Conta a **variedade**, e não a quantidade.

## Achar geradores de um subespaço

**O plano $x - 2y + 3z = 0$.** Isole uma letra e deixe as outras livres: $x = 2y - 3z$.

$$
(2y - 3z,\; y,\; z) = y\,(2, 1, 0) + z\,(-3, 0, 1)
$$

```conta
Os passos, um por um
x - 2y + 3z = 0 | a equação do plano
x = 2y - 3z | isole o $x$; $y$ e $z$ ficam livres
(x, y, z) = (2y - 3z,\; y,\; z) | um ponto qualquer do plano
= (2y, y, 0) + (-3z, 0, z) | separe por letra
= y\,(2, 1, 0) + z\,(-3, 0, 1) | em evidência: dois geradores
```

Geradores: $(2, 1, 0)$ e $(-3, 0, 1)$. Você passou da **equação** para as **setas**.

> [!sim] Sempre o mesmo gesto
>
> Letra livre em evidência, e o que sobra em cada parêntese é um gerador. É como se lê a [forma reduzida](/conceitos/forma-escalonada-reduzida).

## O mesmo lugar, geradores diferentes

O plano de cima também é gerado por $(-1, 1, 1)$ e $(5, 1, -1)$:

```conta
As setas novas são misturas das antigas
1\,(2, 1, 0) + 1\,(-3, 0, 1) = (-1, 1, 1) | $2 - 3$, $1 + 0$ e $0 + 1$
1\,(2, 1, 0) - 1\,(-3, 0, 1) = (5, 1, -1) | $2 + 3$, $1 - 0$ e $0 - 1$
\frac{1}{2}\left((-1, 1, 1) + (5, 1, -1)\right) = (2, 1, 0) | e a volta: metade da soma
\frac{1}{2}\left((-1, 1, 1) - (5, 1, -1)\right) = (-3, 0, 1) | metade da diferença: quem gera uma dupla gera a outra
```

Não há geradores “certos”. O que não muda é o lugar gerado e, como se verá, o **número mínimo** de setas, a [dimensão](/conceitos/dimensao-de-um-espaco-vetorial).

## Sobrando ou na medida?

Um gerador pode ter vetores de sobra. Tirar os que sobram, até não poder mais, dá um conjunto enxuto: uma [base](/conceitos/base-de-um-espaco-vetorial). Descobrir quem sobra é o assunto da [dependência linear](/conceitos/dependencia-linear).

## Treine

**1.** O que $(2, 4)$ e $(1, 2)$ geram?

> [!resposta] Ver a resposta
>
> $(2, 4) = 2\,(1, 2)$: são paralelos.
>
> Toda mistura é $2a\,(1, 2) + b\,(1, 2) = (2a + b)\,(1, 2)$.
>
> Geram só a **reta** $y = 2x$.

**2.** $(1, 0, 5)$ está no gerado por $(1, 0, 0)$ e $(0, 1, 0)$?

> [!resposta] Ver a resposta
>
> $a\,(1, 0, 0) + b\,(0, 1, 0) = (a, b, 0)$.
>
> A terceira coordenada é sempre 0, e o alvo pede 5.
>
> **Não** está.

**3.** Geradores da reta $x = y = z$.

> [!resposta] Ver a resposta
>
> Um ponto da reta é $(x, x, x) = x\,(1, 1, 1)$.
>
> Um gerador: **$(1, 1, 1)$**. Serve também qualquer múltiplo dele que não seja zero.
