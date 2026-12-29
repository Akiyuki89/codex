> [!definicao]
>
> **Automatizar com Bash** é escrever em um arquivo as conferências que você faria à mão, para elas acontecerem **sempre iguais**, inclusive de madrugada. Um bom script de defesa **lê e avisa**. Ele não conserta sozinho.

> [!analogia] A ronda do vigia
>
> O **vigia** da escola faz a mesma volta toda noite: portão, janelas, laboratório. Tem uma **lista**, e marca cada ponto. Porta aberta? Ele **anota e chama**, não troca a fechadura. Um vigia que pula o laboratório escuro sem avisar é pior do que nenhum, porque todos dormem achando que alguém olhou.

```animacao
ronda-do-vigia-cy
```

## A ronda, em um arquivo

```bash auditoria.sh
#!/usr/bin/env bash
# auditoria.sh PASTA LISTA_SHA256: confere permissões e integridade. Só lê.
set -euo pipefail

if (( $# != 2 )); then echo "uso: $0 PASTA LISTA_SHA256" >&2; exit 2; fi
pasta=$1
lista=$(realpath -- "$2")
[[ -d $pasta ]] || { echo "não é uma pasta: $pasta" >&2; exit 2; }
[[ -r $lista ]] || { echo "não consigo ler: $lista" >&2; exit 2; }

tmp=$(mktemp)
trap 'rm -f -- "$tmp"' EXIT
achados=0
aviso() { printf 'ACHADO  %s\n' "$*"; achados=$((achados + 1)); }

find "$pasta" -type f -perm -o+w -print0 > "$tmp"
while IFS= read -r -d '' arq; do
  aviso "qualquer um pode escrever: $arq"
done < "$tmp"

find "$pasta" -type f -name '*.env' -perm /o+r -print0 > "$tmp"
while IFS= read -r -d '' arq; do
  aviso "segredo legível por todos: $arq"
done < "$tmp"

if ! (cd -- "$pasta" && sha256sum --check --quiet -- "$lista") > "$tmp" 2>/dev/null; then
  [[ -s $tmp ]] || aviso "a lista de resumos não pôde ser usada"
  while IFS= read -r linha; do aviso "integridade: $linha"; done < "$tmp"
fi

echo "achados: $achados"
(( achados == 0 ))
```

A lista de resumos é feita uma vez, com a pasta em bom estado:

```bash
cd portal && find . -type f ! -name '*.env' -print0 | sort -z | xargs -0 sha256sum > ../lista.sha256
```

Mexemos em três arquivos e rodamos de novo:

```text bash auditoria.sh portal lista.sha256
ACHADO  qualquer um pode escrever: portal/notas da lia.txt
ACHADO  segredo legível por todos: portal/conf/portal.env
ACHADO  integridade: ./conf/portal.ini: FAILED
achados: 3
```

O código de saída foi `1`. Com tudo certo, é `0`. Com uso errado, `2`. É assim que o [cron](/conceitos/cron) ou o monitoramento sabe se deve chamar alguém.

## A linha que muda tudo

`set -euo pipefail` são três pedidos. Veja o que acontece **sem** eles:

| Pedido | Sem ele |
| --- | --- |
| `-e`: pare se um comando falhar | O script segue em frente depois do erro |
| `-u`: variável vazia é erro | `"$PASTA_TMP/cache"` virou `/cache`, sem reclamar |
| `pipefail`: erro no meio do `\|` conta | `cat nao-existe.log \| wc -l` disse `0` linhas e saiu com sucesso |

O do meio assusta: um `rm -rf` ali apagaria a pasta errada.

O `-e` tem buracos. Nesta função, a falha **sumiu**, porque o `local` deu certo:

```bash
f() { local x=$(false); echo "seguiu"; }     # imprime "seguiu"
f() { local x; x=$(false); echo "seguiu"; }  # para, como deveria
```

## Aspas: um nome não é um comando

Este script parece inocente:

```bash ruim.sh
#!/bin/bash
cd $1
for f in $(ls); do
  wc -l $f
done
```

Na pasta há um arquivo chamado `notas da lia.txt`:

```text
wc: notas: No such file or directory
wc: da: No such file or directory
wc: lia.txt: No such file or directory
```

O Bash partiu o nome em **três**. O mesmo mecanismo abre a **injeção de comandos**: quando texto de fora é remontado como comando, quem escolhe o texto escolhe o que roda.

| Evite | Use | Por quê |
| --- | --- | --- |
| `wc -l $f` | `wc -l -- "$f"` | Aspas mantêm o nome inteiro; `--` impede que ele vire opção |
| `eval "$texto"` | uma lista: `cmd=(wc -l -- "$f"); "${cmd[@]}"` | Nada é interpretado de novo |
| `bash -c "wc -l $f"` | `bash -c 'wc -l -- "$1"' _ "$f"` | O nome entra como dado |
| `for f in $(ls)` | `find … -print0` com `read -d ''` | Aguenta espaço e quebra de linha |

Um arquivo chamado `-l` mostra o motivo do `--`: sem ele, `wc -l -l` ignorou o arquivo e contou a entrada vazia.

## Deixe o ShellCheck reclamar primeiro

```text shellcheck -f gcc ruim.sh
ruim.sh:2:1: warning: Use 'cd ... || exit' or 'cd ... || return' in case cd fails. [SC2164]
ruim.sh:2:4: note: Double quote to prevent globbing and word splitting. [SC2086]
ruim.sh:3:10: error: Iterating over ls output is fragile. Use globs. [SC2045]
ruim.sh:4:9: note: Double quote to prevent globbing and word splitting. [SC2086]
```

O `auditoria.sh` passou sem nenhum aviso.

## Antes de agendar

- [ ] Roda com um usuário comum, e não com root, sempre que possível
- [ ] Só o dono pode **escrever** no script
- [ ] Usa `flock -n arquivo.lock` para não rodar duas vezes ao mesmo tempo
- [ ] Alguém recebe o aviso, e recebe também quando o script **não** rodou

> [!nao] Guardar a lista ao lado do que ela protege
>
> Quem altera o arquivo altera o resumo junto, e a ronda dirá que está tudo bem. Guarde a lista em outra máquina, ou [assine](/conceitos/integridade-de-arquivos-com-python).

> [!atencao] Passou de cem linhas? Pense em Python
>
> Bash é ótimo para juntar comandos. Quando aparecem listas, datas, JSON e muitos `if`, o [Python](/conceitos/python-para-seguranca) fica mais fácil de testar e de revisar.
