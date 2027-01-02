> [!analogia] O clube fechado
>
> Pense em um clube com duas regras: se dois sócios se somam, o resultado **também é sócio**; se um sócio é multiplicado por qualquer número, continua sócio. Quem cumpre as duas é um espaço vetorial. Achou um par de sócios cuja soma fica na rua? Não é clube.

## Um exercício feito do começo ao fim

Um teste que não está na lista: **os trios $(x, y, z)$ com $x + 2y - z = 0$ formam um subespaço de $\mathbb{R}^3$?** São três perguntas: o zero está lá? A soma fica lá? O múltiplo fica lá?

```conta
As três perguntas do subespaço
0 + 2 \cdot 0 - 0 = 0 | **o zero está lá:** $(0, 0, 0)$ cumpre a condição
(x + x') + 2(y + y') - (z + z') | **soma:** junte dois sócios e teste a condição no resultado
= (x + 2y - z) + (x' + 2y' - z') | troque a ordem das parcelas, um sócio de cada lado
= 0 + 0 = 0 | cada parêntese é zero, porque os dois eram sócios
kx + 2ky - kz = k(x + 2y - z) | **múltiplo:** ponha o $k$ em evidência
= k \cdot 0 = 0 | também continua lá: **é subespaço**, um plano pela origem
```

## Fácil

**1.** Os pontos com $x \ge 0$ e $y \ge 0$ formam um espaço vetorial?

> [!resposta] Ver a resolução
>
> Teste as duas regras do clube: somar e multiplicar por número.
>
> **Soma:** dois pontos com casas positivas ou nulas somam outro igual. Passa.
>
> **Múltiplo:** pegue $(1, 1)$, que está lá, e multiplique por $-1$: $(-1, -1)$. Tem $x < 0$, saiu do conjunto.
>
> Uma falha já decide: **não** é espaço vetorial.

**2.** A reta $y = 4x$ é subespaço do plano?

> [!resposta] Ver a resolução
>
> Os pontos da reta são $(t, 4t)$.
>
> **Zero:** com $t = 0$, $(0, 0)$ está lá.
>
> **Soma:** $(t, 4t) + (s, 4s) = (t + s,\ 4(t + s))$. A segunda casa continua 4 vezes a primeira.
>
> **Múltiplo:** $k(t, 4t) = (kt,\ 4kt)$, mesma coisa. **Sim**, é subespaço.

**3.** E a reta $x + y = 1$?

> [!resposta] Ver a resolução
>
> Comece pelo teste mais rápido, o do zero: $0 + 0 = 0$, e a reta pede 1. $(0, 0)$ não está nela, então **não** é subespaço.
>
> A soma também falha: $(1, 0)$ e $(0, 1)$ estão na reta, mas a soma $(1, 1)$ tem $1 + 1 = 2$.

**4.** Quem é o vetor zero em $P_2$? E nas matrizes $2 \times 2$?

> [!resposta] Ver a resolução
>
> O zero é quem não muda ninguém na soma.
>
> Em $P_2$: $(ax^2 + bx + c) + (0x^2 + 0x + 0) = ax^2 + bx + c$. É o polinômio $0$, com todos os coeficientes zero.
>
> Nas matrizes: somar $\begin{pmatrix} 0 & 0 \\ 0 & 0 \end{pmatrix}$ deixa cada casa como estava. É ela.

**5.** Escreva a ficha de $3x^2 - x + 5$ na ordem $1, x, x^2$.

> [!resposta] Ver a resolução
>
> A ficha lista os coeficientes na ordem pedida, que começa pelo termo sem $x$.
>
> $3x^2 - x + 5 = 5 \cdot 1 + (-1) \cdot x + 3 \cdot x^2$.
>
> A ficha é $(5, -1, 3)$. Cuidado com a ordem: o polinômio foi escrito ao contrário dela.

## Médio

**6.** Os trios $(a, b, 0)$ formam subespaço? E os $(a, b, 1)$?

