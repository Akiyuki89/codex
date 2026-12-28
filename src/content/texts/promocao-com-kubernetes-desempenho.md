> [!definicao]
>
> Medir um cluster é provocar o **mesmo dia ruim** duas vezes, mudando uma coisa só. Aqui o programa é igual nos dois lados. O que muda são os manifestos.

> [!analogia] O túnel de vento
>
> A fábrica não pergunta ao piloto se o carro novo “parece mais rápido”. Põe os dois no túnel, liga **o mesmo vento** e mede. Depois troca uma peça por vez, para saber **qual** delas ajudou.

```animacao
tunel-de-vento-kubernetes
```

## A multidão

```js medir/carga.js
// k6 run -e PICO=2000 -e SEGUNDOS=120 medir/carga.js
import http from 'k6/http';
import exec from 'k6/execution';
import { Counter, Trend } from 'k6/metrics';

const SITE = __ENV.SITE || 'http://127.0.0.1:31080';
const PICO = Number(__ENV.PICO || 2000), CALMO = Number(__ENV.CALMO || PICO / 10), SEGUNDOS = Number(__ENV.SEGUNDOS || 120);
const COMPRAS = Number(__ENV.COMPRAS || 0.03);
const certos = new Counter('certos'), falhas = new Counter('falhas'), tempo = new Trend('tempo', true);
const semCompra = new Counter('sem_compra'), quando = new Trend('quando');
http.setResponseCallback(http.expectedStatuses(200, 201));

const chegar = (stages, startTime, startRate) => ({
  executor: 'ramping-arrival-rate', timeUnit: '1s', preAllocatedVUs: 300, maxVUs: 1500, gracefulStop: '6s', stages, startTime, startRate,
});
export const options = {
  discardResponseBodies: true,
  summaryTrendStats: ['min', 'max', 'p(50)', 'p(95)', 'p(99)'],
  scenarios: {
    // Os clientes chegam no ritmo deles, com a loja lenta ou não.
    minuto1: chegar([{ duration: '5s', target: PICO }, { duration: '55s', target: PICO }], '0s', CALMO),
    ...(SEGUNDOS > 60 && { depois: chegar([{ duration: `${SEGUNDOS - 60}s`, target: PICO }], '60s', PICO) }),
  },
  thresholds: Object.fromEntries(['minuto1', 'depois'].flatMap((s) =>
    [[`tempo{scenario:${s}}`, []], [`falhas{scenario:${s}}`, []], [`certos{scenario:${s}}`, []]])),
};

const sorteio = (n) => Math.floor(Math.random() * n);
const uuid = () => 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => sorteio(16).toString(16));

export default function () {
  const dado = Math.random(), opcoes = { timeout: '5s', tags: { name: 'pedido' } };
  const primeiro = 1 + sorteio(48);
  let r;
  if (dado < COMPRAS) {
    const itens = [{ id: 1 + sorteio(5), quantidade: 1 }, { id: 20 + sorteio(40), quantidade: 1 }];
    r = http.put(`${SITE}/compras/${uuid()}`, JSON.stringify({ cliente: 'k6', itens }), opcoes);
  } else if (dado < 0.3) r = http.get(`${SITE}/brinquedos`, opcoes);
  else r = http.get(`${SITE}/sacola?` + Array.from({ length: 13 }, (_, i) => `item=${primeiro + i}x1`).join('&'), opcoes);
  tempo.add(r.timings.duration);
  if (r.status === 200 || r.status === 201) return certos.add(1);
  falhas.add(1);
  quando.add(exec.instance.currentTestRunDuration / 1000);
  if (dado < COMPRAS) semCompra.add(1);
}

export function handleSummary({ metrics: m }) {
  const linha = (nome) => {
    const t = m[`tempo{scenario:${nome}}`]?.values;
    if (!t) return '';
    const n = (q) => m[`${q}{scenario:${nome}}`]?.values.count ?? 0;
    return `${nome.padEnd(8)} certos ${String(n('certos')).padStart(7)}  falhas ${String(n('falhas')).padStart(6)}  p50 ${t['p(50)'].toFixed(0)} ms  p95 ${t['p(95)'].toFixed(0)} ms  p99 ${t['p(99)'].toFixed(0)} ms\n`;
  };
  const total = (q) => m[q]?.values.count ?? 0;
  const janela = total('falhas') ? `falhas entre os segundos ${m.quando.values.min.toFixed(0)} e ${m.quando.values.max.toFixed(0)}, ${total('sem_compra')} delas em compras\n` : '';
  return { stdout: `${linha('minuto1')}${linha('depois')}${janela}desistiram na calçada: ${total('dropped_iterations')}\n` };
}
```

