> [!definicao]
>
> Um **ambiente** é a mesma loja com exigências diferentes. A **base** é o que todos têm em comum. Cada ambiente é uma pasta pequena, com os **remendos** dele.

> [!analogia] A peça de teatro
>
> O texto da peça é um só. No ensaio, dois atores leem sentados. No ensaio geral, há figurino e luz. Na **estreia**, há plateia, bombeiro na coxia e um diretor com o dedo no botão da cortina. O texto não mudou. Mudou o **rigor**.

```animacao
ensaio-e-estreia-argocd
```

## A base

```yaml entregas/loja/base/kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources: [rollout.yaml, services.yaml]
images:
  - name: vitrine
    newName: ghcr.io/stefanprodan/podinfo
    digest: sha256:c65807f0db417acb213e4e982c1be730f93a58f34a06ff5115c81b0fc0fa8ddf # 7.0.0
```

```yaml entregas/loja/base/rollout.yaml
apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata: { name: vitrine }
spec:
  replicas: 1
  revisionHistoryLimit: 3
  progressDeadlineSeconds: 120
  progressDeadlineAbort: true
  selector: { matchLabels: { app: vitrine } }
  template:
    metadata: { labels: { app: vitrine } }
    spec:
      automountServiceAccountToken: false
      securityContext: { runAsNonRoot: true, runAsUser: 1000, seccompProfile: { type: RuntimeDefault } }
      containers:
        - name: vitrine
          image: vitrine
          args: [./podinfo, --port=9898, --level=warn]
          ports: [{ name: http, containerPort: 9898 }]
          readinessProbe: { httpGet: { path: /readyz, port: http }, periodSeconds: 2, failureThreshold: 3 }
          lifecycle: { preStop: { sleep: { seconds: 5 } } }
          resources: { requests: { cpu: 20m, memory: 32Mi }, limits: { memory: 64Mi } }
          securityContext: { allowPrivilegeEscalation: false, readOnlyRootFilesystem: true, capabilities: { drop: [ALL] } }
  strategy:
    canary:
      maxSurge: 1
      maxUnavailable: 0
      stableService: vitrine
      canaryService: vitrine-nova
```

```yaml entregas/loja/base/services.yaml
apiVersion: v1
kind: Service
metadata: { name: vitrine }
spec: { selector: { app: vitrine }, ports: [{ port: 80, targetPort: http }] }
---
# Só a versão nova, para quem vai conferir. O Argo Rollouts cuida dos seletores
apiVersion: v1
kind: Service
metadata: { name: vitrine-nova }
spec: { selector: { app: vitrine }, ports: [{ port: 80, targetPort: http }] }
```

Um `Rollout` é um Deployment com mais paciência: aceita degraus e pausas. Dois campos cuidam da versão que nem liga: passados 120 segundos sem ficar pronta, `progressDeadlineAbort` desiste e volta.

A imagem é escrita pelo **digest**. Uma etiqueta como `7.0.0` é um bilhete colado na caixa, e alguém pode colar o bilhete em outra. O digest é calculado **do conteúdo**. Se um byte mudar, ele muda.

## Teste

```yaml entregas/loja/ambientes/teste/kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources: [../../base]
# Uma cópia, sem degraus: em teste, o que importa é a pressa
```

## Homologação

```yaml entregas/loja/ambientes/homologacao/kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources: [../../base, prova.yaml]
patches:
  - target: { kind: Rollout, name: vitrine }
    patch: |
      - { op: replace, path: /spec/replicas, value: 2 }
      - op: add
        path: /spec/strategy/canary/steps
        value:
          - setWeight: 50
          - analysis: { templates: [{ templateName: prova-de-mesa }] }
```

```yaml entregas/loja/ambientes/homologacao/prova.yaml
# Aqui não há clientes. Quem prova é uma tarefa, que bate vinte vezes na versão nova.
apiVersion: argoproj.io/v1alpha1
kind: AnalysisTemplate
metadata: { name: prova-de-mesa }
spec:
  metrics:
    - name: vinte-visitas
      provider:
        job:
          spec:
            backoffLimit: 0
            template:
              spec:
                restartPolicy: Never
                automountServiceAccountToken: false
                securityContext: { runAsNonRoot: true, runAsUser: 1000, seccompProfile: { type: RuntimeDefault } }
                containers:
                  - name: prova
                    image: ghcr.io/stefanprodan/podinfo:7.1.0
                    command: [sh, -ec]
                    args: ['for i in $(seq 20); do curl -fsS -m 1 -o /dev/null http://vitrine-nova/api/info; done']
                    resources: { requests: { cpu: 10m, memory: 16Mi }, limits: { memory: 32Mi } }
```

