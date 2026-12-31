> [!definicao]
>
> Em todo grafo, $\displaystyle\sum_{v \in V} \deg(v) = 2|E|$: a soma dos graus é o **dobro** do número de arestas.

> [!analogia] Apertos na reunião
>
> Na saída da reunião, cada um diz quantas mãos apertou. Some tudo. Cada aperto foi contado **duas vezes**: uma por quem deu, outra por quem recebeu. Então a soma é o dobro dos apertos. Se alguém disser que a soma deu 27, alguém contou errado.

```figura
titulo: Cada aresta tem duas pontas
plano: -1 4 -0.15 3.75
altura: igual
eixos: nenhum
passo: 5 arestas.
segmento neutro: 0.45 3 2.55 3
segmento neutro: 3 2.55 3 1.05
segmento neutro: 2.55 0.6 0.45 0.6
segmento neutro: 0 1.05 0 2.55
segmento neutro: 0.35 2.72 2.65 0.88
disco verde: 0 3 0.45 | 3
disco verde: 3 3 0.45 | 2
disco verde: 3 0.6 0.45 | 3
disco verde: 0 0.6 0.45 | 2
passo: Conte as pontas: 3 + 2 + 3 + 2 = 10, o dobro de 5.
segmento verde: 0.45 3 2.55 3
segmento verde: 3 2.55 3 1.05
segmento verde: 2.55 0.6 0.45 0.6
segmento verde: 0 1.05 0 2.55
segmento verde: 0.35 2.72 2.65 0.88
disco ambar: 0 3 0.45 | 3
disco ambar: 3 3 0.45 | 2
disco ambar: 3 0.6 0.45 | 3
disco ambar: 0 0.6 0.45 | 2
```

## Por que é verdade

Conte **as pontas** das arestas de dois jeitos. Por aresta: cada uma tem 2 pontas, total $2|E|$. Por vértice: em $v$ chegam $\deg(v)$ pontas. As duas contagens são da mesma coisa. $\blacksquare$

## Consequência: os ímpares vêm aos pares

**O número de vértices de grau ímpar é par.**

A soma total é par. Os de grau par somam par. Então os de grau ímpar também precisam somar par, e isso só acontece com uma **quantidade par** deles. $\blacksquare$

Em qualquer reunião, o número de pessoas que apertaram uma quantidade ímpar de mãos é par. **Sempre.**

## Usar

**Contar arestas.** Um torneio com 20 times, cada um joga 6 vezes. Quantos jogos? $\frac{20 \cdot 6}{2} = 60$.

**Mostrar que é impossível.** Dá para ligar 9 computadores de modo que cada um se ligue a exatamente 3 outros? A soma seria 27, ímpar. **Impossível**, sem testar nada.

**Poliedros.** Uma bola de futebol tem 60 pontas, com 3 costuras em cada. Costuras: $\frac{60 \cdot 3}{2} = 90$.

> [!atencao] Só a soma par não garante
>
> A sequência $(3, 3, 1, 1)$ soma 8, par, e mesmo assim não existe em grafo simples: os dois de grau 3 se ligariam a todos, e os outros dois teriam grau 2.

> [!nao] Em grafos dirigidos
>
> A soma dos graus de entrada é igual à dos de saída, e as duas são iguais ao número de setas. Cada seta sai de um lugar e chega em outro.

## Treine

**1.** Um grafo tem graus 4, 3, 3, 2, 2. Quantas arestas?

> [!resposta] Ver a resposta
>
> $\frac{14}{2} = 7$

**2.** Dá para 7 pessoas terem exatamente 3 amigos cada, no grupo?

> [!resposta] Ver a resposta
>
> $21$ é ímpar: **não**.

**3.** Um grafo 4-regular tem 24 arestas. Quantos vértices?

> [!resposta] Ver a resposta
>
> $4n = 48$: **12**
