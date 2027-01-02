> [!analogia] A família no almoço
>
> Vovó no topo, os filhos embaixo, os netos, os bisnetos. Cada pessoa, menos a vovó, tem **uma** linha para cima. Vinte pessoas na mesa, dezenove linhas. Se você contar vinte, ou alguém tem duas mães, ou há um penetra.

## Um exercício feito do começo ao fim

Uma árvore que não está na lista: **um vértice tem grau 5, dois têm grau 3, e todos os outros são folhas. Quantas folhas há?**

```conta
Duas contas para a mesma soma
f = \text{número de folhas} | dê nome ao que procura; folha tem grau 1
n = 1 + 2 + f = f + 3 | o total de vértices: o de grau 5, os dois de grau 3 e as folhas
\text{arestas} = n - 1 = f + 2 | em toda árvore há uma aresta a menos que vértices
5 + 3 + 3 + f = f + 11 | a soma dos graus, somando vértice por vértice
f + 11 = 2(f + 2) | a soma dos graus é o dobro das arestas
f = 7 | tire $f$ e 4 dos dois lados
2 + 3 + 1 + 1 = 7 | prova real: um caminho tem 2 folhas; o grau 5 acrescenta 3, e cada grau 3, mais 1
```

## Fácil

**1.** Uma árvore tem 15 vértices. Quantas arestas?

> [!resposta] Ver a resolução
>
> Comece com 15 pontos soltos. Cada aresta de uma árvore junta dois pedaços, e é preciso chegar a um só: $15 - 1$.
>
> **14**. Outro jeito: cada vértice, menos a raiz, tem uma linha para cima.

**2.** Qual o menor número de folhas de uma árvore com 2 ou mais vértices?

> [!resposta] Ver a resolução
>
> Ande por um caminho mais longo possível. As duas pontas não têm para onde seguir: são folhas. Pelo menos 2.
>
> E o caminho, como 1–2–3, tem exatamente **2**.

**3.** Quantos vértices cabem no nível 4 de uma árvore binária (raiz no nível 0)?

> [!resposta] Ver a resolução
>
> Cada vértice tem no máximo 2 filhos, e cada nível dobra o anterior: 1, 2, 4, 8, **16**.
>
> $$
> 2^4 = 16
> $$

**4.** Quantos vértices, no máximo, tem uma binária de altura 4?

> [!resposta] Ver a resolução
>
> Altura 4 tem os níveis de 0 a 4. Some o máximo de cada um:
>
> $$
> 1 + 2 + 4 + 8 + 16 = 31 = 2^5 - 1
> $$

**5.** Raiz M, filho esquerdo E, direito R. Dê a pré-ordem e a pós-ordem.

> [!resposta] Ver a resolução
>
> **Pré-ordem:** a raiz antes, depois o lado esquerdo, depois o direito: **M, E, R**.
>
> **Pós-ordem:** esquerdo, direito, e a raiz por último: **E, R, M**.

## Médio

**6.** Uma floresta tem 30 vértices e 25 arestas. Quantas árvores?

> [!resposta] Ver a resolução
>
> Uma árvore tem uma aresta a menos que vértices. Com várias árvores, falta uma por árvore:
>
> $$
> 30 - 25 = 5
> $$
>
> **5** árvores.

**7.** Uma binária cheia tem 15 internos. Quantas folhas?

> [!resposta] Ver a resolução
>
> Na binária cheia, cada interno tem 2 filhos: são $2 \cdot 15 = 30$ filhos. Todos os vértices são filhos, menos a raiz: 31 vértices.
>
> Tire os internos: $31 - 15 = 16$ folhas. Sempre uma a mais que os internos.

**8.** Uma árvore tem um vértice de grau 4, um de grau 3 e o resto de grau 1. Quantas folhas?

> [!resposta] Ver a resolução
>
> Sejam $f$ folhas. São $f + 2$ vértices e $f + 1$ arestas. A soma dos graus:
>
> $$
> 4 + 3 + f = 2(f + 1)
> $$
>
> $7 + f = 2f + 2$, e $f = 5$.
>
> Outro jeito: um caminho tem 2 folhas; o grau 4 acrescenta 2, e o grau 3, 1: $2 + 2 + 1 = 5$.

**9.** Uma ternária cheia tem 10 internos. Quantas folhas?

> [!resposta] Ver a resolução
>
> Cada interno tem 3 filhos: $3 \cdot 10 = 30$. Com a raiz, que não é filha: 31 vértices.
>
> $$
> 31 - 10 = 21
> $$
>
> **21** folhas.

**10.** Calcule em polonesa reversa: $5\;1\;2\;+\;4\;\times\;+\;3\;-$.

