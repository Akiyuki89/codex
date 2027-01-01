> [!definicao]
>
> `AuthorizationPolicy` diz qual **serviço** fala com qual. Este artigo é sobre outra pergunta: qual **pessoa** pode criar essas regras. Quem responde é o **RBAC do Kubernetes**, e ele merece cuidado, porque uma regra do Istio alcança mais longe do que parece.

> [!analogia] As chaves do condomínio
>
> Cada morador manda no **seu** apartamento: pinta, muda a mesa, troca a lâmpada. O portão, a bomba-d'água e o quadro de luz são do **zelador**. Se todo mundo tiver a chave do quadro de luz, um dia alguém troca um fio e apaga o prédio, sem maldade nenhuma.

```animacao
chaves-do-condominio-istio
```

## O susto

O time de vendas queria simular lentidão para um teste. Criou isto, no namespace **dele**:

```yaml engano.yaml
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata:
  name: teste
  namespace: vendas
spec:
  hosts: [pedidos.default.svc.cluster.local]      # o serviço de OUTRO time
  http:
    - fault: { abort: { httpStatus: 418, percentage: { value: 100 } } }
      route: [{ destination: { host: pedidos.default.svc.cluster.local } }]
```

```bash
kubectl apply -f engano.yaml
kubectl exec -n default deploy/site -- curl -s -o /dev/null -w '%{http_code}\n' pedidos/get
```

```text no namespace default, que ninguém tocou
virtualservice.networking.istio.io/teste created
418
```

O `site` e o `pedidos` são do namespace `default`. Uma regra do namespace `vendas` quebrou os dois. O motivo é o campo `exportTo`: quando você não escreve, ele vale `*`, o mesh inteiro.

## Primeira tranca: o padrão

```yaml trecho
meshConfig:
  defaultVirtualServiceExportTo: ["."]        # vale só no próprio namespace
  defaultDestinationRuleExportTo: ["."]
```

Com isso, quem quiser alcançar outros namespaces precisa **escrever**. Em um mesh que já existe, confira antes quem depende do comportamento antigo.

## Segunda tranca: o RBAC

```yaml papeis.yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata: { name: mesh-time }
rules:
  - apiGroups: [networking.istio.io]
    resources: [virtualservices, destinationrules]
    verbs: [get, list, watch, create, update, patch, delete]
  - apiGroups: [gateway.networking.k8s.io]
    resources: [httproutes, grpcroutes]
    verbs: [get, list, watch, create, update, patch, delete]
  - apiGroups: [networking.istio.io, security.istio.io, telemetry.istio.io, gateway.networking.k8s.io]
    resources: ["*"]
    verbs: [get, list, watch]                  # ver, todos podem
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding                              # RoleBinding: só NESTE namespace
metadata: { name: mesh-time, namespace: vendas }
roleRef: { apiGroup: rbac.authorization.k8s.io, kind: ClusterRole, name: mesh-time }
subjects:
  - { apiGroup: rbac.authorization.k8s.io, kind: Group, name: time-vendas }
```

O Kubernetes responde "e se fosse a Ana?":

```bash
pode() { printf '%-55s' "$*"; kubectl auth can-i "$@" --as=ana --as-group=time-vendas; }
pode create virtualservices.networking.istio.io -n vendas
pode create virtualservices.networking.istio.io -n default
pode create envoyfilters.networking.istio.io -n vendas
pode create peerauthentications.security.istio.io -n vendas
pode get authorizationpolicies.security.istio.io -n vendas
```

```text saída
create virtualservices.networking.istio.io -n vendas   yes
create virtualservices.networking.istio.io -n default  no
create envoyfilters.networking.istio.io -n vendas      no
create peerauthentications.security.istio.io -n vendas no
get authorizationpolicies.security.istio.io -n vendas  yes
```

## Quem cuida de quê

| Recurso | Quem | Por quê |
| --- | --- | --- |
| `VirtualService`, `DestinationRule`, `HTTPRoute` | O time, no seu namespace | Muda toda semana |
| `AuthorizationPolicy` | O time dono do serviço, com revisão de segurança | Ele sabe quem deve entrar |
| `Gateway`, `ServiceEntry` | Plataforma | Abre portas para fora |
| `PeerAuthentication`, `Telemetry` | Plataforma | Vale para muitos |
| `EnvoyFilter`, `WasmPlugin` | Plataforma, e poucos | Pode derrubar qualquer proxy |
| Qualquer coisa em `istio-system` | Plataforma | Vale para o mesh inteiro |

## Terceira tranca: olhar o conteúdo

O RBAC vê o **tipo** e o **namespace**, e nunca o que está escrito dentro. A Ana pode criar um VirtualService em `vendas`; o RBAC não sabe que o `hosts` é de outro. Uma **regra de admissão** sabe:

```yaml admissao.yaml
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata: { name: rota-so-do-proprio-namespace }
spec:
  failurePolicy: Fail
  matchConstraints:
    resourceRules:
      - apiGroups: [networking.istio.io]
        apiVersions: ["*"]
        operations: [CREATE, UPDATE]
        resources: [virtualservices, destinationrules]
  validations:
    - expression: >-
        (has(object.spec.hosts) ? object.spec.hosts : [object.spec.host]).all(h,
          !h.contains('.') ||
          h.endsWith('.' + object.metadata.namespace + '.svc.cluster.local'))
      message: "A rota só pode apontar para serviços do próprio namespace. Fale com a plataforma."
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata: { name: rota-so-do-proprio-namespace }
spec:
  policyName: rota-so-do-proprio-namespace
  validationActions: [Deny]
  matchResources:
    namespaceSelector:
      matchExpressions:
        - { key: kubernetes.io/metadata.name, operator: NotIn, values: [istio-system] }
```

```bash
kubectl apply -f engano.yaml
```

```text a mesma tentativa, agora
The virtualservices "teste" is invalid: : ValidatingAdmissionPolicy 'rota-so-do-proprio-namespace' with binding 'rota-so-do-proprio-namespace' denied request: A rota só pode apontar para serviços do próprio namespace. Fale com a plataforma.
```

A mensagem é sua: escreva nela **o que fazer**, e não só o que está proibido.

```ramos
Que tranca resolve o quê?
Alguém mexe em um tipo que não devia -> RBAC
Alguém mexe em um namespace que não é seu -> RBAC, com RoleBinding
O tipo e o lugar estão certos, e o conteúdo não -> regra de admissão
Engano que ninguém percebeu -> revisão no pull request
```

**Pôr ordem sem parar os times**

```fluxo
Liste quem tem permissão hoje
Crie o papel mesh-time e dê por namespace
A regra de admissão em modo Warn, por duas semanas
Conserte o que apareceu
Troque para Deny
```

> [!nao] Dar cluster-admin "só para o teste"
>
> O teste termina e a permissão fica. É ela que permite o engano do começo do artigo, em `istio-system`, para o mesh inteiro. Dê o papel do namespace, que cobre o trabalho do dia a dia.

> [!atencao] Cada um com as chaves da sua casa
>
> O padrão `exportTo` alcança todo mundo: feche. Os times mexem em rotas no seu namespace, a plataforma no que é de todos, e a admissão lê o conteúdo.
