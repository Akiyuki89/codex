> [!definicao]
>
> Numa plataforma, desempenho também é **o que se perde nas mudanças**: o tempo de construir, o tamanho do que viaja até o servidor e os segundos sem ninguém no balcão.

> [!analogia] O pit stop
>
> O carro que faz a volta mais rápida perde a corrida se passar vinte segundos no boxe. As equipes filmam a troca de pneus quadro a quadro. Nós cronometramos a **troca de versão**, com a corrida acontecendo.

```animacao
pit-stop-docker
```

## A troca, com gente na fila

Este programa mantém vinte moradores pedindo e roda, no meio, o comando que você der:

```js medir/queda.mjs
// Vinte moradores perguntando sem parar enquanto um comando roda. Uso: node queda.mjs URL comando...
import { spawn } from 'node:child_process'
const [url, comando, ...args] = process.argv.slice(2)
let ligado = true, certos = 0, falhas = 0, ultimo = performance.now(), maior = 0
const versoes = new Set()

async function morador() {
  while (ligado) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(3000) })
      await r.arrayBuffer()
      if (!r.ok) throw r.status
      versoes.add(r.headers.get('x-versao'))
      maior = Math.max(maior, performance.now() - ultimo)
      ultimo = performance.now()
      certos++
    } catch { falhas++ }
    await new Promise((ok) => setTimeout(ok, 20))
  }
}
const turma = Array.from({ length: 20 }, morador)
await new Promise((ok) => setTimeout(ok, 2000))
const codigo = await new Promise((ok) => spawn(comando, args, { stdio: 'inherit' }).on('exit', ok))
await new Promise((ok) => setTimeout(ok, 3000))
ligado = false
await Promise.all(turma)
console.log(`certos ${certos}   falhas ${falhas}   maior silêncio ${Math.round(maior)} ms   versões vistas ${[...versoes]}   saída ${codigo}`)
```

```bash medir/troca.sh
#!/usr/bin/env bash
# O jeito comum de atualizar, e o nosso, com gente usando.
set -euo pipefail
cd "$(dirname "$0")/.."
export COMPOSE_FILE=${COMPOSE_FILE:-compose.yaml:compose.treino.yaml}
site=http://${ENDERECO:-127.0.0.1:8080}/pronto

source .env
echo "Jeito comum: recriar o contêiner no lugar"
node medir/queda.mjs "$site" docker compose --progress quiet up -d --force-recreate --no-deps "portaria-$COR"
echo "Duas cores: ./atualizar.sh"
node medir/queda.mjs "$site" ./atualizar.sh "v$(date +%s)" | grep certos
echo "Voltar atrás: ./voltar.sh"
node medir/queda.mjs "$site" ./voltar.sh | grep certos
```

```text
Jeito comum: recriar o contêiner no lugar
certos 4368   falhas 134   maior silêncio 1174 ms   versões vistas 1   saída 0
Duas cores: ./atualizar.sh
certos 14371   falhas 0   maior silêncio 40 ms   versões vistas 1,v1798451068   saída 0
Voltar atrás: ./voltar.sh
certos 11308   falhas 0   maior silêncio 37 ms   versões vistas v1798451068,1   saída 0
```

Em duas rodadas, deu 134 falhas nas duas. O “maior silêncio” é o maior intervalo sem nenhuma resposta certa. Repare nas versões vistas: durante a troca, moradores diferentes foram atendidos por versões diferentes, sem perceber.

O total de certos é maior nas outras linhas porque a troca por cores **demora mais**: constrói, espera a saúde e dá cinco segundos de tolerância. O operador espera um pouco. O morador, nada.

## Tamanho e tempo de construção

