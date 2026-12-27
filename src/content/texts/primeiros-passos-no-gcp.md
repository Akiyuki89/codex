> [!definicao]
>
> Para usar o Google Cloud, você precisa de três coisas: uma **conta Google**, uma **conta de faturamento** (quem paga) e um **projeto** (onde os recursos moram).

> [!analogia] Alugar o primeiro quiosque
>
> A conta Google é o seu **documento**. A conta de faturamento é o **cartão** que paga o aluguel. O projeto é o **quiosque**. Um cartão pode pagar vários quiosques, e fechar um não mexe nos outros.

```animacao
primeiro-quiosque
```

## A ordem certa

**Do zero ao primeiro serviço**

```fluxo
Criar a conta e ativar a verificação em duas etapas
Criar um projeto só para estudo
Criar o orçamento com alerta
Ligar as APIs que vai usar
Criar o primeiro recurso
Apagar o projeto no fim
```

## O que é de graça

| Oferta | O que dá | Cuidado |
| --- | --- | --- |
| **Avaliação gratuita** | 300 dólares para gastar em 90 dias | O cartão valida a identidade. Sem você promover a conta, não há cobrança |
| **Nível gratuito** | Uma cota por mês, sem prazo para acabar | Vale por conta de faturamento, e parte só vale nos Estados Unidos |

Alguns limites mensais do nível gratuito:

| Serviço | Por mês |
| --- | --- |
| Cloud Run | 2 milhões de requisições, 180 mil vCPU-segundos |
| BigQuery | 1 TiB lido em consultas e 10 GiB guardados |
| Pub/Sub | 10 GiB de mensagens |
| Firestore | 1 GiB e 50 mil leituras **por dia** |
| Compute Engine | Uma `e2-micro`, **só** em Oregon, Iowa ou Carolina do Sul |

> [!atencao] O crédito não paga tudo
>
> Contas abertas a partir de 16 de novembro de 2026 não podem usar os 300 dólares nos serviços de IA generativa da antiga Vertex AI. E a VM gratuita **não** existe em São Paulo.

## O alerta de gastos vem primeiro

```hcl orcamento.tf
data "google_billing_account" "loja" {
  display_name = "Loja"
}

resource "google_billing_budget" "estudo" {
  billing_account = data.google_billing_account.loja.id
  display_name    = "Estudo"

  amount {
    specified_amount {
      currency_code = "BRL"
      units         = "50"
    }
  }

  threshold_rules { threshold_percent = 0.5 }
  threshold_rules { threshold_percent = 0.9 }

  # avisa quando a previsão do mês já passa do limite
  threshold_rules {
    threshold_percent = 1.0
    spend_basis       = "FORECASTED_SPEND"
  }
}
```

> [!nao] Achar que o orçamento desliga os serviços
>
> Ele só **avisa**, e com algumas horas de atraso. Para cortar de verdade é preciso automação, assunto de [custos no Google Cloud](/conceitos/custos-no-gcp).

## O primeiro serviço no ar

Abra o **Cloud Shell**, o ícone `>_` no topo do console. É uma máquina Linux temporária, com `gcloud`, `docker`, `git` e `terraform`, e 5 GB guardados na sua pasta pessoal.

```bash
# 1. aponta para o projeto de estudo
gcloud config set project loja-estudo

# 2. liga a API do Cloud Run: ela nasce desligada
gcloud services enable run.googleapis.com

# 3. põe no ar uma imagem de exemplo do Google
gcloud run deploy ola \
  --image=us-docker.pkg.dev/cloudrun/container/hello \
  --region=southamerica-east1 \
  --allow-unauthenticated
```

O comando termina mostrando um endereço que acaba em `run.app`. Abra no celular: está no ar, com HTTPS.

> [!atencao] API não ativada
>
> Se aparecer `SERVICE_DISABLED` ou "API has not been used in project", o serviço está desligado. Ative com `gcloud services enable` e espere um ou dois minutos.

## A faxina

```bash
# apaga tudo o que existe dentro, de uma vez
gcloud projects delete loja-estudo
```

O projeto fica **30 dias** na lixeira e depois some de vez. O nome dele nunca mais pode ser usado, nem por você.
