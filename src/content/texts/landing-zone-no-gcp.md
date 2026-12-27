> [!definicao]
>
> Uma **landing zone** é a base de uma organização no Google Cloud: identidade, hierarquia, rede, segurança, registros e cobrança, prontos **antes** do primeiro sistema.

> [!analogia] O loteamento
>
> Antes de vender os lotes, abrem-se as **ruas**, passam a **água** e a **luz**, e escrevem-se as regras da obra. Quem compra um lote só constrói. Sem isso, cada um cava o próprio poço, e a rua **não passa** entre as casas.

```animacao
loteamento-gcp
```

## O que decidir

| Assunto | Pergunta | Resposta comum |
| --- | --- | --- |
| **Pessoas** | De onde vêm as contas? | Cloud Identity, ligado ao login da empresa, com grupos |
| **Hierarquia** | Por time ou por ambiente? | Pastas por ambiente, projetos por sistema |
| **Rede** | Cada um com a sua? | [Shared VPC](/conceitos/shared-vpc), uma por ambiente |
| **Segurança** | O que é proibido? | [Organization Policy](/conceitos/organization-policy) |
| **Registros** | Onde fica a auditoria? | Um projeto central, que ninguém apaga |
| **Custo** | Quem paga? | *Labels* obrigatórios e orçamento por projeto |

```arvore
loja.example/
├── comum/
│   ├── loja-terraform     # state e contas que aplicam
│   ├── loja-auditoria     # registros de todos
│   └── loja-observa       # painéis de todos
├── rede/
│   ├── loja-rede-prod     # a VPC compartilhada
│   └── loja-rede-teste
├── producao/
│   ├── loja-prod
│   └── loja-dados-prod
├── teste/
│   └── loja-teste
└── laboratorio/           # livre, com orçamento pequeno
```

## As primeiras travas

```hcl travas.tf
locals {
  travas = [
    "iam.disableServiceAccountKeyCreation", # sem chaves para vazar
    "compute.requireOsLogin",               # SSH pela identidade
    "compute.skipDefaultNetworkCreation",   # sem a rede aberta de fábrica
    "storage.publicAccessPrevention",       # sem bucket público
    "sql.restrictPublicIp",                 # sem banco na internet
  ]
}

resource "google_org_policy_policy" "travas" {
  for_each = toset(local.travas)
  name     = "organizations/123456789012/policies/${each.key}"
  parent   = "organizations/123456789012"

  spec {
    rules {
      enforce = "TRUE"
    }
  }
}
```

Organizações novas já nascem com várias destas ligadas. Confira antes: `gcloud org-policies list --organization=123456789012`.

## A ordem de montar

**Uma camada de cada vez**

```fluxo
Contas, grupos e dois administradores de emergência
O projeto do Terraform, com o bucket do state
Pastas, políticas e auditoria central
Rede, DNS e saída para a internet
A fábrica de projetos para os times
```

A primeira camada é feita à mão. Da segunda em diante, só por código.

> [!atencao] O tamanho certo
>
> Uma startup com um time precisa de: organização, três projetos, as cinco travas, um orçamento e Terraform. Uma tarde de trabalho. O modelo completo do Google foi pensado para **empresas grandes e reguladas**: leia, e copie só o que faz falta.

> [!nao] Seis meses de fundação, nenhum sistema no ar
>
> A base perfeita que ninguém usa é só um atraso. Suba um sistema de verdade na segunda semana. É ele que mostra o que falta.

> [!dominio]
>
> Quase tudo aqui se ajusta depois, menos três coisas, que doem para mudar: a **faixa de IPs**, a **divisão em projetos**, porque recursos raramente mudam de projeto, e o **nome** dos projetos, que é para sempre. Gaste o tempo nelas.
