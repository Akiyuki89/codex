## Definição

> [!definicao]
>
> As **métricas DORA** medem o **desempenho da entrega de software**. Elas vêm de um programa de pesquisa, hoje no Google, que mostra que velocidade e estabilidade podem andar juntas.

## Como funciona

| Métrica | O que mostra |
| --- | --- |
| Tempo até a produção | Do commit até estar em uso |
| Frequência de publicação | Com que ritmo o time publica |
| Tempo de recuperação | Quanto leva para se recuperar de uma publicação com falha |
| Taxa de falha | Quantas publicações exigem correção imediata |
| Taxa de retrabalho | Quantas publicações não planejadas vieram de problemas |

As três primeiras medem o **fluxo**, e as duas últimas, a **instabilidade**.

## Exemplo

O time publica uma vez por mês, e 30% das publicações falham. Ao reduzir o tamanho das mudanças e automatizar testes, passa a publicar toda semana, com 8% de falhas.

## Quando usar

> [!sim] Use quando
>
> O time quer saber se sua forma de entregar está melhorando.

> [!nao] Erro comum
>
> Comparar times ou definir bônus com elas. As métricas servem para cada time se comparar com o próprio passado.
