> [!definicao]
>
> Uma **versão** é um commit com nome e recado. Num monorepo, cada projeto tem a sua, porque a agenda pode ser entregue hoje e o site só na semana que vem.

> [!analogia] O aviso no elevador do bloco
>
> O condomínio tem três blocos. Quando o síndico cola o mesmo papelão em todos, ninguém lê. O bom aviso do bloco A fala do bloco A **e das áreas comuns**, que o bloco A também usa. A piscina interditada interessa a todos. A lâmpada do bloco C, só ao C.

```animacao
aviso-do-bloco-git
```

## Lançar

```bash ferramentas/lancar.sh
#!/usr/bin/env bash
# Cria a versão de UM projeto e as notas do que mudou nele. uso: lancar.sh apps/agenda
set -euo pipefail
cd "$(dirname "$0")/.."
source ferramentas/regras.sh
projeto=$1 nome=${1##*/}
pastas=$(sed -n "s|^$projeto:||p" mapa.txt) # o app e as bibliotecas dele
anterior=$(git describe --tags --abbrev=0 --match "$nome/v*" 2>/dev/null || true)
# shellcheck disable=SC2086 # as pastas são separadas por espaço de propósito
titulos=$(git log --no-merges --format='%s' ${anterior:+"$anterior.."}HEAD -- "$projeto" $pastas)
[[ -n $titulos ]] || { echo "Nada mudou em $nome desde ${anterior:-o começo}."; exit 0; }
versao=$(proxima_versao "${anterior#"$nome/v"}" <<<"$titulos")
notas=$(notas_da_versao <<<"$titulos")
git tag -a "$nome/v$versao" --cleanup=verbatim -m "$nome $versao" -m "$notas"
printf '%s %s\n\n%s\n' "$nome" "$versao" "$notas"
```

`git log -- pastas` faz o filtro: o projeto e as bibliotecas que ele usa. A troca de nome nos preços não toca na agenda e fica fora das notas. A lista de feriados está em `libs/datas` e entra:

```bash
ferramentas/lancar.sh apps/agenda
git push origin agenda/v1.1.0
```

```text
agenda 1.1.0

Novidades:
- lista de feriados
Consertos:
- reforço da giárdia em seis meses
```

O número sai dos títulos: uma novidade soma na segunda casa, um conserto na terceira e uma quebra, marcada com `!`, na primeira.

A nota fica **dentro** da *tag*. `git show agenda/v1.1.0` mostra o texto em qualquer clone, mesmo que um dia vocês troquem de site.

## O conserto urgente

A versão 1.0.0 está nas clínicas, e a `main` já tem coisas que ninguém quer entregar hoje. O conserto entra primeiro na `main`, pelo caminho normal, e depois é copiado:

```bash
git switch -c ana/9-urgente agenda/v1.0.0
git cherry-pick -x COMMIT-DO-CONSERTO
```

O `-x` escreve na mensagem o endereço do original. Fazer na ordem contrária parece mais rápido, até alguém esquecer de levar o conserto para a `main`. Aí o defeito **volta** na versão seguinte.

## O caminho inteiro, com alarme

