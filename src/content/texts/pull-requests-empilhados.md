> [!definicao]
>
> Em vez de um PR gigante, você abre **vários pequenos, um em cima do outro**. Cada um mostra só o seu pedaço.

```text
frontend  → PR 3 (base: api)      topo
api       → PR 2 (base: banco)
banco     → PR 1 (base: main)     entra primeiro
main
```

Você continua trabalhando no topo enquanto a equipe revisa a base.

## No GitHub

O suporte nativo a pilhas chegou a todos os planos do github.com em outubro de 2026. Pelo terminal, há uma extensão oficial:

```bash
gh extension install github/gh-stack

gh stack init          # começa a pilha
gh stack add api       # novo branch em cima
gh stack submit        # abre os PRs, já ligados entre si
gh stack sync          # atualiza a pilha depois de um merge
```

A ordem de entrada é **de baixo para cima**.

## Só com o Git

Funciona em qualquer serviço. Ao abrir o PR 2, escolha como base o branch do PR 1. Quando a `main` andar, atualize tudo a partir do branch do topo:

```bash
git switch frontend
git rebase --update-refs main
git push --force-with-lease origin banco api frontend
```

O `--update-refs` move também os branches do meio. Sem ele, seria um rebase para cada.

## Quando vale a pena

> [!sim] Mudança grande que se divide em camadas
>
> Banco, depois API, depois tela. Cada camada funciona sem quebrar a `main`.

> [!nao] Pilha por esporte
>
> Se os pedaços são independentes, abra PRs separados. A pilha tem custo: mexer embaixo obriga a atualizar tudo em cima.