O executor `ramping-arrival-rate` é a escolha importante. Muitos testes usam um número fixo de clientes, e cada um espera a resposta antes de pedir de novo. Se a loja engasga, **a carga diminui sozinha**, e o resultado sai bonito. Aqui os clientes continuam chegando, e a calçada enche.

De cada cem pedidos, setenta calculam uma sacola de 13 volumes, uns vinte e sete olham a vitrine e três compram.

```bash medir/k6.sh
#!/usr/bin/env bash
# O k6 roda na mesma rede das máquinas do cluster, para medir o cluster e não o caminho até ele.
set -euo pipefail
exec docker run --rm -i --name codex-piao-k6 --label codex=lab --memory 900m --network codex-piao \
  "${IMAGEM_K6:-grafana/k6:2.2.0}" run --quiet --log-output=none -e SITE=http://codex-piao-control-plane:31080 "$@" - \
  <"$(dirname "$0")/carga.js"
```

O medidor roda na rede do cluster. Da primeira vez medimos pelo endereço do computador, e parte do atraso era do caminho até lá.

```bash medir/pico.sh
#!/usr/bin/env bash
# Uso: medir/pico.sh [pedidos por segundo] [segundos]
set -euo pipefail
cd "$(dirname "$0")"
(
  antes=''; inicio=$SECONDS
  while sleep 1; do
    prontas=$(kubectl get deployment loja -n piao -o jsonpath='{.status.readyReplicas}' 2>/dev/null) || continue
    [[ $prontas == "$antes" ]] || printf '%3d s  %s cópias prontas\n' $((SECONDS - inicio)) "$prontas"
    antes=$prontas
  done
) & vigia=$!
trap 'kill $vigia 2>/dev/null' EXIT
./k6.sh -e PICO="${1:-1200}" -e SEGUNDOS="${2:-120}"
```

## Os dois jeitos

O comum é o que se aprende primeiro: imagem, porta, pedido igual ao limite, HPA em 80%.

```yaml piao/ambientes/ingenuo/kustomization.yaml
# Só para medir: o mesmo programa, com o manifesto que muito tutorial ensina.
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources: [../laboratorio]
patches:
  - target: { kind: Deployment, name: loja }
    patch: |
      - { op: remove, path: /spec/strategy }
      - { op: remove, path: /spec/template/spec/tolerations }
      - { op: remove, path: /spec/template/spec/topologySpreadConstraints }
      - { op: remove, path: /spec/template/spec/containers/0/startupProbe }
      - { op: remove, path: /spec/template/spec/containers/0/readinessProbe }
      - { op: remove, path: /spec/template/spec/containers/0/livenessProbe }
      - { op: remove, path: /spec/template/spec/containers/0/lifecycle }
      - { op: add, path: /spec/template/spec/containers/0/resources/limits/cpu, value: 400m }
  - target: { kind: ScaledObject, name: loja }
    patch: |
      - { op: replace, path: /spec/minReplicaCount, value: 2 }
      - { op: remove, path: /spec/advanced }
      - { op: replace, path: /spec/triggers/0/metadata/value, value: "80" }
  - target: { kind: ScaledObject, name: embalador }
    patch: |
      - { op: replace, path: /spec/minReplicaCount, value: 1 }
      - { op: replace, path: /spec/maxReplicaCount, value: 1 }
  - target: { kind: HTTPRoute, name: loja }
    patch: |
      - { op: remove, path: /spec/rules/0/timeouts }
      - { op: remove, path: /spec/rules/0/retry }
  - target: { kind: PodDisruptionBudget, name: loja }
    patch: |
      $patch: delete
      apiVersion: policy/v1
      kind: PodDisruptionBudget
      metadata: { name: loja }
```

