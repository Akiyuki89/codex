> [!definicao]
>
> Uma **cota** é o máximo de um recurso que o seu **projeto** pode usar. Ela existe para conter erro, fraude e conta surpresa, e para um cliente não esvaziar a prateleira dos outros.

> [!analogia] O limite do cartão
>
> O cartão tem limite mesmo que você tenha dinheiro. Precisa gastar mais em dezembro? Você liga para o banco **antes**, não na fila do caixa.
>
> E limite aprovado não quer dizer que a loja tem o produto em estoque.

```animacao
limite-e-estoque
```

## Cota ou limite de sistema

| | Cota | Limite de sistema |
| --- | --- | --- |
| Pode aumentar? | Sim, a pedido | Não |
| Exemplo | vCPUs por região, chamadas por minuto | 32 MiB por requisição HTTP/1 no Cloud Run |
| O que fazer | Pedir com antecedência | Mudar o desenho |

## Dois erros parecidos, duas causas

| Mensagem | Quer dizer | O que fazer |
| --- | --- | --- |
| `QUOTA_EXCEEDED` | **Você** bateu no teto | Pedir aumento |
| `RESOURCE_EXHAUSTED`, código 429 | Chamou uma API rápido demais | Esperar e repetir com intervalo crescente |
| `ZONE_RESOURCE_POOL_EXHAUSTED` | A **zona** está sem aquela máquina agora | Outra zona, outro tipo de máquina ou uma reserva |

## Ver o que já foi usado

```bash
# cotas de computação em São Paulo, com uso e teto
gcloud compute regions describe southamerica-east1 \
  --flatten="quotas[]" \
  --format="table(quotas.metric, quotas.usage, quotas.limit)"
```

No console, a página **IAM e administrador → Cotas e limites do sistema** mostra tudo e tem o botão de pedir aumento.

## Pedir por código

```hcl cota.tf
resource "google_cloud_quotas_quota_preference" "cpus" {
  parent        = "projects/loja-prod"
  name          = "cpus-sao-paulo"
  service       = "compute.googleapis.com"
  quota_id      = "CPUS-per-project-region"
  dimensions    = { region = "southamerica-east1" }
  contact_email = "plataforma@loja.example"

  quota_config {
    preferred_value = 200
  }
}
```

Isso registra o **valor desejado**. Pedidos pequenos costumam ser aprovados na hora. Os grandes passam por análise.

> [!sim] Conte o pior momento
>
> Durante uma atualização, a versão velha e a nova existem **juntas**. Quem tem 10 máquinas pode precisar de cota para 13 ou 20.

> [!sim] Crie um alerta em 80%
>
> O uso de cada cota é uma métrica do Cloud Monitoring. Um [alerta](/conceitos/alertas-no-gcp) em 80% transforma uma emergência em um e-mail.

> [!nao] Criar projetos só para fugir da cota
>
> Funciona, mas espalha rede, permissão e conta. Separe projetos por ambiente ou por time, que é um motivo que se sustenta.
