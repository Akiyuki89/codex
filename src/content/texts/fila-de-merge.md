> [!definicao]
>
> A **fila de merge** testa cada PR **somado aos que vão entrar antes dele**. A `main` só recebe o que foi testado em conjunto.

## O problema

O PR da Ana renomeia uma função. O da Bia usa o nome antigo. Cada um passou nos testes, e não há conflito de texto. Os dois entram, e a `main` quebra.

```fluxo
PR aprovado
Entra na fila
Testes com a main e os da frente
Passou: merge
```

Se falhar, o PR sai da fila e os de trás são testados de novo, sem ele.

## Ligar

1. Marque *Require merge queue* nas regras da `main`.
2. Faça o CI rodar também para a fila:

```yaml
on:
  pull_request:
  merge_group:
```

> [!nao] Esquecer o `merge_group`
>
> A fila espera um resultado que nunca chega, e nada mais entra.

## Você precisa disso?

Só com muitos PRs por dia e testes demorados. Com poucos, basta exigir que o branch esteja atualizado antes do merge.

No GitHub, a fila existe em repositórios públicos de organizações e, para os privados, no Enterprise Cloud.
