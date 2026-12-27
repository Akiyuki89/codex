> [!definicao]
>
> Um **alerta** é uma regra: “se tal medida passar de tal valor por tanto tempo, me avise”. A DigitalOcean olha as medidas a cada minuto e manda **e-mail**, mensagem no **Slack** ou uma chamada para um endereço seu.

> [!analogia] O detector de fumaça
>
> Um detector que apita a cada torrada é desligado na primeira semana. No dia do incêndio, está na gaveta. O bom detector ignora a torrada e **só grita quando a fumaça continua**. E, ao lado dele, há um papel dizendo onde fica o extintor.

```animacao
detector-de-fumaca-digitalocean
```

## Os primeiros alertas

| O quê | Valor | Janela | O que fazer |
| --- | --- | --- | --- |
| Disco do Droplet | acima de 80% | 5 min | Achar o que cresceu e limpar |
| Memória do Droplet | acima de 90% | 10 min | Ver vazamento ou aumentar |
| CPU do Droplet | acima de 85% | 30 min | Ver consulta lenta ou aumentar |
| Disco do banco | acima de 75% | 5 min | Aumentar o disco |
| Máquinas saudáveis no balanceador | abaixo do esperado | 5 min | Ver a que caiu |
| Site fora do ar | falha | 2 min | Ver [uptime](/conceitos/uptime-na-digitalocean) |

São pontos de partida. Olhe o gráfico de um mês e ajuste ao seu normal.

## Criar com Terraform

```hcl alertas.tf
resource "digitalocean_monitor_alert" "disco" {
  description = "Disco acima de 80%: ver /var/log e imagens Docker"
  type        = "v1/insights/droplet/disk_utilization_percent"
  compare     = "GreaterThan"
  value       = 80
  window      = "5m"
  tags        = ["web"]

  alerts {
    email = ["plantao@example.com"]
    slack {
      channel = "#avisos"
      url     = var.slack_url
    }
  }
}

variable "slack_url" {
  type      = string
  sensitive = true
}
```

`tags` vale para todo Droplet com a etiqueta `web`, inclusive os que ainda vão nascer em um [autoscale pool](/conceitos/autoscale-pools). A descrição chega junto com o aviso: use-a para dizer o **primeiro passo**.

O e-mail precisa ser de um contato confirmado do time. Alertas de disco e de memória dependem do [agente](/conceitos/agente-de-metricas-do-droplet).

## Pelo terminal

```bash
doctl monitoring alert create \
  --type "v1/insights/droplet/memory_utilization_percent" \
  --compare GreaterThan --value 90 --window 10m \
  --tags web --emails plantao@example.com \
  --description "Memória acima de 90%"
doctl monitoring alert list
```

Esses são os alertas herdados do antigo Monitoring, que continuam valendo. O Insights tem também os `alert-rule`, com dois níveis (atenção e crítico), repetição do aviso e envio para um endereço seu:

```bash
doctl insights alert-rule list
doctl insights notification-channel list
```

## Os que não são de máquina

- **Dinheiro**: o [alerta de cobrança](/conceitos/precos-da-digitalocean) avisa quando a fatura passa de um valor. É o primeiro a criar.
- **Deploy que falhou**: fica na [app spec](/conceitos/app-spec) do App Platform, no campo `alerts`.
- **Certificado perto de vencer**: um dos tipos do [uptime](/conceitos/uptime-na-digitalocean).

## Dois tipos de aviso

| Tipo | Exemplo | Canal |
| --- | --- | --- |
| **Agora** | O site não responde | Telefone de quem está de plantão |
| **Esta semana** | Disco em 75%, crescendo devagar | Canal do time |

Misturar os dois faz o urgente se perder no meio do resto. A DigitalOcean não telefona: para isso, ligue o aviso a um serviço de plantão pelo endereço (webhook).

> [!sim] Alerta sem ação sai
>
> Uma vez por mês, veja os avisos que chegaram. O que ninguém resolveu nada com ele deve mudar de valor ou ser apagado.

> [!atencao] Teste de verdade
>
> Crie um alerta com valor baixo, como CPU acima de 1%, espere chegar e apague. Assim você descobre hoje que o e-mail caía no lixo eletrônico.