> [!resposta] Ver a resolução
>
> Some dois de cada tipo e olhe a última casa.
>
> $(a, b, 0) + (c, d, 0) = (a + c,\ b + d,\ 0)$: continua 0. O múltiplo também, $k \cdot 0 = 0$, e o zero $(0, 0, 0)$ está lá. **Sim**: é o chão.
>
> $(a, b, 1) + (c, d, 1) = (a + c,\ b + d,\ 2)$: a última casa virou 2, e saiu. **Não**.

**7.** Calcule $3p - 2q$, com $p = 2 + x$ e $q = 1 - x + x^2$.

> [!resposta] Ver a resolução
>
> Multiplique cada polinômio pelo seu número: $3p = 6 + 3x$ e $2q = 2 - 2x + 2x^2$.
>
> Subtraia. O menos troca o sinal de **todos** os termos de $2q$:
>
> $$
> 6 + 3x - 2 + 2x - 2x^2
> $$
>
> Junte os parecidos: $6 - 2 = 4$ e $3x + 2x = 5x$. Resultado: $4 + 5x - 2x^2$.
>
> Prova real em $x = 1$: $p = 3$, $q = 1$, $9 - 2 = 7$, e $4 + 5 - 2 = 7$.

**8.** As matrizes $2 \times 2$ de traço zero formam subespaço? E as com $a_{11} = 1$?

> [!resposta] Ver a resolução
>
> **Traço zero.** O traço da soma é a soma dos traços: $0 + 0 = 0$. O traço de $kA$ é $k \cdot 0 = 0$. E a matriz nula tem traço zero. **Sim.**
>
> Exemplo: $\begin{pmatrix} 1 & 2 \\ 3 & -1 \end{pmatrix} + \begin{pmatrix} 4 & 0 \\ 5 & -4 \end{pmatrix} = \begin{pmatrix} 5 & 2 \\ 8 & -5 \end{pmatrix}$, e $5 - 5 = 0$.
>
> **$a_{11} = 1$.** Some duas delas: a casa vira $1 + 1 = 2$. Saiu. **Não.**

**9.** E as funções com $f(0) = 0$? E com $f(0) = 1$?

> [!resposta] Ver a resolução
>
> Somar funções é somar os valores, ponto por ponto. Olhe só o ponto $x = 0$.
>
> $f(0) = 0$ e $g(0) = 0$: $(f + g)(0) = 0 + 0 = 0$, e $(kf)(0) = k \cdot 0 = 0$. A função nula também está lá. **Sim.**
>
> $f(0) = 1$ e $g(0) = 1$: $(f + g)(0) = 2$. Saiu. **Não.**

**10.** Mostre que $(1, 1)$ e $(1, 2)$ geram o plano inteiro.

> [!resposta] Ver a resolução
>
> Gerar o plano é alcançar **qualquer** ponto $(x, y)$. Procure $a$ e $b$ com $a(1, 1) + b(1, 2) = (x, y)$.
>
> Casa a casa: $a + b = x$ e $a + 2b = y$.
>
> Subtraia a primeira da segunda: $b = y - x$. Volte: $a = x - b = x - (y - x) = 2x - y$.
>
> Não houve divisão por zero nem condição sobre $x$ e $y$: sempre há resposta, e as duas setas geram o plano.
>
> Exemplo: para $(5, 7)$, $b = 2$ e $a = 3$. Confira: $3(1, 1) + 2(1, 2) = (5, 7)$.

## Difícil

**11.** Os dois eixos, juntos, formam subespaço do plano?

> [!resposta] Ver a resolução
>
> O zero está lá, e múltiplo de ponto do eixo fica no mesmo eixo. Falta a soma.
>
> Pegue um de cada eixo: $(1, 0) + (0, 1) = (1, 1)$.
>
> O ponto $(1, 1)$ não está em nenhum dos dois eixos. A soma saiu: **não** é subespaço.

**12.** Ache a interseção dos planos $x + y + z = 0$ e $x - y = 0$.

