> [!definicao]
>
> Um clone tem **três partes**: os commits, as listas de pastas e o conteúdo dos arquivos. O conteúdo é o que pesa. O **clone parcial** traz as duas primeiras inteiras e o conteúdo **só quando alguém pede**.

> [!analogia] O catálogo da locadora
>
> Na locadora, você levava para casa o **catálogo**: todos os filmes, com ano e diretor. Os filmes ficavam lá. Na sexta, você buscava **um**. Ninguém colocava a loja inteira no porta-malas para ver um filme.

```animacao
catalogo-da-locadora-git
```

## O medidor

```bash laboratorio/medir.sh
#!/usr/bin/env bash
# Compara quatro jeitos de clonar e o que cada um custa depois. Rode ao lado da pasta treino.
set -euo pipefail
servidor=file://$PWD/treino/servidor.git
oficina=$(mktemp -d -p "$PWD"); trap 'rm -rf "$oficina"' EXIT
ms() { # mediana de 5 execuções, em milissegundos
  for _ in 1 2 3 4 5; do
    local a=$EPOCHREALTIME; "$@" >/dev/null 2>&1; local b=$EPOCHREALTIME
    echo $(((${b/./} - ${a/./}) / 1000))
  done | sort -n | sed -n 3p
}
mb() { du -sk "$1" | awk '{printf "%.1f", $1 / 1024}'; }
medir() { # $1 = nome; o resto = opções do clone
  local nome=$1 pasta="$oficina/$1" a b; shift
  a=$EPOCHREALTIME
  git clone --quiet "$@" "$servidor" "$pasta"
  [[ "$*" != *--sparse* ]] || git -C "$pasta" sparse-checkout set apps libs ferramentas .githooks
  b=$EPOCHREALTIME
  sleep 1.2; git -C "$pasta" status >/dev/null # o primeiro status arruma o índice e não conta
  printf '%-22s %6s ms %7s MB %7s MB %8s %6s ms\n' "$nome" $(((${b/./} - ${a/./}) / 1000)) \
    "$(mb "$pasta/.git")" "$(du -sk --exclude=.git "$pasta" | awk '{printf "%.1f", $1 / 1024}')" \
    "$(find "$pasta" -path '*/.git' -prune -o -type f -print | wc -l)" "$(ms git -C "$pasta" status)"
}
printf '%-22s %9s %10s %10s %8s %9s\n' clone tempo .git pasta arquivos status
medir completo
medir raso --depth 1
medir parcial --filter=blob:none
medir parcial-e-esparso --filter=blob:none --sparse

echo; echo "Ler as mudanças de libs/datas (log -p) no clone parcial e esparso:"
uma_vez() { local a=$EPOCHREALTIME; "$@" >/dev/null 2>&1; local b=$EPOCHREALTIME; echo $(((${b/./} - ${a/./}) / 1000)); }
git clone --quiet --filter=blob:none --sparse "$servidor" "$oficina/outro"
git -C "$oficina/outro" sparse-checkout set apps libs ferramentas .githooks
echo "  direto, buscando um arquivo por vez   $(uma_vez git -C "$oficina/parcial-e-esparso" log -p -- libs/datas) ms"
echo "  git backfill --sparse antes           $(uma_vez git -C "$oficina/outro" backfill --sparse) ms"
echo "  e depois dele                         $(uma_vez git -C "$oficina/outro" log -p -- libs/datas) ms"

echo; echo "Lista de commits de uma pasta, no clone completo:"
cd "$oficina/completo"
echo "  sem commit-graph   $(ms git log --oneline -- libs/datas) ms"
git commit-graph write --reachable --changed-paths 2>/dev/null
echo "  com commit-graph   $(ms git log --oneline -- libs/datas) ms"
```

Rode ao lado da pasta `treino`:

```bash
clinica/laboratorio/medir.sh
```

```text
clone                      tempo       .git      pasta arquivos    status
completo                 2016 ms   161.3 MB   108.1 MB    20435     11 ms
raso                      562 ms    32.5 MB   108.1 MB    20435     11 ms
parcial                  1438 ms    44.6 MB   108.1 MB    20435     12 ms
parcial-e-esparso         653 ms    13.2 MB     0.1 MB       22      4 ms

Ler as mudanças de libs/datas (log -p) no clone parcial e esparso:
  direto, buscando um arquivo por vez   2223 ms
  git backfill --sparse antes           72 ms
  e depois dele                         38 ms

Lista de commits de uma pasta, no clone completo:
  sem commit-graph   31 ms
  com commit-graph   10 ms
```

Foi a do meio de três rodadas parecidas, com Git 2.53 num computador de 16 processadores lógicos. O servidor é uma pasta no mesmo disco: **não há rede**.

## O que cada um traz

| Clone | Commits | Conteúdo antigo | Pasta | Para quem |
| --- | --- | --- | --- | --- |
| Completo | Todos | Todo | Inteira | Repositório pequeno |
| Raso | Só o último | Nada | Inteira | Uma esteira que só compila |
| Parcial | Todos | Sob demanda | Inteira | Quem mexe em tudo |
| Parcial e esparso | Todos | Sob demanda | Só a sua parte | Quem cuida de um projeto |

O parcial sem o esparso ainda baixou 44,6 MB, porque precisou do conteúdo **atual** de todas as pastas para montá-las. O esparso corta essa parte. Os dois resolvem metades diferentes do problema.

## A conta da internet

O tempo sem rede diz pouco sobre a sua casa. Então fazemos a conta, e **não uma medição**: a 50 megabits por segundo, 161,3 MB levam uns 27 segundos, e 13,2 MB levam pouco mais de 2. A cada pessoa nova e a cada máquina de esteira.

No nosso histórico, fotos são quase todo o peso. Num repositório só de código, a diferença encolhe. Meça o seu antes de mudar o time inteiro.

## O preço escondido

O clone parcial cobra na hora de olhar o passado. `git log -p` precisa do conteúdo antigo. Sem ele em casa, o Git volta ao servidor **uma vez por arquivo**. Contamos 161 viagens para ler as mudanças de `libs/datas`: 2,2 segundos com o servidor no mesmo disco. Pela internet, cada viagem soma a sua espera.

`git backfill --sparse` busca numa viagem só o passado **das pastas que você escolheu**. Foram 72 ms, e o clone quase não cresceu. Por isso ele é a última linha de `comecar.sh`. O comando existe desde o Git 2.49 e ainda é marcado como experimental.

## O que quase não mudou

- **`git status`** foi de 11 para 4 ms. Com 20 mil arquivos, ninguém percebe. A diferença aparece com centenas de milhares.
- **O índice de commits** levou uma pergunta de 31 para 10 ms. Também não se sente aqui. O `git maintenance start` mantém esse índice em dia e merece ser ligado em repositórios grandes. Ele altera a sua configuração global e agenda tarefas no computador, então não o pusemos no programa.

Contar o que **não** rendeu poupa o tempo de quem viria copiar o ajuste.

> [!nao] Clone raso para trabalhar
>
> Com `--depth 1`, `blame` põe a culpa de tudo no último commit, e o `bisect` não tem por onde andar. O raso baixou rápido porque **jogou o histórico fora**, e o histórico é a ferramenta do [artigo anterior](/conceitos/clinica-no-git-investigacao).

> [!atencao] Sem servidor, sem conteúdo
>
> No avião, o clone parcial abre só o que já buscou. E ele não serve de cópia de segurança: se o servidor sumir, o conteúdo antigo some junto. Para guardar tudo, use um [espelho](/conceitos/backup-de-repositorios).
