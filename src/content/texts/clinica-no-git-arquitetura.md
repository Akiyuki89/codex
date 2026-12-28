> [!definicao]
>
> Aqui, **arquitetura limpa** é escrever cada decisão do time **uma vez**, num arquivo que não sabe quem o chamou. A conferência na mesa, o portão do servidor e a esteira só buscam os dados e fazem a mesma pergunta.

> [!analogia] A régua da montanha-russa
>
> Na bilheteria do parque há um boneco de madeira: “você precisa ter esta altura”. O mesmo boneco está no começo da fila e no portão do brinquedo. São **três portas e uma régua**. Se cada funcionário medisse no olho, a criança esperaria uma hora para ouvir “não” no fim.

```animacao
regua-da-montanha-russa-git
```

## Quem pode conhecer o quê

| Parte | Faz | Não pode |
| --- | --- | --- |
| `ferramentas/regras.sh` | Decide | Chamar o Git ou ler o disco |
| `ferramentas/*.sh` | Busca dados no Git e pergunta às regras | Inventar regra própria |
| `.githooks/` e `servidor/` | São as portas | Repetir uma regra |
| `mapa.txt` | Conta quem depende de quem | Ter lógica |

## As decisões

```bash ferramentas/regras.sh
#!/usr/bin/env bash
# Só decisões: recebe texto, devolve texto ou sim/não. Não chama o git nem lê o disco.
TIPOS='feat|fix|docs|refactor|perf|test|build|ci|chore|revert'
LIMITE_BYTES=1000000

mensagem_valida() { # $1 = primeira linha
  [[ $1 == "Merge "* ]] || [[ ${#1} -le 72 && $1 =~ ^($TIPOS)(\([a-z-]+\))?!?:\ .{5,}$ ]]
}

ramo_valido() { # ana/312-lembrete-de-vacina
  [[ $1 =~ ^[a-z]+/[0-9]+-[a-z0-9-]+$ ]]
}

motivo_da_recusa() { # entrada: "tamanho<TAB>caminho"; saída: uma linha por problema
  local tamanho caminho
  while IFS=$'\t' read -r tamanho caminho; do
    case /$caminho in
      */.env | */.env.* | *.pem | *.p12 | */id_rsa | */id_ed25519) echo "$caminho: parece segredo" ;;
      */node_modules/*) echo "$caminho: dependência instalada não entra no Git" ;;
    esac
    ((tamanho <= LIMITE_BYTES)) || echo "$caminho: $((tamanho / 1000)) KB, o limite é $((LIMITE_BYTES / 1000)) KB"
  done
}

tem_segredo() { # entrada: linhas novas. Lê até o fim: ver o artigo do portão
  grep -Ec -- '-----BEGIN [A-Z ]*PRIVATE KEY-----|AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{36}' >/dev/null
}

afetados() { # $1 = mapa; entrada: arquivos mudados; saída: projetos a testar
  local -A deps=() sim=()
  local projeto resto arquivo d mudou=1
  while IFS=: read -r projeto resto; do
    [[ -z $projeto || $projeto == \#* ]] || deps[$projeto]=$resto
  done <<<"$1"
  while read -r arquivo; do
    projeto=$(cut -d/ -f1-2 <<<"$arquivo")
    if [[ -n ${deps[$projeto]+x} ]]; then sim[$projeto]=1
    elif [[ $arquivo != *.md && $arquivo != conteudo/* ]]; then # ferramenta comum: na dúvida, tudo
      for d in "${!deps[@]}"; do sim[$d]=1; done
    fi
  done
  while ((mudou)); do # quem depende de um afetado também é afetado
    mudou=0
    for projeto in "${!deps[@]}"; do
      [[ -n ${sim[$projeto]+x} ]] && continue
      for d in ${deps[$projeto]}; do
        if [[ -n ${sim[$d]+x} ]]; then sim[$projeto]=1 mudou=1; fi
      done
    done
  done
  ((${#sim[@]})) && printf '%s\n' "${!sim[@]}" | sort
  return 0
}

proxima_versao() { # $1 = versão atual ou vazio; entrada: títulos dos commits
  local a b c titulos; titulos=$(cat)
  IFS=. read -r a b c <<<"${1:-0.0.0}"
  if grep -Eq '^[a-z]+(\([a-z-]+\))?!:' <<<"$titulos"; then echo "$((a + 1)).0.0"
  elif grep -q '^feat' <<<"$titulos"; then echo "$a.$((b + 1)).0"
  else echo "$a.$b.$((c + 1))"; fi
}

notas_da_versao() { # entrada: títulos; saída: texto agrupado
  local titulos; titulos=$(cat)
  local par
  for par in 'feat|Novidades' 'fix|Consertos' 'perf|Mais rápido'; do
    grep -E "^${par%|*}(\(|!|:)" <<<"$titulos" | sed -E 's/^[^:]+: /- /' | sed "1i ${par#*|}:" || true
  done
}
```

Três detalhes merecem uma segunda leitura:

- **`motivo_da_recusa` devolve o motivo.** “Barrado” sem explicação faz a pessoa procurar um jeito de pular a regra.
- **`tem_segredo` só conhece três formatos.** É uma rede de malha larga. O GitHub tem uma [busca de segredos](/conceitos/segredos-no-repositorio) muito mais completa.
- **`proxima_versao` lê os títulos.** Por isso a regra da mensagem existe: ela alimenta a versão no fim do caminho.

