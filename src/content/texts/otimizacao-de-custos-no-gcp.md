> [!definicao]
>
> **Otimizar custo** é pagar só pelo que gera valor. A ordem importa: primeiro **eliminar**, depois **reduzir**, depois **trocar** por algo mais barato, e só então **negociar** desconto.

> [!analogia] A casa e a luz
>
> Antes de comprar lâmpadas modernas, **apague** a do quarto vazio. Depois troque o chuveiro que esquenta **demais**. A lâmpada nova vem **por último**, e só nos cômodos que ficam acesos.

```animacao
quarto-vazio
```

## 1. O que ninguém usa

```bash
# máquinas paradas de fato, segundo o Google
gcloud recommender recommendations list --project=loja-prod \
  --location=southamerica-east1-a \
  --recommender=google.compute.instance.IdleResourceRecommender

# discos sem dono
gcloud compute disks list --filter="-users:*" \
  --format="table(name, zone.basename(), sizeGb, type.basename(), lastDetachTimestamp)"

# endereços reservados e sem uso
gcloud compute addresses list --filter="status=RESERVED"

# snapshots com mais de um ano
gcloud compute snapshots list --filter="creationTimestamp<-P1Y" \
  --format="table(name, diskSizeGb, creationTimestamp.date())"
```

> [!atencao] Parado não quer dizer inútil
>
> A máquina ociosa pode ser a do fechamento anual. **Desligue**, espere duas semanas com um aviso no *label*, faça um snapshot e só então apague.

## 2. O que está grande

```bash
gcloud recommender recommendations list --project=loja-prod \
  --location=southamerica-east1-a \
  --recommender=google.compute.instance.MachineTypeRecommender \
  --format="table(description, primaryImpact.costProjection.cost.units)"
```

Sem o Ops Agent, a recomendação **não vê a memória**. Instale antes de confiar.

| Serviço | Onde olhar |
| --- | --- |
| Cloud Run | Concorrência baixa, mínimo de cópias alto, processador sempre ligado sem precisar |
| GKE | O que os Pods **pedem** contra o que **usam**. Costuma ser o maior desperdício |
| Cloud SQL | Processador a 5% e alta disponibilidade no ambiente de teste |
| Cloud Storage | Arquivos de anos na classe padrão, versões antigas sem prazo |

## 3. O que só serve de dia

São 168 horas na semana. Trabalha-se em umas 55. Um ambiente de teste que dorme custa **um terço**:

```hcl dormir.tf
resource "google_compute_resource_policy" "horario_de_trabalho" {
  name   = "horario-de-trabalho"
  region = "southamerica-east1"

  instance_schedule_policy {
    time_zone = "America/Sao_Paulo"
    vm_start_schedule {
      schedule = "0 8 * * 1-5"
    }
    vm_stop_schedule {
      schedule = "0 19 * * 1-5"
    }
  }
}
```

Para o Cloud SQL, um agendamento liga e desliga pela API. O Cloud Run com mínimo zero **já dorme**.

## 4. O tráfego

| Antes | Depois |
| --- | --- |
| Imagens saindo do bucket para o mundo | [Cloud CDN](/conceitos/cloud-cdn) na frente, e formatos menores |
| VM fala com o Cloud Storage pelo NAT | [Private Google Access](/conceitos/private-google-access), sem o custo do NAT |
| Serviços conversando entre zonas à toa | Preferir a mesma zona, quando a disponibilidade permite |

## Que não volte

- Todo recurso de teste nasce com o *label* `apagar-em`.
- Um job semanal lista o que venceu, avisa e, na semana seguinte, apaga.
- A mudança que aumenta muito o custo aparece no pedido de mudança, com o valor.

> [!nao] Economizar cem reais com cem horas
>
> Uma semana de duas pessoas para tirar R$ 80 por mês não se paga em anos. Ordene por **valor**, ataque as cinco maiores linhas e deixe o resto em paz.

> [!dominio]
>
> A maior economia costuma ser de **desenho**, e não de tamanho. O relatório que relê dois anos de dados a cada hora, a tela que faz quarenta chamadas, a fila que tenta para sempre. Quando a conta de um serviço parece absurda, antes de procurar desconto, pergunte: "por que ele faz isso tantas vezes?".
