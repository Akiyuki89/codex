> [!definicao]
>
> Um **check obrigatório** é um job que precisa passar antes do merge. Ele é configurado na **regra da branch**, e não no workflow.

> [!analogia] A catraca do metrô
>
> O CI é a máquina que lê o bilhete e acende a luz verde. Mas, sem a **catraca travada**, dá para passar mesmo com a luz vermelha.

```animacao
catraca-da-main
```

## Ligando a catraca

Em **Settings → Rules → Rulesets**, crie uma regra para a branch padrão:

| Opção | Efeito |
| --- | --- |
| Require a pull request before merging | Ninguém envia direto |
| Required approvals | Alguém precisa revisar |
| Require status checks to pass | O job escolhido precisa estar verde |
| Require branches to be up to date | A branch precisa ter a `main` atual |
| Block force pushes | Ninguém reescreve a história |

## Um check para governar todos

Exigir cada job separado dá trabalho, ainda mais com matrix. Crie um job final:

```yaml
  ci-ok:
    name: ci-ok
    if: always()
    needs: [lint, testes, build]
    runs-on: ubuntu-latest
    steps:
      - if: contains(needs.*.result, 'failure') || contains(needs.*.result, 'cancelled')
        run: exit 1
```

Marque só o **`ci-ok`** como obrigatório. Novos jobs entram em `needs`, sem mexer na regra.

> [!atencao] Job pulado conta como sucesso
>
> Se o `ci-ok` não tivesse `if: always()`, uma falha em `testes` faria ele ser **pulado**, e o GitHub trataria isso como aprovado.

## Fila de merge

Em times grandes, dois PRs verdes podem quebrar a `main` **juntos**. A fila testa cada um já somado aos anteriores:

```yaml
on:
  pull_request:
  merge_group:
```

Sem o gatilho `merge_group`, o check nunca roda na fila, e ela trava.