```bash medir/imagens.sh
#!/usr/bin/env bash
# Tamanho e tempo de construção: Dockerfile ingênuo contra o do projeto.  imagens.sh [portaria|avisador]
set -euo pipefail
cd "$(dirname "$0")/.."
obra=$(mktemp -d); trap 'rm -rf "$obra"' EXIT
cp -r portaria avisador "$obra"; cp medir/ingenuo/*.Dockerfile "$obra"
marca=${PROJETO:-condominio}-medida
tempo() { local t=$EPOCHREALTIME; "$@"; echo $(((${EPOCHREALTIME/./} - ${t/./}) / 1000)); }
construir() { docker build -q --label codex=lab -t "$marca-$2-$3" -f "$1" "${@:4}" "$obra/$2" >/dev/null; }

printf '%-10s %-9s %12s %18s %10s %10s\n' programa versão 'do zero ms' 'mudou 1 linha ms' baixar 'no disco'
for programa in "${@:-portaria}"; do
  fonte=$obra/$programa/$([[ $programa == portaria ]] && echo src/main.ts || echo main.go)
  for versao in ingenua projeto; do
    if [[ $versao == ingenua ]]; then receita=$obra/$programa.Dockerfile; else receita=$obra/$programa/Dockerfile; fi
    zero=$(tempo construir "$receita" $programa $versao --no-cache)
    voltas=()
    for i in 1 2 3 4 5; do
      echo "// $versao $i $RANDOM" >>"$fonte"
      voltas+=("$(tempo construir "$receita" $programa $versao)")
    done
    meio=$(printf '%s\n' "${voltas[@]}" | sort -n | sed -n 3p)
    read -r disco baixar < <(docker image ls --format '{{.Size}} {{.ID}}' "$marca-$programa-$versao" | while read -r d id; do
      echo "$d $(($(docker image inspect -f '{{.Size}}' "$id") / 1000000))MB"; done)
    printf '%-10s %-9s %12s %18s %10s %10s\n' $programa $versao "$zero" "$meio" "$baixar" "$disco"
    docker rmi -f "$marca-$programa-$versao" >/dev/null
  done
done
```

```text
programa   versão     do zero ms   mudou 1 linha ms     baixar   no disco
portaria   ingenua           2082               1863      411MB     1.64GB
portaria   projeto           2621               1504       62MB      245MB
avisador   ingenua          14840              18559      130MB      640MB
avisador   projeto          19780               3178        4MB       16MB
```

É Docker 29.5 num computador de 16 processadores lógicos, com as imagens de base já baixadas. Cada “mudou 1 linha” é o tempo do meio entre cinco.

| Leitura | Por quê |
| --- | --- |
| Avisador: 18,6 s viram 3,2 s | O Go reaproveita o que já compilou, guardado no `--mount=type=cache` |
| Portaria: 1,9 s viram 1,5 s | Há um pacote só para instalar. Num projeto com centenas, a distância cresce |
| “Do zero” ficou **mais lento** | O nosso roda testes e `go vet`. O ingênuo não testa nada |

A terceira linha é honesta e importa: pagamos cinco segundos numa construção completa, que é rara, para ganhar em todas as outras. E a nossa testa.

O `--no-cache` ignora as camadas, mas não esvazia as pastas de `--mount=type=cache`. Num computador novo, a primeira construção também baixaria os pacotes.

## A memória parada

| Contêiner | Usa | Teto |
| --- | --- | --- |
| proxy | 4 MB | 192 MB |
| portaria | 37 MB | 192 MB |
| avisador | 5 MB | 48 MB |
| banco | 26 MB | 512 MB |

São menos de 80 MB para a plataforma inteira em repouso. Cabe na menor máquina que os provedores alugam. Os tetos existem para o dia ruim, não para o dia comum.

> [!nao] Medir o site só antes e depois
>
> “Abri a página e funcionou” não vê 134 pedidos perdidos num segundo. A queda acontece **durante** a troca. Deixe a carga rodando e só então aperte o botão.

> [!atencao] O silêncio pode ser bem maior
>
> A portaria liga em menos de um segundo. Uma aplicação que carrega muita coisa ao iniciar pode levar trinta. No jeito comum, seriam trinta segundos de porta fechada. Na troca por cores, continuaria sendo zero.
