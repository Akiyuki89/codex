> [!definicao]
>
> São os dois **modos de operação** do GKE. No **Autopilot**, o Google cuida dos nós. No **Standard**, você escolhe, dimensiona e mantém os grupos de nós, os **node pools**.

> [!analogia] Aplicativo de transporte ou carro próprio
>
> No aplicativo, você paga **a viagem** e não pensa em pneu. Com carro próprio, você escolhe o motor e instala o que quiser, e paga a garagem **mesmo com ele parado**.

```animacao
carro-parado
```

## Lado a lado

| | Autopilot | Standard |
| --- | --- | --- |
| Quem cuida dos nós | Google | Você |
| Cobrança | Pelos `requests` dos Pods | Pelas VMs |
| Encaixar Pods nos nós | Google | Você |
| Contêiner privilegiado, acesso ao nó | Bloqueado, com exceções | Permitido |
| Configurações de segurança | Já vêm ligadas | Você liga |

> [!sim] Comece pelo Autopilot
>
> Passe ao Standard quando tiver um motivo **com nome**: um agente que precisa entrar no nó, um ajuste do Linux, uma licença por máquina.

> [!atencao] No Autopilot, requests é a fatura
>
> Pediu 2 CPUs e usa 0,1? Paga 2. O erro que no Standard some no meio da máquina aqui aparece com valor. Ajuste os `requests` olhando o uso real.

## Pedir a máquina certa: ComputeClass

Em vez de escolher uma máquina, você dá uma **lista de preferências**. Se a primeira não estiver disponível, ele tenta a seguinte.

```yaml economica.yaml
apiVersion: cloud.google.com/v1
kind: ComputeClass
metadata:
  name: economica
spec:
  priorities:
    - machineFamily: n4
      spot: true
    - machineFamily: e2
      spot: true
    - machineFamily: n4
      spot: false
  # nenhuma das três? Usa qualquer máquina, em vez de deixar o Pod esperando
  whenUnsatisfiable: ScaleUpAnyway
  # quando a preferida voltar a ter vaga, muda para ela
  activeMigration:
    optimizeRulePriority: true
  nodePoolAutoCreation:
    enabled: true
```

O Pod escolhe a classe com uma linha:

```yaml relatorio.yaml
apiVersion: batch/v1
kind: Job
metadata:
  name: relatorio
spec:
  template:
    spec:
      nodeSelector:
        cloud.google.com/compute-class: economica
      restartPolicy: OnFailure
      containers:
        - name: relatorio
          image: southamerica-east1-docker.pkg.dev/loja-prod/imagens/relatorio:1.0.0
          resources:
            requests:
              cpu: "1"
              memory: 2Gi
```

## No Standard: node pools

Um **node pool** é um grupo de nós iguais. Separe por necessidade:

```hcl nos.tf
resource "google_container_cluster" "sob_medida" {
  name     = "loja-sob-medida"
  location = "southamerica-east1"

  # nasce sem nós: os seus grupos vêm abaixo
  network    = google_compute_network.loja.id
  subnetwork = google_compute_subnetwork.dados.id

  workload_identity_config {
    workload_pool = "loja-prod.svc.id.goog"
  }
}

resource "google_container_node_pool" "geral" {
  name     = "geral"
  cluster  = google_container_cluster.sob_medida.id
  location = "southamerica-east1"

  autoscaling {
    # total no grupo, e não por zona
    total_min_node_count = 3
    total_max_node_count = 12
    location_policy      = "BALANCED"
  }

  management {
    auto_repair  = true
    auto_upgrade = true
  }

  node_config {
    machine_type    = "n4-standard-4"
    disk_type       = "hyperdisk-balanced"
    service_account = google_service_account.vm.email
    oauth_scopes    = ["https://www.googleapis.com/auth/cloud-platform"]

    workload_metadata_config {
      mode = "GKE_METADATA"
    }

    shielded_instance_config {
      enable_secure_boot = true
    }
  }
}
```

> [!atencao] Em cluster regional, os números são por zona
>
> `node_count = 2` cria **seis** nós: dois em cada uma das três zonas. É a surpresa clássica da primeira fatura. Os campos com `total_` contam o grupo inteiro.

> [!dominio]
>
> A escolha deixou de ser definitiva. Em um cluster Standard, uma ComputeClass pode ligar o modo Autopilot só para os Pods que a usam. Dá para ter o agente esquisito em um node pool seu e o resto do cluster com os nós por conta do Google.
