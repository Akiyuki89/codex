> [!definicao]
>
> Uma **árvore** é um grafo **conexo e sem ciclos**. Um grafo sem ciclos, conexo ou não, é uma **floresta**: cada pedaço é uma árvore. Um vértice de grau 1 é uma **folha**.

> [!analogia] O móbile
>
> Aqueles enfeites pendurados no berço: varetas e fios. Tudo está preso (conexo), e nenhum fio dá a volta (sem ciclo). Corte qualquer fio: um pedaço cai. Amarre um fio extra entre duas peças: agora há uma volta, e um dos fios ficou sobrando.

```figura
titulo: Árvore ou não?
plano: -0.75 6.55 0.05 4.75
altura: igual
eixos: nenhum
passo: Uma árvore: 7 vértices, 6 arestas.
segmento neutro: 0.35 2.81 1.45 2.19
segmento neutro: 1.8 3.6 1.8 2.4
segmento neutro: 2.17 2.15 3.43 2.65
segmento neutro: 2.14 1.79 3.46 1.01
segmento neutro: 4.17 2.95 5.43 3.45
segmento neutro: 4.16 2.62 5.44 1.98
disco neutro: 0 3 0.4 | a
disco neutro: 1.8 4 0.4 | b
disco neutro: 1.8 2 0.4 | c
disco neutro: 3.8 2.8 0.4 | d
disco neutro: 3.8 0.8 0.4 | e
disco neutro: 5.8 3.6 0.4 | f
disco neutro: 5.8 1.8 0.4 | g
passo: As folhas: grau 1.
segmento neutro: 0.35 2.81 1.45 2.19
segmento neutro: 1.8 3.6 1.8 2.4
segmento neutro: 2.17 2.15 3.43 2.65
segmento neutro: 2.14 1.79 3.46 1.01
segmento neutro: 4.17 2.95 5.43 3.45
segmento neutro: 4.16 2.62 5.44 1.98
disco verde: 0 3 0.4 | a
disco verde: 1.8 4 0.4 | b
disco neutro: 1.8 2 0.4 | c
disco neutro: 3.8 2.8 0.4 | d
disco verde: 3.8 0.8 0.4 | e
disco verde: 5.8 3.6 0.4 | f
disco verde: 5.8 1.8 0.4 | g
passo: Uma aresta a mais: ciclo. Já não é árvore.
segmento neutro: 0.35 2.81 1.45 2.19
segmento neutro: 1.8 3.6 1.8 2.4
segmento erro: 2.17 2.15 3.43 2.65
segmento erro: 2.14 1.79 3.46 1.01
segmento neutro: 4.17 2.95 5.43 3.45
segmento neutro: 4.16 2.62 5.44 1.98
segmento erro: 3.8 2.4 3.8 1.2
disco neutro: 0 3 0.4 | a
disco neutro: 1.8 4 0.4 | b
disco erro: 1.8 2 0.4 | c
disco erro: 3.8 2.8 0.4 | d
disco erro: 3.8 0.8 0.4 | e
disco neutro: 5.8 3.6 0.4 | f
disco neutro: 5.8 1.8 0.4 | g
passo: Uma a menos: partiu em duas. É uma floresta.
segmento verde: 0.35 2.81 1.45 2.19
segmento verde: 1.8 3.6 1.8 2.4
segmento verde: 2.14 1.79 3.46 1.01
segmento ambar: 4.17 2.95 5.43 3.45
segmento ambar: 4.16 2.62 5.44 1.98
disco verde: 0 3 0.4 | a
disco verde: 1.8 4 0.4 | b
disco verde: 1.8 2 0.4 | c
disco ambar: 3.8 2.8 0.4 | d
disco verde: 3.8 0.8 0.4 | e
disco ambar: 5.8 3.6 0.4 | f
disco ambar: 5.8 1.8 0.4 | g
```

## Seis jeitos de dizer a mesma coisa

Para um grafo com $n$ vértices, estas frases são **equivalentes**:

1. É conexo e sem ciclos.
2. É conexo e tem $n - 1$ arestas.
3. É sem ciclos e tem $n - 1$ arestas.
4. Entre quaisquer dois vértices há **exatamente um** caminho.
5. É conexo, e tirar **qualquer** aresta o parte.
6. É sem ciclos, e pôr **qualquer** aresta nova cria um.

A 5 diz que não há nada **sobrando**. A 6, que não falta nada.

```conta
As frases na árvore da figura
7 - 1 = 6 | conexa, com 6 arestas: as frases 1, 2 e 3
a, c, d, f | o único caminho de $a$ a $f$: não há outra rota (frase 4)
\text{tire } cd: \; \{a, b, c, e\}, \; \{d, f, g\} | partiu em dois (frase 5)
\text{ponha } ab: \; a, b, c, a | $a$ e $b$ já se falavam por $c$: nasceu um ciclo (frase 6)
```

De onde vem o $n - 1$ da frase 2? Monte a árvore aresta por aresta:

```conta
Cada aresta junta duas ilhas
n | sem arestas, há $n$ pedaços soltos
n - 1, \; n - 2, \; \dots | sem ciclos, cada aresta nova liga dois pedaços **diferentes**
n - m | os pedaços depois de $m$ arestas: exatamente, e não “no mínimo”
n - m = 1 | conexa: um pedaço só
m = n - 1 | isole o $m$ $\blacksquare$
```

Com $c$ pedaços em vez de um, $n - m = c$: é a conta da **floresta**, $m = n - c$.

## Por que o caminho é único

Se houvesse dois caminhos diferentes de $u$ a $v$, eles se separariam em algum ponto e se juntariam em outro. Os dois trechos, juntos, fariam um ciclo. E não há ciclos. $\blacksquare$

> [!atencao] Ela não precisa parecer uma árvore
>
> Uma **fila** é uma árvore. Uma **estrela** é uma árvore. Um ponto sozinho é uma árvore. O que conta é a definição, e não ter copa.

## Onde mora

- Pastas do computador;
- organograma da empresa;
- árvore genealógica (só de descendentes, sem primos que se casam);
- campeonato de mata-mata;
- moléculas como as do gás de cozinha.

> [!sim] O melhor de dois mundos
>
> Se você tem de ligar tudo com o **mínimo** de fio, o resultado é uma árvore. Se houvesse um ciclo, daria para economizar um pedaço.

## Treine

**1.** Um grafo conexo com 9 vértices e 8 arestas tem ciclo?

> [!resposta] Ver a resposta
>
> Conexo e com $9 - 1 = 8$ arestas: é a frase 2.
>
> **Não** tem ciclo: é uma árvore.

**2.** Uma floresta com 12 vértices e 3 pedaços tem quantas arestas?

> [!resposta] Ver a resposta
>
> Cada pedaço com $n_i$ vértices tem $n_i - 1$ arestas: some e saem três “menos um”.
>
> $12 - 3 =$ **9**

**3.** $C_6$ sem uma aresta é o quê?

> [!resposta] Ver a resposta
>
> Sobram $6 - 1 = 5$ arestas, ligando os 6 em fila.
>
> Conexo com $n - 1$ arestas: **árvore**.