```bash medir/jeito.sh
#!/usr/bin/env bash
# Uso: medir/jeito.sh ingenuo|laboratorio. Troca os manifestos e espera tudo ficar de pé.
set -euo pipefail
cd "$(dirname "$0")/.."
jeito=${1:?ingenuo ou laboratorio?}
aplicar() { kubectl apply --server-side --force-conflicts --field-manager=publicar "$@" >/dev/null; }
kubectl kustomize "piao/ambientes/$jeito" | aplicar -l 'app.kubernetes.io/component!=migracao' -f -
aplicar -f cluster/plataforma/entrada.yaml
if [[ $jeito == ingenuo ]]; then
  kubectl delete pdb loja -n piao --ignore-not-found >/dev/null
  # A porta com os tempos de fábrica: 30 s até desistir de uma conexão, e nenhum prazo para a resposta
  kubectl get deployment traefik -n entrada -o json |
    jq '.spec.template.spec.containers[0].args |= map(select(test("forwardingtimeouts") | not))' |
    kubectl replace -f - >/dev/null
fi
kubectl rollout status deployment/traefik -n entrada --timeout=60s >/dev/null
kubectl rollout status deployment/loja -n piao --timeout=90s >/dev/null
# Volta ao mínimo de cópias e apaga a memória do escalador, para toda medição partir do mesmo lugar
minimo=$(kubectl get scaledobject loja -n piao -o jsonpath='{.spec.minReplicaCount}')
kubectl annotate scaledobject loja -n piao "autoscaling.keda.sh/paused-replicas=$minimo" --overwrite >/dev/null
until [[ $(kubectl get pods -n piao -l app=loja --no-headers | wc -l) == "$minimo" ]]; do sleep 1; done
sleep 60 # ligar gasta processador, e o escalador confundiria isso com clientes
kubectl annotate scaledobject loja -n piao autoscaling.keda.sh/paused-replicas- >/dev/null
until [[ $(kubectl get hpa keda-hpa-loja -n piao -o jsonpath='{.status.currentMetrics[0].resource.current.averageUtilization}' 2>/dev/null) =~ ^[0-9]+$ ]]; do sleep 1; done
echo "pronto: $jeito, $minimo cópias"
```

As últimas linhas são o cuidado que mais mudou os números. Ligar uma cópia gasta processador. Se a medição começa logo depois, o escalador já está subindo por **outro** motivo, e o jeito comum parece melhor do que é.

```bash
medir/jeito.sh ingenuo && medir/pico.sh
medir/jeito.sh laboratorio && medir/pico.sh
```

A rodada do meio de cada jeito, entre três:

```text
pronto: ingenuo, 2 cópias
  2 s  2 cópias prontas
 47 s  3 cópias prontas
 61 s  4 cópias prontas
 92 s  5 cópias prontas
121 s  7 cópias prontas
minuto1  certos   33816  falhas  34701  p50 74 ms  p95 308 ms  p99 5001 ms
depois   certos   47295  falhas  24452  p50 83 ms  p95 182 ms  p99 4999 ms
desistiram na calçada: 1025

pronto: laboratorio, 3 cópias
  1 s  3 cópias prontas
 33 s  7 cópias prontas
 34 s  9 cópias prontas
 67 s  10 cópias prontas
minuto1  certos   63715  falhas   5585  p50 21 ms  p95 93 ms  p99 275 ms
depois   certos   71921  falhas     75  p50 6 ms  p95 43 ms  p99 105 ms
desistiram na calçada: 0
```

As três rodadas, porque uma só engana:

| | Comum | Projeto |
| --- | --- | --- |
| Erros no primeiro minuto | 60%, 50%, 51% | 8%, 1%, 14% |
| Erros no segundo minuto | 42%, 37%, 34% | 0,1%, 0%, 0,8% |
| p99 no primeiro minuto | 5 s nas três | 0,28 s, 0,14 s, 1,4 s |
| Primeiro reforço | 76 s, 46 s, 47 s | 33 s, 32 s, 49 s |
| Dez cópias prontas | Não chegou em 2 minutos | 67 s, 49 s, 65 s |

O **p99** é a espera do pior cliente em cada cem. No jeito comum ele bate em 5 segundos porque esse é o prazo do medidor: o cliente foi embora sem resposta.

A terceira rodada do projeto foi a pior. Aos 19 segundos uma das três cópias saiu da fila por instantes, provavelmente ocupada demais para responder à checagem. As outras duas levaram a pancada. É por isso que três cópias no começo **ainda são poucas** para um salto de dez vezes.

## De onde veio cada ganho

Os dois jeitos diferem em uma dúzia de linhas. Para achar **qual** delas pesa, trocamos uma só: o limite de processador. Num lado apagamos a última linha do remendo da loja; no outro, a acrescentamos.

| Uma rodada de cada | Erros no 1º minuto | p99 no 1º minuto | Dez cópias prontas |
| --- | --- | --- | --- |
| Comum | 50% a 60% | 5 s | Não chegou |
| Comum, **sem** o limite de processador | 8% | 66 ms | 61 s |
| Projeto | 1% a 14% | 0,14 a 1,4 s | 49 a 67 s |
| Projeto, **com** o limite de processador | 58% | 6,3 s | Não chegou |

Uma linha explica quase toda a diferença do pico. Com o limite, o projeto ficou até pior que o comum. A cópia freada não respondia à checagem de saúde, saía da fila, e as que sobravam recebiam mais gente. O número de cópias prontas ficou subindo e descendo entre zero e três.

