> [!definicao]
>
> O desempenho de uma esteira GitOps tem três relógios: quanto tempo uma mudança leva para **chegar**, quanto trabalho o Argo CD faz **à toa** e quantos clientes uma versão ruim **alcança**.

> [!analogia] Lavar só o que sujou
>
> Uma camisa ganhou uma mancha de café. Dá para lavar o **guarda-roupa inteiro**, e a máquina passa o dia ligada. Ou dá para olhar a etiqueta e lavar **uma camisa**. O resultado no corpo é igual. A conta de luz, não.

```animacao
lavar-so-o-que-sujou-argocd
```

## Relógio 1: do push ao cluster

```bash medir/pressa.sh
#!/usr/bin/env bash
# Uso: medir/pressa.sh [vezes]. Do push até a cópia nova pronta no ambiente de teste.
set -euo pipefail
cd "$(dirname "$0")/../laboratorio/trabalho"
ver() { kubectl get rollout vitrine -n floricultura-teste -o json 2>/dev/null; }
git pull -q --ff-only origin main
for ((i = 1; i <= ${1:-3}; i++)); do
  marca=m$RANDOM
  sed -i "s/--level=warn.*\]/--level=warn, --ui-message=$marca]/" loja/base/rollout.yaml
  git commit -qam "Medida $marca"; git push -q origin HEAD:main; inicio=$(date +%s%N)
  until ver | grep -q "$marca"; do sleep 0.2; done; chegou=$(date +%s%N)
  until ver | jq -e '.status.phase == "Healthy" and .status.observedGeneration == (.metadata.generation | tostring)' >/dev/null; do sleep 0.2; done
  echo "chegou ao cluster em $(((chegou - inicio) / 1000000)) ms, pronta em $((($(date +%s%N) - inicio) / 1000000)) ms"
done
```

Do `git push` até a mudança chegar ao cluster, no ambiente de teste:

| | Vezes | Tempo |
| --- | --- | --- |
| Sem campainha | 3 | 182 a 205 segundos |
| Com campainha | 10 | 0,8 a 1,7 segundo |

A cópia nova fica pronta um ou dois segundos depois. São umas **duzentas vezes** mais rápido, e o preço é um pedido pequeno por `push`.

Sem campainha, o Argo CD pergunta ao Git de tempos em tempos. E a promoção sofre **duas** vezes: primeiro alguém precisa ler a ficha nova, depois alguém precisa ler a loja.

A campainha falhou calada duas vezes no nosso laboratório, e a entrega só ficou lenta:

- **O servidor Git se recusou a tocar.** O Gitea não chama endereços internos sem permissão. A linha `ALLOWED_HOST_LIST` a concede.
- **O molde não entendeu o toque.** O `ApplicationSet` tem uma porta de campainha só dele. Ela lê avisos do GitHub, e o do Gitea vem num formato um pouco diferente. O registro dizia `Webhook processing failed`, e a tela não dizia nada. Aqui, o molde pergunta a cada 10 segundos, com `requeueAfterSeconds`. São três fichas num servidor vizinho, e sai barato. Com o GitHub, use a segunda campainha.

Se a sua entrega leva três minutos, olhe o log dos dois lados antes de mexer em qualquer ajuste.

## Relógio 2: o trabalho à toa

