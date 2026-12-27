> [!definicao]
>
> O **Google Kubernetes Engine** (GKE) é o [Kubernetes](/conceitos/o-que-e-kubernetes) como serviço. O Google cria, atualiza e vigia o **plano de controle**, e você cuida das aplicações.

> [!analogia] A orquestra com maestro contratado
>
> Você poderia aprender regência. Ou contratar o **maestro**, com três substitutos de plantão, e se preocupar só com a música. Os músicos, a partitura e o ensaio continuam sendo seus.

```animacao
maestro-contratado
```

## O que é de quem

| O Google cuida | Você cuida |
| --- | --- |
| Servidor da API e banco do cluster | Os contêineres |
| Versões e correções do plano de controle | Quando a atualização pode acontecer |
| Os nós, no Autopilot | Os nós, no Standard |
| Integração com disco, rede e identidade | Permissões, réplicas e verificações |

## Preciso mesmo dele?

```ramos
O que você tem
Uma API ou um site em contêiner -> Cloud Run
Trinta serviços, com regras de rede entre eles -> GKE
Um produto que só vem em Helm -> GKE
Um programa que não cabe em contêiner -> Compute Engine
```

O Kubernetes cobra em **estudo**: atualizações, rede, permissões. Vale quando você usa o que só ele tem.

## Regional ou zonal

| | Zonal | Regional |
| --- | --- | --- |
| Plano de controle | Em uma zona | Em **três** |
| A zona caiu | O cluster fica sem comando | Continua |
| Durante a atualização | A API some por minutos | Não some |
| Trocar depois | Não dá | Não dá |

Produção é **regional**. O Autopilot é sempre regional.

## Criar um cluster

```hcl cluster.tf
resource "google_container_cluster" "loja" {
  name     = "loja"
  location = "southamerica-east1" # região = cluster regional

  enable_autopilot = true

  network    = google_compute_network.loja.id
  subnetwork = google_compute_subnetwork.gke.id

  ip_allocation_policy {
    cluster_secondary_range_name  = "pods"
    services_secondary_range_name = "services"
  }

  # os nós não têm IP público
  private_cluster_config {
    enable_private_nodes = true
  }

  # a API do cluster é alcançada por um nome, protegida pelo IAM
  control_plane_endpoints_config {
    dns_endpoint_config {
      allow_external_traffic = true
    }
    ip_endpoints_config {
      enabled = false
    }
  }

  release_channel {
    channel = "REGULAR"
  }

  deletion_protection = true
}
```

## Conectar

```bash
gcloud components install gke-gcloud-auth-plugin

gcloud container clusters get-credentials loja \
  --region=southamerica-east1 --dns-endpoint

kubectl get nodes
```

> [!dominio]
>
> O endereço por **DNS** muda a segurança do cluster. No modelo antigo, você mantinha uma lista de IPs autorizados e uma máquina de salto. Agora, todo pedido passa pelo **IAM** antes de chegar ao cluster, venha de onde vier: basta ter a permissão `container.clusters.connect`. Com o VPC Service Controls, dá para limitar também a origem.

## Quanto custa

| Item | Preço |
| --- | --- |
| Gestão do cluster | US$ 0,10 por hora, uns US$ 73 por mês |
| Crédito gratuito | US$ 74,40 por mês, por conta de cobrança. Não vale para o Standard regional |
| Autopilot | Processador, memória e disco **pedidos** pelos Pods |
| Standard | As VMs, estejam cheias ou vazias |

Valores de dezembro de 2026.

> [!atencao] Um cluster por ambiente, e não por time
>
> Cada cluster é mais um para atualizar. Separe **produção** do resto em clusters e projetos diferentes, e use [namespaces](/conceitos/namespaces-do-kubernetes) para os times.
