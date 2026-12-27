> [!definicao]
>
> Criar a VM leva cinco minutos. **Operar** é o resto da vida dela: corrigir, vigiar, consertar e desligar quando ninguém usa.

> [!analogia] Ter um carro
>
> Comprar é um dia. Depois vêm **óleo, revisão, seguro** e lembrar de não deixar o farol ligado à noite.

## Correções com hora marcada

O **Azure Update Manager** verifica e instala atualizações em uma janela. Marque a VM para seguir a agenda:

```hcl manutencao.tf
resource "azurerm_maintenance_configuration" "domingo" {
  name                     = "mc-domingo"
  resource_group_name      = azurerm_resource_group.loja.name
  location                 = azurerm_resource_group.loja.location
  scope                    = "InGuestPatch"
  in_guest_user_patch_mode = "User"

  window {
    start_date_time = "2027-01-10 03:00"
    duration        = "03:00"
    time_zone       = "E. South America Standard Time"
    recur_every     = "1Week Sunday"
  }

  install_patches {
    reboot = "IfRequired"

    linux {
      classifications_to_include = ["Critical", "Security"]
    }
  }
}
```

Na VM, use `patch_mode = "AutomaticByPlatform"` e `bypass_platform_safety_checks_on_user_schedule_enabled = true`. Depois, associe a VM à configuração.

> [!atencao] Não atualize as duas juntas
>
> Se as VMs das zonas 1 e 2 reiniciam na mesma janela, você criou a própria queda. Use janelas diferentes.

## Consertar sem entrar

```bash
az vm run-command invoke --resource-group rg-loja-prod --name vm-relatorios \
  --command-id RunShellScript --scripts "df -h" "systemctl --failed"
```

## Não liga?

```fluxo
Ver a tela com o boot diagnostics
Olhar o Resource Health: o problema é do Azure?
Redeploy: muda para outra máquina física
Reparar o disco em uma VM auxiliar
```

```bash
az vm boot-diagnostics get-boot-log --resource-group rg-loja-prod --name vm-relatorios
az vm redeploy --resource-group rg-loja-prod --name vm-relatorios
```

O `redeploy` resolve muita coisa estranha, porque troca o computador por baixo. Ele **apaga o disco temporário**.

## Desligar à noite

```hcl desligar.tf
resource "azurerm_dev_test_global_vm_shutdown_schedule" "relatorios" {
  virtual_machine_id    = azurerm_linux_virtual_machine.relatorios.id
  location              = azurerm_resource_group.loja.location
  enabled               = true
  daily_recurrence_time = "1900"
  timezone              = "E. South America Standard Time"

  notification_settings {
    enabled = false
  }
}
```

Essa agenda só **desliga**. Uma máquina usada das 8h às 19h em dias úteis fica 55 das 168 horas da semana ligada: **um terço** do custo.

## A lista de uma VM saudável

- [ ] Sem IP público, com acesso pelo [Bastion](/conceitos/azure-bastion)
- [ ] Correções automáticas em janela conhecida
- [ ] [Backup](/conceitos/azure-backup) com **restauração testada**
- [ ] [Azure Monitor Agent](/conceitos/coleta-no-azure-monitor) enviando memória e disco
- [ ] Alerta de disco acima de 85%
- [ ] Tag de dono e de ambiente
