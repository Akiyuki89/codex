> [!definicao]
>
> Quando um pod nasce, o Kubernetes chama um **plugin CNI** para ligá-lo à rede. O **agente CNI do Istio** entra depois dele e acrescenta o desvio do tráfego para o mesh.

> [!analogia] O encanador do prédio
>
> Um jeito é cada morador ter a **chave do registro geral** para ligar o próprio filtro: funciona, e qualquer descuido fecha a água de todos. O outro é um **encanador do prédio**, só ele com a chave, que instala o filtro quando alguém se muda.

```animacao
encanador-do-predio-istio
```

## O problema que ele resolve

Para desviar o tráfego, alguém precisa mudar regras de rede do Linux. Sem o agente, quem faz isso é uma caixa `istio-init` **dentro de cada pod**, com as permissões `NET_ADMIN` e `NET_RAW`. Muitas empresas proíbem essas permissões, com razão: elas valem para o pod inteiro.

| | Sem o agente | Com o agente |
| --- | --- | --- |
| Quem prepara a rede | `istio-init`, em cada pod | Um pod por máquina |
| Permissão especial | Em todos os namespaces do mesh | Só em `istio-system` |
| Modo ambient | Não funciona | Funciona |
| Ordem com outras caixas de preparação | O tráfego delas pode falhar | Idem: planeje |

## Ele em ação

O agente é um **DaemonSet**: uma cópia por máquina.

```bash
kubectl get daemonset istio-cni-node -n istio-system
kubectl logs -n istio-system daemonset/istio-cni-node --tail=200 | grep -m1 'site-'
```

```text saída
NAME             DESIRED   CURRENT   READY   UP-TO-DATE   AVAILABLE   NODE SELECTOR            AGE
istio-cni-node   1         1         1       1            1           kubernetes.io/os=linux   73s
2026-12-31T16:29:15.601948Z info cni-plugin ============= End iptables configuration for 
site-79977674f5-v4qxk =============
```

Ele viu o pod do site nascer. Confira que o pod não carrega permissão nenhuma de rede:

```bash
kubectl get pod -l app=site -o json | jq -c '.items[0].spec.initContainers[]
  | {caixa: .name, permissoes: .securityContext.capabilities}'
```

```text saída
{"caixa":"istio-validation","permissoes":{"drop":["ALL"]}}
{"caixa":"istio-proxy","permissoes":{"drop":["ALL"]}}
```

Nenhum `NET_ADMIN`. A caixa `istio-validation` só confere se o desvio está no lugar e, se não estiver, impede o pod de começar sem proteção.

## Onde ele se encaixa

**Um pod ganha rede**

```fluxo
O Kubernetes pede a rede para o pod novo
O CNI do cluster (Calico, Cilium, o da nuvem) dá o endereço
O CNI do Istio, em seguida, escreve o desvio
As caixas do pod começam
```

Ele **não substitui** a rede do cluster: precisa de uma já funcionando.

## Ligar

No perfil `ambient` já vem ligado. Com sidecar:

```bash trecho
istioctl install --set profile=minimal --set components.cni.enabled=true
```

Com Helm, é o pacote `istio/cni`, instalado **antes** de os pods entrarem no mesh.

```ramos
A sua rede é qual?
CNI da nuvem, Calico ou kindnet -> Costuma funcionar sem ajuste
Cilium -> Configure cni.exclusive=false no Cilium, ou ele apaga a etapa do Istio
k3s, k3d, MicroK8s ou GKE -> Informe a plataforma na instalação
GKE Autopilot -> Leia o artigo do GKE antes
```

> [!nao] Desinstalar o agente com pods ainda no mesh
>
> Os pods novos passam a esperar por um passo que ninguém faz. Tire os programas do mesh primeiro e o agente por último, como em [Desinstalar](/conceitos/desinstalar-o-istio).

> [!atencao] Uma chave, um encanador
>
> O agente concentra em um lugar a permissão de mexer na rede. É a base do ambient e deixa o modo sidecar aceitável para políticas de segurança mais duras.
