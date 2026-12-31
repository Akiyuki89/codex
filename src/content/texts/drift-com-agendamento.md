> [!definicao]
>
> Um **plano agendado** roda todo dia, sem aplicar. Se ele encontra diferença entre o código e a nuvem, avisa.

> [!analogia] A ronda do vigia
>
> Ele não conserta janela. Só dá a **volta** toda noite com a lanterna e anota: “janela do depósito aberta”. Descobrir de manhã é muito melhor que descobrir no inverno.

```animacao
ronda-do-vigia-terraform
```

## O código de saída

```hcl main.tf
resource "local_file" "config" {
  filename = "app.conf"
  content  = "limite=100\n"
}
```

```bash
terraform plan -detailed-exitcode; echo $?
```

```text sem mudança por fora
0
```

Alguém edita o arquivo à mão:

```text depois da mudança
2
```

`0` é tudo igual, `2` é diferença, `1` é erro.

## O workflow

```yaml .github/workflows/ronda.yml
name: Ronda

on:
  schedule:
    - cron: "17 9 * * 1-5"
  workflow_dispatch:

permissions:
  contents: read
  id-token: write
  issues: write

jobs:
  ronda:
    runs-on: ubuntu-latest
    strategy:
      fail-fast: false
      matrix:
        pasta: [producao/rede, producao/dados, producao/loja]
    defaults:
      run:
        working-directory: ${{ matrix.pasta }}
    steps:
      - uses: actions/checkout@v7
      - uses: hashicorp/setup-terraform@v4
        with:
          terraform_version: 1.17.3
          terraform_wrapper: false
      - uses: aws-actions/configure-aws-credentials@v6
        with:
          role-to-assume: arn:aws:iam::123456789012:role/terraform-plano
          aws-region: sa-east-1
      - run: terraform init -input=false
      - name: Comparar
        env:
          GH_TOKEN: ${{ github.token }}
          TITULO: "Drift em ${{ matrix.pasta }}"
        run: |
          set +e
          terraform plan -input=false -lock=false -no-color -detailed-exitcode > plano.txt
          codigo=$?
          set -e
          [ "$codigo" -eq 1 ] && exit 1
          [ "$codigo" -eq 0 ] && exit 0

          { echo '```'; head -c 60000 plano.txt; echo '```'; } > corpo.md
          aberta=$(gh issue list --state open --search "\"$TITULO\" in:title" --json number --jq '.[0].number // empty')
          if [ -n "$aberta" ]; then
            gh issue comment "$aberta" --body-file corpo.md
          else
            gh issue create --title "$TITULO" --body-file corpo.md
          fi
```

```text actionlint
nenhum problema
```

O horário é em UTC: `9:17` são 6h17 em Brasília. Minuto quebrado de propósito: em horas cheias, a fila do GitHub atrasa.

## O que fazer com o aviso

```ramos
A issue apareceu
Mudança de emergência de ontem -> Leve para o código
Alguém experimentou no painel -> Aplique e converse
É sempre o mesmo campo -> ignore_changes, com o motivo
Ninguém sabe -> Procure no registro da nuvem quem foi
```

## Não crie ruído

Se a ronda avisa todo dia de algo que ninguém vai arrumar, em duas semanas ninguém lê mais. Zere os avisos **antes** de ligar a automação.

> [!nao] Aplicar sozinho quando achar diferença
>
> A mudança pode ser o conserto de um incidente em andamento. O vigia anota; quem decide é uma pessoa.

> [!atencao] O agendamento dorme
>
> Em repositório público sem nenhuma atividade por 60 dias, o GitHub **desliga** os workflows agendados. Se a ronda é importante, vigie também o vigia.
