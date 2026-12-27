> [!definicao]
>
> **Recuperação de desastre** é voltar a funcionar depois do pior: uma região fora, dados apagados, um projeto invadido. Dois números guiam tudo: o **RPO** e o **RTO**.

> [!analogia] O incêndio em casa
>
> **RPO**: a última cópia das fotos é de **ontem** ou do **ano passado**? **RTO**: hoje à noite você dorme no **hotel** já reservado, ou vai começar a **procurar** casa? E a cópia das fotos **não pode** estar na gaveta da casa que queimou.

```animacao
fotos-na-gaveta
```

## Os degraus

| Estratégia | Dado perdido | Tempo parado | Custo |
| --- | --- | --- | --- |
| **Cópia guardada** em outra região | Até um dia | Horas ou dias | Pequeno |
| **Luz piloto**: o banco replica, o resto desligado | Segundos | Dezenas de minutos | Médio |
| **Morno**: tudo ligado, em tamanho pequeno | Segundos | Minutos | Alto |
| **Quente**: as duas atendem sempre | Quase zero | Quase zero | O dobro ou mais |

Nem tudo merece o mesmo degrau. O pedido e o pagamento, sim. O relatório de marketing espera.

## A luz piloto da loja

```hcl outra-regiao.tf
# o banco, sempre recebendo
resource "google_sql_database_instance" "eua" {
  name                 = "loja-eua"
  region               = "us-east1"
  database_version     = "POSTGRES_18"
  master_instance_name = google_sql_database_instance.loja.name

  settings {
    edition           = "ENTERPRISE"
    tier              = "db-custom-2-8192"
    availability_type = "ZONAL"
    ip_configuration {
      ipv4_enabled = false
      psc_config {
        psc_enabled               = true
        allowed_consumer_projects = ["loja-prod"]
      }
    }
  }
}

# a API, publicada e com zero cópias: não custa parada
resource "google_cloud_run_v2_service" "api_eua" {
  name     = "api"
  location = "us-east1"
  ingress  = "INGRESS_TRAFFIC_INTERNAL_LOAD_BALANCER"

  template {
    service_account = google_service_account.api.email
    scaling {
      min_instance_count = 0
      max_instance_count = 20
    }
    containers {
      image = "us-east1-docker.pkg.dev/loja-prod/imagens/api:1.8.2"
    }
  }
}
```

Repare na imagem: ela vem de um repositório **na outra região**. Um plano que baixa a imagem da região caída não sai do lugar.

## O que é esquecido

- **Imagens** e pacotes na outra região.
- **Segredos** e **chaves** de criptografia: uma chave que só existe em São Paulo tranca a cópia dos EUA.
- **Cotas** na região de reserva: o padrão pode não caber a produção.
- **Certificados** e DNS.
- As **pessoas**: quem pode decidir, às 3h de um domingo?

## O desastre mais provável

Não é um terremoto. É alguém, ou um invasor, **apagando**. Por isso, uma cópia precisa estar onde a conta comprometida não chega:

| Proteção | Como |
| --- | --- |
| Outro **projeto**, com outros donos | Um cofre de backup separado |
| **Não apagável** por um período | Retenção bloqueada no bucket ou no cofre |
| Trava no projeto | Um *lien* impede apagar o projeto inteiro |

> [!nao] Contar a réplica como backup
>
> A réplica repete o `DELETE` em menos de um segundo, com perfeição. Ela protege da região caída. Do erro, só a **cópia no tempo**.

> [!atencao] LGPD e a outra região
>
> Levar dados pessoais de brasileiros para os EUA é permitido com as bases certas, e precisa estar no papel. O Google tem outra região na América do Sul, em Santiago. Fale com o jurídico **antes** de escolher.

> [!dominio]
>
> Escreva o plano para quem **nunca o viu**: comandos prontos, na ordem, com o nome de quem autoriza. No dia, a pessoa que montou tudo pode estar em um avião. E guarde o documento fora do sistema que ele recupera.
