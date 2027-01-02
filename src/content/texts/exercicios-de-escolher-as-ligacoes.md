> [!analogia] O condomínio econômico
>
> Seis casas querem internet. O técnico cobra por metro de cabo e o síndico conta moedas. “E se a minha casa ligar na sua, em vez de na torre?” Pronto: alguém acabou de inventar a árvore mínima no meio de uma reunião chata.

```figura
titulo: A rede dos exercícios 5, 6, 8 e 13
plano: -0.75 8.35 -0.75 4.75
altura: igual
eixos: nenhum
segmento neutro: 0.32 2.27 2.08 3.73
segmento neutro: 0.32 1.73 2.08 0.27
segmento neutro: 2.4 3.58 2.4 0.42
segmento neutro: 2.82 4 4.78 4
segmento neutro: 2.82 0 4.78 0
segmento neutro: 5.2 3.58 5.2 0.42
segmento neutro: 5.52 3.73 7.28 2.27
segmento neutro: 5.52 0.27 7.28 1.73
texto neutro: 0.98 3.26 | 3
texto neutro: 1.42 1.26 | 5
texto neutro: 2.74 2 | 4
texto neutro: 3.8 4.34 | 7
texto neutro: 3.8 0.34 | 6
texto neutro: 5.54 2 | 1
texto neutro: 6.62 3.26 | 8
texto neutro: 6.18 1.26 | 2
disco neutro: 0 2 0.42 | A
disco neutro: 2.4 4 0.42 | B
disco neutro: 2.4 0 0.42 | C
disco neutro: 5.2 4 0.42 | D
disco neutro: 5.2 0 0.42 | E
disco neutro: 7.6 2 0.42 | F
```

## Um exercício feito do começo ao fim

Uma rede que não está na lista: **K–L custa 2, K–M custa 4, L–M custa 3, L–N custa 7, M–N custa 5, N–O custa 1 e M–O custa 8. Ache a árvore mínima.**

```conta
Da mais barata para a mais cara
\text{N–O: } 1 | a mais barata de todas: **aceita**
\text{K–L: } 2 | liga dois que estavam separados: **aceita**
\text{L–M: } 3 | M ainda estava só: **aceita**
\text{K–M: } 4 | K e M já se alcançam por L: fecharia um ciclo, **recusa**
\text{M–N: } 5 | junta os dois pedaços, K, L, M e N, O: **aceita**
1 + 2 + 3 + 5 = 11 | 5 vértices pedem 4 arestas: pronto, pode parar
11 - 5 + 7 = 13 | prova real: trocar M–N por L–N também liga tudo, e sai mais caro
```

## Fácil

**1.** Quantas arestas tem uma árvore geradora de um grafo com 25 vértices?

> [!resposta] Ver a resolução
>
> A árvore geradora alcança todos os 25 vértices, sem ciclo. Árvore tem uma aresta a menos que vértices:
>
> $$
> 25 - 1 = 24
> $$

**2.** Quantas árvores geradoras tem $C_{10}$?

> [!resposta] Ver a resolução
>
> $C_{10}$ tem 10 vértices e 10 arestas. Uma árvore pede 9: tire uma.
>
> Tirando qualquer uma, o ciclo vira um caminho, que é árvore. São 10 escolhas: **10**.

**3.** Quantas árvores há com 5 vértices nomeados?

> [!resposta] Ver a resolução
>
> A fórmula de Cayley: com $n$ vértices nomeados há $n^{n-2}$ árvores.
>
> $$
> 5^{5-2} = 5^3 = 125
> $$
>
> Confira com 3 vértices: $3^1 = 3$, um caminho para cada escolha do meio.

**4.** Em um ciclo com pesos 2, 9, 4, qual aresta fica fora da mínima?

> [!resposta] Ver a resolução
>
> Um ciclo não pode ficar inteiro: uma das três sai. Tirar qualquer uma mantém tudo ligado. Tire a mais cara: a de peso **9**.

**5.** Na rede, qual a primeira aresta que Kruskal aceita?

> [!resposta] Ver a resolução
>
> Kruskal olha da mais barata para a mais cara. A menor da rede é D–E, de peso **1**. Ainda não há ciclo possível: aceita.

## Médio

**6.** Na rede, ache a soma da árvore mínima.

> [!resposta] Ver a resolução
>
> Em ordem de peso:
>
> **1, D–E:** aceita. **2, E–F:** aceita. **3, A–B:** aceita. **4, B–C:** aceita.
>
> Agora há dois pedaços: D, E, F e A, B, C.
>
> **5, A–C:** os dois já estão ligados por B: recusa.
>
> **6, C–E:** junta os dois pedaços: aceita. São 5 arestas para 6 vértices: fim.
>
> $$
> 1 + 2 + 3 + 4 + 6 = 16
> $$

**7.** Quantas arestas sobram fora de uma árvore geradora de um grafo conexo com 10 vértices e 17 arestas?

