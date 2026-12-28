> [!definicao]
>
> O **portão** é o programa que o servidor executa **antes de aceitar** um envio. Se ele diz não, nada muda no repositório. No Git puro, chama-se `pre-receive`. No GitHub, o papel é das [regras do ramo](/conceitos/protecao-de-branches).

> [!analogia] O banco de sangue
>
> O doador responde a um questionário honesto. Mesmo assim, **toda bolsa** vai para o laboratório. Ninguém está chamando o doador de mentiroso: ele pode não saber. O questionário evita viagens perdidas. O exame protege quem vai receber.

```animacao
banco-de-sangue-git
```

## Conferir commit por commit

```bash ferramentas/conferir.sh
#!/usr/bin/env bash
# Confere todos os commits de antigo..novo. Usado pela esteira e pelo servidor.
# uso: conferir.sh <antigo> <novo>
set -euo pipefail
source "$(dirname "$0")/regras.sh"
antigo=$1 novo=$2 falhas=0
reclamar() { echo "  $*" >&2; falhas=1; }

while read -r commit; do
  curto=${commit:0:9}
  titulo=$(git log -1 --format=%s "$commit")
  mensagem_valida "$titulo" || reclamar "$curto mensagem fora do padrão: $titulo"
  # O arquivo pesado que entrou num commit e saiu no seguinte continua no histórico.
  problemas=$(git diff-tree -r --root --no-commit-id --diff-filter=AM "$commit" |
    awk -F'\t' '{split($1, c, " "); print c[4], $2}' |
    git cat-file --batch-check=$'%(objectsize)\t%(rest)' | motivo_da_recusa)
  [[ -z $problemas ]] || reclamar "$curto $problemas"
  if git show --format= --unified=0 "$commit" | grep '^+' | tem_segredo; then
    reclamar "$curto traz algo com cara de senha ou chave. Troque a chave: ela já vazou para o commit"
  fi
done < <(git rev-list --no-merges "$antigo..$novo")
exit "$falhas"
```

O laço existe por um motivo. Bruno colocou um vídeo de 2 MB num commit, percebeu e apagou no seguinte. Olhando só o resultado, o ramo está limpo. Mas o vídeo **continua no histórico**, e todo mundo vai baixá-lo para sempre. Com uma senha é pior: qualquer pessoa pode abrir o commit antigo e ler.

## O portão

```text servidor/pre-receive
#!/usr/bin/env bash
# Roda no servidor, antes de aceitar. Ninguém pula com --no-verify.
# As regras vêm da cópia instalada aqui, e não do ramo que está chegando.
set -euo pipefail
aqui=$(dirname "$(readlink -f "$0")")
source "$aqui/../ferramentas/regras.sh"
while read -r antigo novo ref; do
  case $ref in
    refs/heads/main) echo "A main só anda pela fila de merge." >&2; exit 1 ;;
    refs/tags/*)
      [[ $antigo =~ ^0+$ ]] || { echo "Versão publicada não muda: ${ref#refs/tags/}" >&2; exit 1; } ;;
    refs/heads/*)
      [[ $novo =~ ^0+$ ]] && continue
      ramo_valido "${ref#refs/heads/}" || { echo "Nome de ramo inválido." >&2; exit 1; }
      "$aqui/../ferramentas/conferir.sh" refs/heads/main "$novo" ;;
    *) echo "Referência não aceita: $ref" >&2; exit 1 ;;
  esac
done
```

| Pedido | Resposta |
| --- | --- |
| Enviar direto para a `main` | Não, com ou sem `--no-verify` |
| Mudar uma versão já publicada | Não |
| Ramo com nome certo | Confere os commits e aceita |

Repare no `aqui`. As regras são lidas da pasta do **servidor**. Se viessem do ramo que está chegando, bastaria a pessoa enviar um `regras.sh` que aceita tudo.

## O defeito que quase ficou