```bash medir/caminhos.sh
#!/usr/bin/env bash
# Uso: medir/caminhos.sh com|sem. Quarenta aplicações num repositório só, e dez commits que mudam uma delas.
set -euo pipefail
cd "$(dirname "$0")"
jeito=${1:?com ou sem?}
origem=$(git -C ../laboratorio/trabalho remote get-url origin); origem=${origem/entregas/carga}
pasta=$(mktemp -d); trap 'rm -rf "${pasta:?}"' EXIT
lido() { # soma uma medida do servidor que lê o Git e do controlador
  for s in argocd-repo-server:8084 argocd-metrics:8082; do kubectl get --raw "/api/v1/namespaces/argocd/services/$s/proxy/metrics"; done |
    awk -v m="$1" 'index($1, m) == 1 {s += $NF} END {printf "%.2f", s}'
}
cd "$pasta"; git init -q -b main; git config user.name Laboratorio; git config user.email lab@exemplo.com
for i in $(seq -w 40); do
  mkdir -p "app$i"
  printf 'apiVersion: v1\nkind: ConfigMap\nmetadata: { name: app%s }\ndata: { valor: "0" }\n' "$i" >"app$i/config.yaml"
done
git add .; git commit -qm "Quarenta aplicações"; git push -qf "$origem" main
api="${origem%/jasmim/*}/api/v1/repos/jasmim/carga/hooks"
[[ $(curl -fsS "$api") != "[]" ]] || curl -fsS -H 'Content-Type: application/json' "$api" -o /dev/null -d "$(jq -n \
  --arg s "$(kubectl get secret argocd-secret -n argocd -o jsonpath='{.data.webhook\.gogs\.secret}' | base64 -d)" \
  '{type: "gogs", active: true, events: ["push"], config: {url: "https://argocd-server.argocd.svc/api/webhook", content_type: "json", secret: $s}}')"

sed "s/JEITO/$([[ $jeito == com ]] && echo '{ argocd.argoproj.io\/manifest-generate-paths: . }' || echo '{}')/" "$OLDPWD/carga.yaml" | kubectl apply -f - >/dev/null
prontas() { kubectl get applications -n argocd -l carga -o json | jq '[.items[] | select(.status.sync.status == "Synced")] | length'; }
until (($(prontas) == 40)); do sleep 2; done; sleep 30

cpu=$(lido process_cpu_seconds_total) voltas=$(lido argocd_app_reconcile_count) inicio=$SECONDS soma=0
for v in $(seq 10); do
  sed -i "s/valor: .*/valor: \"$v\" }/" app07/config.yaml
  git commit -qam "Muda uma"; git push -q "$origem" main; t=$(date +%s%N)
  until [[ $(kubectl get configmap app07 -n carga -o jsonpath='{.data.valor}') == "$v" ]]; do sleep 0.1; done
  soma=$((soma + ($(date +%s%N) - t) / 1000000)); sleep 5
done
echo "$jeito: chegou em $((soma / 10)) ms, $(lido argocd_app_reconcile_count | awk -v a="$voltas" '{print $1 - a}') comparações," \
  "$(lido process_cpu_seconds_total | awk -v a="$cpu" '{printf "%.1f", $1 - a}') s de processador em $((SECONDS - inicio)) s"
kubectl delete applicationset carga -n argocd >/dev/null; kubectl delete namespace carga >/dev/null
kubectl delete appproject carga -n argocd >/dev/null
```

Quarenta aplicações num repositório só, e dez commits que mudam **uma** delas:

| | Sem a anotação | Com a anotação |
| --- | --- | --- |
| Comparações feitas | 432 e 437 | 41 e 42 |
| Processador gasto em um minuto | 14,3 e 14,6 s | 5,3 e 6,1 s |
| Tempo até chegar | 0,8 s | 0,6 s |

A anotação é a etiqueta da camisa. Ela diz de quais pastas aquela aplicação depende:

```yaml
argocd.argoproj.io/manifest-generate-paths: /loja
```

Sem ela, cada commit faz o Argo CD refazer as quarenta contas para descobrir que trinta e nove não mudaram. Com ela, ele compara a lista de arquivos do commit e só acorda quem importa.

O leitor quase não sente a diferença com quarenta aplicações: 0,2 segundo. Ela aparece na conta de processador, e cresce com o número de aplicações **vezes** o número de commits.

Na nossa loja o caminho é `/loja` inteiro, e não só a pasta do ambiente. A base também é usada por ela. Quem esquece a base ganha uma mudança que **nunca chega**, sem erro nenhum.

```yaml medir/carga.yaml
apiVersion: argoproj.io/v1alpha1
kind: AppProject
metadata: { name: carga, namespace: argocd }
spec:
  sourceRepos: [http://gitea.git.svc/jasmim/carga.git]
  destinations: [{ server: https://kubernetes.default.svc, namespace: carga }]
  clusterResourceWhitelist: [{ group: "", kind: Namespace }]
---
apiVersion: argoproj.io/v1alpha1
kind: ApplicationSet
metadata: { name: carga, namespace: argocd }
spec:
  goTemplate: true
  generators: [{ git: { repoURL: http://gitea.git.svc/jasmim/carga.git, revision: main, directories: [{ path: app* }] } }]
  template:
    metadata: { name: "carga-{{.path.basename}}", labels: { carga: "1" }, annotations: JEITO }
    spec:
      project: carga
      source: { repoURL: http://gitea.git.svc/jasmim/carga.git, targetRevision: main, path: "{{.path.path}}" }
      destination: { server: https://kubernetes.default.svc, namespace: carga }
      syncPolicy: { automated: { prune: true, selfHeal: true }, syncOptions: [CreateNamespace=true] }
```

