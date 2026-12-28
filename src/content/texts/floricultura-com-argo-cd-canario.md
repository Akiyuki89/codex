> [!definicao]
>
> O **canário** é a versão nova atendendo pouca gente. O **fiscal** é uma análise automática que olha os números desses clientes. Juntos, eles trocam “alguém percebeu” por “a segunda medida ruim”.

> [!analogia] A bandeja de prova
>
> A padaria criou um pão novo. Em vez de trocar a fornada inteira, põe **uma bandeja** no balcão e olha a cara de quem prova. Uma careta pode ser azar. **Duas**, e a bandeja volta para a cozinha. Quem comprou o pão de sempre nem soube.

```animacao
bandeja-de-prova-argocd
```

## Quem conta os clientes

```yaml entregas/ferramentas/prometheus/coleta.yaml
global: { scrape_interval: 5s }
scrape_configs:
  - job_name: lojas
    kubernetes_sd_configs: [{ role: pod }]
    relabel_configs:
      - { source_labels: [__meta_kubernetes_pod_label_app], regex: vitrine, action: keep }
      - { source_labels: [__meta_kubernetes_pod_container_port_name], regex: http, action: keep }
      - { source_labels: [__meta_kubernetes_namespace], target_label: ambiente }
      # A etiqueta que separa a versão nova da antiga
      - { source_labels: [__meta_kubernetes_pod_label_rollouts_pod_template_hash], target_label: versao }
```

O Argo Rollouts cola em cada Pod uma etiqueta com o código da versão. A última regra copia essa etiqueta para dentro da medida, com o nome `versao`. Sem ela, os acertos das quatro cópias antigas **esconderiam** os erros da nova.

```yaml entregas/ferramentas/prometheus/kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: medidores
resources: [prometheus.yaml]
configMapGenerator:
  - { name: prometheus, files: [prometheus.yml=coleta.yaml] }
```

```yaml entregas/ferramentas/prometheus/prometheus.yaml
apiVersion: v1
kind: ServiceAccount
metadata: { name: prometheus }
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata: { name: prometheus-ve-pods }
rules: [{ apiGroups: [""], resources: [pods], verbs: [get, list, watch] }]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata: { name: prometheus-ve-pods }
roleRef: { apiGroup: rbac.authorization.k8s.io, kind: ClusterRole, name: prometheus-ve-pods }
subjects: [{ kind: ServiceAccount, name: prometheus, namespace: medidores }]
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: prometheus }
spec:
  selector: { matchLabels: { app: prometheus } }
  template:
    metadata: { labels: { app: prometheus } }
    spec:
      serviceAccountName: prometheus
      containers:
        - name: prometheus
          image: prom/prometheus:v3.17.0
          args: [--config.file=/etc/prometheus/prometheus.yml, --storage.tsdb.retention.time=6h]
          ports: [{ name: web, containerPort: 9090 }]
          readinessProbe: { httpGet: { path: /-/ready, port: web } }
          resources: { requests: { cpu: 50m, memory: 128Mi }, limits: { memory: 256Mi } }
          volumeMounts: [{ name: config, mountPath: /etc/prometheus }]
      volumes: [{ name: config, configMap: { name: prometheus } }]
---
apiVersion: v1
kind: Service
metadata: { name: prometheus }
spec: { selector: { app: prometheus }, ports: [{ port: 9090, targetPort: web }] }
```

## O fiscal

```yaml entregas/loja/ambientes/producao/fiscal.yaml
apiVersion: argoproj.io/v1alpha1
kind: AnalysisTemplate
metadata: { name: fiscal }
spec:
  args: [{ name: versao }]
  metrics:
    - name: acerto
      initialDelay: 20s
      interval: 10s
      failureLimit: 1 # perdoa uma medida ruim. A segunda reprova
      # Sem visitas não há número. Nem aprova nem reprova: a troca para, e um humano decide
      successCondition: len(result) > 0 && result[0] >= 0.99
      failureCondition: len(result) > 0 && result[0] < 0.99
      provider:
        prometheus:
          address: http://prometheus.medidores.svc:9090
          query: | # as checagens do próprio cluster não são clientes: ficam fora da conta
            sum(rate(http_request_duration_seconds_count{ambiente="floricultura-producao",versao="{{args.versao}}",
              path!~"healthz|readyz|metrics",status!~"5.."}[20s]))
            / sum(rate(http_request_duration_seconds_count{ambiente="floricultura-producao",versao="{{args.versao}}",
              path!~"healthz|readyz|metrics"}[20s]))
    - name: pressa
      initialDelay: 20s
      interval: 10s
      failureLimit: 1
      successCondition: len(result) > 0 && result[0] <= 0.3
      failureCondition: len(result) > 0 && result[0] > 0.3
      provider:
        prometheus:
          address: http://prometheus.medidores.svc:9090
          query: |
            histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket{
              ambiente="floricultura-producao",versao="{{args.versao}}",path!~"healthz|readyz|metrics"}[20s])))
```

