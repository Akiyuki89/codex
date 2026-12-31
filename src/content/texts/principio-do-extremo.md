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

De todas as formas de ligar (são $5! = 120$), pegue a de **menor comprimento total**. Suponha que nela duas estradas se cruzem. Descruze: troque os poços das duas. Pela desigualdade triangular, o total **diminui**. Mas ele já era o menor! Então nada se cruza. $\blacksquare$

Você não achou a ligação. Provou que a menor de todas serve.

## Times que se venceram

Em um torneio em que todos jogam contra todos, sem empates, sempre existe um time que venceu cada outro **direto ou por tabela** (venceu alguém que o venceu).

Pegue o time com **mais vitórias**, $T$. Se um time $X$ venceu $T$ e também venceu todos os que $T$ venceu, então $X$ tem mais vitórias do que $T$. Absurdo. $\blacksquare$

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
> Pegue o **maior**. Ele é a média dos vizinhos, que não passam dele: os dois são iguais a ele. Siga pela roda.

**3.** Por que o argumento falha em uma fila infinita $\dots, 1, 2, 3, \dots$?

> [!resposta] Ver a resposta
>
> Porque não existe o **maior**.
