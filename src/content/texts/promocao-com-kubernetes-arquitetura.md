> [!definicao]
>
> Num cluster, a **arquitetura limpa** aparece em duas perguntas: quem precisa mudar quando **isto** muda, e quem pode falar com quem. Cada camada conhece só a de baixo, por um contrato pequeno.

> [!analogia] O navio de compartimentos
>
> Um casco inteiriço afunda com um furo. O navio bem feito é dividido por **paredes**, com portas que ficam fechadas. A água entra num compartimento e para ali. Os outros continuam secos, e a viagem segue.

```animacao
navio-de-compartimentos-kubernetes
```

## Três camadas, três ritmos

| Camada | O que tem | Quem mexe | Quando |
| --- | --- | --- | --- |
| Plataforma | Porteiro, medidores, prioridades | Quem cuida do cluster | Algumas vezes por ano |
| Base da loja | Programas, escala, muros, rota | O time da loja | Toda semana |
| Ambiente | Versão, senhas, tamanho | O roteiro de publicação | Todo dia |

E o programa fica fora das três. Ele lê o endereço do banco de uma variável, responde em HTTP e escreve registros na saída. Rodaria igual com `docker run`.

## A plataforma

```bash cluster/plataforma/instalar.sh
#!/usr/bin/env bash
# O que serve a qualquer loja do cluster. Roda uma vez; rodar de novo não estraga.
set -euo pipefail
cd "$(dirname "$0")"
aplicar() { kubectl apply --server-side --force-conflicts "$@" | tail -1; }
aplicar -f https://github.com/kubernetes-sigs/gateway-api/releases/download/v1.7.1/standard-install.yaml
kubectl wait --for=condition=Established crd/gateways.gateway.networking.k8s.io >/dev/null
aplicar -k .
for d in keda/keda-operator keda/keda-metrics-apiserver kube-system/metrics-server entrada/traefik; do
  kubectl rollout status "deployment/${d#*/}" -n "${d%/*}" --timeout=180s
done
```

```yaml cluster/plataforma/kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - https://github.com/kubernetes-sigs/metrics-server/releases/download/v0.9.2/components.yaml
  - https://github.com/kedacore/keda/releases/download/v2.21.2/keda-2.21.2.yaml
  - entrada.yaml
  - prioridades.yaml
replicas: # o fiscal de ScaledObject do KEDA fica desligado para caber no laboratório
  - { name: keda-admission, count: 0 }
patches:
  - target: { kind: Deployment, name: "metrics-server|keda-.*" }
    patch: | # as três máquinas pequenas ficam só para a loja
      - op: add
        path: /spec/template/spec/nodeSelector
        value: { node-role.kubernetes.io/control-plane: "" }
      - op: add
        path: /spec/template/spec/tolerations
        value: [{ key: node-role.kubernetes.io/control-plane, effect: NoSchedule }]
  - target: { kind: Deployment, name: metrics-server }
    patch: |
      - op: add # mede a cada 10 s, e não a cada 15: a escala reage antes
        path: /spec/template/spec/containers/0/args/-
        value: --metric-resolution=10s
      - op: add # e, para isso, desiste de uma máquina muda em 5 s
        path: /spec/template/spec/containers/0/args/-
        value: --kubelet-request-timeout=5s
      - op: add # os certificados do kind não são assinados para isso; numa nuvem, apague este bloco
        path: /spec/template/spec/containers/0/args/-
        value: --kubelet-insecure-tls
```

O **contrato** que ela oferece à loja tem três itens: um `Gateway` chamado `rua`, duas prioridades e alguém que mede. A loja não sabe que o porteiro é o Traefik.

```yaml cluster/plataforma/entrada.yaml
apiVersion: v1
kind: Namespace
metadata: { name: entrada }
---
apiVersion: v1
kind: ServiceAccount
metadata: { name: traefik, namespace: entrada }
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata: { name: traefik }
rules:
  - { apiGroups: [""], resources: [namespaces, services, secrets, configmaps], verbs: [list, watch] }
  - { apiGroups: [discovery.k8s.io], resources: [endpointslices], verbs: [list, watch] }
  - { apiGroups: [certificates.k8s.io], resources: [clustertrustbundles], verbs: [list, watch] }
  - { apiGroups: [gateway.networking.k8s.io], resources: ["*"], verbs: [list, watch, update] }
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata: { name: traefik }
roleRef: { apiGroup: rbac.authorization.k8s.io, kind: ClusterRole, name: traefik }
subjects: [{ kind: ServiceAccount, name: traefik, namespace: entrada }]
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: traefik, namespace: entrada }
spec:
  selector: { matchLabels: { app: traefik } }
  template:
    metadata: { labels: { app: traefik } }
    spec:
      serviceAccountName: traefik
      nodeSelector: { node-role.kubernetes.io/control-plane: "" }
      tolerations: [{ key: node-role.kubernetes.io/control-plane, effect: NoSchedule }]
      securityContext: { runAsNonRoot: true, runAsUser: 65532, seccompProfile: { type: RuntimeDefault } }
      containers:
        - name: traefik
          image: traefik:v3.8.3
          args:
            - --entrypoints.web.address=:8000
            - --entrypoints.ping.address=:8080
            - --ping.entrypoint=ping
            - --providers.kubernetesgateway
            - --providers.providersthrottleduration=500ms
            - --serverstransport.forwardingtimeouts.dialtimeout=500ms
            - --serverstransport.forwardingtimeouts.responseheadertimeout=1500ms
          # sem este teto, a memória do Go expulsa o próprio programa do limite, e a porta trava
          env: [{ name: GOMEMLIMIT, value: 280MiB }]
          ports: [{ name: web, containerPort: 8000 }]
          readinessProbe: { httpGet: { path: /ping, port: 8080 }, periodSeconds: 2 }
          resources: { requests: { cpu: 500m, memory: 96Mi }, limits: { memory: 480Mi } }
          securityContext: { allowPrivilegeEscalation: false, readOnlyRootFilesystem: true, capabilities: { drop: [ALL] } }
---
apiVersion: v1
kind: Service
metadata: { name: traefik, namespace: entrada }
spec:
  type: NodePort
  externalTrafficPolicy: Local
  selector: { app: traefik }
  ports: [{ name: web, port: 80, targetPort: web, nodePort: 31080 }]
---
apiVersion: gateway.networking.k8s.io/v1
kind: GatewayClass
metadata: { name: traefik }
spec: { controllerName: traefik.io/gateway-controller }
---
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata: { name: rua, namespace: entrada }
spec:
  gatewayClassName: traefik
  listeners:
    - name: web
      port: 8000
      protocol: HTTP
      allowedRoutes:
        namespaces: { from: Selector, selector: { matchLabels: { usa-a-rua: "sim" } } }
```

