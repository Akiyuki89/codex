> [!definicao]
>
> Um **resource group** é uma caixa que guarda recursos com o **mesmo ciclo de vida**: eles são criados, atualizados e apagados juntos.

> [!analogia] Caixa de mudança
>
> Ninguém faz uma caixa só com *coisas de vidro* da casa toda. Faz **"cozinha"**, **"quarto"**. Assim dá para levar, ou jogar fora, a cozinha inteira de uma vez.

```animacao
caixa-da-cozinha
```

## Como agrupar

```ramos
Quando eu apagar este sistema...
Estes recursos vão junto -> Mesmo resource group
Este é usado por outros sistemas -> Outro grupo, compartilhado
Este guarda dados que devem sobreviver -> Outro grupo, com cadeado
```

Um arranjo comum para a loja:

| Grupo | Dentro | Muda |
| --- | --- | --- |
| `rg-loja-rede-prod` | VNet, sub-redes, DNS | Quase nunca |
| `rg-loja-dados-prod` | PostgreSQL, Storage | Pouco, com cuidado |
| `rg-loja-app-prod` | Container Apps, Redis | Toda semana |

## Criar

```hcl grupos.tf
resource "azurerm_resource_group" "dados" {
  name     = "rg-loja-dados-prod"
  location = "brazilsouth"
}
```

```bash
az group create --name rg-loja-dados-prod --location brazilsouth
az resource list --resource-group rg-loja-dados-prod --output table
```

## O que confunde

- **A região do grupo não obriga os recursos.** Um grupo em Brazil South pode ter um recurso em East US. A região dele é onde ficam os **metadados**. Se aquela região cair, os recursos seguem de pé, mas você pode não conseguir **alterá-los**.
- **Não dá para renomear.** Dá para mover recursos para outro grupo, com várias exceções.
- **Grupo não é rede.** Dois recursos no mesmo grupo não se enxergam por causa disso. Quem liga é a VNet.
- **Grupos que aparecem sozinhos** são criados por serviços como o AKS (`MC_...`) e o Network Watcher. Não mexa neles à mão.

> [!atencao] Terraform protege você, até certo ponto
>
> Por padrão, o provider **se recusa** a destruir um resource group que ainda tenha recursos que ele não conhece. Desligar essa proteção (`prevent_deletion_if_contains_resources = false`) é cômodo em laboratório e perigoso em produção.

> [!nao] Apagar "só para ver"
>
> `az group delete` leva **tudo**, inclusive o banco. Poucos serviços têm lixeira. Em grupos com dados, use um [cadeado](/conceitos/tags-e-locks-no-azure).
