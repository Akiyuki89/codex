> [!analogia] O livro de colorir
>
> Regra um: vizinhos não podem ter a mesma cor. Regra dois: gaste **poucos** lápis. A criança resolve no olho. O matemático, ao lado, quer saber por que ela nunca pediu o quinto lápis. Demorou 124 anos para responder.

## Um exercício feito do começo ao fim

Um grafo que não está na lista: **um grafo planar conexo tem 8 vértices, e todas as faces, inclusive a de fora, são triângulos. Quantas arestas e quantas faces?**

```conta
Duas contas que se encaixam
3F = 2A | cada face tem 3 lados, e cada aresta é lado de 2 faces
F = \frac{2A}{3} | isole as faces
8 - A + \frac{2A}{3} = 2 | fórmula de Euler: vértices, menos arestas, mais faces, dá 2
\frac{A}{3} = 6 | junte os termos com $A$ e passe o 8
A = 18 | multiplique por 3
F = \frac{2 \cdot 18}{3} = 12 | volte à primeira conta
3 \cdot 8 - 6 = 18 | prova real: é o máximo de arestas de um planar com 8 vértices
```

## Fácil

**1.** Quantas cores pede $K_4$?

> [!resposta] Ver a resolução
>
> Em $K_4$ todos são vizinhos de todos. Ninguém pode repetir a cor de ninguém: **4**.

**2.** E $C_7$?

> [!resposta] Ver a resolução
>
> Vá alternando duas cores em volta da roda: 1, 2, 1, 2, 1, 2 e falta o sétimo. Ele é vizinho de um 2 e do primeiro, que é 1. Precisa de uma terceira.
>
> Ciclo ímpar: **3**.

**3.** E uma árvore com 50 vértices?

> [!resposta] Ver a resolução
>
> Comece em um vértice com a cor 1. Os vizinhos ficam com a 2, os vizinhos deles com a 1, e assim por diante. Como não há ciclos, nunca se volta a alguém já pintado.
>
> **2**, com 50 ou com 5 mil vértices.

**4.** Um grafo planar conexo tem 6 vértices e 9 arestas. Quantas faces?

> [!resposta] Ver a resolução
>
> A fórmula de Euler: $V - A + F = 2$.
>
> $$
> F = 2 - V + A = 2 - 6 + 9 = 5
> $$
>
> A face de fora está entre as 5.

**5.** $C_8$ é bipartido?

> [!resposta] Ver a resolução
>
> Bipartido é poder separar em dois lados, sem aresta dentro de um lado. É o mesmo que pintar com 2 cores.
>
> O ciclo de 8 alterna 1, 2, 1, 2… e fecha certo, porque 8 é par. **Sim**.

## Médio

**6.** Um grafo simples com 7 vértices e 16 arestas pode ser planar?

> [!resposta] Ver a resolução
>
> Um planar simples com $V \ge 3$ vértices tem no máximo $3V - 6$ arestas:
>
> $$
> 3 \cdot 7 - 6 = 15
> $$
>
> Tem 16: **não** pode.
>
> Com 15 ou menos, o teste não decide: pode ser ou não ser.

**7.** O maior grau de um grafo é 4. Quantas cores bastam com certeza?

> [!resposta] Ver a resolução
>
> Pinte um vértice por vez. Cada um tem no máximo 4 vizinhos, que gastam no máximo 4 cores. Com **5** cores, sobra uma sempre.
>
> Pode ser que menos já sirvam, mas 5 é garantido.

**8.** Um poliedro convexo tem 12 faces e 20 pontas. Quantas arestas?

> [!resposta] Ver a resolução
>
> Euler vale para poliedros convexos: $V - A + F = 2$.
>
> $$
> A = V + F - 2 = 20 + 12 - 2 = 30
> $$
>
> É o dodecaedro. Confira: 12 pentágonos têm $12 \cdot 5 = 60$ lados, e cada aresta serve a dois: 30.

**9.** Qual o número cromático de $K_{5,7}$?

> [!resposta] Ver a resolução
>
> Os dois lados não têm arestas dentro. Pinte um lado de uma cor e o outro, de outra: **2**.
>
> O número de vértices não importa.

**10.** Uma roda: um centro ligado a um ciclo de 6. Quantas cores?

> [!resposta] Ver a resolução
>
> O ciclo de 6 é par, e usa 2 cores. O centro é vizinho de todos, e não pode usar nenhuma das duas.
>
> $$
> 2 + 1 = 3
> $$
>
> Com um ciclo de 7, seriam 4.

