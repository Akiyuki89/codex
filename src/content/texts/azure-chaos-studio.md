> [!definicao]
>
> O **Azure Chaos Studio** provoca falhas **de propósito** e com controle: derruba uma zona, desliga VMs, atrasa a rede. Assim, você descobre se o sistema aguenta.

> [!analogia] Simulado de incêndio
>
> Ninguém espera o fogo para descobrir que a porta de emergência está trancada. Toca-se o alarme numa **terça-feira**, com todos avisados, e anota-se o que deu errado.

```animacao
simulado-de-incendio
```

## O método

```fluxo
Normal: 99,9% das compras em até 1 s
Hipótese: sem a zona 1, isso continua igual
Provocar a falha por 10 minutos
Observar
Corrigir o que surpreendeu, e repetir
```

O resultado mais valioso é a **surpresa**. *"A aplicação aguentou, mas o alerta não tocou."*

## Dois modelos

| | Workspaces | Experimentos (clássico) |
| --- | --- | --- |
| Você escolhe | Um **cenário** pronto, como *queda de zona* | Cada falha, uma a uma |
| Recursos | Descobertos sozinhos no escopo | Ligados um por um |
| Novidades | Sim | Só correções críticas |

Prefira os **Workspaces**. Use os experimentos clássicos quando o cenário que você quer ainda não existir.

O Terraform hoje cria o modelo **clássico**:

```hcl caos.tf
resource "azurerm_chaos_studio_target" "vm" {
  location           = azurerm_resource_group.loja.location
  target_resource_id = azurerm_linux_virtual_machine.relatorios.id
  target_type        = "Microsoft-VirtualMachine"
}

resource "azurerm_chaos_studio_capability" "desligar" {
  chaos_studio_target_id = azurerm_chaos_studio_target.vm.id
  capability_type        = "Shutdown-1.0"
}

resource "azurerm_chaos_studio_experiment" "sem_uma_vm" {
  name                = "sem-uma-vm"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location

  identity {
    type = "SystemAssigned"
  }

  selectors {
    name                    = "alvo"
    chaos_studio_target_ids = [azurerm_chaos_studio_target.vm.id]
  }

  steps {
    name = "desligar"

    branch {
      name = "unico"

      actions {
        action_type   = "continuous"
        duration      = "PT10M"
        selector_name = "alvo"
        urn           = azurerm_chaos_studio_capability.desligar.urn
        parameters    = { abruptShutdown = "true" }
      }
    }
  }
}

resource "azurerm_role_assignment" "caos" {
  scope                = azurerm_linux_virtual_machine.relatorios.id
  role_definition_name = "Virtual Machine Contributor"
  principal_id         = azurerm_chaos_studio_experiment.sem_uma_vm.identity[0].principal_id
}
```

A **identidade** é o limite do estrago: ela só derruba o que o papel dela alcança.

## Por onde começar

| Falha | O que costuma aparecer |
| --- | --- |
| Uma instância some | Sessão guardada na memória |
| Uma zona some | O banco estava numa zona só |
| Rede lenta para o banco | Faltava *timeout* |
| O cache some | O banco não aguenta sem ele |

> [!nao] Caos em sistema que já cai sozinho
>
> Se há incidente toda semana, você **já tem** a lista do que consertar. Faça isso primeiro. E nunca em produção sem aviso, sem horário combinado e sem um botão de **parar**.
