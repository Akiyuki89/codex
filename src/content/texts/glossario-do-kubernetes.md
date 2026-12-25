## As peças

| Palavra | Em uma linha | Pense em |
| --- | --- | --- |
| **Cluster** | O conjunto de máquinas | A orquestra |
| **Node** | Uma máquina | A cadeira |
| **Pod** | Um ou mais containers juntos | O apartamento |
| **Control plane** | Quem decide | O pódio do maestro |
| **Namespace** | Uma divisão do cluster | A sala do time |
| **Label** | Uma etiqueta | A etiqueta da mala |

## O que você cria

| Palavra | Em uma linha | Pense em |
| --- | --- | --- |
| **Deployment** | Mantém cópias iguais e troca a versão | A escala de funcionários |
| **StatefulSet** | Cópias com nome e disco próprios | Cadeira numerada |
| **DaemonSet** | Uma cópia em cada máquina | O extintor de cada andar |
| **Job** | Roda até terminar | A equipe de mudança |
| **CronJob** | Roda no horário | O despertador |
| **Service** | Um endereço fixo | O chefe de naipe |
| **Gateway** | A porta para fora | A entrada do shopping |
| **ConfigMap** | Configuração | O bilhete na geladeira |
| **Secret** | Configuração sensível | O envelope, transparente |
| **PVC** | Um pedido de disco | A ficha do depósito |

## Verbos do cluster

| Palavra | Em uma linha |
| --- | --- |
| **Reconciliar** | Comparar o pedido com o real, e corrigir |
| **Agendar** | Escolher a máquina de um pod |
| **Rollout** | A troca gradual de versão |
| **Drain** | Esvaziar uma máquina |
| **Cordon** | Fechar a entrada de uma máquina |
| **Evict** | Tirar um pod, com educação |
| **Drift** | O cluster ficou diferente do Git |

## Siglas

| Sigla | Quer dizer | Cuida de |
| --- | --- | --- |
| **K8s** | Kubernetes: K, oito letras, s | Tudo |
| **CNI** | Container Network Interface | Rede |
| **CSI** | Container Storage Interface | Discos |
| **CRI** | Container Runtime Interface | Rodar containers |
| **CRD** | CustomResourceDefinition | Tipos novos |
| **HPA, VPA** | Horizontal e Vertical Pod Autoscaler | Quantidade e tamanho |
| **PDB** | PodDisruptionBudget | Manutenção sem queda |
| **RBAC** | Role-Based Access Control | Permissões |
| **PSA** | Pod Security Admission | Segurança dos pods |
| **QoS** | Quality of Service | Quem sai primeiro |
| **mTLS** | TLS dos dois lados | Identidade entre serviços |

## Palavras que confundem

- **Ingress e Ingress NGINX:** o primeiro é a API; o segundo, um programa já aposentado.
- **Request e limit:** reserva e teto.
- **Running e Ready:** ligado e atendendo.
- **Kubelet e kubectl:** o programa na máquina e o comando que você digita.
- **Replica e ReplicaSet:** a cópia e quem conta as cópias.

> [!dominio]
>
> Esqueceu uma palavra? `kubectl explain NOME` responde direto do seu cluster.
