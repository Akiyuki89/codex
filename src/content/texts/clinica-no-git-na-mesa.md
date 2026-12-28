> [!definicao]
>
> As **conferências da mesa** são os *hooks* do Git: programas que rodam no seu computador antes do commit e do envio. Elas existem para dar a má notícia **cedo**, quando consertar ainda custa segundos.

> [!analogia] O espelho ao lado da porta
>
> Antes de sair, uma olhada: dente limpo, camisa do lado certo, chave no bolso. Leva três segundos, e o vexame ficou em casa. Ninguém é **obrigado** a olhar. Mas o espelho está ali, no caminho, e quase todo mundo olha.

```animacao
espelho-da-porta-git
```

## O primeiro dia

Carla vai cuidar da agenda. Ela não precisa das 400 fotos do site.

```bash ferramentas/comecar.sh
#!/usr/bin/env bash
# Clona só o que um projeto usa e liga os portões. uso: comecar.sh <url> apps/agenda [pasta]
set -euo pipefail
url=$1 projeto=$2 pasta=${3:-clinica}
git clone --quiet --filter=blob:none --sparse "$url" "$pasta"
cd "$pasta"
bibliotecas=$(sed -n "s|^$projeto:||p" mapa.txt)
# shellcheck disable=SC2086 # uma pasta por palavra, de propósito
git sparse-checkout set "$projeto" $bibliotecas ferramentas .githooks
git config core.hooksPath .githooks
git backfill --sparse # traz de uma vez o passado destas pastas
echo "$(git ls-files -t | grep -c '^H') de $(git ls-files | wc -l) arquivos na pasta"
```

```bash
./comecar.sh URL-DO-REPOSITORIO apps/agenda
```

```text
16 de 20435 arquivos na pasta
```

O programa lê o mapa **dentro do clone** e descobre sozinho que a agenda usa `libs/datas`. O repositório continua inteiro lá no servidor. [O artigo de desempenho](/conceitos/clinica-no-git-desempenho) explica cada opção e mostra os números.

A linha do `core.hooksPath` liga as conferências. O Git não faz isso sozinho no clone, e com razão: seria deixar um repositório desconhecido executar programas no seu computador.

## Antes do commit

```text .githooks/pre-commit
#!/usr/bin/env bash
# Olha só o que está preparado para entrar, em bem menos de um segundo.
set -euo pipefail
source ferramentas/regras.sh
problemas=$(git diff --cached --raw --no-abbrev --diff-filter=AM |
  awk -F'\t' '{split($1, c, " "); print c[4], $2}' |
  git cat-file --batch-check=$'%(objectsize)\t%(rest)' | motivo_da_recusa)
if git diff --cached --unified=0 | grep '^+' | tem_segredo; then
  problemas+=$'\nHá algo com cara de senha ou chave nas linhas novas.'
fi
[[ -z $problemas ]] || { printf 'Commit barrado:\n%s\n' "$problemas" >&2; exit 1; }
```

Ele olha o que está **preparado**, com `--cached`, e não a pasta toda. Se você preparou uma versão do arquivo e continuou mexendo, o que entra é a preparada, e é ela que precisa estar limpa.

O caminho dos dados é curto: `git diff --raw` lista os conteúdos novos, `git cat-file --batch-check` diz o tamanho de todos numa pergunta só, e as regras respondem.

## A mensagem

```text .githooks/commit-msg
#!/usr/bin/env bash
source ferramentas/regras.sh
IFS= read -r titulo <"$1" || true
mensagem_valida "$titulo" && exit 0
cat >&2 <<FIM
Mensagem fora do padrão: $titulo
Use tipo(projeto): o que muda, em até 72 letras. Exemplo:
  fix(datas): mantém o lembrete no fim do mês
FIM
exit 1
```

```text
Mensagem fora do padrão: ajustes
Use tipo(projeto): o que muda, em até 72 letras. Exemplo:
  fix(datas): mantém o lembrete no fim do mês
```

O título responde **o que muda**. O corpo, que é livre, serve para o **porquê**. Dois anos depois, é o porquê que ninguém consegue adivinhar pelo código.

## Antes do envio

```text .githooks/pre-push
#!/usr/bin/env bash
# O git entrega uma linha por ramo enviado. Aqui a conferência pode levar alguns segundos.
set -euo pipefail
source ferramentas/regras.sh
while read -r _ sha_local ref_remota _; do
  [[ $sha_local =~ ^0+$ ]] && continue # é uma remoção de ramo
  [[ $ref_remota == refs/tags/* ]] && continue
  ramo=${ref_remota#refs/heads/}
  ramo_valido "$ramo" || { echo "Nome de ramo inválido: $ramo. Use pessoa/numero-assunto." >&2; exit 1; }
  ferramentas/conferir.sh origin/main "$sha_local"
done
ferramentas/testar.sh origin/main
```

São as mesmas conferências, agora sobre **todos** os commits do ramo, mais os testes do que foi atingido.

| Momento | Quantas vezes por dia | Paciência | O que cabe |
| --- | --- | --- | --- |
| Commit | Dezenas | Um segundo | Regras de texto |
| Envio | Algumas | Meio minuto | Regras e testes do que mudou |
| Fila | Uma por mudança | Minutos | Os testes da soma |

## Um dia de trabalho

```bash
git switch -c carla/312-reforco-da-giardia origin/main
# mexe em apps/agenda/agenda.mjs
git commit -am "fix(agenda): reforço da giárdia em seis meses"
git push -u origin HEAD
```

O nome do ramo leva quem abriu e o número da tarefa. Quem lê a lista de ramos sabe a quem perguntar.

Se a `main` andou enquanto isso, atualize com `git pull --rebase origin main`. Seu ramo fica reto, e a revisão mostra só o que é seu.

> [!nao] Conferência que demora
>
> Um `pre-commit` de quarenta segundos ensina o time a digitar `--no-verify`. Depois que o dedo aprende, ele pula **todas** as conferências, inclusive a que barraria a senha.

> [!atencao] O espelho não é tranca
>
> Qualquer pessoa pula um *hook* com uma opção, e quem clonou sem `comecar.sh` nem o tem. Por isso a mesma regra volta a aparecer no [portão do servidor](/conceitos/clinica-no-git-portao), onde ninguém pula.
