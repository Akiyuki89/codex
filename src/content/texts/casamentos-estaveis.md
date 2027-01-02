> [!definicao]
>
> Um emparelhamento entre dois grupos, em que cada um tem uma **lista de preferências**, é **estável** se não há um **par bloqueador**: duas pessoas que se preferem uma à outra a quem têm. **Gale e Shapley (1962)** provaram que sempre existe um.

> [!analogia] O troca-troca de estágio
>
> Ana está na empresa 2, mas prefere a 1. A empresa 1 contratou Beto, mas prefere Ana. O que acontece? Os dois ligam um para o outro à noite, e o combinado desmorona. Estável é quando **ninguém recebe essa ligação de volta**.

```figura
titulo: Um lado propõe, o outro segura
plano: -0.75 5.35 -0.75 4.55
altura: igual
eixos: nenhum
passo: Cada um propõe ao seu favorito: A e B querem x; C quer y.
segmento ambar: 0.42 3.8 4.18 3.8
segmento ambar: 0.39 2.06 4.21 3.64
segmento ambar: 0.39 0.16 4.21 1.74
disco verde: 0 3.8 0.42 | A
disco verde: 0 1.9 0.42 | B
disco verde: 0 0 0.42 | C
disco neutro: 4.6 3.8 0.42 | x
disco neutro: 4.6 1.9 0.42 | y
disco neutro: 4.6 0 0.42 | z
passo: x prefere B e recusa A. A propõe ao segundo, y.
segmento verde: 0.39 2.06 4.21 3.64
segmento verde: 0.39 0.16 4.21 1.74
segmento ambar: 0.39 3.64 4.21 2.06
disco ambar: 0 3.8 0.42 | A
disco verde: 0 1.9 0.42 | B
disco verde: 0 0 0.42 | C
disco verde: 4.6 3.8 0.42 | x
disco neutro: 4.6 1.9 0.42 | y
disco neutro: 4.6 0 0.42 | z
passo: y prefere A e solta C. C propõe a z. Acabou.
segmento verde: 0.39 2.06 4.21 3.64
segmento verde: 0.39 3.64 4.21 2.06
segmento verde: 0.42 0 4.18 0
disco verde: 0 3.8 0.42 | A
disco verde: 0 1.9 0.42 | B
disco verde: 0 0 0.42 | C
disco verde: 4.6 3.8 0.42 | x
disco verde: 4.6 1.9 0.42 | y
disco verde: 4.6 0 0.42 | z
```

## As listas do desenho

| Quem | Preferência |
| --- | --- |
| $A$ | $x, y, z$ |
| $B$ | $x, z, y$ |
| $C$ | $y, x, z$ |
| $x$ | $B, C, A$ |
| $y$ | $A, C, B$ |
| $z$ | $A, B, C$ |

## A receita

### 1. Quem está livre propõe

ao mais querido que ainda não o recusou

### 2. Quem recebe guarda o melhor

e recusa os outros; o “sim” é provisório

### 3. Repita

até ninguém estar livre

Com as listas do desenho:

```conta
As propostas, em ordem
A \to x, \quad B \to x, \quad C \to y | 1ª rodada: cada um no favorito
x: \; B, C, A | a lista de $x$: B vem antes de A. Fica B, **recusa A**
A \to y | 2ª rodada: o segundo da lista de A
y: \; A, C, B | A vem antes de C. Fica A, **solta C**
C \to x | 3ª rodada: o segundo de C; mas $x$ tem B, e prefere B: recusa
C \to z | o terceiro de C: $z$ estava livre e aceita
Ay, \; Bx, \; Cz | acabou, com $3 + 1 + 2 = 6$ propostas
```

```conta
Procure um par bloqueador
B \text{ tem } x | é o favorito dele: não reclama
A \text{ tem } y, \text{ quer } x | mas $x$ tem B, e B vem antes de A na lista dela
C \text{ tem } z, \text{ quer } y | mas $y$ tem A, e prefere A
C \text{ tem } z, \text{ quer } x | mas $x$ tem B, e prefere B
\text{nenhum par} | toda ligação seria recusada: **estável**
```

## Por que termina

Ninguém propõe duas vezes à mesma pessoa. Com $n$ de cada lado, cada um faz no máximo $n$ propostas: $n \cdot n = n^2$ ao todo. No exemplo, o limite era $3^2 = 9$, e foram 6.

E todos acabam com par: quem recebe a primeira proposta nunca mais fica livre. Se $A$ fosse recusado por todos, todos teriam par, e só há $n - 1$ outros. Impossível.

## Por que é estável

Suponha que $A$ prefira $w$ ao seu par. Então $A$ **já propôs** a $w$, porque desce a lista em ordem, e foi recusado ou trocado. Quem recebe só troca para **melhor**. Logo, $w$ prefere quem tem. $A$ e $w$ não formam par bloqueador. $\blacksquare$

## Quem propõe leva vantagem

Pode haver vários emparelhamentos estáveis. O método dá a **cada** proponente o **melhor** parceiro que ele poderia ter em **qualquer** um deles. E, a quem recebe, o **pior**. Fique com a iniciativa.

> [!atencao] Estável não é feliz
>
> Quer dizer só que ninguém **consegue** melhorar por conta própria. Pode haver gente com o último da lista.

> [!atencao] Nem sempre existe em um grupo só
>
> Se todos podem parear com todos (colegas de quarto), pode **não** haver solução estável. São os dois lados que garantem.

> [!nao] O Nobel
>
> O método distribui médicos em residências nos Estados Unidos e alunos em escolas públicas de Nova York e Boston. Lloyd Shapley e Alvin Roth ganharam o Nobel de Economia de 2012.

## Treine

**1.** Se todos têm favoritos diferentes, quantas rodadas?

> [!resposta] Ver a resposta
>
> Cada um propõe ao seu favorito, e ninguém recebe duas propostas.
>
> Nenhuma recusa: **uma** rodada, com $n$ propostas.

**2.** Com 10 de cada lado, qual o limite de propostas?

> [!resposta] Ver a resposta
>
> Cada um dos 10 propõe no máximo uma vez a cada um dos 10: $10 \cdot 10 =$ **100**

**3.** No desenho, C prefere x a z. Por que não bloqueia?

> [!resposta] Ver a resposta
>
> A lista de $x$ é $B, C, A$, e $x$ está com B.
>
> B vem antes de C: $x$ recusaria a ligação.
>
> Um bloqueio precisa que **os dois** queiram trocar.
