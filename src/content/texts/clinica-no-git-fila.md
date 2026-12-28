> [!definicao]
>
> Uma **fila de merge** decide a ordem de entrada na `main` e testa cada mudança **somada a todas que estão na frente**. O que foi testado é exatamente o que entra.

> [!analogia] O coral
>
> Seis cantores ensaiaram em casa, e cada um canta bem. No palco, dois deles **desafinam juntos**, porque um aprendeu a música meio tom acima. O regente não testa cada voz sozinha. Ele junta uma de cada vez às que já estão cantando, e ouve o conjunto.

```animacao
coral-afinado-git
```

## Duas mudanças certas, um resultado errado

Ana troca o nome `emReais` por `formatarReais` nos preços e em quem os usa. No mesmo dia, Bruno mostra o preço na agenda, usando `emReais`. Os testes dos dois passam. O Git junta os textos sem reclamar, porque **as linhas são diferentes**. E a agenda quebra.

Esse é o conflito de **significado**. O Git compara linhas. Só os testes percebem que a função sumiu.

## A fila inteira

```bash servidor/fila.sh
#!/usr/bin/env bash
# Fila de merge: testa cada ramo somado aos que estão na frente, todos ao mesmo tempo.
# uso: [LOTE=5] fila.sh <repositório bare> <ramo>...
set -euo pipefail
lote=${LOTE:-5} # quantos testar ao mesmo tempo
repo=$(readlink -f "$1"); shift
oficina=$(mktemp -d); trap 'rm -rf "$oficina"; git -C "$repo" worktree prune' EXIT
export GIT_COMMITTER_NAME=Fila GIT_COMMITTER_EMAIL=fila@clinica.example
export GIT_AUTHOR_NAME=$GIT_COMMITTER_NAME GIT_AUTHOR_EMAIL=$GIT_COMMITTER_EMAIL
g() { git -C "$repo" "$@"; }

somar() { # $1 = base, $2 = ramo → escreve o commit de merge, sem usar pasta nenhuma
  local arvore
  arvore=$(g merge-tree --write-tree --no-messages "$1" "refs/heads/$2") || return 1
  g commit-tree "${arvore%%$'\n'*}" -p "$1" -p "refs/heads/$2" -m "Merge $2"
}
provar() { # $1 = base, $2 = commit de merge
  local pasta=$oficina/$2
  g worktree add --quiet --detach "$pasta" "$2" && "$pasta/ferramentas/testar.sh" "$1" >"$oficina/$2.log" 2>&1
}

fila=("$@")
while ((${#fila[@]})); do
  base=$(g rev-parse refs/heads/main) ponta=$base
  ramos=() somas=() provas=() depois=()
  for ramo in "${fila[@]:0:lote}"; do
    if soma=$(somar "$ponta" "$ramo"); then
      provar "$ponta" "$soma" & provas+=($!)
      ramos+=("$ramo") somas+=("$soma") ponta=$soma
    elif [[ $ponta != "$base" ]]; then depois+=("$ramo") # o conflito pode ser com alguém que vai sair
    else echo "sai    $ramo (conflito)"; fi
  done
  fila=("${fila[@]:lote}")
  for i in "${!ramos[@]}"; do
    if wait "${provas[i]}"; then
      # Só avança se a main ainda for a que testamos: o terceiro valor é a trava.
      g update-ref refs/heads/main "${somas[i]}" "$base"
      base=${somas[i]}
      echo "entra  ${ramos[i]}"
    else
      echo "sai    ${ramos[i]} (teste falhou: ${somas[i]:0:9})"
      fila=("${ramos[@]:i+1}" "${fila[@]}") # os de trás foram testados com ele: refazer
      wait; break
    fi
  done
  fila=("${depois[@]}" "${fila[@]}")
done
```

Acompanhe uma rodada com três ramos:

**Uma rodada**

```fluxo
Soma 1: main + Ana
Soma 2: main + Ana + Bruno
Soma 3: main + Ana + Bruno + Carla
As três são testadas ao mesmo tempo
Ana passou: a main anda até a soma 1
Bruno falhou: sai da fila
Carla volta para o começo, sem Bruno
```

A aposta é que **quase todo mundo passa**. Quando a aposta dá certo, a fila inteira leva o tempo de um teste. Quando alguém falha, só quem vinha atrás precisa refazer.

## As três peças do Git