```bash testes/time.sh
#!/usr/bin/env bash
# Um servidor, duas pessoas e os cinco perigos provocados de propósito.
set -uo pipefail
projeto=$(readlink -f "$(dirname "$0")/.."); source "$projeto/testes/confere.sh"
sala=$(mktemp -d); trap 'rm -rf "$sala"' EXIT; cd "$sala" || exit 1
export GIT_CONFIG_GLOBAL=$sala/gitconfig GIT_CONFIG_NOSYSTEM=1 # não usa a configuração de quem testa
git config --global init.defaultBranch main
git config --global user.name Ana; git config --global user.email ana@clinica.example

cp -R "$projeto" inicio
git -C inicio init -q; git -C inicio add -A; git -C inicio commit -qm "build: começa o repositório"
git -C inicio tag -a agenda/v1.0.0 -m "agenda 1.0.0"
git clone -q --bare inicio servidor.git
mkdir servidor.git/regras; cp -R "$projeto"/{ferramentas,servidor} servidor.git/regras/
ln -s ../regras/servidor/pre-receive servidor.git/hooks/pre-receive
git -C servidor.git config uploadpack.allowFilter true
"$projeto/ferramentas/comecar.sh" "file://$sala/servidor.git" apps/agenda carla >/dev/null
sim "quem cuida da agenda recebe a agenda e as datas" test -d carla/apps/agenda -a -d carla/libs/datas
nao "e não recebe o site" test -d carla/apps/site
for pessoa in ana bruno; do
  git clone -q servidor.git $pessoa; git -C $pessoa config core.hooksPath .githooks
done
ramo() { git switch -qc "$1" origin/main; }
gravar() { git add -A && git commit -qm "$1"; }

echo "— na mesa de cada um"
cd ana || exit 1
ramo ana/1-segredo
echo x >>apps/site/site.mjs
nao "mensagem 'ajustes' é barrada" git commit -qam "ajustes"
echo "SENHA=123" >.env; git add -f .env
nao "arquivo .env é barrado" git commit -qm "feat(site): lê a senha"
git reset -q --hard; rm -f .env
printf 'const chave = "AKIA%s";\n' ABCDEFGHIJKLMNOP >apps/site/chave.mjs; git add -A
nao "chave no meio do código é barrada" git commit -qm "feat(site): usa a nuvem"

echo "— no portão do servidor"
git commit -qnm "feat(site): usa a nuvem"
nao "--no-verify passa na mesa e para no servidor" git push -q --no-verify origin HEAD
ramo ana/2-video
head -c 2000000 /dev/urandom >video.bin; git add -A; git commit -qnm "docs(site): vídeo"
git rm -q video.bin; git commit -qnm "docs(site): tira o vídeo"
nao "arquivo pesado, mesmo apagado depois, é barrado" git push -q --no-verify origin HEAD
nao "envio direto para a main é barrado" git push -q --no-verify origin HEAD:main
nao "ninguém move uma versão publicada" git push -qf --no-verify origin HEAD:refs/tags/agenda/v1.0.0

ramo ana/3-relatorio
{ printf 'AKIA%s\n' ABCDEFGHIJKLMNOP; seq 100000; } >relatorio.txt; git add -A; git commit -qnm "docs(site): relatório"
nao "chave no começo de um texto enorme é barrada" git push -q --no-verify origin HEAD

echo "— na fila"
ramo ana/4-nome
sed -i 's/emReais/formatarReais/g' libs/precos/*.mjs apps/*/*.mjs
gravar "refactor(precos)!: emReais vira formatarReais"; sim "o ramo da Ana passa sozinho" git push -q origin HEAD
cd ../bruno || exit 1
ramo bruno/5-preco-na-agenda
sed -i 's|^apps/agenda:.*|& libs/precos|' mapa.txt
cat >>apps/agenda/agenda.mjs <<'FIM'
import { emReais } from "../../libs/precos/precos.mjs";
export const aviso = (centavos) => `Consulta: ${emReais(centavos)}`;
FIM
gravar "feat(agenda): mostra o preço"; sim "o ramo do Bruno passa sozinho" git push -q origin HEAD
ramo bruno/6-oferta
sed -i 's/às terças/às quartas/' apps/site/*.mjs
gravar "feat(site): muda o dia do banho"; git push -q origin HEAD >/dev/null 2>&1
ramo bruno/7-feriados
echo 'export const FERIADOS = ["2026-09-07", "2026-10-12"];' >libs/datas/feriados.mjs
gravar "feat(datas): lista de feriados"; git push -q origin HEAD >/dev/null 2>&1
cd ..
antes=$(git -C servidor.git rev-parse main)
saida=$("$projeto/servidor/fila.sh" servidor.git \
  ana/4-nome bruno/5-preco-na-agenda bruno/6-oferta bruno/7-feriados 2>&1)
echo "$saida" | sed 's/^/      /'
igual "juntos quebram: entra a Ana, sai o Bruno" 1 "$(grep -c '^sai .*bruno/5-preco-na-agenda (teste falhou' <<<"$saida")"
igual "quem mexeu na mesma linha sai por conflito" 1 "$(grep -c 'bruno/6-oferta (conflito)' <<<"$saida")"
igual "quem vinha atrás entra mesmo assim" 1 "$(grep -c '^entra .*bruno/7-feriados' <<<"$saida")"
nao "a main não volta para um valor antigo" git -C servidor.git update-ref refs/heads/main "$antes" "$antes"
git clone -q servidor.git conferencia
sim "e a main continua funcionando" conferencia/ferramentas/testar.sh

echo "— na entrega"
cd ana || exit 1
git fetch -q; ramo ana/8-reforco
sed -i 's/giardia: 12/giardia: 6/' apps/agenda/agenda.mjs; gravar "fix(agenda): reforço da giárdia em seis meses"
notas=$(ferramentas/lancar.sh apps/agenda); echo "$notas" | sed 's/^/      /'
igual "versão calculada só com o que atinge a agenda" "agenda 1.1.0" "$(head -1 <<<"$notas")"
igual "a troca nos preços não aparece nas notas da agenda" 0 "$(grep -c formatarReais <<<"$notas")"
git switch -qc ana/9-urgente agenda/v1.0.0
sim "o conserto vai sozinho para a versão antiga" git cherry-pick -x ana/8-reforco
igual "e leva o endereço do original" 1 "$(git log -1 --format=%b | grep -c 'cherry picked from commit')"
fim
```