Dois pontos merecem atenção:

- **`allowedRoutes`.** Só entra na rua o namespace com a etiqueta `usa-a-rua`. Um time não publica nada por acidente.
- **`GOMEMLIMIT`.** Sem ele, o porteiro travou no nosso teste. Sob muita carga, a memória de trabalho cresceu até o limite do contêiner e expulsou o **próprio programa** da memória. Ele passou a reler pedaços de si mesmo do disco, com três processadores ocupados e ninguém atendido. Dizer ao Go para parar antes do limite resolveu.

## A base e o ambiente

```yaml piao/base/kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: piao
resources: [namespace.yaml, loja.yaml, embalador.yaml, migrar.yaml, escala.yaml, muros.yaml, rota.yaml]
configMapGenerator:
  - name: sql
    files: [banco/001-loja.sql, banco/papeis.sql]
```

```yaml piao/base/namespace.yaml
apiVersion: v1
kind: Namespace
metadata:
  name: piao
  labels:
    usa-a-rua: "sim"
    pod-security.kubernetes.io/enforce: restricted
```

```yaml piao/ambientes/laboratorio/kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: piao
resources: [../../base, banco.yaml]
images:
  - { name: piao/loja, newTag: "1" }
secretGenerator:
  - { name: banco-dono, envs: [segredos/dono.env] }
  - { name: banco-loja, envs: [segredos/loja.env] }
  - { name: banco-embalador, envs: [segredos/embalador.env] }
  - { name: banco-medidor, envs: [segredos/medidor.env], options: { disableNameSuffixHash: true } }
patches:
  - target: { kind: ScaledObject, name: loja } # aqui o pico não tem hora marcada
    patch: |
      - op: remove
        path: /spec/triggers/1
```

A base tem o que é verdade em todo lugar. O ambiente acrescenta o banco de laboratório, as senhas e a versão. Em [produção](/conceitos/promocao-com-kubernetes-testes-e-entrega), o banco mora fora do cluster, e a loja nem nota: para ela continua sendo `banco`.

O `secretGenerator` cola um código no nome de cada segredo. Senha nova, nome novo, e as cópias são trocadas com calma. O segredo do KEDA fica sem código, porque o Kustomize não sabe corrigir o nome dentro do arquivo dele.

A etiqueta `enforce: restricted` recusa qualquer Pod que peça poderes: administrador, disco da máquina, rede da máquina.

## Os muros

```yaml piao/base/muros.yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: tudo-fechado }
spec:
  podSelector: {}
  policyTypes: [Ingress, Egress]
  egress: # menos a lista telefônica
    - to: [{ namespaceSelector: { matchLabels: { kubernetes.io/metadata.name: kube-system } }, podSelector: { matchLabels: { k8s-app: kube-dns } } }]
      ports: [{ port: 53, protocol: UDP }, { port: 53, protocol: TCP }]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: da-rua-para-a-loja }
spec:
  podSelector: { matchLabels: { app: loja } }
  ingress:
    - from: [{ namespaceSelector: { matchLabels: { kubernetes.io/metadata.name: entrada } } }]
      ports: [{ port: 3000 }]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: quem-usa-o-banco }
spec:
  podSelector: { matchLabels: { usa-banco: "sim" } }
  policyTypes: [Egress]
  egress:
    - to: [{ podSelector: { matchLabels: { app: banco } } }]
      ports: [{ port: 5432 }]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: quem-entra-no-banco }
spec:
  podSelector: { matchLabels: { app: banco } }
  ingress:
    - from:
        - podSelector: { matchLabels: { usa-banco: "sim" } }
        - namespaceSelector: { matchLabels: { kubernetes.io/metadata.name: keda } }
      ports: [{ port: 5432 }]
```

| De | Para | Pode? |
| --- | --- | --- |
| Porteiro | Loja | Sim |
| Porteiro | Banco | Não |
| Loja, embalador, migração | Banco | Sim |
| KEDA | Banco | Sim, com um usuário que só lê o tamanho da fila |
| Loja | Internet | Não |

A primeira regra fecha tudo e deixa só a consulta de nomes, o DNS. Sem ela, `banco` não viraria um endereço, e o erro pareceria ser do banco.

> [!nao] Um arquivo por ambiente, copiado e colado
>
> No começo são iguais. Em três meses, o conserto feito em produção nunca chegou ao laboratório, e ninguém sabe dizer qual é o certo. O que é comum fica na base, **uma vez**.

> [!atencao] O muro depende de quem constrói
>
> `NetworkPolicy` é um pedido. Quem o cumpre é o plugin de rede do cluster, e há plugins que o ignoram **sem avisar**. Por isso os [testes](/conceitos/promocao-com-kubernetes-testes-e-entrega) tentam atravessar cada muro.
