> [!definicao]
>
> No **GKE** há dois caminhos: instalar o **Istio de código aberto**, como em qualquer lugar, ou ligar o **Cloud Service Mesh**, em que o Google cuida do comando.

> [!analogia] Cozinhar ou assinar marmita
>
> Cozinhar dá liberdade no tempero e deixa a **louça** para você. A marmita chega pronta, na hora, com o cardápio **que a empresa oferece**. Quem tem restrição alimentar rara acaba cozinhando.

```animacao
marmita-ou-fogao-istio
```

## Os dois caminhos

| | Istio de código aberto | Cloud Service Mesh |
| --- | --- | --- |
| Quem cuida do comando | Você | Google |
| Versão | A que você escolher | A que o Google liberar |
| Regras | Todas do Istio | Um conjunto das APIs do Istio |
| Modo ambient | Sim | Confira na página de recursos |
| Atualizar | Você planeja | Automático, por canal |
| Conta | As máquinas | As máquinas e o serviço |

O nome já mudou algumas vezes: **Anthos Service Mesh** e Traffic Director viraram Cloud Service Mesh. A versão em que o comando ficava dentro do cluster do GKE está marcada como descontinuada na documentação do Google.

## Instalar o de código aberto

```bash trecho
istioctl install --set profile=ambient --set values.global.platform=gke
```

A opção `platform=gke` ajusta a pasta em que o GKE guarda os programas de rede e cria uma **cota**. O GKE só aceita pods com a prioridade mais alta em namespaces que tenham essa cota. Veja a peça que entra:

```bash
istioctl manifest generate --set profile=ambient --set values.global.platform=gke |
  grep -A12 'kind: ResourceQuota' | head -16
```

```text saída
apiVersion: v1
kind: ResourceQuota
metadata:
  name: istio-cni-resource-quota
  namespace: istio-system
spec:
  hard:
    pods: "5000"
  scopeSelector:
    matchExpressions:
    - operator: In
      scopeName: PriorityClass
      values:
      - system-node-critical
```

## Cluster privado

O firewall criado sozinho não deixa o cérebro do GKE falar com a porta do webhook. Ache a regra e acrescente a **15017**:

```bash trecho
gcloud compute firewall-rules list --filter="name~gke-mesh-[0-9a-z]*-master"
gcloud compute firewall-rules update NOME-DA-REGRA --allow tcp:10250,tcp:443,tcp:15017
```

## Autopilot

No **Autopilot**, o Google controla as máquinas e não aceita pods com a permissão `SYS_ADMIN`, que o agente CNI pede.

```ramos
Que GKE é o seu?
Standard -> Os dois modos funcionam, com platform=gke
Autopilot -> Sidecar com istio-init, ou o Cloud Service Mesh
Dataplane V2 ligado -> É Cilium por baixo: confira a página de pré-requisitos do ambient
```

## A entrada

O GKE tem o **próprio** controlador da Gateway API, com classes que começam por `gke-`. As duas famílias convivem; o que escolhe é o nome:

| `gatewayClassName` | Quem cria |
| --- | --- |
| `istio` | O Istio: um Envoy no cluster, com um balanceador de camada 4 na frente |
| `gke-l7-global-external-managed` | O Google: balanceador dele, fora do cluster |

Os recursos de rota do mesh (peso, repetição, espelho) no tráfego de entrada valem no primeiro.

> [!nao] Esquecer a plataforma e ver o CNI "funcionando"
>
> Sem `platform=gke`, o agente escreve em uma pasta que o GKE não lê. Os pods sobem fora do mesh ou presos em Init. Confira com `istioctl ztunnel-config workloads`.

> [!atencao] Cozinhe ou assine
>
> Código aberto com `platform=gke` e a porta 15017 aberta, ou Cloud Service Mesh com o Google no comando. No Autopilot, o agente CNI fica de fora. Fora a cota, que foi gerada aqui, tudo vem das documentações do Istio e do Google.
