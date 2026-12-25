> [!definicao]
>
> Os dois juntam trabalhos. O **merge** conta a história como ela foi. O **rebase** conta a história como ela ficaria mais fácil de ler.

## Lado a lado

| | Merge | Rebase |
| --- | --- | --- |
| Commits existentes | Não mudam | São recriados |
| Histórico | Com ramificações | Em linha reta |
| Conflitos | Resolve uma vez | Pode parar em cada commit |
| Branch compartilhado | Seguro | Perigoso |

## A regra que evita vergonha

> [!sim] Rebase
>
> No **seu** branch, antes de abrir o pull request: para atualizar com a `main` e arrumar os commits.

> [!nao] Rebase
>
> Em um branch que outra pessoa já baixou. Os commits dela passam a apontar para uma história que não existe mais.

Rebase é ótimo, desde que ninguém além de você dependa daqueles commits.

## O que muda no pull

O `git pull` traz as novidades e junta com o que você tem. Você escolhe como:

```bash
git config --global pull.rebase true    # reaplica os seus commits por cima
git config --global pull.ff only        # recusa se houver divergência
```

Sem nenhuma das duas, quando os lados divergem, o Git para e pede que você decida:

```text
fatal: Need to specify how to reconcile divergent branches.
```

## Resumo

- **Merge:** histórico verdadeiro, seguro no compartilhado.
- **Rebase:** histórico bonito, com hashes novos.
- **Dúvida:** faça merge. Ele nunca apaga o trabalho de ninguém.
