> [!analogia] A receita ao contrário
>
> Fazer um bolo é seguir a receita: tanto de farinha, tanto de ovo. Um sistema linear é provar o bolo pronto e **descobrir a receita**. As colunas são os ingredientes, o lado direito é o bolo, e as letras são as quantidades que você procura.

```figura
titulo: Mistura de duas setas
plano: -1 7 -2 5
altura: igual
controle: a 0 3 1 0.5
leitura: {a} da verde e 1 da âmbar: ({2*a+1}, {a-1})
seta verde: 0 0 2*a a
seta ambar: 2*a a 2*a+1 a-1
seta lilas: 0 0 2*a+1 a-1
```

## Um exercício feito do começo ao fim

Um problema que não está na lista: **escreva $(8, 1)$ como mistura de $(2, 1)$ e $(1, -1)$**. Ou seja, quantas vezes cada seta entra para chegar lá?

```conta
Achar a mistura, passo a passo
a\,(2, 1) + b\,(1, -1) = (8, 1) | dê nome às quantidades: $a$ da primeira seta e $b$ da segunda
2a + b = 8 | olhe só a **primeira casa** de cada par
a - b = 1 | agora só a **segunda casa**; duas casas, duas equações
3a = 9 | some as duas equações: o $+b$ cancela com o $-b$
a = 3 | divida os dois lados por 3
3 - b = 1 \Rightarrow b = 2 | troque $a$ por 3 na segunda equação
3(2, 1) + 2(1, -1) = (6, 3) + (2, -2) | prova real: refaça a mistura com os números achados
= (8, 1) | deu o ponto pedido: **3 da primeira e 2 da segunda**
```

## Fácil

**1.** A conta de luz é R\$ 0,90 por kWh, sem taxa fixa. O dobro do consumo dá o dobro da conta? E com uma taxa fixa de R\$ 20?

> [!resposta] Ver a resolução
>
> Linear é o que dobra quando a entrada dobra. Teste com 100 e 200 kWh.
>
> **Sem taxa:** $0,9 \cdot 100 = 90$ reais e $0,9 \cdot 200 = 180$ reais. O dobro de 90 é 180: **sim**, é linear.
>
> **Com a taxa de R\$ 20:** $90 + 20 = 110$ reais e $180 + 20 = 200$ reais. O dobro de 110 seria 220, e a conta deu 200: **não** é linear.
>
> A culpa é da taxa: ela é paga uma vez só, e não dobra junto com o consumo.

**2.** Calcule $4(2, -1) + (-3, 5)$.

> [!resposta] Ver a resolução
>
> Primeiro o número 4 multiplica **cada casa** da seta:
>
> $$
> 4(2, -1) = (4 \cdot 2,\ 4 \cdot (-1)) = (8, -4)
> $$
>
> Depois some casa com casa, primeira com primeira e segunda com segunda:
>
> $$
> (8, -4) + (-3, 5) = (8 - 3,\ -4 + 5) = (5, 1)
> $$

**3.** Escalar, vetor ou matriz: a temperatura agora; as notas de 30 alunos em 4 provas; a posição no GPS?

> [!resposta] Ver a resolução
>
> Pergunte quantos números são e como eles se arrumam.
>
> A temperatura agora é **um número só**: escalar.
>
> As notas formam uma tabela, com uma linha para cada aluno e uma coluna para cada prova: **matriz** $30 \times 4$, com 120 números.
>
> A posição no GPS são dois números em ordem, latitude e longitude. Trocar a ordem leva a outro lugar: **vetor**.

**4.** $(3, 1)$ resolve $x - 2y = 1$ e $2x + y = 7$?

> [!resposta] Ver a resolução
>
> Resolver o sistema é servir nas **duas** equações. Troque $x$ por 3 e $y$ por 1.
>
> Primeira: $x - 2y = 3 - 2 \cdot 1 = 1$. Bateu.
>
> Segunda: $2x + y = 2 \cdot 3 + 1 = 7$. Bateu também.
>
> **Sim**, $(3, 1)$ resolve o sistema. Se falhasse em uma delas, já não seria solução.

