> [!definicao]
>
> O **GitHub CLI** é o comando `gh`. O `git` cuida do código, e o `gh`, do que é do GitHub: pull requests, issues, releases e Actions.

```bash
brew install gh        # macOS; no Ubuntu, use o repositório oficial do gh
gh auth login
```

## No dia a dia

| Quero | Comando |
| --- | --- |
| Abrir um PR | `gh pr create --fill` |
| Ver o que espera por mim | `gh pr status` |
| Testar o PR de alguém | `gh pr checkout 128` |
| Acompanhar os testes | `gh pr checks --watch` |
| Aprovar | `gh pr review 128 --approve` |
| Criar uma issue | `gh issue create` |
| Ver por que o CI falhou | `gh run view --log-failed` |
| Rodar de novo só o que falhou | `gh run rerun --failed` |
| Abrir o repositório no navegador | `gh browse` |

O `--fill` usa os seus commits como título e descrição.

## Em scripts

Peça **JSON** em vez de ler a tabela, que pode mudar:

```bash
gh pr list --json number,title,author \
  --jq '.[] | "\(.number) \(.title) (\(.author.login))"'
```

E qualquer coisa que a [API](/conceitos/api-do-github) faz, o `gh api` alcança:

```bash
gh api repos/{owner}/{repo}/contributors --jq '.[].login'
```

As chaves `{owner}` e `{repo}` são trocadas pelo repositório da pasta atual.

> [!sim] No GitHub Actions
>
> O `gh` já vem instalado nas máquinas do GitHub. Passe o acesso pela variável `GH_TOKEN`.
