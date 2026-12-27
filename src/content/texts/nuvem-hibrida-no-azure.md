> [!definicao]
>
> Em uma **nuvem híbrida**, parte do sistema roda na sua empresa e parte no Azure, com rede, identidade e gestão em comum.

> [!analogia] Matriz e filiais
>
> A filial fica em outro prédio, com outro gerente. Mas o **crachá** é o mesmo, as **regras** são as mesmas, e o relatório chega na mesma mesa.

```animacao
matriz-e-filial
```

## As peças

| Peça | Faz |
| --- | --- |
| **[VPN ou ExpressRoute](/conceitos/vpn-gateway-e-expressroute)** | Liga as redes |
| **Azure Arc** | Mostra e governa, no Azure, servidores, clusters e SQL que estão **fora** |
| **Azure Local** | Roda VMs e AKS no **seu** hardware, com a gestão do Azure |
| **Entra Connect** ou **Cloud Sync** | Leva os usuários do Active Directory para o Entra ID |

O **Azure Local** é o antigo *Azure Stack HCI*. É cobrado por núcleo físico.

## O Arc na prática

Um agente no servidor abre uma conexão **de dentro para fora**. Pronto: ele aparece no portal como um recurso, com grupo, tags e papéis.

```bash
# no servidor, com o agente já instalado
sudo azcmagent connect --resource-group rg-filiais --location brazilsouth \
  --tenant-id "$AZURE_TENANT_ID" --subscription-id "$AZURE_SUBSCRIPTION_ID"
```

A partir daí, valem para ele [Azure Policy](/conceitos/azure-policy), Defender, Azure Monitor, atualizações e até **identidade gerenciada**. Um cluster Kubernetes da AWS também pode entrar.

## Por que ficar híbrido?

```ramos
Qual é o motivo?
Migração em andamento -> Híbrido, com data para acabar
Lei ou contrato prende o dado -> Azure Local ou o seu datacenter
Fábrica que não pode parar sem internet -> Processamento local
Medo de mudar -> Converse, não compre hardware
```

> [!atencao] Endereços repetidos
>
> A empresa usa `10.0.0.0/16`, e a VNet também. As redes **não se ligam**. Escolha faixas do Azure que não existam em nenhuma filial, **antes** da primeira VNet.

> [!nao] A aplicação aqui, o banco lá
>
> Cada tela faz 80 consultas, e cada uma leva 20 ms de ida e volta: **1,6 segundo** só de estrada. Mova juntos quem conversa muito.
