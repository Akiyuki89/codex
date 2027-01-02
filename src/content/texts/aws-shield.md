> [!definicao]
>
> Um ataque **[DDoS](/conceitos/dos-e-ddos)** junta milhares de máquinas para entupir um serviço. O **AWS Shield** é a proteção da AWS contra isso. O **Standard** já está ligado em toda conta, sem custo. O **Advanced** é pago e acrescenta gente, dinheiro de volta e detecção sob medida.

> [!analogia] A represa e a rua
>
> Quando chove demais, a **represa** da cidade segura o grosso da água, e a rua nem fica sabendo. Todo bairro tem isso, sem pagar nada. Quem mora na beira do rio contrata também um **engenheiro de plantão**. Mas quem construiu a casa no leito do rio, sem muro, vai molhar o sofá de qualquer jeito.

```animacao
represa-e-a-rua-aws
```

## Dois tipos de enchente

| Tipo | O que entope | Quem segura |
| --- | --- | --- |
| **Rede** (camadas 3 e 4) | O cano: pacotes em volume absurdo | Shield Standard, sem você fazer nada |
| **Aplicação** (camada 7) | O programa: pedidos que parecem normais | [AWS WAF](/conceitos/aws-waf), cache e o seu código |

O segundo é o que mais derruba sites hoje. Mil pedidos por segundo à sua página de busca não enchem cano nenhum, e matam o banco.

## Standard e Advanced

| | Standard | Advanced |
| --- | --- | --- |
| Preço | Gratuito | **US$ 3.000 por mês** por organização, com um ano, mais transferência |
| Ataque de rede | Sim | Sim, com detecção ajustada ao seu tráfego |
| Ataque de aplicação | Não | Regras criadas durante o ataque |
| Equipe da AWS no telefone | Não | Sim, com suporte Business ou acima |
| Devolução do custo da escala | Não | Crédito, a pedido |
| WAF incluso | Não | Até 1.500 WCU nos recursos protegidos |

Faça a conta do lado certo: quanto custa **uma hora** do seu sistema fora do ar? Abaixo de algumas dezenas de milhares de dólares, o dinheiro rende mais em CloudFront, WAF e cache.

Desde o novo modelo de preços do WAF, a proteção automática contra ataque de aplicação (*Anti-DDoS*) passa a vir inclusa nele, sem o Advanced. É o primeiro lugar a olhar.

## A defesa é o desenho

**Quanto antes barrar, melhor**

```fluxo
CloudFront e Route 53 | Espalham o ataque por centenas de pontos
Cache | Responde sem tocar no seu servidor
WAF | Limita por endereço e por comportamento
ALB em sub-rede | Só aceita quem vem do CloudFront
Escala com teto | Cresce até onde você aceita pagar
```

Cada degrau segura o que o anterior deixou passar. O item mais barato e mais esquecido é o quarto: se o atacante descobre o endereço do ALB, contorna os três primeiros.

```hcl origem-escondida.tf
data "aws_ec2_managed_prefix_list" "cloudfront" {
  name = "com.amazonaws.global.cloudfront.origin-facing"
}

resource "aws_security_group" "alb" {
  name   = "alb-so-do-cloudfront"
  vpc_id = var.vpc

  ingress {
    from_port       = 443
    to_port         = 443
    protocol        = "tcp"
    prefix_list_ids = [data.aws_ec2_managed_prefix_list.cloudfront.id]
  }
}

variable "vpc" { type = string }
```

```text terraform validate
Success! The configuration is valid.
```

Essa lista é da própria AWS e se atualiza sozinha. Ela aceita **qualquer** CloudFront, o de outras pessoas inclusive. Some um cabeçalho secreto, ou use uma origem de VPC, que dispensa endereço público.

## O cache como escudo

Um ataque costuma pedir a mesma página. Quanto chega ao seu servidor depende de quanto o cache responde:

```py escudo.py
pedidos = 20_000                     # por segundo, durante o ataque
aguenta = 800                        # o que o servidor atende
for acerto in (0, 0.90, 0.95, 0.99):
    chega = pedidos * (1 - acerto)
    print(f"cache responde {acerto:>4.0%}   chegam {chega:>6.0f}/s   {'cai' if chega > aguenta else 'aguenta'}")
```

```bash
python3 escudo.py
```

```text saída
cache responde   0%   chegam  20000/s   cai
cache responde  90%   chegam   2000/s   cai
cache responde  95%   chegam   1000/s   cai
cache responde  99%   chegam    200/s   aguenta
```

De 95% para 99% parece pouco, e o que chega cai **cinco vezes**. Atacantes sabem disso e acrescentam lixo na URL (`?x=8123`) para furar o cache. Configure a [chave do cache](/conceitos/cache-e-invalidacao-no-cloudfront) para ignorar parâmetros que você não usa.

## Durante um ataque

**A primeira meia hora**

```fluxo
Confirmar | É ataque, ou a propaganda deu certo?
Olhar | País, caminho, cabeçalho: o que eles têm em comum?
Apertar | Limite por endereço mais baixo, Challenge na página atacada
Aliviar | Desligar o que é caro: busca, relatório
Anotar | Hora, medida e efeito de cada mudança
```

Não bloqueie países inteiros sem olhar os números. E não aumente o servidor sem teto: um ataque contra quem escala sozinho vira uma **conta** enorme. Há até nome para isso, *denial of wallet*. Ponha limite no Auto Scaling, na concorrência da Lambda e um [alerta de custo](/conceitos/alertas-de-custo-com-aws-budgets).

## Você pode testar?

Pode fazer teste de **carga**, dentro das regras da AWS. Simular um DDoS de verdade só por parceiros autorizados, com aviso prévio. Um teste de carga comum já responde o principal: com quantos pedidos por segundo o sistema cai, e **o que** cai primeiro.

> [!nao] Health checks no Advanced
>
> Quem contrata o Advanced e não associa *health checks* do Route 53 perde a parte boa: sem saber se o site está de pé, a AWS não chama você e demora mais para agir.

> [!atencao] O contrato é de um ano
>
> Assinar o Advanced no meio do susto, pelo console, compromete doze meses: US$ 36.000. A tela avisa, e na pressa ninguém lê. Restrinja `shield:CreateSubscription` com uma [SCP](/conceitos/escrever-a-primeira-scp).