> [!resposta] Ver a resolução
>
> A árvore geradora usa $10 - 1 = 9$ arestas.
>
> $$
> 17 - 9 = 8
> $$
>
> Cada uma dessas 8, posta de volta, fecha um ciclo.

**8.** Na rede, rode Prim a partir de A. Em que ordem entram os vértices?

> [!resposta] Ver a resolução
>
> Prim cresce um pedaço só: a cada passo, a aresta mais barata que **sai** dele.
>
> De A: 3 para B, 5 para C. Entra **B**.
>
> De A, B: 5 e 4 para C, 7 para D. Entra **C**, com 4.
>
> De A, B, C: 7 para D, 6 para E. Entra **E**.
>
> Agora há E–D com 1 e E–F com 2. Entra **D**, depois **F**.
>
> Ordem: **A, B, C, E, D, F**. Soma $3 + 4 + 6 + 1 + 2 = 16$, igual a Kruskal.

**9.** Somar 10 a todos os pesos muda a árvore mínima?

> [!resposta] Ver a resolução
>
> Toda árvore geradora tem $n - 1$ arestas. Somando 10 a cada peso, o custo de todas sobe o mesmo: $10(n - 1)$.
>
> Quem era a menor continua sendo. **Não** muda.
>
> Para o **menor caminho** a resposta seria outra: caminhos têm números diferentes de arestas.

**10.** Ache o código de Prüfer do caminho 1–2–3–4.

> [!resposta] Ver a resolução
>
> A regra: tire a folha de menor número e anote a vizinha. Pare quando sobrarem dois.
>
> Folhas: 1 e 4. Sai o 1; anote **2**.
>
> Resta 2–3–4. Folhas: 2 e 4. Sai o 2; anote **3**.
>
> Restam 3 e 4: pare.
>
> Código: **2, 3**.

## Difícil

**11.** Que árvore tem código 4, 4, 1 (com 5 vértices)?

> [!resposta] Ver a resolução
>
> O código tem 3 números, e a árvore, $3 + 2 = 5$ vértices. Cada vértice aparece no código uma vez a menos que o seu grau. Folhas não aparecem: 2, 3 e 5.
>
> **1º número, 4:** a menor folha é 2. Ligue 2–4.
>
> **2º, 4:** a menor agora é 3. Ligue 3–4. O 4 não aparece mais no código: virou folha.
>
> **3º, 1:** as folhas são 4 e 5; a menor é 4. Ligue 4–1. O 1 virou folha.
>
> **Sobram** 1 e 5: ligue 1–5.
>
> Árvore: **2–4, 3–4, 4–1, 1–5**. O grau do 4 é 3: duas vezes no código, mais 1.

**12.** Quantas árvores com 6 vértices nomeados têm o 1 como **folha**?

> [!resposta] Ver a resolução
>
> Cada árvore corresponde a um código de $6 - 2 = 4$ números, de 1 a 6. O 1 é folha quando **não aparece** no código.
>
> Cada posição tem então 5 opções:
>
> $$
> 5^4 = 625
> $$
>
> Das $6^4 = 1.296$ ao todo: quase metade.

**13.** Na rede, a prefeitura **obriga** o cabo B–D (peso 7). Qual a melhor soma agora?

> [!resposta] Ver a resolução
>
> Comece da árvore mínima, com soma 16: D–E, E–F, A–B, B–C, C–E.
>
> **Ponha B–D**, de 7. Fecha um ciclo: B–C–E–D–B.
>
> **Tire uma** para desfazer o ciclo, e que não seja a obrigatória. As outras são B–C com 4, C–E com 6 e D–E com 1. Tire a mais cara: C–E.
>
> $$
> 16 + 7 - 6 = 17
> $$
>
> **17**: a exigência custou 1 a mais.

**14.** Quantas árvores com 5 vértices nomeados são **caminhos**?

> [!resposta] Ver a resolução
>
> Um caminho é uma ordem dos 5 vértices: $5! = 120$.
>
> Mas 1–2–3–4–5 e 5–4–3–2–1 são o mesmo desenho, lido das duas pontas. Cada caminho foi contado 2 vezes:
>
> $$
> \frac{120}{2} = 60
> $$

**15.** Quantas árvores com 6 vértices nomeados têm exatamente **2 folhas**? E 5 folhas?

> [!resposta] Ver a resolução
>
> **2 folhas:** só os caminhos têm exatamente 2. Cada vértice com grau 3 ou mais criaria outra folha.
>
> $$
> \frac{6!}{2} = \frac{720}{2} = 360
> $$
>
> **5 folhas:** sobra um vértice que não é folha, e todas as folhas se ligam a ele. É a estrela, e o centro pode ser qualquer um dos 6: **6**.
>
> Pelo código: nas estrelas, ele repete o mesmo número 4 vezes.

## Muito difícil

**16.** Prove que, com pesos todos diferentes, a árvore mínima é única.