> [!resposta] Ver a resolução
>
> Estar na interseção é cumprir as duas equações ao mesmo tempo.
>
> A segunda dá $y = x$. Troque na primeira: $x + x + z = 0$, então $z = -2x$.
>
> Só $x$ ficou livre. Os pontos são $(x, x, -2x) = x(1, 1, -2)$: a **reta** gerada por $(1, 1, -2)$, que também é subespaço.
>
> Prova real: $1 + 1 - 2 = 0$ e $1 - 1 = 0$.

**13.** $(2, 3, 4)$ está no gerado por $(1, 0, 1)$ e $(0, 1, 1)$?

> [!resposta] Ver a resolução
>
> As misturas são $a(1, 0, 1) + b(0, 1, 1) = (a,\ b,\ a + b)$.
>
> Primeira casa: $a = 2$. Segunda casa: $b = 3$. Não há outra escolha.
>
> Terceira casa: teria de ser $a + b = 5$, mas o pedido é 4. **Não** está no gerado.
>
> Quem está lá é $(2, 3, 5)$.

**14.** Ache geradores dos polinômios de $P_2$ com $p(1) = 0$.

> [!resposta] Ver a resolução
>
> Escreva $p = ax^2 + bx + c$ e use a condição: $p(1) = a + b + c = 0$, então $c = -a - b$.
>
> Troque o $c$ e separe o que tem $a$ do que tem $b$:
>
> $$
> p = ax^2 + bx - a - b
> $$
>
> $$
> = a(x^2 - 1) + b(x - 1)
> $$
>
> Todo polinômio do conjunto é mistura de $x^2 - 1$ e $x - 1$: são os **geradores**.
>
> Confira que estão lá: em $x = 1$, $1 - 1 = 0$ nos dois.

**15.** As soluções de $y'' + y = 0$ formam espaço vetorial? E as de $y'' + y = 1$?

> [!resposta] Ver a resolução
>
> **Primeira.** Sejam $y$ e $u$ soluções. Derivada da soma é soma das derivadas:
>
> $$
> (y + u)'' + (y + u) = (y'' + y) + (u'' + u)
> $$
>
> Cada parêntese é 0, então a soma dá 0. O múltiplo também: $k(y'' + y) = 0$. **Sim.** Esse espaço é gerado por $\operatorname{sen} x$ e $\cos x$, pois $(\operatorname{sen} x)'' = -\operatorname{sen} x$, e o mesmo com o cosseno.
>
> **Segunda.** A mesma conta dá $1 + 1 = 2$, e não 1. **Não.** É um espaço “fora da origem”: a solução $y = 1$ mais as soluções da primeira.

## Muito difícil

**16.** Usando só as regras de espaço vetorial, prove que $0 \cdot \vec{v} = \vec{0}$.

> [!resposta] Ver a resolução
>
> Comece de $0 = 0 + 0$, e multiplique por $\vec{v}$:
>
> $$
> 0 \cdot \vec{v} = (0 + 0) \cdot \vec{v}
> $$
>
> Distribua, que é uma das regras:
>
> $$
> 0 \cdot \vec{v} = 0 \cdot \vec{v} + 0 \cdot \vec{v}
> $$
>
> Todo vetor tem oposto. Some o oposto de $0 \cdot \vec{v}$ dos dois lados. À esquerda fica $\vec{0}$, e à direita uma das duas cópias some:
>
> $$
> \vec{0} = 0 \cdot \vec{v}
> $$
>
> Vale para setas, matrizes e funções, porque só usamos as regras: uma prova para todos.

**17.** Dois planos pela origem, em $\mathbb{R}^3$, se encontram sempre em pelo menos uma reta. E em $\mathbb{R}^4$?

> [!resposta] Ver a resolução
>
> Use a fórmula das dimensões: $\dim(U + W) = \dim U + \dim W - \dim(U \cap W)$. Isole a interseção:
>
> $$
> \dim(U \cap W) = 2 + 2 - \dim(U + W)
> $$
>
> **Em $\mathbb{R}^3$**, $U + W$ mora no espaço e tem dimensão no máximo 3. A interseção tem pelo menos $4 - 3 = 1$: uma reta ou mais.
>
> **Em $\mathbb{R}^4$**, $U + W$ pode ter dimensão 4. Aí a interseção tem $4 - 4 = 0$: os planos podem se encontrar **só na origem**.
>
> Exemplo: $(a, b, 0, 0)$ e $(0, 0, c, d)$. Estar nos dois obriga $a = b = 0$ e $c = d = 0$.