**5.** $x^2 + y = 3$ é uma equação linear? E $\frac{x}{2} + 5y = 3$?

> [!resposta] Ver a resolução
>
> Na equação linear, cada letra aparece só multiplicada por um número fixo.
>
> Em $x^2 + y = 3$ há $x \cdot x$, a letra vezes ela mesma: **não** é linear.
>
> Em $\frac{x}{2} + 5y = 3$, dividir por 2 é multiplicar por $0,5$. Fica $0,5x + 5y = 3$, com números fixos nas letras: **sim**, é linear.

## Médio

**6.** Escreva $(7, 1)$ como mistura de $(1, 1)$ e $(2, -1)$.

> [!resposta] Ver a resolução
>
> Chame as quantidades de $a$ e $b$: $a(1, 1) + b(2, -1) = (7, 1)$.
>
> A primeira casa dá $a + 2b = 7$, e a segunda, $a - b = 1$.
>
> Subtraia a segunda da primeira. O $a$ some, e $2b - (-b) = 3b$:
>
> $$
> 3b = 6 \Rightarrow b = 2
> $$
>
> Volte à segunda equação: $a - 2 = 1$, então $a = 3$.
>
> Prova real: $3(1, 1) + 2(2, -1) = (3 + 4,\ 3 - 2) = (7, 1)$.

**7.** Escreva a matriz aumentada de $x - z = 4$, $\ 2y + z = 1$, $\ x + y = 0$.

> [!resposta] Ver a resolução
>
> Cada equação vira uma linha, e cada letra tem a sua coluna, na ordem $x$, $y$, $z$. Letra que falta entra com **zero**.
>
> Primeira: $1x + 0y - 1z = 4$. Segunda: $0x + 2y + 1z = 1$. Terceira: $1x + 1y + 0z = 0$.
>
> Copie os números, com o lado direito depois da barra:
>
> $$
> \left(\begin{array}{rrr|r} 1 & 0 & -1 & 4 \\ 0 & 2 & 1 & 1 \\ 1 & 1 & 0 & 0 \end{array}\right)
> $$

**8.** Que sistema é $\left(\begin{array}{rr|r} 1 & 3 & 5 \\ 0 & 2 & 4 \end{array}\right)$? Resolva.

> [!resposta] Ver a resolução
>
> A primeira coluna é do $x$, a segunda é do $y$, e a barra é o sinal de igual.
>
> Linha 1: $x + 3y = 5$. Linha 2: $0x + 2y = 4$, ou seja, $2y = 4$.
>
> A de baixo só tem uma letra, então comece por ela: $y = \frac{4}{2} = 2$.
>
> Suba: $x + 3 \cdot 2 = 5$, então $x = 5 - 6 = -1$.
>
> Prova real na primeira linha: $-1 + 6 = 5$.

**9.** Um suco tem 20% de polpa, e outro, 50%. Quanto de cada para 1 litro com 30%?

> [!resposta] Ver a resolução
>
> Chame de $a$ os litros do suco de 20% e de $b$ os do suco de 50%.
>
> O volume total é 1 litro: $a + b = 1$. A polpa que entra é a polpa que fica: $0,2a + 0,5b = 0,3$.
>
> Da primeira, $a = 1 - b$. Coloque isso na segunda:
>
> $$
> 0,2(1 - b) + 0,5b = 0,3
> $$
>
> Abra o parêntese: $0,2 - 0,2b + 0,5b = 0,3$. Junte os $b$ e passe o $0,2$: $0,3b = 0,1$.
>
> Então $b = \frac{0,1}{0,3} = \frac{1}{3}$ de litro e $a = 1 - \frac{1}{3} = \frac{2}{3}$ de litro.
>
> Faz sentido: 30% está mais perto de 20% que de 50%, e por isso entra mais do suco fraco.

**10.** Resolva $x\begin{pmatrix} 2 \\ 1 \end{pmatrix} + y\begin{pmatrix} -1 \\ 1 \end{pmatrix} = \begin{pmatrix} 1 \\ 5 \end{pmatrix}$. Que duas leituras isso tem?

