> [!definicao]
>
> Uma **região** é uma área geográfica com datacenters. Dentro dela ficam as **zonas**, cada uma tratada como um único ponto de falha: o que derruba uma zona não deve derrubar as outras.

> [!analogia] Cidades e bairros
>
> A **região** é a cidade. As **zonas** são bairros com energia própria: se um apaga, os outros seguem acesos. A **outra região** é a cidade para onde você vai se um desastre atingir a primeira inteira.

```animacao
zona-apagada-gcp
```

## O alcance de cada recurso

Esta é a tabela mais útil do artigo. Ela responde *o que cai junto com o quê*:

| Alcance | Se a zona cair | Exemplos |
| --- | --- | --- |
| **Zonal** | Cai junto | VM, disco zonal, nó do GKE |
| **Regional** | Continua, com o resto das zonas | Cloud Run, sub-rede, grupo de VMs regional, bucket regional |
| **Multirregional** | Continua, mesmo se uma região inteira cair | Bucket em `US` ou `EU`, Spanner multirregional |
| **Global** | Não depende de um lugar só | VPC, balanceador global, imagens, projetos, IAM |

> [!dominio]
>
> O nome da zona é o da região mais uma letra: `southamerica-east1-a`. O sistema de nomes conta o alcance: comandos de recurso zonal pedem `--zone`, os de regional pedem `--region`, e os de global aceitam `--global`. Se o comando reclamar que falta um deles, ele está dizendo que tipo de recurso é aquele.

## Na América do Sul

| Região | Nome no código | Zonas |
| --- | --- | --- |
| São Paulo | `southamerica-east1` | `a`, `b` e `c` |
| Santiago, no Chile | `southamerica-west1` | `a`, `b` e `c` |

> [!atencao] Não existe multirregião na América do Sul
>
> As opções prontas são `US`, `EU` e `ASIA`. Para ter duas cópias perto de casa, você combina **São Paulo e Santiago** por conta própria, e os dados saem do Brasil. Isso é uma decisão da empresa, não um detalhe técnico.

## Como escolher a região

**A ordem das perguntas**

```fluxo
A lei permite guardar os dados lá?
Fica perto de quem usa?
Tem os serviços e as máquinas que preciso?
Cabe no orçamento?
```

São Paulo costuma estar entre as regiões mais caras. Um ambiente de teste, sem dado pessoal, pode morar em `us-central1` e custar bem menos.

```bash
# todas as regiões que o projeto enxerga
gcloud compute regions list

# as zonas de São Paulo
gcloud compute zones list --filter="region:southamerica-east1"

# um tipo de máquina existe em quais zonas?
gcloud compute machine-types list --filter="name=n4-standard-2 AND zone:southamerica-east1"
```

## Zonal ou regional no Terraform

```hcl alcance.tf
# zonal: mora em um bairro só
resource "google_compute_disk" "dados" {
  name = "dados"
  zone = "southamerica-east1-a"
  type = "pd-balanced"
  size = 50
}

# regional: duas cópias, em dois bairros, gravadas ao mesmo tempo
resource "google_compute_region_disk" "dados" {
  name          = "dados-regional"
  region        = "southamerica-east1"
  replica_zones = ["southamerica-east1-a", "southamerica-east1-b"]
  type          = "pd-balanced"
  size          = 50
}
```

O disco regional custa o dobro. É o preço de ter a segunda cópia em outro bairro.

> [!sim] Mantenha junto o que conversa muito
>
> Aplicação em São Paulo e banco nos Estados Unidos somam mais de 100 ms **a cada consulta**. Uma página com 40 consultas passa quase 5 segundos só na estrada.