## Difícil

**11.** De quantos jeitos se colore um caminho de 4 vértices com 3 cores?

> [!resposta] Ver a resolução
>
> Pinte da esquerda para a direita. O primeiro tem 3 opções. Cada um dos outros só precisa fugir da cor do anterior: 2 opções.
>
> $$
> 3 \cdot 2 \cdot 2 \cdot 2 = 24
> $$

**12.** E um ciclo de 4, com 3 cores?

> [!resposta] Ver a resolução
>
> No ciclo $a, b, c, d$, o último é vizinho do primeiro, e a conta do caminho não serve. Comece pelos opostos, $a$ e $c$, que não são vizinhos.
>
> **Iguais:** 3 jeitos. $b$ foge de uma cor só: 2 opções. $d$, também 2. $3 \cdot 2 \cdot 2 = 12$.
>
> **Diferentes:** $3 \cdot 2 = 6$ jeitos. $b$ foge de duas cores: 1 opção. $d$, também 1. Total 6.
>
> $$
> 12 + 6 = 18
> $$

**13.** Um grafo planar conexo tem todas as faces com 4 lados e 10 vértices. Quantas arestas?

> [!resposta] Ver a resolução
>
> **Conte lados de faces:** cada face tem 4, e cada aresta é de duas faces: $4F = 2A$. Então $F = \frac{A}{2}$.
>
> **Euler:**
>
> $$
> 10 - A + \frac{A}{2} = 2
> $$
>
> $\frac{A}{2} = 8$, e $A = 16$. As faces são 8.
>
> Confira: $10 - 16 + 8 = 2$.

**14.** Tirando **uma** aresta de $K_5$, ele fica planar?

> [!resposta] Ver a resolução
>
> $K_5$ tem 10 arestas, e o limite do planar com 5 vértices é $3 \cdot 5 - 6 = 9$. Com uma a menos, são 9: o teste não proíbe. Falta desenhar.
>
> **O desenho.** Faça um triângulo $x, y, z$. Ponha $u$ dentro e ligue aos três. Ponha $v$ fora e ligue aos três, por fora.
>
> São $3 + 3 + 3 = 9$ arestas, sem cruzar. Só falta $u$–$v$, que teria de atravessar o triângulo.
>
> **Sim**, fica planar. A que se tira pode ser qualquer uma: em $K_5$ todas são iguais.

**15.** Prove que um poliedro convexo não pode ter só faces **hexagonais**.

> [!resposta] Ver a resolução
>
> **Suponha** que todas as faces sejam hexágonos.
>
> **Faces:** $6F = 2A$, e $F = \frac{A}{3}$.
>
> **Pontas:** em cada ponta de um poliedro chegam pelo menos 3 arestas. Somando os graus: $3V \le 2A$, e $V \le \frac{2A}{3}$.
>
> **Euler:**
>
> $$
> V - A + F \le \frac{2A}{3} - A + \frac{A}{3} = 0
> $$
>
> Mas teria de dar 2. Absurdo. $\blacksquare$
>
> Hexágonos cobrem o chão, que é plano. Para fechar uma bola, é preciso algo com menos lados.

## Muito difícil

**16.** Uma bola tem só pentágonos e hexágonos, com 3 costuras em cada ponta. Quantos pentágonos?

> [!resposta] Ver a resolução
>
> Sejam $p$ pentágonos e $h$ hexágonos.
>
> **Lados:** $5p + 6h = 2A$. **Pontas**, com 3 arestas cada: $3V = 2A$.
>
> **Euler:** $V - A + (p + h) = 2$. Multiplique por 6, para sumir com as frações:
>
> $$
> 6V - 6A + 6p + 6h = 12
> $$
>
> **Troque $6V$ por $4A$:** $-2A + 6p + 6h = 12$.
>
> **Troque $2A$ por $5p + 6h$:**
>
> $$
> 6p + 6h - 5p - 6h = 12
> $$
>
> Os hexágonos se cancelam, e sobra $p = 12$.
>
> **Sempre 12** pentágonos, na bola de futebol e em qualquer outra assim. O número de hexágonos é livre; na de futebol são 20.

**17.** Prove que, se todo grau é no máximo $k$, o grafo sai com $k + 1$ cores. Quando $k$ não basta?

