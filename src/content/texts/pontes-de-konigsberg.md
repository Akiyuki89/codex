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

Pense em uma terra que você **atravessa** no meio do passeio. Cada visita gasta **duas** pontes: uma para entrar, outra para sair. Então, em toda terra que não é começo nem fim, o número de pontes tem de ser **par**.

Só o começo e o fim podem ser ímpares. São no máximo **dois** lugares.

Em Königsberg, os **quatro** são ímpares: 3, 5, 3, 3. Impossível. $\blacksquare$

A soma é 14, o dobro de 7, como manda o [aperto de mãos](/conceitos/teorema-do-aperto-de-maos).

## O que ele jogou fora

O comprimento das pontes, o formato da ilha, a largura do rio. Sobraram quatro pontos e sete linhas. **Saber o que não importa** foi a descoberta.

> [!atencao] Tentar muito não prova
>
> Mil domingos sem conseguir não provam que é impossível. Podia faltar tentar um jeito. Uma linha de raciocínio valeu mais do que mil passeios.

## E se mudar uma ponte?

- **Construa** uma ponte entre duas terras quaisquer: elas viram pares, sobram **dois** ímpares, e o passeio passa a existir, começando em um ímpar e terminando no outro.
- Construa **duas**, sem repetir terras: todos ficam pares, e dá até para voltar ao começo.

> [!nao] Hoje
>
> A cidade se chama Kaliningrado, na Rússia. Algumas pontes foram destruídas na guerra e outras refeitas. Com as cinco que ligam as mesmas terras, o passeio é possível, mas sem voltar ao início.

## Treine

**1.** Em um grafo com graus 2, 4, 4, 3, 3 (conexo), o passeio existe?

> [!resposta] Ver a resposta
>
> **Sim**, do vértice de grau 3 ao outro de grau 3.

**2.** E com graus 3, 3, 3, 3?

> [!resposta] Ver a resposta
>
> **Não**: quatro ímpares.

**3.** Por que não existe caso com exatamente um ímpar?

> [!resposta] Ver a resposta
>
> Porque os ímpares vêm aos **pares**.