> [!resposta] Ver a resolução
>
> Casa de cima: $2x - y = 1$. Casa de baixo: $x + y = 5$.
>
> Some as duas, porque $-y$ e $+y$ se cancelam: $3x = 6$, então $x = 2$.
>
> Na segunda, $2 + y = 5$ dá $y = 3$. Confira na primeira: $2 \cdot 2 - 3 = 1$.
>
> **Leitura por linhas:** cada equação é uma reta, e as duas se cruzam em $(2, 3)$.
>
> **Leitura por colunas:** 2 da primeira seta mais 3 da segunda chegam ao alvo.
>
> $$
> 2M[2; 1] + 3M[-1; 1] = \begin{pmatrix} 4 - 3 \\ 2 + 3 \end{pmatrix} = \begin{pmatrix} 1 \\ 5 \end{pmatrix}
> $$

## Difícil

**11.** $(4, 1, 7)$ é mistura de $(1, 0, 2)$ e $(1, 1, 1)$?

> [!resposta] Ver a resolução
>
> Procure $a$ e $b$ com $a(1, 0, 2) + b(1, 1, 1) = (4, 1, 7)$. São três casas, logo três equações para só duas letras.
>
> Segunda casa: $0a + 1b = 1$, então $b = 1$.
>
> Primeira casa: $a + b = 4$, então $a = 4 - 1 = 3$.
>
> A terceira casa ainda não foi usada, e é ela que decide: $2a + b = 2 \cdot 3 + 1 = 7$. Bateu com o 7 pedido.
>
> **Sim**: $(4, 1, 7) = 3(1, 0, 2) + 1(1, 1, 1)$. Se a terceira casa pedisse 8, a resposta seria não.

**12.** $f$ é linear, com $f(1, 0) = 3$ e $f(0, 1) = -2$. Quanto é $f(5, 4)$?

> [!resposta] Ver a resolução
>
> Ser linear dá duas permissões: $f(\vec{u} + \vec{v}) = f(\vec{u}) + f(\vec{v})$ e $f(c\vec{u}) = c f(\vec{u})$.
>
> Quebre a entrada nas duas setas conhecidas: $(5, 4) = 5(1, 0) + 4(0, 1)$.
>
> Separe a soma e tire os números para fora:
>
> $$
> f(5, 4) = 5 f(1, 0) + 4 f(0, 1)
> $$
>
> $$
> = 5 \cdot 3 + 4 \cdot (-2) = 15 - 8 = 7
> $$
>
> Com dois valores, a função inteira fica conhecida: $f(x, y) = 3x - 2y$.

**13.** Ana e Bia somam 30 anos; Bia e Caio, 40; Ana e Caio, 36. Que idade tem cada um?

> [!resposta] Ver a resolução
>
> Sejam $A$, $B$ e $C$ as idades: $A + B = 30$, $\ B + C = 40$ e $A + C = 36$.
>
> Some as três equações. Cada pessoa aparece duas vezes:
>
> $$
> 2A + 2B + 2C = 30 + 40 + 36 = 106
> $$
>
> Divida por 2: $A + B + C = 53$. Agora tire uma dupla de cada vez do total.
>
> Caio: $53 - 30 = 23$. Ana: $53 - 40 = 13$. Bia: $53 - 36 = 17$.
>
> Prova real: $13 + 17 = 30$, $\ 17 + 23 = 40$ e $13 + 23 = 36$.

**14.** Que valor de $c$ faz $(1, 2, c)$ ser mistura de $(1, 0, 1)$ e $(0, 1, 1)$?

> [!resposta] Ver a resolução
>
> Procure $a$ e $b$ com $a(1, 0, 1) + b(0, 1, 1) = (1, 2, c)$.
>
> Primeira casa: $a + 0 = 1$, então $a = 1$. Segunda casa: $0 + b = 2$, então $b = 2$.
>
> Não sobrou escolha. A terceira casa tem de ser $a + b = 1 + 2 = 3$, logo **$c = 3$**.
>
> A mesma conta com letras mostra o desenho todo: a mistura é $(a, b, a + b)$, e a terceira casa é sempre a soma das outras duas. É o plano $z = x + y$.

