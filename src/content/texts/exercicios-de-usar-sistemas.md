> [!analogia] O detetive
>
> O detetive não adivinha: anota **cada pista** e cruza todas. Uma pista sozinha deixa muitos suspeitos; pistas demais podem se contradizer. Montar um sistema é isso. Cada frase do problema é uma pista, e cada pista vira uma equação.

## Um exercício feito do começo ao fim

Um problema que não está na lista: **em um estacionamento há 20 veículos, entre carros e motos, e 64 rodas. Quantos são os carros?**

```conta
Do texto ao sistema, e do sistema à resposta
c + m = 20 | dê nome às letras: $c$ carros e $m$ motos; a frase dos veículos vira uma equação
4c + 2m = 64 | a frase das rodas: cada carro tem 4 e cada moto tem 2
2c + 2m = 40 | dobre a primeira, para o $m$ ficar com o mesmo número 2
2c = 24 | subtraia essa da segunda: $2m$ cancela com $2m$, e $64 - 40 = 24$
c = 12 | divida os dois lados por 2
m = 20 - 12 = 8 | volte à primeira equação
4 \cdot 12 + 2 \cdot 8 = 48 + 16 = 64 | prova real nas rodas: bateu. São **12 carros** e 8 motos
```

## Fácil

**1.** Três cafés e dois pães custam R\$ 19. Um café e um pão, R\$ 7. Quanto custa cada um?

> [!resposta] Ver a resolução
>
> Sejam $c$ o preço do café e $p$ o do pão. Cada frase vira uma equação: $3c + 2p = 19$ e $c + p = 7$.
>
> Dobre a segunda, para o pão ficar igual ao da primeira: $2c + 2p = 14$.
>
> Subtraia: $(3c + 2p) - (2c + 2p) = 19 - 14$, então $c = 5$.
>
> Volte: $5 + p = 7$, então $p = 2$. Café a R\$ 5 e pão a R\$ 2.
>
> Prova real: $3 \cdot 5 + 2 \cdot 2 = 15 + 4 = 19$.

**2.** Ache a reta por $(1, 4)$ e $(3, 10)$.

> [!resposta] Ver a resolução
>
> A reta é $y = ax + b$. Cada ponto dá uma equação: troque $x$ e $y$ pelos números dele.
>
> Ponto $(1, 4)$: $a + b = 4$. Ponto $(3, 10)$: $3a + b = 10$.
>
> Subtraia a primeira da segunda, para o $b$ sumir: $2a = 6$, então $a = 3$. Daí $b = 4 - 3 = 1$.
>
> $$
> y = 3x + 1
> $$
>
> Prova real em $x = 3$: $3 \cdot 3 + 1 = 10$.

**3.** Em um nó de canos entram 8 e 3 litros por segundo. Por uma saída vão 5. E pela outra?

> [!resposta] Ver a resolução
>
> No nó a água não some nem se acumula: o que entra é igual ao que sai.
>
> Entram $8 + 3 = 11$. Saem $5$ por um lado e $x$ pelo outro:
>
> $$
> 11 = 5 + x \Rightarrow x = 6
> $$
>
> Pela outra saída vão **6** litros por segundo.

**4.** Escreva a matriz de adjacência do caminho $1 - 2 - 3$.

> [!resposta] Ver a resolução
>
> São 3 pontos, então a matriz é $3 \times 3$. Na linha $i$, coluna $j$, entra 1 se $i$ e $j$ estão ligados, e 0 se não.
>
> Linha 1: o ponto 1 só se liga ao 2, $(0, 1, 0)$. Linha 2: o 2 se liga ao 1 e ao 3, $(1, 0, 1)$. Linha 3: o 3 só se liga ao 2, $(0, 1, 0)$.
>
> $$
> \begin{pmatrix} 0 & 1 & 0 \\ 1 & 0 & 1 \\ 0 & 1 & 0 \end{pmatrix}
> $$
>
> Confira a simetria: se 1 se liga ao 2, então 2 se liga ao 1.

**5.** Na cifra de Hill com A = 0, B = 1…, use a chave $\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$ no par “HI”.

