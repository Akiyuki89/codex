> [!definicao]
>
> O robô escreve o plano como **comentário** no pull request. Quem revisa lê o efeito da mudança ao lado do código.

> [!analogia] O exame colado na ficha
>
> O laudo pode ficar no arquivo do laboratório, em outro prédio. Ou pode vir **preso na ficha do paciente**, com a conclusão na primeira linha. Em qual dos dois o médico olha?

```animacao
laudo-na-ficha-terraform
```

## O workflow

```yaml .github/workflows/plano.yml
name: Plano

on:
  pull_request:

permissions:
  contents: read
  id-token: write
  pull-requests: write

jobs:
  plano:
    runs-on: ubuntu-latest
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
      - run: terraform plan -input=false -lock=false -no-color -out=p.tfplan
      - name: Montar o comentário
        run: ./comentario.sh > comentario.md
      - name: Comentar
        env:
          GH_TOKEN: ${{ github.token }}
        run: |
          gh pr comment "${{ github.event.number }}" \
            --body-file comentario.md --edit-last --create-if-none
```

`--edit-last --create-if-none` atualiza o último comentário do robô, ou cria o primeiro. Sem isso, dez commits deixam dez planos na conversa.

## O comentário

```bash comentario.sh
#!/usr/bin/env bash
set -euo pipefail

terraform show -no-color p.tfplan > plano.txt
resumo=$(grep -E '^(Plan:|No changes)' plano.txt || echo "Só mudaram os outputs")
apaga=$(terraform show -json p.tfplan |
  jq -r '.resource_changes[] | select(.change.actions | index("delete")) | "- `\(.address)`"')

echo "### Terraform: $resumo"
if [ -n "$apaga" ]; then
  echo
  echo "**Atenção, vai apagar ou recriar:**"
  echo "$apaga"
fi
echo
echo "<details><summary>Plano completo</summary>"
echo
echo '```'
head -c 60000 plano.txt
echo
echo '```'
echo "</details>"
```

Testei o script com um plano que troca um recurso e cria outro:

```text o começo do comentário
### Terraform: Plan: 2 to add, 0 to change, 1 to destroy.

**Atenção, vai apagar ou recriar:**
- `random_pet.servidor`

<details><summary>Plano completo</summary>
```

O revisor vê em **uma linha** o tamanho da mudança, e em destaque o que é perigoso. O resto abre com um clique.

## O limite

Um comentário aceita 65.536 caracteres. Por isso o `head -c 60000`. Para planos enormes, escreva no **resumo do job**, que aceita 1 MB:

```bash
cat comentario.md >> "$GITHUB_STEP_SUMMARY"
```

## Cuidados

- **Repositório público:** o plano mostra nomes, endereços e identificadores da sua conta. Não comente.
- **Contribuição de fora** (*fork*): o robô não recebe permissão de escrita nem o login da nuvem, e é assim que deve ser.
- **Valores sensíveis** aparecem como `(sensitive value)`, desde que estejam marcados.

> [!sim] Um plano que não muda nada também se comenta
>
> “No changes” em um pull request de reorganização é a melhor notícia possível.

> [!nao] Comentar só “plano OK” com um link
>
> A pessoa não vai clicar. O valor está em ver sem sair da página.

> [!atencao] Já existem prontas
>
> Actions como a `dflook/terraform-plan` fazem isso, e ainda conferem na hora do apply se o plano é o mesmo do comentário.