**15.** Um galo custa 5 moedas, uma galinha, 3, e três pintinhos, 1. Compre 100 aves com 100 moedas, com pelo menos um galo.

> [!resposta] Ver a resolução
>
> Sejam $x$ galos, $y$ galinhas e $z$ pintinhos. Aves: $x + y + z = 100$. Moedas: $5x + 3y + \frac{z}{3} = 100$.
>
> Multiplique a segunda por 3, para sumir com a fração: $15x + 9y + z = 300$.
>
> Tire a primeira dela, para o $z$ cancelar: $14x + 8y = 200$. Divida por 2: $7x + 4y = 100$.
>
> Como $4y$ e 100 são múltiplos de 4, $7x$ também é. O 7 não ajuda nisso, então $x$ é múltiplo de 4.
>
> $x = 4$: $4y = 100 - 28 = 72$, $y = 18$ e $z = 78$. $\ x = 8$: $4y = 44$, $y = 11$ e $z = 81$. $\ x = 12$: $4y = 16$, $y = 4$ e $z = 84$.
>
> Com $x = 16$, $7x = 112$ passa de 100. Parou: **três respostas**, $(4, 18, 78)$, $(8, 11, 81)$ e $(12, 4, 84)$.
>
> Prova real da primeira: $5 \cdot 4 + 3 \cdot 18 + \frac{78}{3} = 20 + 54 + 26 = 100$ moedas. O problema é chinês e tem 1.500 anos.

## Muito difícil

**16.** Que figura formam as misturas $a\vec{u} + b\vec{v}$ com $a, b \ge 0$ e $a + b = 1$? E com $0 \le a, b \le 1$?

> [!resposta] Ver a resolução
>
> **Primeira.** Como $a + b = 1$, troque $b$ por $1 - a$:
>
> $$
> a\vec{u} + (1 - a)\vec{v} = \vec{v} + a(\vec{u} - \vec{v})
> $$
>
> Leia assim: saia da ponta de $\vec{v}$ e ande uma fração $a$ do caminho até a ponta de $\vec{u}$.
>
> Com $a = 0$ você está em $\vec{v}$; com $a = 1$, em $\vec{u}$; com $a = \frac{1}{2}$, no meio. É o **segmento** entre as duas pontas.
>
> **Segunda.** Agora $a$ e $b$ andam soltos, cada um de 0 a 1. Fixe $a$: variando $b$, você desenha um segmento paralelo a $\vec{v}$.
>
> Variando $a$, esse segmento desliza ao longo de $\vec{u}$ e varre o **paralelogramo** cheio, de cantos $\vec{0}$, $\vec{u}$, $\vec{v}$ e $\vec{u} + \vec{v}$.

**17.** Escreva $(2, 3)$ como mistura de $(1, 0)$, $(0, 1)$ e $(1, 1)$. Quantos jeitos há? Qual usa menos no total, sem números negativos?

> [!resposta] Ver a resolução
>
> Chame de $t$ a quantidade da terceira seta, $(1, 1)$. Ela já entrega $t$ em cada casa.
>
> Falta $2 - t$ na primeira casa e $3 - t$ na segunda, e as outras duas setas completam:
>
> $$
> (2 - t)(1, 0) + (3 - t)(0, 1) + t(1, 1) = (2, 3)
> $$
>
> Qualquer $t$ serve, então há **infinitos** jeitos.
>
> O total usado é a soma das três quantidades: $(2 - t) + (3 - t) + t = 5 - t$. Quanto maior o $t$, menor o total.
>
> Sem números negativos, $2 - t \ge 0$ obriga $t \le 2$. No limite, $t = 2$: quantidades $0$, $1$ e $2$, total **3**.
>
> Confira: $0(1, 0) + 1(0, 1) + 2(1, 1) = (2, 3)$. Escolher a melhor entre infinitas é o começo da otimização.