> [!resposta] Ver a resolução
>
> Troque letra por número, contando do zero: A = 0, B = 1, …, H = 7 e I = 8.
>
> Multiplique a chave pelo par, linha vezes coluna:
>
> $$
> \begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}\begin{pmatrix} 7 \\ 8 \end{pmatrix} = \begin{pmatrix} 7 + 8 \\ 0 + 8 \end{pmatrix} = \begin{pmatrix} 15 \\ 8 \end{pmatrix}
> $$
>
> Os dois são menores que 26, então não é preciso dar a volta no alfabeto.
>
> Troque de volta: 15 é P e 8 é I. “HI” vira “**PI**”.

## Médio

**6.** Ache a parábola por $(0, 1)$, $(1, 3)$ e $(2, 9)$.

> [!resposta] Ver a resolução
>
> A parábola é $y = ax^2 + bx + c$. Troque cada ponto.
>
> $(0, 1)$: $c = 1$. $\ (1, 3)$: $a + b + 1 = 3$, ou seja, $a + b = 2$. $\ (2, 9)$: $4a + 2b + 1 = 9$, ou seja, $4a + 2b = 8$.
>
> Divida a última por 2: $2a + b = 4$. Tire dela $a + b = 2$: $a = 2$. Então $b = 0$.
>
> $$
> y = 2x^2 + 1
> $$
>
> Prova real em $x = 2$: $2 \cdot 4 + 1 = 9$.

**7.** Balanceie a queima do gás de cozinha: $\text{C}_3\text{H}_8 + \text{O}_2 \to \text{CO}_2 + \text{H}_2\text{O}$.

> [!resposta] Ver a resolução
>
> Cada tipo de átomo tem de aparecer na mesma quantidade antes e depois. Comece com 1 molécula de $\text{C}_3\text{H}_8$.
>
> **Carbono:** entram 3, e cada $\text{CO}_2$ leva 1. São 3 de $\text{CO}_2$.
>
> **Hidrogênio:** entram 8, e cada $\text{H}_2\text{O}$ leva 2. São $\frac{8}{2} = 4$ de $\text{H}_2\text{O}$.
>
> **Oxigênio:** saem $3 \cdot 2 + 4 \cdot 1 = 10$, e cada $\text{O}_2$ traz 2. São $\frac{10}{2} = 5$ de $\text{O}_2$.
>
> $$
> \text{C}_3\text{H}_8 + 5\,\text{O}_2 \to 3\,\text{CO}_2 + 4\,\text{H}_2\text{O}
> $$

**8.** Quero 10 kg de liga com 88% de cobre, juntando uma de 80% e outra de 90%. Quanto de cada?

> [!resposta] Ver a resolução
>
> Sejam $a$ os quilos da liga de 80% e $b$ os da liga de 90%.
>
> Peso total: $a + b = 10$. Cobre: $0,8a + 0,9b = 0,88 \cdot 10 = 8,8$.
>
> Troque $a = 10 - b$ na segunda: $0,8(10 - b) + 0,9b = 8,8$. Abrindo, $8 - 0,8b + 0,9b = 8,8$.
>
> Junte os $b$ e passe o 8: $0,1b = 0,8$, então $b = 8$ kg e $a = 2$ kg.
>
> Prova real: $0,8 \cdot 2 + 0,9 \cdot 8 = 1,6 + 7,2 = 8,8$ kg de cobre.

**9.** Um circuito tem duas malhas: $6I_1 - 4I_2 = 12$ e $-4I_1 + 8I_2 = 0$. Ache as correntes e a do trecho comum.

> [!resposta] Ver a resolução
>
> A segunda equação tem zero à direita, e isso ajuda: $8I_2 = 4I_1$, então $I_1 = 2I_2$.
>
> Troque na primeira: $6 \cdot 2I_2 - 4I_2 = 12$. Junte: $8I_2 = 12$, então $I_2 = 1,5$ A.
>
> Daí $I_1 = 2 \cdot 1,5 = 3$ A.
>
> No trecho comum, as duas correntes passam em sentidos contrários. Sobra a diferença: $3 - 1,5 = 1,5$ A.
>
> Prova real na primeira: $6 \cdot 3 - 4 \cdot 1,5 = 18 - 6 = 12$.

**10.** No caminho $1 - 2 - 3$, quantos passeios de 2 passos vão de 1 a 3? E de 2 a 2?