## O mapa

```text mapa.txt
# projeto: do que ele depende
libs/datas:
libs/precos:
apps/agenda: libs/datas
apps/balcao: libs/datas libs/precos
apps/site: libs/precos
```

`afetados` faz a pergunta que economiza a maior parte dos testes: **se este arquivo mudou, quem pode ter quebrado?**

```ramos
libs/datas mudou
apps/agenda usa: testar
apps/balcao usa: testar
apps/site não usa: pular
libs/precos não usa: pular
```

O laço do final repete a pergunta até ninguém novo entrar na lista. Assim, se a agenda virasse dependência de outro projeto, ele também seria testado.

E se mudar algo que não é de projeto nenhum, como `ferramentas/testar.sh`? A função devolve **todos**. Testar de mais custa minutos. Testar de menos custa um defeito publicado.

## Quem usa o mapa

```bash ferramentas/testar.sh
#!/usr/bin/env bash
# Testa só os projetos atingidos entre <base> e o que está na pasta. Sem base: todos.
set -euo pipefail
cd "$(dirname "$0")/.."
source ferramentas/regras.sh
if [[ -n ${1:-} ]]; then
  lista=$(git diff --name-only "$(git merge-base "$1" HEAD)" HEAD | afetados "$(<mapa.txt)")
else
  lista=$(grep -v '^#' mapa.txt | cut -d: -f1)
fi
[[ -n $lista ]] || { echo "Nada a testar."; exit 0; }
# shellcheck disable=SC2086 # uma palavra por projeto, de propósito
echo "Testando:" $lista
arquivos=()
for projeto in $lista; do
  if [[ -d $projeto ]]; then arquivos+=("$projeto"/*.test.mjs)
  else echo "  $projeto não está nesta pasta: quem testa é o CI"; fi
done
node --test --test-reporter=dot "${arquivos[@]}"
```

`git merge-base` acha o ponto em que o ramo saiu da `main`. Sem ele, as mudanças dos colegas que entraram depois pareceriam suas.

## A prova das regras

Como as regras não tocam em nada, o teste também não precisa de repositório:

```bash testes/confere.sh
# shellcheck shell=bash
certos=0 errados=0
ok() { echo "ok    $1"; certos=$((certos + 1)); }
ruim() { echo "RUIM  $1${2:+ → $2}"; errados=$((errados + 1)); }
sim() { local n=$1; shift; if "$@" >/dev/null 2>&1; then ok "$n"; else ruim "$n"; fi; }
nao() { local n=$1; shift; if "$@" >/dev/null 2>&1; then ruim "$n"; else ok "$n"; fi; }
igual() { if [[ $2 == "$3" ]]; then ok "$1"; else ruim "$1" "esperava '$2', veio '$3'"; fi; }
fim() { echo "$certos certos, $errados errados"; ((errados == 0)); }
```

```bash testes/regras.sh
#!/usr/bin/env bash
# As decisões, sem repositório nenhum.
set -uo pipefail
cd "$(dirname "$0")/.." || exit 1
source ferramentas/regras.sh; source testes/confere.sh
mapa=$(<mapa.txt)
sim "aceita tipo(projeto): assunto" mensagem_valida "fix(datas): mantém o fim do mês"
nao "recusa 'ajustes'" mensagem_valida "ajustes"
nao "recusa título com mais de 72 letras" mensagem_valida "fix: $(printf 'a%.0s' {1..80})"
sim "aceita ana/312-lembrete" ramo_valido ana/312-lembrete
nao "recusa teste2" ramo_valido teste2
igual "biblioteca atinge quem usa" "apps/agenda apps/balcao libs/datas" \
  "$(afetados "$mapa" <<<libs/datas/datas.mjs | xargs)"
igual "app atinge só ele" "apps/site" "$(afetados "$mapa" <<<apps/site/site.mjs | xargs)"
igual "documentação não atinge ninguém" "" "$(afetados "$mapa" <<<LEIA.md | xargs)"
igual "ferramenta comum atinge todos" 5 "$(afetados "$mapa" <<<ferramentas/testar.sh | wc -l)"
igual "conserto soma na terceira casa" 1.4.3 "$(proxima_versao 1.4.2 <<<'fix(datas): fim do mês')"
igual "novidade soma na segunda" 1.5.0 "$(proxima_versao 1.4.2 <<<$'fix: a\nfeat(agenda): b')"
igual "quebra soma na primeira" 2.0.0 "$(proxima_versao 1.4.2 <<<'feat(agenda)!: muda o retorno')"
fim
```

```bash
testes/regras.sh
```

```text
ok    biblioteca atinge quem usa
ok    app atinge só ele
ok    documentação não atinge ninguém
ok    ferramenta comum atinge todos
12 certos, 0 errados
```

> [!nao] Escrever o mapa e esquecer dele
>
> Se alguém importar os preços dentro da agenda sem mudar `mapa.txt`, uma quebra nos preços passa sem testar a agenda. Num projeto real, tire o mapa dos próprios `package.json`, que o gerenciador de pacotes já obriga a manter certos.

> [!atencao] E o Nx ou o Turborepo?
>
> Eles fazem essa conta e ainda guardam resultados prontos. Com dezenas de projetos, use um deles. Aqui escrevemos a conta em trinta linhas para você ver que não há mágica: é um mapa e um laço.
