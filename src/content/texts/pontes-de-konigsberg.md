> [!definicao]
>
> Em 1736, Leonhard Euler provou que **não dá** para atravessar cada uma das sete pontes de Königsberg **exatamente uma vez**. O argumento só usa quantas pontes chegam a cada terra: nasceu a teoria dos grafos.

> [!analogia] O passeio de domingo
>
> Os moradores tentavam todo domingo: sair, cruzar as sete pontes uma vez cada, e voltar com história para contar. Ninguém conseguia. Uns diziam que faltava jeito. Euler, sem sair de casa, mostrou que faltava **possibilidade**.

```figura
titulo: Da cidade ao grafo
plano: -0.6 6.4 -0.8 5.2
altura: igual
eixos: nenhum
passo: Quatro terras: norte, sul, a ilha e o leste.
parametrica neutro: 2-0.7*sen(pi*t) 2.7+1.2*t 0 1
parametrica neutro: 2+0.7*sen(pi*t) 2.7+1.2*t 0 1
parametrica neutro: 2-0.7*sen(pi*t) 0.5+1.2*t 0 1
parametrica neutro: 2+0.7*sen(pi*t) 0.5+1.2*t 0 1
segmento neutro: 2.42 4.13 4.98 2.47
segmento neutro: 2.5 2.2 4.9 2.2
segmento neutro: 2.42 0.27 4.98 1.93
disco neutro: 2 4.4 0.5 | N
disco neutro: 2 2.2 0.5 | I
disco neutro: 2 0 0.5 | S
disco neutro: 5.4 2.2 0.5 | L
passo: Quantas pontes chegam em cada uma: 3, 5, 3 e 3.
parametrica ambar: 2-0.7*sen(pi*t) 2.7+1.2*t 0 1
parametrica ambar: 2+0.7*sen(pi*t) 2.7+1.2*t 0 1
parametrica ambar: 2-0.7*sen(pi*t) 0.5+1.2*t 0 1
parametrica ambar: 2+0.7*sen(pi*t) 0.5+1.2*t 0 1
segmento ambar: 2.42 4.13 4.98 2.47
segmento ambar: 2.5 2.2 4.9 2.2
segmento ambar: 2.42 0.27 4.98 1.93
disco erro: 2 4.4 0.5 | 3
disco erro: 2 2.2 0.5 | 5
disco erro: 2 0 0.5 | 3
disco erro: 5.4 2.2 0.5 | 3
```

## O argumento de Euler

Pense em uma terra que você **atravessa** no meio do passeio. Cada visita gasta **duas** pontes: uma para entrar, outra para sair.

```conta
Quantas pontes uma terra pode ter
2 + 2 + \cdots = 2k | no meio do passeio, com $k$ visitas: **par**
1 + 2k | no começo: uma ponte só para sair, mais as visitas: **ímpar**
2k + 1 | no fim: as visitas, mais uma ponte só para entrar: **ímpar**
1 + 2k + 1 = 2k + 2 | se começo e fim são o mesmo lugar: volta a ser par
```

Só o começo e o fim podem ser ímpares. São no máximo **dois** lugares.

```conta
As pontes de cada terra
N: \; 2 + 1 = 3 | duas para a ilha, uma para o leste
S: \; 2 + 1 = 3 | duas para a ilha, uma para o leste
L: \; 1 + 1 + 1 = 3 | norte, sul e ilha
I: \; 2 + 2 + 1 = 5 | duas ao norte, duas ao sul, uma ao leste
4 > 2 | quatro terras ímpares, e só cabem duas: **impossível** $\blacksquare$
```

A soma é 14, o dobro de 7, como manda o [aperto de mãos](/conceitos/teorema-do-aperto-de-maos).

## O que ele jogou fora

O comprimento das pontes, o formato da ilha, a largura do rio. Sobraram quatro pontos e sete linhas. **Saber o que não importa** foi a descoberta.

> [!atencao] Tentar muito não prova
>
> Mil domingos sem conseguir não provam que é impossível. Podia faltar tentar um jeito. Uma linha de raciocínio valeu mais do que mil passeios.

## E se mudar uma ponte?

- **Construa** uma ponte entre duas terras quaisquer: elas viram pares, sobram **dois** ímpares, e o passeio passa a existir, começando em um ímpar e terminando no outro.
- Construa **duas**, sem repetir terras: todos ficam pares, e dá até para voltar ao começo.

```conta
Somando pontes
(3, 3, 3, 5) | os graus de N, S, L e I hoje
(4, 4, 3, 5) | uma ponte nova entre N e S: sobram **dois** ímpares, L e I
(4, 4, 4, 6) | mais uma entre L e I: **nenhum** ímpar, dá para voltar
```

> [!nao] Hoje
>
> A cidade se chama Kaliningrado, na Rússia. Algumas pontes foram destruídas na guerra e outras refeitas. Com as cinco que ligam as mesmas terras, o passeio é possível, mas sem voltar ao início.

## Treine

**1.** Em um grafo com graus 2, 4, 4, 3, 3 (conexo), o passeio existe?

> [!resposta] Ver a resposta
>
> Ímpares: o 3 e o outro 3, dois ao todo.
>
> **Sim**, do vértice de grau 3 ao outro de grau 3.

**2.** E com graus 3, 3, 3, 3?

> [!resposta] Ver a resposta
>
> São quatro ímpares, e só o começo e o fim podem ser. $4 > 2$: **não**.

**3.** Por que não existe caso com exatamente um ímpar?

> [!resposta] Ver a resposta
>
> A soma dos graus é $2|E|$, par.
>
> Com um ímpar só, a soma seria par + ímpar = ímpar.
>
> Por isso os ímpares vêm aos **pares**.
