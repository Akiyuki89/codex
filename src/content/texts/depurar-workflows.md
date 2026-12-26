> [!definicao]
>
> Depurar um workflow é encurtar o ciclo **muda, envia, espera, falha**. As melhores ferramentas acham o erro **antes** do push.

> [!analogia] O ensaio antes da estreia
>
> Errar no palco custa caro. O `actionlint` lê o roteiro e aponta as falas trocadas. O `act` monta um **palquinho em casa** para ensaiar.

## Antes do push: actionlint

```bash
docker run --rm -v "$PWD:/repo" -w /repo rhysd/actionlint:1.7.12 -color
```

Ele achou estes dois nos nossos testes:

```text
if: condition "${{ github.ref == 'x' }} == true" is always evaluated to true
constant expression "'false'" in condition
```

> [!atencao] Ele pode estar atrasado
>
> Recursos muito novos, como `parallel` e `timezone`, ainda aparecem como erro na versão 1.7.12. Na dúvida, confira a documentação.

## Na sua máquina: act

```bash
act -l                       # lista os jobs
act pull_request             # simula o evento
act -j testes                # roda um job só
act -s TOKEN=valor-de-teste  # passa um segredo
```

| Funciona bem | Não funciona igual |
| --- | --- |
| Passos, `needs`, `matrix`, `if` | OIDC, environments, aprovações |
| Actions compostas e reutilizáveis | A imagem é menor que a do GitHub |

## Depois da falha

```bash
gh run view --log-failed          # só o que falhou
gh run rerun ID --failed --debug  # repete os que falharam, com detalhes
gh run download ID                # baixa os artefatos
```

Ver o que chegou, sem adivinhar:

```yaml
- name: Mostrar o evento
  env:
    EVENTO: ${{ toJSON(github.event) }}
  run: echo "$EVENTO"
```

> [!nao] Imprimir todos os contextos
>
> Nunca faça `toJSON(secrets)`. E lembre: em repositório público, **o log é público**.

## Um log que ajuda

```yaml
- run: |
    echo "::group::Dependências"
    npm ls --depth=0
    echo "::endgroup::"
    echo "::warning file=src/app.ts,line=10::Função obsoleta"
    echo "### Resultado" >> "$GITHUB_STEP_SUMMARY"
    echo "| Testes | Falhas |" >> "$GITHUB_STEP_SUMMARY"
    echo "| --- | --- |" >> "$GITHUB_STEP_SUMMARY"
    echo "| 128 | 0 |" >> "$GITHUB_STEP_SUMMARY"
```

| Recurso | Aparece |
| --- | --- |
| `::group::` | Um bloco que abre e fecha no log |
| `::warning::` e `::error::` | Uma marca na linha do código, no PR |
| `GITHUB_STEP_SUMMARY` | Um resumo em Markdown na página da execução |

## Sintomas comuns

| Sintoma | Causa provável |
| --- | --- |
| O workflow não aparece | Pasta ou extensão errada, ou YAML inválido |
| `Resource not accessible by integration` | Falta uma linha em `permissions` |
| `Permission denied` ao rodar um script | `git update-index --chmod=+x script.sh` |
| O output chega vazio | Faltou `outputs` no job, ou o `id` do passo |
| O check fica esperando | Filtro `paths`, ou o job foi renomeado |
| Passa local e falha no CI | Diferença de versão, fuso, maiúsculas no nome do arquivo |