| Comando | O que faz | Por que aqui |
| --- | --- | --- |
| `git merge-tree --write-tree` | Calcula o merge sem mexer em pasta nenhuma | O servidor não tem arquivos abertos |
| `git worktree add` | Abre uma pasta por soma | Cada teste corre na sua |
| `git update-ref main novo antigo` | Só anda se ainda estiver em `antigo` | Duas filas não se atropelam |

A última linha é a trava. Se outra pessoa mudou a `main` enquanto os testes corriam, o que testamos já não é o que entraria. O Git recusa, e ninguém publica uma soma que nunca foi testada.

## Quanto a aposta rende

Este programa cria ramos de verdade, com um teste de 3 segundos, e mede as duas maneiras:

```bash laboratorio/medir-fila.sh
#!/usr/bin/env bash
# Seis ramos, testes de 3 segundos. A fila anda de um em um ou todos juntos?
set -euo pipefail
projeto=$(readlink -f "$(dirname "$0")/..")
sala=$(mktemp -d); trap 'rm -rf "$sala"' EXIT; cd "$sala"
export GIT_AUTHOR_NAME=Ana GIT_AUTHOR_EMAIL=ana@clinica.example GIT_COMMITTER_NAME=Ana GIT_COMMITTER_EMAIL=ana@clinica.example
cp -R "$projeto" inicio; cd inicio
cat >libs/datas/demorado.test.mjs <<'FIM'
import test from "node:test";
test("teste de 3 segundos", () => new Promise((ok) => setTimeout(ok, 3000)));
FIM
git init -qb main; git add -A; git commit -qm "build: começa"
for n in 1 2 3 4 5 6; do
  git switch -qc "ana/$n-feriado" main
  echo "export const DIA = $n;" >"libs/datas/feriado$n.mjs"
  [[ $n != 3 ]] || echo 'export function somarMeses() {}' >libs/datas/datas.mjs # o terceiro quebra
  git add -A; git commit -qm "feat(datas): feriado $n"
done
ramos=(ana/{1,2,4,5,6}-feriado); com_defeito=(ana/{1,2,3,4,5,6}-feriado)
rodar() { # $1 = título, $2 = lote, resto = ramos
  rm -rf servidor.git; git clone -q --bare . servidor.git
  local a=$EPOCHREALTIME
  LOTE=$2 "$projeto/servidor/fila.sh" servidor.git "${@:3}" >saida.txt
  local b=$EPOCHREALTIME
  printf '%-38s %5.1f s   entraram %s\n' "$1" "$(((${b/./} - ${a/./}) / 100000))e-1" "$(grep -c ^entra saida.txt)"
}
rodar "5 ramos bons, um por vez" 1 "${ramos[@]}"
rodar "5 ramos bons, todos juntos" 6 "${ramos[@]}"
rodar "6 ramos, o 3º quebra, um por vez" 1 "${com_defeito[@]}"
rodar "6 ramos, o 3º quebra, todos juntos" 6 "${com_defeito[@]}"
```

```text
5 ramos bons, um por vez                15.4 s   entraram 5
5 ramos bons, todos juntos               3.1 s   entraram 5
6 ramos, o 3º quebra, um por vez        18.6 s   entraram 5
6 ramos, o 3º quebra, todos juntos       6.3 s   entraram 5
```

Com um ramo ruim no meio, foram duas rodadas: três segundos até descobrir, mais três para refazer os de trás. O preço é **máquina**: na rodada perdida, três testes correram à toa. Você troca processador por espera de gente.

No GitHub, `max_entries_to_build` é o nosso `LOTE`. Troque os 3 segundos por 12 minutos de testes e cinco mudanças passam de uma hora para doze minutos.

> [!nao] Botão de “atualizar o ramo” como solução
>
> Exigir que cada ramo esteja atualizado antes do merge também evita o problema. Só que cada entrada desatualiza todos os outros, e o time passa a tarde apertando o botão e esperando testes. Com poucos merges por dia, funciona bem. Com muitos, vira a própria fila, feita à mão.

> [!atencao] Teste que falha às vezes derruba a fila
>
> Se um teste falha uma vez em vinte sem motivo, uma fila de dez entradas tem 40% de chance de tropeçar nele. A conta é 1 − 0,95 elevado a 10. Antes de ligar a fila, conserte ou separe os testes instáveis.
