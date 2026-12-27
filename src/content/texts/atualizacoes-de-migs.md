> [!definicao]
>
> Uma **atualização gradual** troca as máquinas do grupo pela versão nova, algumas por vez, esperando cada leva ficar saudável antes de seguir.

> [!analogia] Trocar os pneus do ônibus em movimento
>
> Não dá para levantar o ônibus inteiro com gente dentro. Então vem **um ônibus novo do lado**, passam vinte passageiros, e o velho segue com os outros. Repete até esvaziar.

```animacao
onibus-ao-lado
```

## Os dois números

| Configuração | Com 6 máquinas | Efeito |
| --- | --- | --- |
| `max_surge = 3`, `max_unavailable = 0` | De 6 a 9 | Sem perda de capacidade. Precisa de cota para 9 |
| `max_surge = 0`, `max_unavailable = 3` | De 3 a 6 | Sem custo a mais, com metade da força |

Em um grupo regional com número fixo, cada valor precisa ser **zero ou pelo menos o número de zonas**, que costuma ser 3.

```hcl troca.tf
resource "google_compute_region_instance_group_manager" "api" {
  name               = "loja-api"
  region             = "southamerica-east1"
  base_instance_name = "loja-api"

  version {
    instance_template = google_compute_region_instance_template.web.self_link
  }

  update_policy {
    type                         = "PROACTIVE" # começa logo que o modelo muda
    minimal_action               = "REPLACE"
    max_surge_fixed              = 3
    max_unavailable_fixed        = 0
    instance_redistribution_type = "PROACTIVE"
  }

  # o terraform só termina quando a troca dá certo
  wait_for_instances        = true
  wait_for_instances_status = "UPDATED"

  timeouts {
    update = "30m"
  }
}
```

Mudou a imagem no modelo e rodou `terraform apply`: o Terraform cria o modelo novo, aponta o grupo para ele, e a troca começa.

## Canário: poucos antes

```bash
# 1. versão nova em 10% do grupo
gcloud compute instance-groups managed rolling-action start-update loja-api \
  --region=southamerica-east1 \
  --version=template=loja-web-v14 \
  --canary-version=template=loja-web-v15,target-size=10%

# 2. olhou erros e lentidão por meia hora? Agora para todos
gcloud compute instance-groups managed rolling-action start-update loja-api \
  --region=southamerica-east1 \
  --version=template=loja-web-v15 \
  --max-surge=3 --max-unavailable=0
```

O nome "canário" vem das minas de carvão: o passarinho sentia o gás antes dos mineiros.

## Voltar atrás

O mesmo comando, com o modelo **anterior**. Por isso não apague os modelos antigos: guarde os últimos cinco.

```bash
gcloud compute instance-groups managed rolling-action start-update loja-api \
  --region=southamerica-east1 --version=template=loja-web-v14 \
  --max-surge=3 --max-unavailable=0
```

> [!atencao] Sem verificação de saúde, "pronta" quer dizer "ligada"
>
> O grupo segue em frente assim que a VM liga, mesmo que o programa esteja quebrado. A troca termina com sucesso, e o site está fora. A verificação de saúde é o que faz a troca **parar** no primeiro erro.

> [!atencao] Duas versões ao mesmo tempo
>
> Durante a troca, a velha e a nova usam **o mesmo banco**. Uma coluna renomeada quebra a velha. Primeiro acrescente, depois use, e só então remova, em entregas separadas.

> [!dominio]
>
> O `minimal_action` aceita `REFRESH` e `RESTART` para mudanças pequenas, como um metadado. É mais rápido, mas a máquina velha fica com a história dela. `REPLACE` garante que toda máquina nasceu do modelo, e é o que mantém o grupo previsível.
