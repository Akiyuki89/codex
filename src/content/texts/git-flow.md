> [!definicao]
>
> O **Git Flow** organiza o trabalho em torno de **versões**. Há dois branches permanentes e três tipos temporários.

## Os branches

| Branch | Para quê | Sai de | Volta para |
| --- | --- | --- | --- |
| `main` | O que foi publicado | | |
| `develop` | A próxima versão, em construção | | |
| `feature/*` | Uma novidade | `develop` | `develop` |
| `release/*` | Preparar a versão | `develop` | `main` e `develop` |
| `hotfix/*` | Corrigir a produção | `main` | `main` e `develop` |

## Uma versão, do início ao fim

```bash
git switch -c release/1.5 develop
# só correções e o número da versão

git switch main
git merge --no-ff release/1.5
git tag -a v1.5.0 -m "Versão 1.5.0"

git switch develop
git merge --no-ff release/1.5
git branch -d release/1.5
```

> [!nao] Esquecer de levar o hotfix para a `develop`
>
> O bug corrigido na produção volta na versão seguinte. É o erro mais comum deste fluxo.

## Ainda vale a pena?

> [!sim] Sim, se você lança versões
>
> App de loja, programa instalado, biblioteca com versões antigas em uso, produto com homologação formal.

> [!nao] Não, se você publica todo dia
>
> O próprio autor do Git Flow passou a recomendar um fluxo mais simples para quem faz entrega contínua. Use o [GitHub Flow](/conceitos/github-flow).
