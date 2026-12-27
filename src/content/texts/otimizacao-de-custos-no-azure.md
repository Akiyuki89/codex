> [!definicao]
>
> **Otimizar custos** é pagar só pelo que entrega valor, sem piorar o que o cliente sente.

> [!analogia] Torneira pingando
>
> Antes de trocar de fornecedor de água, feche a **torneira** que pinga. Depois veja se precisa mesmo de uma **piscina**. Só então negocie o **preço**.

```animacao
torneira-piscina-preco
```

## 1. A torneira: o que ninguém usa

```bash
# discos que não estão presos a nenhuma VM
az graph query --graph-query "resources | where type =~ 'microsoft.compute/disks' and properties.diskState == 'Unattached' | project name, resourceGroup, gb = properties.diskSizeGB" --output table

# IPs públicos sem uso
az graph query --graph-query "resources | where type =~ 'microsoft.network/publicipaddresses' and isnull(properties.ipConfiguration) and isnull(properties.natGateway) | project name, resourceGroup" --output table
```

| Suspeito comum | Por mês, aproximado |
| --- | --- |
| Azure Firewall Standard de um teste | Perto de US$ 900 |
| Application Gateway esquecido | Centenas |
| Bastion ligado para uso raro | Cerca de US$ 140 |
| Discos de VMs apagadas | Pinga para sempre |

> [!atencao] VM parada que cobra
>
> Desligar **por dentro** do sistema deixa a VM *Stopped*, e **ela continua cobrando**. Precisa estar *Stopped (deallocated)*: use `az vm deallocate` ou o botão **Stop** do portal. O disco cobra nos dois casos.

## 2. O horário

De segunda a sexta, das 8h às 20h, são 60 das 168 horas da semana. Desligar o resto corta **64%** do processamento de desenvolvimento.

```hcl desligar.tf
resource "azurerm_dev_test_global_vm_shutdown_schedule" "noite" {
  virtual_machine_id    = azurerm_linux_virtual_machine.relatorios.id
  location              = azurerm_resource_group.loja.location
  enabled               = true
  daily_recurrence_time = "2000"
  timezone              = "E. South America Standard Time"

  notification_settings {
    enabled = false
  }
}
```

Isso só **desliga**. Para ligar de manhã, use uma [Function](/conceitos/azure-functions) com hora marcada, ou deixe que cada um ligue a sua.

## 3. A piscina: o tamanho

O **Azure Advisor** aponta VMs quase paradas e sugere outro tamanho. Ele olha CPU e rede, mas **não vê a memória** por dentro: confira antes.

- Família mais **nova** costuma dar mais pelo mesmo preço.
- **ARM** (`p` no nome, como em `D2ps_v6`) custa menos, e Node.js, Python e Java rodam bem.
- `B`, que acumula créditos, serve para quem fica parado a maior parte do tempo.

## 4. A arquitetura

| Troca | Porque |
| --- | --- |
| VM de um site calmo → [Container Apps](/conceitos/azure-container-apps) | Vai a zero |
| Banco lendo a mesma coisa → [cache](/conceitos/azure-managed-redis) | Banco menor |
| Imagens saindo do servidor → [Front Door](/conceitos/azure-front-door) | Menos tráfego e máquina |
| Arquivos antigos em *Hot* → [camada fria](/conceitos/camadas-e-ciclo-de-vida-do-blob) | O arquivo morto custa uma fração por GB |

## 5. O desconto

Só agora, com tudo no tamanho certo, compre [reservas ou savings plan](/conceitos/reservas-e-savings-plan).

> [!nao] Economizar no lugar errado
>
> Tirar a segunda zona para poupar US$ 60, e perder um dia de vendas. Antes de cortar, pergunte **o que aquilo protege**. Redundância e backup não são desperdício.

> [!sim] Uma hora por mês
>
> Na primeira segunda-feira, o time olha os cinco maiores custos e escolhe **um** para reduzir. Em um ano, isso vale mais que um grande projeto de economia.
