> [!definicao]
>
> Uma **landing zone** é o ambiente **preparado** para receber sistemas: assinaturas, rede, identidade, políticas e registros já no lugar, do mesmo jeito para todos.

> [!analogia] Loteamento
>
> A construtora abre as ruas, traz água, luz e esgoto e define as **regras do bairro**. Quem compra um lote só se preocupa com a **sua casa**. Sem isso, cada um cava o próprio poço.

```animacao
loteamento
```

## O desenho

```arvore
loja/ # grupo de gerenciamento raiz
├── plataforma/
│   ├── identidade
│   ├── conectividade # hub, firewall, DNS
│   ├── gerenciamento # logs
│   └── seguranca
├── landing-zones/
│   ├── corp/ # só rede interna
│   │   └── sub-rh-prod
│   └── online/ # aberto à internet
│       ├── sub-loja-prod
│       └── sub-loja-dev
├── sandbox/ # brincar, com limite de gasto
└── desativadas/
```

Repare: não há um nível *"produção"* e outro *"desenvolvimento"*. A separação é pelo **tipo de exigência**, e o ambiente fica na assinatura.

## Quem cuida do quê

| Time de plataforma | Time do sistema |
| --- | --- |
| Hub, firewall, DNS privado | A sua VNet e o seu sistema |
| Políticas e hierarquia | Cumprir, ou pedir exceção |
| Onde os logs moram | O que registrar |
| Criar assinaturas | Usar e pagar a sua |

## Assinatura por pedido

O **subscription vending** é uma máquina de lanches: o time preenche nome, dono, centro de custo e ambiente, e recebe em minutos uma assinatura **já** com rede, papéis, orçamento e políticas.

```hcl assinatura.tf
variable "faturamento" {
  type        = string
  description = "ID do escopo de cobrança"
}

resource "azurerm_subscription" "loja_prod" {
  subscription_name = "sub-loja-prod"
  billing_scope_id  = var.faturamento
}

resource "azurerm_management_group" "online" {
  display_name = "Online"
}

resource "azurerm_management_group_subscription_association" "loja_prod" {
  management_group_id = azurerm_management_group.online.id
  subscription_id     = "/subscriptions/${azurerm_subscription.loja_prod.subscription_id}"
}
```

Basta entrar no grupo **Online** para herdar todas as regras dele.

## Montar a sua

A Microsoft mantém um **acelerador** e módulos prontos, em Bicep e em Terraform (*Azure Verified Modules*). Eles criam a hierarquia e dezenas de políticas.

```ramos
Qual é o seu tamanho?
Um sistema, um time -> Duas assinaturas, orçamento e cinco políticas
Alguns times -> Hierarquia simples e um hub pequeno
Dezenas de times ou auditoria pesada -> O acelerador completo
```

> [!nao] A fundação de um ano
>
> Há empresas que passam doze meses na landing zone perfeita sem um sistema no ar. Construa o suficiente para **um sistema real**, aprenda com ele e amplie.

> [!atencao] Políticas que quebram no primeiro dia
>
> Ligar `deny` em uma empresa que já tem mil recursos para todo mundo. Comece com `audit`, mostre os números, combine uma data e só então bloqueie.
