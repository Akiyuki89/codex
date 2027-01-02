> [!definicao]
>
> **AWS Cloud WAN** cria e cuida de uma rede que atravessa várias regiões. Em vez de ligar roteadores um a um, você escreve um **documento** dizendo quais regiões, quais grupos e quem fala com quem.

> [!analogia] A malha dos correios
>
> Cada cidade tem uma agência. Ninguém combina caminhões entre cada par de cidades: a central publica a malha, e dela saem as rotas. Quando abre uma agência nova, ela entra na malha com uma linha no documento. E carga refrigerada nunca viaja com correspondência, em cidade nenhuma, porque a malha diz isso **uma vez**.

```animacao
malha-dos-correios-aws
```

## O que dói sem ele

Com [Transit Gateway](/conceitos/aws-transit-gateway), cada região tem o seu. Ligar quatro regiões pede seis ligações entre eles, rotas **escritas à mão** dos dois lados, e a separação de produção e teste repetida quatro vezes. Na quinta região, alguém esquece uma linha.

| | Transit Gateway em 4 regiões | Cloud WAN |
| --- | --- | --- |
| Roteadores para criar | 4 | 1 política |
| Ligações entre regiões | 6, à mão | Automáticas |
| Rotas entre regiões | Estáticas | Aprendidas sozinhas |
| Separar produção de teste | Em cada região | Um segmento, no mundo todo |
| Histórico e volta atrás | Por sua conta | Versões da política |

## As peças

| Peça | O que é |
| --- | --- |
| **Core network** | A rede inteira |
| **Borda** (*core network edge*) | O roteador de cada região, criado pela AWS |
| **Segmento** | Um grupo isolado, como `producao` |
| **Anexo** | Uma VPC, VPN, Direct Connect ou Transit Gateway ligado a um segmento |
| **Política** | O documento que descreve tudo isso |

## O documento

O escritório central da quitanda, uma região em São Paulo e outra na Virgínia, com três segmentos:

```hcl rede.tf
data "aws_networkmanager_core_network_policy_document" "quitanda" {
  core_network_configuration {
    asn_ranges = ["64512-64555"]
    edge_locations { location = "sa-east-1" }
    edge_locations { location = "us-east-1" }
  }

  segments { name = "producao" }
  segments { name = "teste" }
  segments { name = "compartilhado" }

  # as ferramentas falam com os dois, e os dois não se falam
  segment_actions {
    action     = "share"
    mode       = "attachment-route"
    segment    = "compartilhado"
    share_with = ["producao", "teste"]
  }

  # a etiqueta da VPC escolhe o segmento
  attachment_policies {
    rule_number = 100
    conditions {
      type = "tag-exists"
      key  = "ambiente"
    }
    action {
      association_method = "tag"
      tag_value_of_key   = "ambiente"
    }
  }
}

output "politica" {
  value = data.aws_networkmanager_core_network_policy_document.quitanda.json
}
```

O Terraform monta o JSON no próprio computador, sem falar com a AWS. Os segmentos do documento gerado:

```bash
terraform init > /dev/null && terraform apply -auto-approve > /dev/null
terraform output -raw politica | jq -c '.segments[], ."segment-actions"[]'
```

```text saída
{"name":"producao","isolate-attachments":false,"require-attachment-acceptance":true}
{"name":"teste","isolate-attachments":false,"require-attachment-acceptance":true}
{"name":"compartilhado","isolate-attachments":false,"require-attachment-acceptance":true}
{"action":"share","segment":"compartilhado","mode":"attachment-route","share-with":["teste","producao"]}
```

A regra de anexo é o que faz isso escalar. Uma conta nova cria a VPC com a etiqueta `ambiente = teste`, pede a ligação, e cai no segmento certo, em qualquer região. Ninguém edita rota.

## Mudança com ensaio

Cada alteração cria uma **versão** da política. Antes de aplicar, a AWS mostra a diferença: quais segmentos, bordas e anexos mudam. Se algo der errado, volta-se para a versão anterior.

**Uma mudança na rede mundial**

```fluxo
Editar o documento, no Git
Enviar como nova versão
Ler o conjunto de mudanças | o que entra, o que sai
Executar
Se algo quebrou | restaurar a versão anterior
```

## Quanto custa

A página de preços cobra, por hora, US$ 0,50 por **borda** (uma por região), mais cada anexo, mais US$ 0,02 por GB (janeiro de 2027). Duas regiões, antes de ligar qualquer coisa:

```bash
python3 -c 'print(f"2 bordas: US$ {2*730*0.50:.0f} por mês")'
```

```text saída
2 bordas: US$ 730 por mês
```

O Transit Gateway **não cobra** pelo roteador, só pelos anexos. Essa diferença é o preço da automação.

```ramos
Cloud WAN ou Transit Gateway?
Uma região -> Transit Gateway, ou peering
Duas regiões, com pouca mudança -> Dois Transit Gateways ligados entre si
Três ou mais regiões, ou contas novas toda semana -> Cloud WAN
Já tenho Transit Gateways -> Dá para ligá-los ao Cloud WAN e migrar aos poucos
```

Para a quitanda da Jandira, com uma região só, é canhão para matar mosca: uma VPC resolve.

> [!nao] Onde o painel mora
>
> O Cloud WAN faz parte do **Network Manager**, que desenha o mapa da rede e mostra eventos de ligação caída. Dá para registrar Transit Gateways nele, só para enxergar, sem usar o Cloud WAN.

> [!atencao] Um documento que alcança o mundo
>
> O mesmo arquivo que conserta quatro regiões também as derruba de uma vez. Leia o conjunto de mudanças, exija duas aprovações e aplique num horário em que a maioria das regiões está parada.