| Campo | Em português |
| --- | --- |
| `initialDelay` | Espere a versão nova receber alguém antes de julgar |
| `interval` | Meça de dez em dez segundos |
| `failureLimit: 1` | Perdoe uma medida ruim. Na segunda, reprove |
| `successCondition` | De cada cem visitas, noventa e nove certas |

São **duas** perguntas, porque existem dois jeitos de ser ruim. Uma versão que responde tudo certo em três segundos também espanta cliente. A primeira pergunta não veria isso.

Dois cuidados nesse arquivo custaram um erro nosso cada um:

- **As checagens do cluster não são clientes.** O Kubernetes bate em `/readyz` a cada dois segundos, e a resposta é sempre boa. Na primeira versão do fiscal elas entravam na conta. Uma versão **sem nenhum cliente** aparecia com 100% de acerto.
- **Sem visitas não há número.** Na primeira promoção não havia ninguém na loja. A conta voltou vazia, o Argo Rollouts leu isso como erro cinco vezes e reprovou uma versão boa. O `len(result) > 0` resolve. Com as duas condições falsas, a medida fica **inconclusiva**: a troca para onde está e espera um humano. Quando chegaram visitas, `kubectl argo rollouts promote vitrine -n floricultura-producao` fez o fiscal medir de novo, e ela terminou.

## O que acontece quando dá errado

**Uma versão ruim chega à produção**

```fluxo
O ponteiro da ficha muda para o commit novo
Uma cópia em cinco troca, e começa a errar
O fiscal mede duas vezes e reprova
O Argo Rollouts devolve tudo para a versão antiga
O Argo CD vê a loja “Degraded” e carimba o commit de vermelho
O roteiro de volta aponta a ficha para o último commit bom
```

O quarto passo não espera o sexto. **Os clientes já estão a salvo** quando alguém vai mexer no Git. A volta no Git serve para a verdade escrita e a verdade do cluster ficarem iguais outra vez.

## Provocar o erro

O defeito escolhido é maldoso: uma opção ligada **só na pasta de produção**. Teste e homologação passam verdes, porque nunca a viram.

```bash medir/estrago.sh
#!/usr/bin/env bash
# Uso: medir/estrago.sh comum|canario <opção defeituosa>. Três minutos de visitas, e uma versão ruim no meio.
set -euo pipefail
cd "$(dirname "$0")/.."
jeito=${1:?comum ou canario?} defeito=${2:---random-error=true}
if [[ $jeito == comum ]]; then
  kubectl apply -f medir/comum.yaml >/dev/null
  kubectl rollout status deployment/vitrine -n comum >/dev/null
  medir/visitas.sh 31190 180 & visitas=$!
  sleep 20
  jq -nc --arg d "$defeito" '[{op: "add", path: "/spec/template/spec/containers/0/args/-", value: $d}]' |
    xargs -0 kubectl patch deployment vitrine -n comum --type json -p >/dev/null
  wait $visitas; kubectl delete namespace comum >/dev/null; exit
fi

cd laboratorio/trabalho; . ./carimbo.sh
espera() { until [[ $(carimbo "$1" "$2") == "$3" ]]; do sleep 1; done; }
git pull -q --ff-only origin main
# Uma opção que só existe em produção: nenhum ambiente anterior a testou
sed -i "/path: \/spec\/replicas, value: 5/a\\      - { op: add, path: /spec/template/spec/containers/0/args/-, value: $defeito }" loja/ambientes/producao/kustomization.yaml
git commit -qam "Liga $defeito em produção"; git push -q origin HEAD:main; ruim=$(git rev-parse HEAD)
espera "$ruim" teste success; ./promover.sh homologacao; espera "$ruim" homologacao success
cd ../..; medir/visitas.sh 31180 180 & visitas=$!; cd laboratorio/trabalho
sleep 20; inicio=$SECONDS; SIM=1 ./promover.sh producao
espera "$ruim" producao failure; echo "recusada pelo fiscal $((SECONDS - inicio)) s depois do push"
./voltar.sh producao
wait $visitas
git revert --no-edit "$ruim" >/dev/null; git push -q origin HEAD:main
```