Então as outras linhas são enfeite? Não. Elas não aparecem **neste** gráfico, porque ninguém publicou nem desligou nada durante o pico. Aparecem na próxima tabela.

## A equipe chamada antes

```bash medir/hora-marcada.sh
#!/usr/bin/env bash
# Marca a promoção para daqui a um minuto e espera a equipe chegar. Depois, rode medir/pico.sh.
set -euo pipefail
gatilho=$(jq -nc --arg ini "$(TZ=America/Sao_Paulo date -d '+1 minute' '+%-M %-H * * *')" --arg fim "$(TZ=America/Sao_Paulo date -d '+2 hours' '+%-M %-H * * *')" \
  '[{op: "add", path: "/spec/triggers/-", value: {type: "cron", metadata: {timezone: "America/Sao_Paulo", start: $ini, end: $fim, desiredReplicas: "8"}}}]')
kubectl patch scaledobject loja -n piao --type json -p "$gatilho"
until [[ $(kubectl get deployment loja -n piao -o jsonpath='{.status.readyReplicas}') == 8 ]]; do sleep 1; done
echo "8 cópias esperando a abertura"
```

Rodamos duas vezes, com oito cópias prontas antes do salto:

```text
minuto1  certos   69276  falhas     20  p50 4 ms  p95 11 ms  p99 53 ms
depois   certos   71998  falhas      0  p50 4 ms  p95 13 ms  p99 26 ms
```

A segunda deu 19 falhas e p99 de 52 ms. É o maior ganho do projeto, e não veio de nenhum ajuste fino. Veio de **saber a hora**.

## Durante as mudanças

```bash medir/durante.sh
#!/usr/bin/env bash
# Uso: [SEGUNDOS=60] medir/durante.sh <comando>. 300 pedidos por segundo sem parar; aos 15 s, roda o comando.
set -euo pipefail
cd "$(dirname "$0")/.."
medir/k6.sh -e PICO=300 -e CALMO=300 -e COMPRAS=0.1 -e SEGUNDOS="${SEGUNDOS:-60}" & carga=$!
sleep 15; inicio=$SECONDS
"$@" >/dev/null 2>&1 && saida=0 || saida=$?
echo "o comando levou $((SECONDS - inicio)) s, saída $saida"
wait $carga
```

```bash medir/cair-maquina.sh
#!/usr/bin/env bash
# Desliga da tomada uma máquina que tenha a loja, mas não o banco.
set -euo pipefail
maquinas() { kubectl get pods -n piao -l "app=$1" -o jsonpath='{range .items[*]}{.spec.nodeName}{"\n"}{end}' | sort -u; }
vitima=$(maquinas loja | grep -vxF "$(maquinas banco)" | head -1)
docker kill "${vitima:?nenhuma máquina serve}"
```

Com 300 pedidos por segundo, em 60 segundos (150 na queda):

| O que fizemos | Comum: pedidos perdidos | Projeto: pedidos perdidos |
| --- | --- | --- |
| Trocar a versão | 1.156 e 246 | 12, 0, 0 e 0 |
| Esvaziar uma máquina | 109 | 0 |
| Desligar uma máquina da tomada | 14.532 | 563 e 717, com as cópias espalhadas |
| Reiniciar o banco | Não medimos | 114, todos compras |

Rodamos a troca duas vezes no comum e quatro no projeto. Em uma das quatro, doze compras falharam no mesmo segundo. Tentamos provocar de novo, com os registros abertos, e **não conseguimos**. Fica anotado como uma falha que vimos e não explicamos.

## O preço

| | Comum | Projeto |
| --- | --- | --- |
| Cópias no dia calmo | 2 | 3 |
| Processador reservado no dia calmo | 0,8 | 1,2 |
| Embaladores sem fila | 1 | 0 |

A calma do projeto custa **mais** no dia parado: meio processador reservado a mais, numa conta que chega todo mês. Para uma loja que vende, é barato. Para um painel interno que cinco pessoas abrem, não vale.

> [!nao] Medir com a loja já quente e grande
>
> Se as dez cópias já estão de pé, os dois jeitos parecem iguais. O dia de promoção não é o minuto vinte. São os **primeiros sessenta segundos**, saindo do tamanho de um dia comum.

> [!atencao] Leia a proporção, e não o número
>
> Medimos em um computador de 16 processadores lógicos, com outros programas abertos, Kubernetes 1.37.0, Node.js 24 e k6 2.2.0. As máquinas de mentira tinham 2 processadores cada. Seus números serão outros. O desenho das curvas deve se repetir.
