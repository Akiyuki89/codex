> [!definicao]
>
> **Princípio do extremo:** em um conjunto finito, considere o elemento **mais** alguma coisa: o maior, o menor, o mais longo. O fato de ser extremo dá uma informação que os outros não dão.

> [!analogia] O mais alto da sala
>
> Quer provar que, na sua sala, **alguém** não é mais baixo que ninguém? Não examine um por um. Peça ao **mais alto** para se levantar. Pronto, é ele. O extremo já nasce com a propriedade.

```figura
titulo: O caminho mais longo acaba em uma ponta
plano: 0 10 0 5.2
altura: 220
eixos: nenhum
segmento verde: 0.98 2.52 2.42 3.48
segmento verde: 2.78 3.48 4.22 2.52
segmento verde: 4.58 2.52 6.02 3.48
segmento verde: 6.38 3.48 7.82 2.52
segmento neutro: 4.4 2.18 4.4 1.02
segmento neutro: 4.6 2.31 6 1.69
disco ambar: 0.8 2.4 0.22
disco neutro: 2.6 3.6 0.22
disco neutro: 4.4 2.4 0.22
disco neutro: 6.2 3.6 0.22
disco ambar: 8 2.4 0.22
disco neutro: 4.4 0.8 0.22
disco neutro: 6.2 1.6 0.22
texto ambar: 8.3 1.4 | ponta
texto ambar: 0.9 1.4 | ponta
```

## Toda árvore tem uma folha

Em uma [árvore](/conceitos/o-que-e-uma-arvore), com pelo menos dois pontos, pegue o caminho **mais longo**. Olhe a ponta dele.

Se a ponta tivesse outro vizinho, ou o caminho daria para esticar (mas ele já era o mais longo), ou fecharia um círculo (mas árvore não tem círculo). Então a ponta tem **um só** vizinho: é uma folha. $\blacksquare$

De quebra, a outra ponta também é: há pelo menos **duas** folhas.

## Fazendas e poços

Há 5 fazendas e 5 poços em um terreno, sem três em linha reta. Dá para ligar cada fazenda a um poço com estradas retas **sem cruzamentos**?

De todas as formas de ligar (são $5! = 120$), pegue a de **menor comprimento total**. Suponha que nela duas estradas se cruzem: $F_1P_1$ e $F_2P_2$, no ponto $X$. Descruze, trocando os poços das duas:

```conta
Descruzar encurta
F_1P_1 + F_2P_2 | o comprimento das duas que se cruzam
= F_1X + XP_1 + F_2X + XP_2 | parta cada uma no cruzamento
= (F_1X + XP_2) + (F_2X + XP_1) | junte os pedaços de outro jeito
> F_1P_2 + F_2P_1 | em um triângulo, dois lados somam mais que o terceiro
\text{total novo} < \text{total velho} | as duas estradas trocadas são **mais curtas**
```

Mas ela já era a menor! Então nada se cruza. $\blacksquare$

**Com números:** fazendas em $(0, 0)$ e $(4, 0)$, poços em $(4, 3)$ e $(0, 3)$. Cruzadas, cada estrada mede 5: total 10. Trocadas, cada uma mede 3: total 6.

Você não achou a ligação. Provou que a menor de todas serve.

## Times que se venceram

Em um torneio em que todos jogam contra todos, sem empates, sempre existe um time que venceu cada outro **direto ou por tabela** (venceu alguém que o venceu).

Pegue o time com **mais vitórias**, $T$.

```conta
Por que ninguém escapa de $T$
T \text{ venceu } k \text{ times} | e ninguém tem mais que $k$ vitórias
\text{suponha que } X \text{ escape} | $X$ venceu $T$, e nenhum vencido por $T$ venceu $X$
X \text{ venceu esses } k \text{ times} | sem empates: se não perdeu, ganhou
X \text{ também venceu } T | mais uma vitória
X \text{ tem } k + 1 \text{ vitórias} | absurdo: o máximo era $k$ $\;\blacksquare$
```

## Que extremo escolher

| Problema com | Tente |
| --- | --- |
| Números | o menor ou o maior |
| Grafos | o caminho mais longo; o ponto com mais ligações |
| Pontos no plano | os dois mais distantes; o mais à esquerda |
| Arrumações | a de menor custo total |

> [!atencao] Precisa existir
>
> Em conjuntos infinitos pode não haver maior nem menor. Entre as frações de 0 a 1, sem as pontas, não há a maior. Confira antes de dizer “pegue o maior”.

## Treine

**1.** Em uma festa finita, prove que há alguém com o maior número de amigos. O que é preciso?

> [!resposta] Ver a resposta
>
> Só que o número de pessoas seja **finito**: um conjunto finito de números tem máximo.

**2.** Números foram postos em uma roda, e cada um é a média dos dois vizinhos. Prove que são todos iguais.

> [!resposta] Ver a resposta
>
> Pegue o **maior**, $M$, com vizinhos $a$ e $b$.
>
> $$
> M = \frac{a + b}{2}, \quad a \le M, \quad b \le M
> $$
>
> Se um deles fosse menor que $M$, a média ficaria abaixo de $M$. Então $a = b = M$.
>
> Repita com o vizinho: a roda inteira vale $M$.

**3.** Por que o argumento falha em uma fila infinita $\dots, 1, 2, 3, \dots$?

> [!resposta] Ver a resposta
>
> Cada número é a média dos vizinhos: $2 = \frac{1 + 3}{2}$. Mas a fila sobe para sempre.
>
> Não existe o **maior**, e a prova começava por ele.