> [!resposta] Ver a resolução
>
> **A prova.** Ponha os vértices em uma fila e pinte um por um. Na vez de um vértice, ele tem no máximo $k$ vizinhos já pintados, que gastam no máximo $k$ cores. Há $k + 1$: sobra pelo menos uma. $\blacksquare$
>
> **Quando $k$ não chega.** No completo $K_{k+1}$, todos têm grau $k$, e são precisas $k + 1$ cores.
>
> Nos ciclos **ímpares**, o grau é 2, e são precisas 3.
>
> O teorema de Brooks diz que, entre os grafos conexos, são só esses. Em todos os outros, $k$ cores já servem.

**18.** Retas são desenhadas no papel, quantas quiser. Prove que o mapa formado sai com **2 cores**.

> [!resposta] Ver a resolução
>
> Indução no número de **retas**.
>
> **Base:** sem retas, há uma região só. Uma cor.
>
> **Passo:** suponha o mapa com $n$ retas pintado certo. Ponha mais uma reta. Escolha um lado dela e **inverta** todas as cores daquele lado.
>
> Confira os vizinhos, olhando a linha que os separa:
>
> **É uma reta antiga:** as duas regiões estão do mesmo lado da nova. Ou as duas ficaram, ou as duas inverteram. Continuam diferentes.
>
> **É a reta nova:** as duas eram um pedaço só, da mesma cor. Uma inverteu, e a outra, não. Agora são diferentes.
>
> $$
> \text{tudo certo com } n + 1 \text{ retas} \ \blacksquare
> $$

**19.** Prove que, em um grafo com $m$ arestas, dá para separar os vértices em dois lados com ao menos $\frac m2$ arestas **atravessando**.

> [!resposta] Ver a resolução
>
> Há um número finito de divisões em dois lados. Escolha a que tem **mais** arestas atravessando.
>
> **Olhe um vértice $v$.** Ele tem vizinhos do próprio lado e do outro. Se houvesse mais do próprio lado, mudar $v$ de lado trocaria uns pelos outros: mais arestas atravessando. Mas a divisão já era a melhor.
>
> Então, em cada vértice, pelo menos **metade** do grau atravessa.
>
> **Some em todos.** Cada aresta que atravessa é contada duas vezes:
>
> $$
> 2 \cdot (\text{atravessam}) \ge \frac{\text{soma dos graus}}{2} = \frac{2m}{2} = m
> $$
>
> Divida por 2: pelo menos $\frac{m}{2}$. $\blacksquare$
>
> A prova dá a receita: vá mudando quem estiver mal colocado, até ninguém querer mudar.

**20.** Prove que um grafo sem triângulos com $n$ vértices tem no máximo $\frac{n^2}{4}$ arestas.

> [!resposta] Ver a resolução
>
> **Uma aresta de cada vez.** Se $uv$ é aresta, $u$ e $v$ não têm vizinho em comum, porque seria um triângulo. Os vizinhos dos dois, somados, cabem nos $n$ vértices:
>
> $$
> \deg u + \deg v \le n
> $$
>
> **Some nas $m$ arestas.** À direita, $mn$. À esquerda, cada $\deg v$ aparece uma vez para cada aresta de $v$, isto é, $\deg v$ vezes: $\sum \deg(v)^2$.
>
> $$
> \sum \deg(v)^2 \le mn
> $$
>
> **Um piso para a soma dos quadrados.** Os graus somam $2m$, e os quadrados são os menores quando todos são iguais a $\frac{2m}{n}$ (Cauchy e Schwarz):
>
> $$
> \sum \deg(v)^2 \ge n\left(\frac{2m}{n}\right)^2 = \frac{4m^2}{n}
> $$
>
> **Junte:** $\frac{4m^2}{n} \le mn$. Divida por $m$ e multiplique por $\frac{n}{4}$: $m \le \frac{n^2}{4}$. $\blacksquare$
>
> Com 4 vértices, o máximo é 4: o quadrado. É o teorema de Mantel.

## Errou algum? Volte aqui

- **1, 2, 9, 10, 11 e 12:** [Número cromático](/conceitos/numero-cromatico)
- **3, 5, 19 e 20:** [Grafos bipartidos](/conceitos/grafos-bipartidos)
- **4, 8, 13, 15 e 16:** [Fórmula de Euler: V − A + F = 2](/conceitos/formula-de-euler-para-grafos)
- **6 e 14:** [Grafos planares](/conceitos/grafos-planares)
- **7 e 17:** [Coloração de grafos](/conceitos/coloracao-de-grafos)
- **18:** [Teorema das quatro cores](/conceitos/teorema-das-quatro-cores)