```bash
testes/time.sh
```

```text
— no portão do servidor
ok    --no-verify passa na mesa e para no servidor
ok    arquivo pesado, mesmo apagado depois, é barrado
ok    envio direto para a main é barrado
ok    ninguém move uma versão publicada
ok    chave no começo de um texto enorme é barrada
— na fila
ok    o ramo da Ana passa sozinho
ok    o ramo do Bruno passa sozinho
      entra  ana/4-nome
      sai    bruno/5-preco-na-agenda (teste falhou: 41539d990)
      sai    bruno/6-oferta (conflito)
      entra  bruno/7-feriados
ok    juntos quebram: entra a Ana, sai o Bruno
```

São 21 verificações em poucos segundos. Olhe estas duas linhas do começo: `GIT_CONFIG_GLOBAL` aponta para um arquivo da sala de teste. Sem isso, a sua configuração pessoal entraria no resultado, e o teste passaria só no seu computador.

A chave falsa é montada em dois pedaços. Se estivesse inteira no arquivo, a busca de segredos do GitHub barraria **o próprio teste**.

## Levar ao seu time

**Uma semana de cada vez**

```fluxo
Semana 1: mensagens no padrão, com o hook avisando
Semana 2: main trancada, com revisão e testes obrigatórios
Semana 3: testar só os projetos afetados
Semana 4: versão por projeto
Quando a espera doer: fila de merge e clone parcial
```

## Antes de chamar de pronto

- [ ] A `main` recusa envio direto, inclusive de administradores
- [ ] Todo merge na `main` passa nos testes, para o `bisect` funcionar
- [ ] O nome do *job* na esteira é o mesmo das regras do ramo
- [ ] Busca de segredos do GitHub ligada, além da nossa
- [ ] Uma pessoa nova clonou e enviou a primeira mudança no primeiro dia
- [ ] Existe um espelho do repositório fora do GitHub

## Para ir além

1. **Mapa sem esquecimento.** Escreva um teste que leia os `import` de cada projeto e compare com `mapa.txt`.
2. **Conserto que se copia sozinho.** Um rótulo no pull request, como `levar-para-1.0`, dispara o `cherry-pick` e abre outro pull request.
3. **Commits assinados.** Faça o portão recusar commits sem [assinatura](/conceitos/assinatura-de-commits). Descubra o que acontece com os merges que a própria fila cria.

> [!atencao] O que ficou de fora
>
> Nossa fila roda quando alguém a chama e não sobrevive a uma queda no meio: a `main` fica certa, mas a lista de espera se perde. Revisão, pull requests e permissões existem só no GitHub e não foram executados aqui. E o servidor de treino aceita qualquer pessoa, porque é uma pasta. Um [servidor de verdade](/conceitos/servidor-git-proprio) precisa de identidade.