> [!resposta] Ver a resolução
>
> Leia da esquerda para a direita, empilhando números. Cada sinal usa os dois de cima.
>
> 5, 1, 2 na pilha. **$+$**: $1 + 2 = 3$. Pilha: 5, 3.
>
> 4 entra. **$\times$**: $3 \cdot 4 = 12$. Pilha: 5, 12.
>
> **$+$**: $17$. Pilha: 17.
>
> 3 entra. **$-$**: $17 - 3 = 14$.
>
> **14**. Na escrita comum: $5 + (1 + 2) \cdot 4 - 3$. Ali foi preciso parêntese; aqui, não.

## Difícil

**11.** Pré-ordem A, B, D, E, C; em ordem D, B, E, A, C. Desenhe a árvore e dê a pós-ordem.

> [!resposta] Ver a resolução
>
> **A raiz** é a primeira da pré-ordem: A.
>
> **Na em ordem**, o que vem antes de A está à esquerda, e o que vem depois, à direita: D, B e E de um lado, C do outro.
>
> **O lado esquerdo** tem D, B, E. Na pré-ordem, o primeiro deles é B: é a raiz do lado. Na em ordem, D está antes de B, e E, depois: filhos esquerdo e direito.
>
> **O lado direito** é só C.
>
> **Pós-ordem**, filhos antes dos pais: **D, E, B, C, A**.

**12.** Qual a menor altura de uma binária com 1.000 vértices?

> [!resposta] Ver a resolução
>
> Uma binária de altura $h$ tem no máximo $2^{h+1} - 1$ vértices.
>
> Altura 8: $2^9 - 1 = 511$. Não chega a 1.000.
>
> Altura 9: $2^{10} - 1 = 1.023$. Cabe.
>
> Menor altura: **9**.

**13.** Quantas formas de árvore binária há com 4 vértices?

> [!resposta] Ver a resolução
>
> Seja $C_n$ o número de formas com $n$ vértices. Tire a raiz: sobram 3, divididos entre esquerda e direita.
>
> $0$ e $3$: $1 \cdot 5$; $\ 1$ e $2$: $1 \cdot 2$; $\ 2$ e $1$: $2 \cdot 1$; $\ 3$ e $0$: $5 \cdot 1$.
>
> Usou-se $C_0 = 1$, $C_1 = 1$, $C_2 = 2$ e $C_3 = 5$.
>
> $$
> 5 + 2 + 2 + 5 = 14
> $$
>
> São os números de Catalan.

**14.** Prove que toda árvore com 2 ou mais vértices é bipartida.

> [!resposta] Ver a resolução
>
> Bipartida quer dizer: dá para pintar com 2 cores sem vizinhos iguais.
>
> **Pinte por nível.** Escolha uma raiz. Níveis 0, 2, 4…: verde. Níveis 1, 3, 5…: âmbar.
>
> **Confira as arestas.** Toda aresta de uma árvore liga um pai a um filho, e o filho está um nível abaixo. Um é par e o outro é ímpar: cores diferentes. $\blacksquare$
>
> Com ciclos ímpares isso falharia, e árvores não têm ciclo nenhum.

**15.** Uma árvore tem 20 vértices, e todos os que não são folhas têm grau 4. Quantas folhas?

> [!resposta] Ver a resolução
>
> Sejam $i$ internos, de grau 4, e $f$ folhas. Duas equações.
>
> **Vértices:** $i + f = 20$.
>
> **Graus:** são 19 arestas: $4i + f = 2 \cdot 19 = 38$.
>
> Tire a primeira da segunda:
>
> $$
> 3i = 18
> $$
>
> $i = 6$ e $f = 14$.
>
> **14** folhas. Confira: $24 + 14 = 38$.

## Muito difícil

**16.** Dois caminhos **mais longos** de uma árvore sempre passam por um mesmo vértice central. Por quê?

> [!resposta] Ver a resolução
>
> **Suponha** dois caminhos mais longos, de comprimento $L$, sem vértice em comum. A árvore é conexa: há uma ligação entre eles, com pelo menos 1 aresta.
>
> Ela sai de um ponto do primeiro e chega a um do segundo. De cada caminho, pegue o pedaço maior a partir desse ponto: pelo menos $\frac{L}{2}$.
>
> $$
> \frac{L}{2} + 1 + \frac{L}{2} > L
> $$
>
> Um caminho maior que o maior. Absurdo: eles **se encontram**.
>
> **E no centro.** Se o encontro não incluísse o meio do primeiro, um dos lados, a partir do ponto de encontro, seria maior que $\frac{L}{2}$. Juntando-o com o maior lado do outro, passaria de $L$ de novo.
>
> Então todos passam pelo meio, e o meio é o mesmo para todos: é o centro da árvore.