> [!resposta] Ver a resolução
>
> A casa $(i, j)$ de $A^2$ soma, por todos os pontos do meio, as idas $i \to$ meio $\to j$. Multiplique a matriz por ela mesma:
>
> $$
> \begin{pmatrix} 0 & 1 & 0 \\ 1 & 0 & 1 \\ 0 & 1 & 0 \end{pmatrix}^2 = \begin{pmatrix} 1 & 0 & 1 \\ 0 & 2 & 0 \\ 1 & 0 & 1 \end{pmatrix}
> $$
>
> Casa $(1, 3)$, linha 1 vezes coluna 3: $0 \cdot 0 + 1 \cdot 1 + 0 \cdot 0 = 1$. É **1** passeio.
>
> Casa $(2, 2)$, linha 2 vezes coluna 2: $1 \cdot 1 + 0 \cdot 0 + 1 \cdot 1 = 2$. São **2** passeios.
>
> Conte na mão: de 1 a 3, só $1 \to 2 \to 3$. De 2 a 2, $2 \to 1 \to 2$ e $2 \to 3 \to 2$.

## Difícil

**11.** Chegam 60 carros por minuto em A. De A saem ruas para B ($x$) e C ($y$); de B sai uma para C ($z$). Em B, 20 deixam a rede, e em C, 40. Ache os fluxos. O que acontece se fecharem a rua A–C?

> [!resposta] Ver a resolução
>
> Em cada cruzamento, o que entra é igual ao que sai.
>
> A: entram 60 e saem $x$ e $y$, então $x + y = 60$. B: entra $x$, saem $z$ e 20, então $x = z + 20$. C: entram $y$ e $z$, saem 40, então $y + z = 40$.
>
> Deixe $y$ livre. A primeira dá $x = 60 - y$, e a terceira, $z = 40 - y$.
>
> Teste na do meio: $z + 20 = 60 - y = x$. Vale sempre, então ela não traz nada novo: **infinitas** soluções.
>
> Carros não andam em número negativo, e $z \ge 0$ obriga $y \le 40$. Logo $y$ vai de 0 a 40.
>
> **Rua A–C fechada:** $y = 0$, então $x = 60$ e $z = 40$. As outras duas levam tudo.

**12.** Em uma rede de amigos com matriz $A$, os triângulos são $\frac{\operatorname{tr}(A^3)}{6}$. Por que 6? Teste com 4 pessoas, todas amigas.

> [!resposta] Ver a resolução
>
> A diagonal de $A^3$ conta os passeios de 3 passos que voltam ao começo. Em uma rede assim, cada um deles é uma volta em um triângulo.
>
> O triângulo de Ana, Bia e Caio é contado várias vezes: 3 pessoas por onde começar, vezes 2 sentidos de giro. São $3 \cdot 2 = 6$, e por isso se divide por 6.
>
> **Teste com 4 pessoas:** saindo de uma, há 3 escolhas para o primeiro passo e 2 para o segundo (ninguém volta ao começo ainda), e o terceiro é a volta. São $3 \cdot 2 \cdot 1 = 6$ por pessoa.
>
> O traço soma as 4 pessoas: $4 \cdot 6 = 24$. Triângulos: $\frac{24}{6} = 4$.
>
> Confira: um triângulo é deixar uma das 4 pessoas de fora, e há 4 jeitos.

**13.** A chave de Hill é $\begin{pmatrix} 3 & 3 \\ 2 & 5 \end{pmatrix}$. Decifre “TC”. (O inverso de 9, no relógio de 26, é 3.)

> [!resposta] Ver a resolução
>
> Para decifrar, use a matriz inversa. Determinante: $3 \cdot 5 - 3 \cdot 2 = 9$.
>
> No lugar de dividir por 9, multiplique pelo inverso dele no relógio de 26, que é 3, porque $9 \cdot 3 = 27$, que dá a volta e cai em 1.
>
> $$
> 3M[5 -3; -2 3] = \begin{pmatrix} 15 & -9 \\ -6 & 9 \end{pmatrix}
> $$
>
> Some 26 aos negativos: $-9 \to 17$ e $-6 \to 20$. A matriz que decifra é $\begin{pmatrix} 15 & 17 \\ 20 & 9 \end{pmatrix}$.
>
> T é 19 e C é 2. Primeira casa: $15 \cdot 19 + 17 \cdot 2 = 285 + 34 = 319$. Tire $12 \cdot 26 = 312$: sobra 7.
>
> Segunda casa: $20 \cdot 19 + 9 \cdot 2 = 380 + 18 = 398$. Tire $15 \cdot 26 = 390$: sobra 8.
>
> 7 é H e 8 é I: “**HI**”. Prova real: cifrando, $3 \cdot 7 + 3 \cdot 8 = 45 \to 19$, que é o T.

