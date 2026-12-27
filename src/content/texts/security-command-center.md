> [!definicao]
>
> O **Security Command Center** (SCC) é o painel de segurança do Google Cloud. Ele examina os seus recursos o tempo todo e junta o que encontra em **achados**, com gravidade e orientação.

> [!analogia] O vigia da noite
>
> Ele anda pelo prédio e anota: "**janela aberta** no terceiro andar", "**porta sem trava** no arquivo". Isso é configuração. E também grita quando vê **alguém correndo com um computador**. Isso é ameaça. O relatório é ótimo, desde que alguém o leia.

```animacao
vigia-da-noite
```

## Dois tipos de achado

| Tipo | Exemplo | Urgência |
| --- | --- | --- |
| **Configuração** | Bucket público, SSH aberto para o mundo | Corrigir na semana |
| **Ameaça** | Mineração de moeda em uma VM, conta criada de um país estranho | **Agora** |

O que examina a configuração se chama *Security Health Analytics*. O que lê os registros atrás de ameaças é o *Event Threat Detection*.

## Os níveis

| | Standard | Premium |
| --- | --- | --- |
| Configurações perigosas | O básico | Completo |
| Ameaças em andamento | Não | **Sim** |
| Relatórios de conformidade | Básicos | Sim, como CIS e PCI DSS |
| Ativação | Organização | Projeto ou organização |

> [!atencao] O nível Enterprise vai acabar
>
> Ele será encerrado em **21 de maio de 2027**, e quem o usa passa ao Premium. Não planeje nada novo em cima dele.

## Fazer o achado chegar a alguém

```hcl aviso.tf
resource "google_pubsub_topic" "achados" {
  name = "achados-de-seguranca"
}

resource "google_scc_v2_organization_notification_config" "graves" {
  config_id    = "graves"
  organization = "123456789012"
  location     = "global"
  pubsub_topic = google_pubsub_topic.achados.id

  streaming_config {
    filter = "state = \"ACTIVE\" AND (severity = \"HIGH\" OR severity = \"CRITICAL\")"
  }
}
```

De lá, uma função abre um chamado com o **dono** do projeto, encontrado pelas etiquetas.

```bash
gcloud scc findings list 123456789012 \
  --location=global \
  --filter='state="ACTIVE" AND severity="CRITICAL"' \
  --format="table(finding.category, finding.resourceName, finding.eventTime)"
```

## Tratar uma lista enorme

O primeiro relatório costuma ter centenas de linhas. Não comece do topo:

1. **Público e grave**: o que está aberto para a internet.
2. **Credenciais**: chaves de conta de serviço antigas, papéis de dono demais.
3. **O que se repete**: vinte buckets iguais são **uma** regra de [Organization Policy](/conceitos/organization-policy), e não vinte correções.
4. O que é aceito de propósito: **silencie com um motivo escrito** e uma data para rever.

> [!nao] Silenciar para a tela ficar verde
>
> O achado continua lá. Uma regra de silêncio larga, como "tudo do projeto de teste", esconde o dia em que esse projeto vira porta de entrada.

> [!dominio]
>
> Meça o **tempo até resolver**, por gravidade, e não a quantidade de achados. A quantidade sobe quando você liga um detector novo, o que é bom. Um prazo combinado, como crítico em 2 dias e alto em 14, dá ao time uma meta que faz sentido.
