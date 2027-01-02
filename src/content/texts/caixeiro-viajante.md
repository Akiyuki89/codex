> [!definicao]
>
> **Caixeiro-viajante:** dado um grafo completo com pesos, ache o **ciclo de Hamilton de menor soma**: visitar cada cidade uma vez, voltar ao começo e gastar o mínimo.

> [!analogia] As entregas do dia
>
> Dez pacotes, dez endereços, e o motorista quer voltar para casa. Em que ordem entregar? Com três, você resolve olhando. Com dez, há 181.440 ordens. Com vinte, o computador que testa um milhão por segundo levaria quase dois mil anos. E o motorista sai em dez minutos.

```figura
titulo: Quatro cidades, só três rotas
plano: -0.75 4.35 -0.75 3.75
altura: igual
eixos: nenhum
passo: A, B, C, D: 4 + 3 + 4 + 3 = 14.
segmento verde: 0.42 3 3.18 3
segmento verde: 3.6 2.58 3.6 0.42
segmento verde: 3.18 0 0.42 0
segmento verde: 0 2.58 0 0.42
texto verde: 1.8 3.34 | 4
texto verde: 3.94 1.5 | 3
texto verde: 1.8 0.34 | 4
texto verde: 0.34 1.5 | 3
disco neutro: 0 3 0.42 | A
disco neutro: 3.6 3 0.42 | B
disco neutro: 3.6 0 0.42 | C
disco neutro: 0 0 0.42 | D
passo: A, C, B, D: 5 + 3 + 5 + 3 = 16.
segmento ambar: 0.32 2.73 3.28 0.27
segmento ambar: 3.6 2.58 3.6 0.42
segmento ambar: 3.28 2.73 0.32 0.27
segmento ambar: 0 2.58 0 0.42
texto ambar: 3.94 1.5 | 3
texto ambar: 0.34 1.5 | 3
disco neutro: 0 3 0.42 | A
disco neutro: 3.6 3 0.42 | B
disco neutro: 3.6 0 0.42 | C
disco neutro: 0 0 0.42 | D
passo: A, B, D, C: 4 + 5 + 4 + 5 = 18.
segmento erro: 0.42 3 3.18 3
segmento erro: 3.28 2.73 0.32 0.27
segmento erro: 3.18 0 0.42 0
segmento erro: 0.32 2.73 3.28 0.27
texto erro: 1.8 3.34 | 4
texto erro: 1.8 0.34 | 4
disco neutro: 0 3 0.42 | A
disco neutro: 3.6 3 0.42 | B
disco neutro: 3.6 0 0.42 | C
disco neutro: 0 0 0.42 | D
```

As diagonais valem 5. A melhor é dar a volta.

## A explosão

Fixe a cidade de saída. Restam $(n - 1)!$ ordens, e cada rota é igual à inversa:

$$
\frac{(n - 1)!}{2}
$$

```conta
Com 4 cidades
3 \cdot 2 \cdot 1 = 6 | saindo de A: 3 opções para a 1ª parada, 2 para a 2ª, 1 para a 3ª
ABCDA = ADCBA | ida e volta são a mesma rota, com a mesma soma
\frac{6}{2} = 3 | as **três** rotas da figura
```

```conta
Com 20 cidades
\frac{19!}{2} \approx 6{,}08 \times 10^{16} | 60 quatrilhões de rotas
\frac{6{,}08 \times 10^{16}}{10^6} = 6{,}08 \times 10^{10} | em segundos, com 1 milhão de rotas por segundo
365{,}25 \cdot 86.400 \approx 3{,}156 \times 10^7 | os segundos de um ano
\frac{6{,}08 \times 10^{10}}{3{,}156 \times 10^7} \approx 1.927 | **quase dois mil anos**
```

| Cidades | Rotas |
| --- | --- |
| 5 | 12 |
| 10 | 181.440 |
| 15 | 43 bilhões |
| 20 | 60 quatrilhões |

## Há um jeito rápido?

Ninguém conhece um método rápido que **sempre** ache a melhor rota, e quase todos acreditam que não existe. É um problema **NP-difícil**. Quem achar (ou provar que não há) resolve a pergunta mais famosa da computação.

## O que se faz na prática

- **Vizinho mais próximo:** vá sempre à cidade mais perto que falta. Rápido, e costuma dar uns 25% a mais que o ideal.
- **Desfazer cruzamentos:** se duas estradas da rota se cruzam, troque-as. Sempre melhora, no mapa plano.
- **Usar a árvore:** ande em volta da [árvore geradora mínima](/conceitos/arvore-geradora-minima), pulando repetidos. Garante no máximo o **dobro** do ideal.
- **Algoritmo de Christofides:** garante no máximo 1,5 vez.

Os dois últimos supõem que atalho nunca é mais longo (a desigualdade triangular).

```conta
Desfazer o cruzamento no retângulo
5 + 3 + 5 + 3 = 16 | a rota $A, C, B, D$ usa as duas diagonais, que se cruzam em $X$
AX + XB > AB | em um triângulo, dois lados somam mais que o terceiro
CX + XD > CD | no triângulo do outro lado também
AC + BD > AB + CD | some: $AX + XC$ é a diagonal $AC$, e $BX + XD$ é a $BD$
10 > 8 | em números: trocar as diagonais pelos lados de 4 economiza 2
16 - 2 = 14 | a rota vira $A, B, C, D$, a melhor
```

```conta
Por que a árvore garante o dobro
3 + 3 + 4 = 10 | a árvore mínima do retângulo: dois lados de 3 e um de 4
\text{melhor rota} \ge 10 | apague um trecho da rota: sobra uma árvore, que não pode ser mais barata
2 \cdot 10 = 20 | dar a volta em torno da árvore passa duas vezes em cada ramo
\text{rota com atalhos} \le 20 | pular repetidos não aumenta
\le 2 \cdot (\text{melhor rota}) | nunca mais que o **dobro**; aqui, o ideal é 14
```

> [!atencao] Guloso pode dar errado
>
> O vizinho mais próximo economiza no começo e deixa uma cidade esquecida lá no fim. O último trecho, da mais distante até em casa, cobra a conta.

> [!sim] Exato e grande
>
> Com técnicas espertas (e não testando tudo), já se resolveu **exatamente** um caso de 85.900 pontos, vindo de um chip. “Difícil no pior caso” não quer dizer “sempre difícil”.

> [!nao] Onde aparece
>
> Furar placas de circuito, apontar telescópios, separar pedidos no armazém, planejar a coleta de lixo.

## Treine

**1.** Quantas rotas há com 6 cidades?

> [!resposta] Ver a resposta
>
> Fixe a saída: $5! = 120$ ordens.
>
> Cada rota aparece nos dois sentidos: $\frac{120}{2} =$ **60**

**2.** Por que uma rota com cruzamento nunca é a melhor, no plano?

> [!resposta] Ver a resposta
>
> As duas diagonais somam mais que dois lados opostos, pela desigualdade triangular.
>
> Trocando, a soma **diminui**. No retângulo da figura: de 16 para 14.

**3.** Qual a diferença para o menor caminho?

> [!resposta] Ver a resposta
>
> O menor caminho não precisa passar por **todos**.
>
> No retângulo, de A a C o menor caminho custa 5. A rota que visita as quatro cidades custa 14.
