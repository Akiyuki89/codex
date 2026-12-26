> [!definicao]
>
> `if` decide se um passo ou job roda. Sem escrever nada, vale `success()`: **só continuo se tudo deu certo até aqui**.

> [!analogia] A lista do salva-vidas
>
> *Se está tudo bem*, siga o treino. *Se alguém passou mal*, chame ajuda. *Aconteça o que acontecer*, guarde as boias no fim.

```animacao
lista-do-salva-vidas
```

## As quatro condições

| Condição | Roda quando |
| --- | --- |
| *(nada)* ou `success()` | Tudo certo até aqui |
| `failure()` | Algo falhou antes |
| `!cancelled()` | Sempre, menos se cancelaram |
| `always()` | Sempre, até se cancelaram |

```yaml
steps:
  - uses: actions/checkout@v7
  - run: npm ci
  - run: npm test

  - name: Guardar o relatório
    if: ${{ !cancelled() }}
    uses: actions/upload-artifact@v7
    with:
      name: relatorio
      path: coverage/

  - name: Avisar
    if: failure()
    run: echo "::error::Os testes quebraram"
```

Prefira `!cancelled()` a `always()`. Com `always()`, o passo continua mesmo depois que você clicou em cancelar.

## Condições comuns

```yaml
if: github.ref == 'refs/heads/main'
if: github.event_name == 'push' && startsWith(github.ref, 'refs/tags/v')
if: github.event.pull_request.draft == false
if: contains(github.event.pull_request.labels.*.name, 'deploy')
```

> [!nao] Chaves no meio da condição
>
> `if: ${{ github.ref == 'x' }} == true` vira o texto `false == true`, que não é vazio, então **sempre roda**. Ponha a condição inteira dentro das chaves, ou não use chaves.

## Falhar sem derrubar

```yaml
- id: teste-novo
  continue-on-error: true
  run: npm run test:experimental

- if: steps.teste-novo.outcome == 'failure'
  run: echo "::warning::O teste experimental falhou"
```

`outcome` é o que aconteceu. `conclusion` é o resultado depois do perdão, e aqui seria `success`.

## O job que junta tudo

```yaml
  resumo:
    if: always()
    needs: [lint, testes]
    runs-on: ubuntu-latest
    steps:
      - if: contains(needs.*.result, 'failure') || contains(needs.*.result, 'cancelled')
        run: exit 1
```

Sem essa conferência, o `always()` deixaria o resumo **verde** com os testes vermelhos.

> [!atencao] Repetir não conserta
>
> Um passo que tenta três vezes esconde um teste instável. Repita só o que depende da rede, como um download, e conserte o resto.