**14.** A soma $1^2 + 2^2 + \cdots + n^2$ é um polinômio de grau 3 em $n$, que vale 0 em $n = 0$. Ache-o.

> [!resposta] Ver a resolução
>
> Em $n = 0$ a soma vale 0, então não há termo solto: $p(n) = an^3 + bn^2 + cn$. Faltam três letras, e três valores resolvem: $p(1) = 1$, $\ p(2) = 1 + 4 = 5$ e $p(3) = 5 + 9 = 14$.
>
> $$
> a + b + c = 1
> $$
>
> $$
> 8a + 4b + 2c = 5
> $$
>
> $$
> 27a + 9b + 3c = 14
> $$
>
> Divida a segunda por 2 e a terceira por 3: $4a + 2b + c = \frac{5}{2}$ e $9a + 3b + c = \frac{14}{3}$.
>
> Tire cada uma da seguinte, para o $c$ sumir: $3a + b = \frac{3}{2}$ e $5a + b = \frac{14}{3} - \frac{5}{2} = \frac{13}{6}$.
>
> Subtraia de novo: $2a = \frac{13}{6} - \frac{9}{6} = \frac{2}{3}$, então $a = \frac{1}{3}$. Daí $b = \frac{3}{2} - 1 = \frac{1}{2}$ e $c = 1 - \frac{1}{3} - \frac{1}{2} = \frac{1}{6}$.
>
> Com denominador 6: $\frac{2n^3 + 3n^2 + n}{6} = \frac{n(n + 1)(2n + 1)}{6}$.
>
> Prova real em $n = 4$: $\frac{4 \cdot 5 \cdot 9}{6} = 30$, e $1 + 4 + 9 + 16 = 30$.

**15.** Por que por 4 pontos (com $x$ diferentes) passa **um só** polinômio de grau até 3?

> [!resposta] Ver a resolução
>
> **Não há dois.** Imagine dois polinômios, $p$ e $q$, de grau até 3, pelos mesmos 4 pontos.
>
> A diferença $d = p - q$ também tem grau até 3. Em cada um dos 4 pontos, $p$ e $q$ têm o mesmo valor, então $d = 0$ ali: são **4 raízes**.
>
> Um polinômio de grau até 3 que não é nulo tem no máximo 3 raízes. Logo $d$ é o polinômio zero, e $p = q$.
>
> **Há pelo menos um.** Achar o polinômio é um sistema de 4 equações e 4 letras. Acabamos de ver que, com zeros à direita, ele só tem a solução nula.
>
> Então há 4 pivôs, um por letra, e o sistema quadrado tem sempre exatamente uma solução.

## Muito difícil

**16.** Doze resistores de 1 ohm formam as arestas de um cubo. Qual é a resistência entre dois cantos **opostos**?

> [!resposta] Ver a resolução
>
> Faça entrar 1 ampere em um canto e sair no canto oposto. A queda de tensão, em volts, será a resistência, em ohms.
>
> Do canto de entrada saem 3 arestas iguais. Nenhuma é especial, então cada uma leva $\frac{1}{3}$ de ampere.
>
> Cada uma chega a um canto de onde saem 2 arestas iguais: cada uma leva metade de $\frac{1}{3}$, que é $\frac{1}{6}$.
>
> No fim, 3 arestas chegam ao canto de saída, com $\frac{1}{3}$ em cada.
>
> Siga um caminho de ponta a ponta. Em cada aresta a queda é corrente vezes 1 ohm:
>
> $$
> \frac{1}{3} + \frac{1}{6} + \frac{1}{3} = \frac{2 + 1 + 2}{6} = \frac{5}{6}
> $$
>
> Resistência: $\frac{5}{6}$ ohm. Confira as arestas: $3 + 6 + 3 = 12$. A simetria resolveu 12 incógnitas de uma vez.

**17.** Um segredo é $p(0)$ de uma parábola. Três pessoas receberam $(1, 11)$, $(2, 18)$ e $(3, 27)$. Ache o segredo. E se só duas se juntarem?