> [!resposta] Ver a resolução
>
> **Suponha duas** árvores mínimas diferentes, $T$ e $S$. Olhe as arestas que estão em uma e não na outra. Seja $e$ a **mais barata** delas, e digamos que está em $T$.
>
> **Ponha $e$ em $S$.** Uma árvore com uma aresta a mais tem um ciclo.
>
> **No ciclo há uma $f$ que não está em $T$.** Se todas estivessem, $T$ teria um ciclo, e árvore não tem.
>
> $f$ está só em $S$. Pela escolha de $e$, e com pesos todos diferentes, $f$ é **mais cara**.
>
> **Troque $f$ por $e$ em $S$:** continua ligando tudo, e gasta menos. Mas $S$ era mínima. Absurdo. $\blacksquare$
>
> Com pesos repetidos pode haver várias, todas com a mesma soma.

**17.** Uma árvore mínima também minimiza a aresta **mais cara** usada? Prove.

> [!resposta] Ver a resolução
>
> Seja $e$ a aresta **mais cara** da árvore mínima.
>
> **Tire-a.** A árvore se parte em dois lados, $X$ e $Y$.
>
> **$e$ é a mais barata entre os lados.** Se houvesse outra mais barata ligando $X$ a $Y$, a troca daria uma árvore melhor que a mínima.
>
> **Qualquer árvore geradora** tem de ligar $X$ a $Y$. Usa alguma aresta entre eles, e ela custa pelo menos o que $e$ custa.
>
> $$
> \text{a mais cara dela} \ge \text{peso de } e
> $$
>
> Nenhuma árvore tem a aresta mais cara menor que a nossa: **sim**. $\blacksquare$
>
> Serve para achar a viagem em que o maior trecho sem posto é o menor possível.

**18.** Quantas árvores geradoras tem $K_{2,3}$?

> [!resposta] Ver a resolução
>
> De um lado $x$ e $y$; do outro, 1, 2 e 3. São 5 vértices, e a árvore tem 4 arestas.
>
> **Some os graus de 1, 2 e 3:** cada aresta toca um deles, e a soma é 4. Cada um tem pelo menos 1 e no máximo 2. Logo, os graus são 2, 1 e 1.
>
> **O de grau 2** se liga a $x$ e a $y$: 3 escolhas de quem é.
>
> **Os outros dois** escolhem um entre $x$ e $y$: $2 \cdot 2 = 4$.
>
> $$
> 3 \cdot 4 = 12
> $$
>
> Combina com a fórmula para $K_{m,n}$: $m^{n-1}n^{m-1} = 2^2 \cdot 3^1 = 12$.

**19.** Quantas árvores geradoras de $K_n$ usam uma aresta **escolhida**?

> [!resposta] Ver a resolução
>
> Conte os **usos** de arestas, de dois jeitos.
>
> **Por árvore:** são $n^{n-2}$ árvores, com $n - 1$ arestas cada: $(n - 1)n^{n-2}$ usos.
>
> **Por aresta:** há $\frac{n(n - 1)}{2}$ arestas, e nenhuma é especial em $K_n$. Cada uma é usada o mesmo número de vezes, $u$.
>
> Iguale e isole:
>
> $$
> u = \frac{(n - 1)n^{n-2}}{\frac{n(n - 1)}{2}} = \frac{2n^{n-2}}{n} = 2n^{n-3}
> $$
>
> Com $n = 4$: $2 \cdot 4 = 8$, das 16 árvores. Cada aresta está em **metade** delas.

**20.** Cidades no plano: prove que a árvore mínima nunca tem duas estradas que saem da mesma cidade com ângulo **menor que 60°**.

> [!resposta] Ver a resolução
>
> **Suponha** duas estradas da árvore mínima, $AB$ e $AC$, com ângulo em $A$ menor que 60°.
>
> **No triângulo $ABC$**, os ângulos somam 180°. Se $A$ tem menos de 60°, algum dos outros tem mais de 60°, e é maior que $A$.
>
> Lado maior fica em frente a ângulo maior. $BC$, em frente a $A$, é **menor** que o maior entre $AB$ e $AC$. Digamos que esse maior é $AB$.
>
> **Troque $AB$ por $BC$.** Tirando $AB$, $B$ se separa de $A$ e de $C$. Com $BC$, volta a se ligar.
>
> $$
> BC < AB
> $$
>
> Tudo ligado, e gastando menos. Absurdo. $\blacksquare$
>
> Então cada ângulo tem pelo menos 60°, e em volta de uma cidade cabem $\frac{360}{60} = 6$: nenhuma tem mais que **6** estradas.

## Errou algum? Volte aqui

- **1, 2, 7 e 18:** [Árvore geradora](/conceitos/arvore-geradora)
- **3, 10, 11, 12, 14, 15 e 19:** [Fórmula de Cayley](/conceitos/formula-de-cayley)
- **4, 9, 13, 16, 17 e 20:** [Árvore geradora mínima](/conceitos/arvore-geradora-minima)
- **5 e 6:** [Algoritmo de Kruskal](/conceitos/algoritmo-de-kruskal)
- **8:** [Algoritmo de Prim](/conceitos/algoritmo-de-prim)