## Relógio 3: os clientes machucados

```js medir/visitas.js
// Clientes da floricultura: um ritmo fixo, com a loja boa ou ruim.
import http from 'k6/http';
import { Counter } from 'k6/metrics';

const certas = new Counter('certas'), erros = new Counter('erros'), lentas = new Counter('lentas');
export const options = {
  discardResponseBodies: true,
  noConnectionReuse: true, // cada visita é um cliente novo, e pode cair em outra cópia
  scenarios: {
    visitas: { executor: 'constant-arrival-rate', rate: 60, timeUnit: '1s', duration: `${__ENV.SEGUNDOS || 180}s`, preAllocatedVUs: 60, maxVUs: 300 },
  },
};
export default function () {
  const r = http.get(`${__ENV.SITE}/api/info`, { timeout: '3s' });
  if (r.status !== 200) erros.add(1);
  else if (r.timings.duration > 300) lentas.add(1);
  else certas.add(1);
}
export function handleSummary({ metrics: m }) {
  const n = (q) => m[q]?.values.count ?? 0;
  const total = n('certas') + n('erros') + n('lentas');
  const parte = (q) => `${n(q)} (${((100 * n(q)) / total).toFixed(1)}%)`;
  return { stdout: `visitas ${total}   com erro ${parte('erros')}   lentas ${parte('lentas')}\n` };
}
```

```bash medir/visitas.sh
#!/usr/bin/env bash
# Uso: medir/visitas.sh <porta> <segundos>
set -euo pipefail
exec docker run --rm -i --name codex-floricultura-k6 --label codex=lab --memory 400m --network codex-floricultura \
  "${IMAGEM_K6:-grafana/k6:2.2.0}" run --quiet --log-output=none \
  -e SITE="http://codex-floricultura-control-plane:$1" -e SEGUNDOS="$2" - <"$(dirname "$0")/visitas.js"
```

Sessenta visitas por segundo, três minutos, e uma versão ruim entrando aos 20 segundos:

| | Deployment comum | Canário com fiscal |
| --- | --- | --- |
| Visitas com erro | 3.104 de 10.800 | 130 e 142 de 10.800 |
| Uma versão **boa** leva quanto para chegar a todos | 2 a 3 s | Uns 105 s |

A segunda linha é o preço. A troca segura é umas quarenta vezes mais lenta, **de propósito**: o tempo parado é o tempo de olhar. Os detalhes do defeito estão no [artigo do canário](/conceitos/floricultura-com-argo-cd-canario).

Quase nada desse tempo é trabalho de máquina. Duas pausas de degrau somam 90 segundos. Numa loja de verdade elas duram minutos, e a entrega boa demora ainda mais.

## O que não valeu a pena

- **A anotação de caminhos, na velocidade.** Ela economiza processador, mas quem espera a entrega ganha 0,2 segundo. Com três ambientes, é um hábito bom, e não uma urgência.
- **Degraus mais curtos.** O fiscal precisa de 20 segundos para ter o que medir e de duas medidas para reprovar. Um degrau de 15 segundos passaria à etapa seguinte **antes** de qualquer julgamento.
- **Mais cópias de cada peça do Argo CD.** Numa máquina só, não há onde pô-las. Quando isso compensa está em [desempenho e alta disponibilidade](/conceitos/desempenho-e-alta-disponibilidade-do-argo-cd).

> [!nao] Diminuir o intervalo em vez de tocar a campainha
>
> Baixar a consulta de 180 para 10 segundos parece resolver a demora. Com cem aplicações, vira uma enxurrada de perguntas ao servidor Git, quase todas respondidas com “nada mudou”. A campainha custa um pedido por push.

> [!atencao] O que este computador não prova
>
> Tudo rodou em um computador de 16 processadores lógicos, com um cluster de uma máquina limitado a 3 GB, Argo CD 3.6.7 e Argo Rollouts 1.11.0. O servidor Git estava a um passo de distância. Com o Git na internet, acrescente o tempo da viagem. Com centenas de aplicações, o gargalo muda de lugar, e nós não medimos isso.