> [!resposta] Ver a resolução
>
> A parábola é $p(x) = ax^2 + bx + c$, e o segredo é $p(0) = c$. Troque os três pontos:
>
> $$
> a + b + c = 11
> $$
>
> $$
> 4a + 2b + c = 18
> $$
>
> $$
> 9a + 3b + c = 27
> $$
>
> Tire cada uma da seguinte: $3a + b = 7$ e $5a + b = 9$. Tire de novo: $2a = 2$, então $a = 1$.
>
> Daí $b = 7 - 3 = 4$ e $c = 11 - 1 - 4 = 6$. O segredo é **6**.
>
> Prova real: $p(3) = 9 + 12 + 6 = 27$.
>
> **Com duas pessoas** há 2 equações para 3 letras. Chute qualquer segredo $c$: sempre existe uma parábola que passa por ele e pelos dois pontos. Elas não sabem nada. É assim que se divide a chave de um cofre.

**18.** Quatro crianças passam a bola, sempre para outra. De quantos jeitos a bola volta à primeira depois de exatamente 5 passes?

> [!resposta] Ver a resolução
>
> Seja $a_n$ o número de sequências de $n$ passes que terminam na primeira criança.
>
> A cada passe há 3 escolhas, então são $3^n$ sequências ao todo.
>
> Para a bola chegar à primeira no passe seguinte, ela tem de estar com **outra** criança agora. Isso acontece em $3^n - a_n$ sequências, e cada uma tem um só jeito de passar para a primeira:
>
> $$
> a_{n+1} = 3^n - a_n
> $$
>
> Comece em $a_1 = 0$, porque ninguém passa para si. $a_2 = 3 - 0 = 3$, $\ a_3 = 9 - 3 = 6$, $\ a_4 = 27 - 6 = 21$ e $a_5 = 81 - 21 = 60$.
>
> São **60** jeitos. É a casa $(1, 1)$ de $A^5$, com a matriz que liga todos com todos.

**19.** Alguém descobre dois pares de letras e as versões cifradas deles na cifra de Hill $2 \times 2$. Por que o segredo acaba?

> [!resposta] Ver a resolução
>
> Cada par cifrado obedece a $K\vec{p} = \vec{c}$, com a mesma chave $K$. Coloque os dois pares originais como colunas de $P$ e os dois cifrados como colunas de $C$:
>
> $$
> KP = C
> $$
>
> O espião conhece $P$ e $C$. Se $P$ tem inversa no relógio de 26, multiplique à direita por ela: $KPP^{-1} = CP^{-1}$, e portanto $K = CP^{-1}$.
>
> Exemplo: se “BA” $= (1, 0)$ virou $(3, 2)$ e “AB” $= (0, 1)$ virou $(3, 5)$, então $P = I$ e a chave aparece inteira, $K = \begin{pmatrix} 3 & 3 \\ 2 & 5 \end{pmatrix}$.
>
> Tudo que é **só linear** se desfaz com escalonamento. Por isso as cifras de hoje misturam passos lineares com passos que não são.

**20.** Em uma festa, todos têm $k$ amigos, e cada **dupla** tem exatamente 1 amigo em comum. Quantas pessoas há?

> [!resposta] Ver a resolução
>
> Seja $A$ a matriz das amizades e $n$ o número de pessoas. A casa $(i, j)$ de $A^2$ conta os amigos em comum de $i$ e $j$.
>
> Fora da diagonal, toda casa vale 1. Na diagonal, a pessoa com ela mesma, vale $k$: todos os amigos dela.
>
> Some a linha de uma pessoa de dois jeitos. **Pela descrição:** um $k$ e $n - 1$ números 1, o que dá $k + (n - 1)$.
>
> **Pelos passeios:** são todas as idas de 2 passos a partir dela, $k$ escolhas e depois mais $k$, o que dá $k \cdot k$.
>
> $$
> k^2 = k + n - 1 \Rightarrow n = k^2 - k + 1
> $$
>
> Confira com $k = 2$: $n = 4 - 2 + 1 = 3$. É um triângulo, onde cada dupla tem a terceira pessoa em comum.

## Errou algum? Volte aqui

- **1, 7 e 8:** [Montar um sistema a partir de um problema](/conceitos/montar-um-sistema)
- **2, 6, 14, 15 e 17:** [Interpolação polinomial](/conceitos/interpolacao-polinomial)
- **3, 9, 11 e 16:** [Circuitos e redes de fluxo](/conceitos/circuitos-e-redes-de-fluxo)
- **4, 10, 12, 18 e 20:** [Matriz de adjacência](/conceitos/matriz-de-adjacencia)
- **5, 13 e 19:** [Cifra de Hill: esconder mensagens com matrizes](/conceitos/cifra-de-hill)