A primeira versão de `tem_segredo` usava `grep -q`, que para na primeira ocorrência. Parece uma economia. O teste com uma chave no começo de um texto enorme mostrou outra coisa: **a chave passou**.

O `grep` achou a chave e saiu. O `git show`, que ainda estava escrevendo, ficou sem quem o lesse e morreu com erro. Com `pipefail`, um erro em qualquer parte da fila vale para a fila inteira. O `if` entendeu “não achei”. Trocamos por `grep -c`, que lê até o fim.

## No GitHub

O GitHub.com não deixa você instalar um `pre-receive`: isso existe no GitHub Enterprise Server. No lugar dele, três arquivos fazem o serviço. O primeiro diz quem revisa cada pasta:

```text .github/CODEOWNERS
*                @clinica/plataforma
/apps/agenda/    @clinica/agenda
/apps/balcao/    @clinica/balcao
/apps/site/      @clinica/site
/libs/           @clinica/plataforma
/ferramentas/    @clinica/plataforma
/.github/        @clinica/plataforma
```

O segundo é a esteira:

```yaml .github/workflows/ci.yml
name: CI
on:
  pull_request:
  merge_group:

permissions:
  contents: read

jobs:
  verificar:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    env:
      BASE: ${{ github.event.pull_request.base.sha || github.event.merge_group.base_sha }}
    steps:
      - uses: actions/checkout@v7
        with:
          fetch-depth: 0 # a história inteira…
          filter: blob:none # …sem o conteúdo antigo
          sparse-checkout: |
            apps
            libs
            ferramentas
          persist-credentials: false
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: ferramentas/conferir.sh "$BASE" HEAD
      - run: ferramentas/testar.sh "$BASE"
```

Ela chama **os mesmos programas** da mesa e do portão. A esteira não sabe nenhuma regra. O `merge_group` é o pedido de teste que vem da fila de merge.

O terceiro liga tudo e tranca a `main`:

```json .github/regras-da-main.json
{
  "name": "main só pela fila",
  "target": "branch",
  "enforcement": "active",
  "conditions": { "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] } },
  "rules": [
    { "type": "deletion" },
    { "type": "non_fast_forward" },
    {
      "type": "pull_request",
      "parameters": {
        "required_approving_review_count": 1,
        "dismiss_stale_reviews_on_push": true,
        "require_code_owner_review": true,
        "require_last_push_approval": true,
        "required_review_thread_resolution": true,
        "allowed_merge_methods": ["merge"]
      }
    },
    {
      "type": "required_status_checks",
      "parameters": {
        "strict_required_status_checks_policy": false,
        "required_status_checks": [{ "context": "verificar" }]
      }
    },
    {
      "type": "merge_queue",
      "parameters": {
        "merge_method": "MERGE",
        "grouping_strategy": "ALLGREEN",
        "max_entries_to_build": 5,
        "min_entries_to_merge": 1,
        "max_entries_to_merge": 5,
        "min_entries_to_merge_wait_minutes": 0,
        "check_response_timeout_minutes": 15
      }
    }
  ]
}
```

```bash
gh api repos/clinica/clinica/rulesets --method POST --input .github/regras-da-main.json
```

`context` é o nome do *job*, `verificar`. Se um dia você renomear o *job* e esquecer daqui, todos os pull requests ficam esperando um resultado que não chega.

> [!nao] Descobrir a senha e só apagar o commit
>
> Se a chave chegou ao servidor, considere que alguém já a copiou. **Troque a chave primeiro**. Depois pense em [limpar o histórico](/conceitos/limpar-o-historico).

> [!atencao] O que rodou e o que não rodou aqui
>
> O portão e as conferências rodaram num servidor Git local. O `ci.yml` passou no `actionlint`, que confere a escrita. O arquivo de regras segue os campos da documentação da API do GitHub, mas **não foi enviado** a um repositório de lá. Confira também o seu plano: em repositório privado, regras e fila dependem de plano pago.
