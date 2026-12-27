> [!definicao]
>
> Tudo no Azure mora em uma **hierarquia de caixas**. Permissões e políticas aplicadas em uma caixa **descem** para tudo o que está dentro dela.

> [!analogia] Endereço completo
>
> **Tenant** é a empresa. **Grupo de gerenciamento** é o departamento. **Assinatura** é a conta de luz de cada sala. **Resource group** é a gaveta. **Recurso** é o objeto na gaveta.
>
> Se o diretor proíbe fumar no prédio, ninguém precisa repetir a regra em cada gaveta.

```animacao
regra-que-desce
```

## Os cinco níveis

| Nível | O que é | Serve para |
| --- | --- | --- |
| **Tenant** do Entra ID | A empresa: pessoas, grupos e aplicativos | Identidade |
| **Management group** | Agrupa assinaturas, com até 6 níveis | Regras para muitas assinaturas |
| **Subscription** (assinatura) | Fronteira de **cobrança, cota e isolamento** | Separar ambientes e times |
| **Resource group** | Recursos com o **mesmo ciclo de vida** | Criar e apagar juntos |
| **Resource** | A VM, o banco, a rede | O trabalho em si |

> [!dominio]
>
> O tenant e as assinaturas são mundos separados que se conhecem. Uma assinatura **confia** em um só tenant, e um tenant pode ter milhares de assinaturas. Ser administrador do tenant **não** dá, por si só, acesso aos recursos: são dois sistemas de permissão.

## Um desenho que funciona

```arvore
loja/ # grupo raiz da empresa
├── plataforma/ # o que serve a todos
│   ├── assinatura-rede
│   └── assinatura-logs
├── cargas/ # os sistemas
│   ├── assinatura-loja-prod
│   └── assinatura-loja-dev
└── laboratorio/ # testes, com limite de gasto
    └── assinatura-estudos
```

## Com Terraform

```hcl hierarquia.tf
resource "azurerm_management_group" "empresa" {
  name         = "mg-loja"
  display_name = "Loja"
}

resource "azurerm_management_group" "cargas" {
  name                       = "mg-cargas"
  display_name               = "Cargas"
  parent_management_group_id = azurerm_management_group.empresa.id

  # assinaturas que passam a herdar tudo o que for aplicado aqui
  subscription_ids = [var.subscription_id]
}
```

```bash
az account management-group list --output table
az account management-group show --name mg-loja --expand --recurse
```

## Quando criar outra assinatura

```ramos
Preciso de...
Outra fatura ou outro orçamento -> Outra assinatura
Produção isolada dos testes -> Outra assinatura
Mais cota ou passar de 980 resource groups -> Outra assinatura
Só organizar os recursos de um sistema -> Outro resource group
```

> [!nao] Uma assinatura para tudo
>
> O estagiário que tem permissão no ambiente de teste acaba com permissão em produção, porque é tudo o mesmo lugar. E um teste de carga consome a cota de vCPU da loja. Separe **antes**: mover recursos entre assinaturas depois é possível, mas cheio de exceções.

> [!atencao] Poucos níveis
>
> O limite é 6, mas 2 ou 3 bastam. Copiar o organograma da empresa parece lógico até a próxima reorganização, que costuma ser em março.