**A prova de mesa**

```fluxo
Metade das cópias recebe a versão nova
Uma tarefa visita só a versão nova, vinte vezes
Todas responderam? A troca termina sozinha
Uma falhou? A versão antiga volta, e o commit fica marcado
```

O endereço `vitrine-nova` é o truque. O Argo Rollouts faz esse Service apontar **só** para as cópias novas. Bater na `vitrine` comum misturaria as duas versões, e a prova poderia passar pela antiga.

## Produção

```yaml entregas/loja/ambientes/producao/kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources: [../../base, fiscal.yaml, rua.yaml]
patches:
  - target: { kind: Rollout, name: vitrine }
    patch: |
      - { op: replace, path: /spec/replicas, value: 5 }
      - op: add
        path: /spec/strategy/canary/analysis # o fiscal trabalha durante todos os degraus
        value:
          startingStep: 1
          templates: [{ templateName: fiscal }]
          args: [{ name: versao, valueFrom: { podTemplateHashValue: Latest } }]
      - op: add
        path: /spec/strategy/canary/steps # segundos, por ser um laboratório. Numa loja de verdade, minutos
        value:
          - setWeight: 20
          - pause: { duration: 60s }
          - setWeight: 60
          - pause: { duration: 30s }
```

```yaml entregas/loja/ambientes/producao/rua.yaml
# A porta por onde os clientes do laboratório entram. Numa nuvem, seria uma rota do Gateway
apiVersion: v1
kind: Service
metadata: { name: rua }
spec: { type: NodePort, selector: { app: vitrine }, ports: [{ port: 80, targetPort: http, nodePort: 31180 }] }
```

Cinco cópias, quatro degraus e um fiscal acordado o tempo todo. O fiscal tem o [próprio artigo](/conceitos/floricultura-com-argo-cd-canario).

## Conferir antes de enviar

```bash entregas/conferir.sh
#!/usr/bin/env bash
# Roda antes de cada push: o que quebraria no cluster quebra aqui.
set -euo pipefail
cd "$(dirname "$0")"
esquemas=(-schema-location default -schema-location 'https://raw.githubusercontent.com/datreeio/CRDs-catalog/main/{{.Group}}/{{.ResourceKind}}_{{.ResourceAPIVersion}}.json')
for pasta in loja/ambientes/*/; do
  pronto=$(kubectl kustomize "$pasta")
  kubeconform -strict "${esquemas[@]}" - <<<"$pronto"
  # Etiqueta muda de dono, digest não. No programa que atende clientes, só digest
  soltas=$(grep -E '^ +(- )?image: ' <<<"$pronto" | grep -v '@sha256:[0-9a-f]\{64\}$' || true)
  [[ $pasta == *homologacao/ ]] && soltas=$(grep -v 'podinfo:7.1.0$' <<<"$soltas" || true) # a ferramenta da prova
  [[ -z $soltas ]] || { echo "imagem sem digest em $pasta: $soltas" >&2; exit 1; }
done
for ficha in ambientes/{homologacao,producao}.yaml; do
  grep -qE '^revisao: "[0-9a-f]{40}"$' "$ficha" || { echo "$ficha não aponta para um commit" >&2; exit 1; }
done
echo "tudo certo para enviar"
```

Ele monta cada ambiente como o Argo CD montaria e compara com o formato oficial de cada tipo. Um nome de campo errado aparece em dois segundos, no seu terminal. Na [esteira](/dominios/ci-cd), a mesma linha protege o `main`.

> [!nao] Copiar a base para dentro de cada ambiente
>
> Três cópias começam iguais e nunca mais ficam. O conserto feito em produção na madrugada não volta para o teste, e a próxima versão reabre o buraco.

> [!atencao] Homologação é um ensaio, e não uma garantia
>
> Ela tem duas cópias, nenhum cliente e uma prova curta. Pega o erro grosseiro. O que só aparece com gente de verdade, com volume ou com um ajuste **exclusivo de produção**, passa por ela sorrindo. É para esse caso que existe o canário.