**17.** Prove: um grafo com $n$ vértices, sem ciclos e com $n - 1$ arestas é conexo.

> [!resposta] Ver a resolução
>
> Seja $c$ o número de pedaços. Mostre que $c = 1$.
>
> **Cada pedaço** é conexo e não tem ciclos: é uma árvore. Um pedaço com $n_i$ vértices tem $n_i - 1$ arestas.
>
> **Some os pedaços.** Os vértices somam $n$, e tira-se 1 de cada pedaço:
>
> $$
> \text{arestas} = n - c
> $$
>
> **Mas** são $n - 1$. Então $n - c = n - 1$, e $c = 1$.
>
> Um pedaço só: conexo. $\blacksquare$

**18.** Uma árvore binária de altura $h$ tem $f$ folhas. Prove que $h \ge \log_2 f$.

> [!resposta] Ver a resolução
>
> O que se quer é o mesmo que $f \le 2^h$: cada andar no máximo dobra. Indução na altura.
>
> **Base:** altura 0 é só a raiz, que é folha. $f = 1 = 2^0$.
>
> **Hipótese:** até a altura $h - 1$, há no máximo $2^{h-1}$ folhas.
>
> **Passo:** em uma árvore de altura $h$, a raiz tem no máximo 2 filhos. Embaixo de cada um há uma árvore de altura até $h - 1$, com até $2^{h-1}$ folhas.
>
> $$
> f \le 2 \cdot 2^{h-1} = 2^h
> $$
>
> Tome o logaritmo na base 2: $h \ge \log_2 f$. $\blacksquare$
>
> Em palavras: para separar 1.000 respostas com perguntas de sim ou não, são precisas pelo menos 10.

**19.** Prove que, se $T$ é uma árvore com $k$ arestas e $G$ tem grau mínimo ao menos $k$, então $G$ contém uma cópia de $T$.

> [!resposta] Ver a resolução
>
> Indução em $k$, o número de arestas de $T$.
>
> **Base:** $k = 0$: $T$ é um ponto, e $G$ tem algum.
>
> **Passo.** Tire de $T$ uma folha $x$, ligada a $y$. Sobra $T'$, com $k - 1$ arestas e $k$ vértices.
>
> $G$ tem grau mínimo pelo menos $k$, que é mais que $k - 1$. Pela hipótese, $G$ contém uma cópia de $T'$.
>
> **Falta pôr $x$.** Seja $y'$ a cópia de $y$. Ele tem pelo menos $k$ vizinhos em $G$. Quantos já estão ocupados pela cópia? Ela tem $k$ vértices, e um é o próprio $y'$: no máximo $k - 1$.
>
> $$
> k - (k - 1) = 1
> $$
>
> Sobra pelo menos um vizinho livre. Ponha $x$ ali. $\blacksquare$

**20.** A soma, sobre todas as folhas de uma árvore binária, de $\frac{1}{2^{\text{nível}}}$ é no máximo 1. Prove. Quando é igual?

> [!resposta] Ver a resolução
>
> **Sorteie um caminho.** Comece na raiz e, a cada passo, escolha esquerda ou direita com chance $\frac{1}{2}$. Se não há filho daquele lado, você cai fora.
>
> **Chegar a uma folha certa**, no nível $k$, pede $k$ escolhas certas:
>
> $$
> \left(\frac{1}{2}\right)^k = \frac{1}{2^k}
> $$
>
> **Some em todas as folhas.** Você chega no máximo a **uma** folha por sorteio. Chances de casos que não acontecem juntos somam no máximo 1:
>
> $$
> \sum \frac{1}{2^{\text{nível}}} \le 1 \ \blacksquare
> $$
>
> **Quando é igual?** Quando nunca se cai fora: todo interno tem **dois** filhos.
>
> Exemplo com folhas nos níveis 1, 2 e 2: $\frac{1}{2} + \frac{1}{4} + \frac{1}{4} = 1$. É a desigualdade de Kraft, que decide se um código existe.

## Errou algum? Volte aqui

- **1, 2, 6, 8, 15 e 16:** [Propriedades das árvores](/conceitos/propriedades-das-arvores)
- **14, 17 e 19:** [O que é uma árvore](/conceitos/o-que-e-uma-arvore)
- **3, 4, 7, 12, 13, 18 e 20:** [Árvores binárias](/conceitos/arvores-binarias)
- **5, 10 e 11:** [Percorrer uma árvore](/conceitos/percorrer-uma-arvore)
- **9:** [Árvore com raiz](/conceitos/arvore-com-raiz)
