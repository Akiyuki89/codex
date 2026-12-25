Um shell script é uma lista de comandos em um arquivo. O que separa um bom de um perigoso é o que ele faz quando algo dá errado.

## O esqueleto

```bash
#!/usr/bin/env bash
set -euo pipefail

echo "Olá, ${1:-mundo}"
```

A primeira linha é o **shebang** e diz qual programa interpreta o arquivo. Para rodar:

```bash
chmod +x ola.sh
./ola.sh Ana      # ou: bash ola.sh Ana
```

## Strict mode

- **`-e`:** encerra quando um comando falha.
- **`-u`:** variável não definida vira erro.
- **`pipefail`:** o pipe falha se **qualquer** etapa falhar, e não só a última.

> [!atencao] O strict mode tem furos
>
> O `-e` não age dentro de um `if` nem antes de `&&`. E `local x="$(comando)"` esconde a falha, porque o `local` deu certo. Declare em uma linha e atribua em outra.

## Argumentos, condições e laços

```bash
echo "$1"    # primeiro argumento
echo "$#"    # quantos vieram
echo "$@"    # todos, preservando os espaços

if [[ -f "$arquivo" ]]; then
  echo "existe"
fi

for log in *.log; do
  echo "processando $log"
done
```

Testes úteis: `-f` (é arquivo), `-d` (é pasta), `-z` (texto vazio), `-n` (texto não vazio).

> [!nao] Usar a saída do ls em um laço
>
> `for f in $(ls)` quebra com espaços no nome. Use o curinga direto: `for f in *.log`. Se nenhum arquivo combinar, o laço roda uma vez com o texto `*.log`; o `shopt -s nullglob` evita isso.

## Limpeza garantida com trap

O `trap` roda uma função na saída, dando certo ou não. O `mktemp` cria um temporário com nome imprevisível.

```bash backup.sh
#!/usr/bin/env bash
set -euo pipefail

log() { printf '%s %s\n' "$(date -Is)" "$1" >&2; }

if [[ $# -ne 2 ]]; then
  log "uso: $0 <origem> <destino>"
  exit 2
fi

origem="$1"
destino="$2"

[[ -d "$origem" ]] || { log "não achei a pasta: $origem"; exit 1; }
mkdir -p "$destino"

temporario="$(mktemp "$destino/.backup.XXXXXX")"
trap 'rm -f -- "$temporario"' EXIT

tar -czf "$temporario" -C "$origem" .
mv -- "$temporario" "$destino/backup-$(date +%F).tar.gz"
log "backup pronto"
```

O arquivo só ganha o nome final depois de completo. Se o `tar` falhar no meio, ninguém confunde um backup pela metade com um inteiro.

## Boas práticas

- **Idempotência:** rodar duas vezes deve dar no mesmo. Use `mkdir -p`, e não `mkdir`.
- **Saída:** termine com `exit 0` ou outro número. O CI e o cron dependem disso.
- **ShellCheck:** rode `shellcheck script.sh`. Ele acha aspas faltando e armadilhas comuns.
- **Segredos:** o `set -x` mostra cada comando, inclusive senhas. Cuidado no CI.

> [!nao] eval com texto de fora
>
> `eval "$entrada"` executa qualquer coisa que vier. Se o valor vem de um usuário, isso é uma porta aberta.