```yaml medir/comum.yaml
# A mesma vitrine num Deployment comum, só para comparar
apiVersion: v1
kind: Namespace
metadata: { name: comum }
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: vitrine, namespace: comum }
spec:
  replicas: 5
  selector: { matchLabels: { app: vitrine } }
  template:
    metadata: { labels: { app: vitrine } }
    spec:
      containers:
        - name: vitrine
          image: ghcr.io/stefanprodan/podinfo@sha256:c65807f0db417acb213e4e982c1be730f93a58f34a06ff5115c81b0fc0fa8ddf
          args: [./podinfo, --port=9898, --level=warn]
          ports: [{ name: http, containerPort: 9898 }]
          readinessProbe: { httpGet: { path: /readyz, port: http }, periodSeconds: 2 }
          lifecycle: { preStop: { sleep: { seconds: 5 } } }
          resources: { requests: { cpu: 20m, memory: 32Mi }, limits: { memory: 64Mi } }
---
apiVersion: v1
kind: Service
metadata: { name: rua, namespace: comum }
spec: { type: NodePort, selector: { app: vitrine }, ports: [{ port: 80, targetPort: http, nodePort: 31190 }] }
```

```text
$ medir/estrago.sh canario --random-error=true
homologacao: 80eb70ee → 0a8dc043
producao: 80eb70ee → 0a8dc043
recusada pelo fiscal 42 s depois do push
producao: 0a8dc043 → 80eb70ee
visitas 10800   com erro 130 (1.2%)   lentas 0 (0.0%)
```

O registro da análise mostra o que houve dentro desses 42 segundos:

| Segundos com a versão ruim no ar | O que aconteceu |
| --- | --- |
| 20 | Primeira medida: 92,8% de acerto. Perdoada |
| 30 | Segunda medida: 91,4%. Reprovada, e a cópia ruim começa a sair |

O defeito faz uma visita em cada três falhar, mas o sorteio inclui erros 400, 409 e 500. O fiscal só culpa a loja pelos da família **500**, e por isso leu 92%. Mesmo assim, foi o bastante.

Os outros segundos foram o caminho do `push` até a cópia ligar, e do fiscal até o carimbo vermelho no commit. Os clientes **não esperaram pelo carimbo**: a troca se desfaz primeiro, e a notícia corre depois.

Os dois defeitos, no Deployment comum e no canário, com três minutos de visitas:

| Defeito | Deployment comum | Canário com fiscal |
| --- | --- | --- |
| Uma resposta em cada três falha | 28,7% com erro | 1,2% e 1,3% com erro |
| Demora sorteada, de 0 a 5 s | 34,6% com erro e 36% lentas | 1,2% e 1,3% com erro, 1,3% lentas nas duas |

O comum foi medido uma vez, e o canário, duas. No comum ninguém voltou a versão durante a medição. É o retrato de três minutos sem ninguém olhando, e não de um time desatento por uma hora.

No segundo defeito, a pergunta dos **acertos** passaria: o programa responde certo, só que tarde. Quem reprovou foi a pergunta da **pressa**.

> [!nao] Um fiscal que mede a loja inteira
>
> É comum escrever a pergunta sem o filtro da versão. Com uma cópia em cinco falhando sempre, o total mostra 80% de acerto e o fiscal até reprova. Mas se ela falhar em 4% das visitas, a média da loja dá 99,2%, e a versão ruim **é aprovada**.

> [!atencao] Aqui a conta é por cópias, e não por visitas
>
> Sem um roteador de verdade na frente, “20%” significa **uma cópia em cinco**. Para mandar 1% dos clientes, seriam precisas cem cópias, ou um Gateway que divida o tráfego. O Argo Rollouts sabe conversar com eles, e nós não montamos essa parte.
