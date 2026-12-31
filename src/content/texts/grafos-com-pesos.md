> [!definicao]
>
> Em um **grafo com pesos** (ou **ponderado**), cada aresta $e$ tem um número $w(e)$. O **peso de um caminho** é a soma dos pesos das suas arestas.

> [!analogia] Duas rotas no aplicativo
>
> O aplicativo de mapas mostra duas rotas: uma com 2 ruas e muito trânsito, 40 minutos; outra com 7 ruas livres, 18 minutos. Contar ruas não serve. O que decide é a **soma dos minutos**. O número em cada rua é o peso.

```figura
titulo: O caminho direto sai mais caro
plano: -0.75 6.75 -0.75 4.95
altura: igual
eixos: nenhum
passo: De A até D, qual caminho?
segmento neutro: 0.26 0.37 2.74 3.83
segmento neutro: 0.39 0.23 2.61 1.57
segmento neutro: 3 3.75 3 2.25
segmento neutro: 3.26 3.83 5.74 0.37
segmento neutro: 3.39 1.57 5.61 0.23
segmento neutro: 0.45 0 5.55 0
texto neutro: 1.22 2.3 | 2
texto neutro: 1.33 1.19 | 6
texto neutro: 3.34 3 | 1
texto neutro: 4.78 2.3 | 7
texto neutro: 4.67 1.19 | 3
texto neutro: 3 0.34 | 9
disco ambar: 0 0 0.45 | A
disco neutro: 3 4.2 0.45 | B
disco neutro: 3 1.8 0.45 | C
disco ambar: 6 0 0.45 | D
passo: Direto: 9.
segmento neutro: 0.26 0.37 2.74 3.83
segmento neutro: 0.39 0.23 2.61 1.57
segmento neutro: 3 3.75 3 2.25
segmento neutro: 3.26 3.83 5.74 0.37
segmento neutro: 3.39 1.57 5.61 0.23
segmento erro: 0.45 0 5.55 0
texto neutro: 1.22 2.3 | 2
texto neutro: 1.33 1.19 | 6
texto neutro: 3.34 3 | 1
texto neutro: 4.78 2.3 | 7
texto neutro: 4.67 1.19 | 3
texto erro: 3 0.34 | 9
disco ambar: 0 0 0.45 | A
disco neutro: 3 4.2 0.45 | B
disco neutro: 3 1.8 0.45 | C
disco ambar: 6 0 0.45 | D
passo: Por B e C: 2 + 1 + 3 = 6.
segmento verde: 0.26 0.37 2.74 3.83
segmento neutro: 0.39 0.23 2.61 1.57
segmento verde: 3 3.75 3 2.25
segmento neutro: 3.26 3.83 5.74 0.37
segmento verde: 3.39 1.57 5.61 0.23
segmento neutro: 0.45 0 5.55 0
texto verde: 1.22 2.3 | 2
texto neutro: 1.33 1.19 | 6
texto verde: 3.34 3 | 1
texto neutro: 4.78 2.3 | 7
texto verde: 4.67 1.19 | 3
texto neutro: 3 0.34 | 9
disco ambar: 0 0 0.45 | A
disco verde: 3 4.2 0.45 | B
disco verde: 3 1.8 0.45 | C
disco ambar: 6 0 0.45 | D
```

## O que o peso pode ser

| Situação | Peso |
| --- | --- |
| Estradas | quilômetros, minutos, pedágio |
| Rede elétrica | custo do cabo |
| Amizades | quantas mensagens trocadas |
| Canos | vazão máxima |
| Troca de moedas | taxa de câmbio |

## A pergunta depende do peso

- **Soma mínima entre dois pontos:** [menor caminho](/conceitos/menor-caminho).
- **Ligar todos gastando menos:** [árvore geradora mínima](/conceitos/arvore-geradora-minima).
- **Visitar todos e voltar:** [caixeiro-viajante](/conceitos/caixeiro-viajante).
- **Passar o máximo possível:** [fluxo máximo](/conceitos/fluxo-maximo).

Quatro problemas no **mesmo** grafo, com respostas diferentes.

## Na tabela

Em vez de 0 e 1, a matriz guarda os pesos. E onde **não** há aresta? Se o peso é distância, ponha **infinito**, não zero. Zero diria “é de graça”.

> [!atencao] Peso negativo
>
> Existe: um trecho em que você **ganha** dinheiro, por exemplo. Mas cuidado: se um ciclo tem soma negativa, basta dar voltas para sempre, e “o mais barato” não existe.

> [!atencao] Desenho fora de escala
>
> Uma aresta curta no papel pode ter peso enorme. Confie no número, nunca no comprimento do risco.

> [!sim] Multiplicar em vez de somar
>
> Se cada trecho tem uma chance de funcionar, o caminho funciona com o **produto** das chances. Use $-\log$ de cada chance como peso: o produto vira [soma](/conceitos/propriedades-dos-logaritmos), e o mais confiável vira o mais curto.

## Treine

**1.** No desenho, quanto custa A, B, D?

> [!resposta] Ver a resposta
>
> $2 + 7 = 9$

**2.** Somando 10 a todos os pesos, o melhor caminho de A a D continua o mesmo?

> [!resposta] Ver a resposta
>
> **Não**: 6 vira 36 (três arestas), e o direto vira **19**.

**3.** E multiplicando todos por 10?

> [!resposta] Ver a resposta
>
> **Continua**: todas as somas crescem na mesma proporção.