**18.** Quando a **união** de dois subespaços é um subespaço?

> [!resposta] Ver a resolução
>
> Suponha que a união seja subespaço e que nenhum esteja dentro do outro. Então há $\vec{u}$ só em $U$ e $\vec{w}$ só em $W$.
>
> A soma $\vec{u} + \vec{w}$ tem de estar na união, isto é, em $U$ ou em $W$.
>
> **Se está em $U$:** tire $\vec{u}$, que também é de $U$. Sobra $\vec{w} = (\vec{u} + \vec{w}) - \vec{u}$, que estaria em $U$. Mas $\vec{w}$ é só de $W$: contradição.
>
> **Se está em $W$:** pelo mesmo caminho, $\vec{u}$ estaria em $W$: contradição.
>
> Logo um está **dentro** do outro. E, quando está, a união é o maior dos dois, que é subespaço.
>
> É o que falhou no exercício 11, com os dois eixos.

**19.** Mostre que as funções são a soma direta das pares com as ímpares.

> [!resposta] Ver a resolução
>
> **Toda função se separa.** Monte duas partes:
>
> $$
> p(x) = \frac{f(x) + f(-x)}{2}
> $$
>
> $$
> i(x) = \frac{f(x) - f(-x)}{2}
> $$
>
> Some: $f(-x)$ cancela e sobra $\frac{2f(x)}{2} = f(x)$. Trocar $x$ por $-x$ não muda $p$ (é par) e inverte o sinal de $i$ (é ímpar).
>
> **De um jeito só.** Se $f$ é par e ímpar, $f(-x) = f(x)$ e $f(-x) = -f(x)$. Então $f(x) = -f(x)$, e $f = 0$: a interseção é só o zero.
>
> Cobre tudo e tem interseção só no zero: soma **direta**.
>
> Exemplo: $f(x) = x^2 + x$ dá $p = x^2$ e $i = x$.

**20.** Nos números positivos, invente: “somar” $x$ e $y$ é fazer $xy$, e “multiplicar por $k$” é fazer $x^k$. É espaço vetorial?

> [!resposta] Ver a resolução
>
> Confira as regras, trocando soma por produto e múltiplo por potência.
>
> **Zero:** quem não muda ninguém é o **1**, pois $x \cdot 1 = x$. **Oposto de $x$:** $\frac{1}{x}$, pois $x \cdot \frac{1}{x} = 1$, que é o “zero”.
>
> **Distribuir $k$ na “soma”:** $(xy)^k = x^k y^k$. **Distribuir na soma de números:** $x^{k+m} = x^k x^m$. **Dois múltiplos seguidos:** $(x^k)^m = x^{km}$. Todas são regras de potência.
>
> O resultado nunca sai dos positivos. **Sim**, é espaço vetorial.
>
> O logaritmo traduz para os números comuns: $\ln(xy) = \ln x + \ln y$ e $\ln(x^k) = k \ln x$. É o mesmo espaço, com outra roupa.

## Errou algum? Volte aqui

- **1 e 15:** [O que é um espaço vetorial](/conceitos/o-que-e-um-espaco-vetorial)
- **4, 16 e 20:** [As regras de um espaço vetorial](/conceitos/regras-de-um-espaco-vetorial)
- **5, 7, 9 e 14:** [Polinômios e funções como vetores](/conceitos/polinomios-e-funcoes-como-vetores)
- **2, 3, 6 e 8:** [Subespaços](/conceitos/subespacos-vetoriais)
- **11, 12, 17, 18 e 19:** [Soma e interseção de subespaços](/conceitos/soma-e-intersecao-de-subespacos)
- **10 e 13:** [Conjunto gerador](/conceitos/conjunto-gerador)