**18.** Uma foto de $2 \times 2$ tem pixels $a, b$ em cima e $c, d$ embaixo. As linhas somam 5 e 9; as colunas, 6 e 8. Dá para achar a foto? E sabendo que $a + d = 7$?

> [!resposta] Ver a resolução
>
> Linhas: $a + b = 5$ e $c + d = 9$. Colunas: $a + c = 6$ e $b + d = 8$.
>
> Escreva tudo com $a$: $b = 5 - a$ e $c = 6 - a$. Depois $d = 9 - c = 9 - (6 - a) = 3 + a$.
>
> Falta usar a última: $b + d = (5 - a) + (3 + a) = 8$. Ela vale para qualquer $a$, então não trouxe novidade. **Não dá** para achar a foto: sobra uma letra livre.
>
> Com $a + d = 7$: $a + (3 + a) = 7$, logo $2a = 4$ e $a = 2$.
>
> Daí $b = 3$, $c = 4$ e $d = 5$. Confira as linhas: $2 + 3 = 5$ e $4 + 5 = 9$.
>
> É assim que a tomografia funciona: soma em várias direções até o sistema ter uma resposta só.

**19.** Em um quadrado mágico $3 \times 3$, linhas, colunas e diagonais somam $S$. Mostre que o centro é $\frac{S}{3}$.

> [!resposta] Ver a resolução
>
> Chame o centro de $e$. Some quatro filas que passam por ele: a linha do meio, a coluna do meio e as duas diagonais. Cada uma vale $S$, então o total é $4S$.
>
> Conte agora casa por casa. Cada uma das 8 casas de fora aparece em uma dessas filas, e o centro aparece nas quatro.
>
> Logo o total também é (as nove casas, uma vez cada) mais o centro, três vezes a mais.
>
> As nove casas juntas são as três linhas: $3S$. Iguale as duas contagens:
>
> $$
> 4S = 3S + 3e
> $$
>
> Tire $3S$ dos dois lados: $S = 3e$, e portanto $e = \frac{S}{3}$.
>
> Teste no quadrado $2\ 7\ 6$ / $9\ 5\ 1$ / $4\ 3\ 8$: a soma é 15, e o centro é $\frac{15}{3} = 5$.

**20.** Quatro lâmpadas em fila estão apagadas. Apertar uma muda ela **e** as vizinhas. Que botões acendem todas?

> [!resposta] Ver a resolução
>
> Apertar duas vezes o mesmo botão não muda nada. Então cada botão vale $p = 0$ ou $p = 1$, e na conta $1 + 1 = 0$.
>
> A lâmpada 1 é mudada pelos botões 1 e 2, a lâmpada 2 pelos botões 1, 2 e 3, e assim por diante. Todas têm de mudar uma vez:
>
> $$
> p_1 + p_2 = 1
> $$
>
> $$
> p_1 + p_2 + p_3 = 1
> $$
>
> $$
> p_2 + p_3 + p_4 = 1
> $$
>
> $$
> p_3 + p_4 = 1
> $$
>
> Compare as duas primeiras: a diferença entre elas é $p_3$, então $p_3 = 0$. Compare as duas últimas: $p_2 = 0$.
>
> Volte à primeira e à última: $p_1 = 1$ e $p_4 = 1$. Aperte a **primeira e a última**.
>
> Prova real: o botão 1 acende as lâmpadas 1 e 2, e o botão 4 acende a 3 e a 4. Todas acesas.

## Errou algum? Volte aqui

- **1 e 5:** [Por que estudar álgebra linear](/conceitos/por-que-estudar-algebra-linear)
- **3:** [Escalares, vetores, matrizes e tensores](/conceitos/escalares-vetores-matrizes-e-tensores)
- **2, 6, 11, 12, 14, 16 e 17:** [Combinação linear](/conceitos/combinacao-linear)
- **18:** [Onde aparece: gráficos, busca e IA](/conceitos/onde-aparece-a-algebra-linear)
- **4, 9, 13, 15, 19 e 20:** [O que é um sistema linear](/conceitos/o-que-e-um-sistema-linear)
- **7, 8 e 10:** [Escrever um sistema como matriz](/conceitos/sistema-como-matriz)
