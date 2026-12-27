> [!definicao]
>
> O **Azure Data Factory** (ADF) move e coordena dados: copia de bancos, arquivos e APIs, na ordem e no horário definidos, sem você administrar servidores.

> [!analogia] Transportadora
>
> Há a **rota** (*pipeline*), as **paradas** (*atividades*), os **endereços** (*datasets*), as **chaves dos portões** (*linked services*) e o **caminhão** (*integration runtime*).

```animacao
caminhao-da-noite
```

## Criar

```hcl fabrica.tf
resource "azurerm_data_factory" "loja" {
  name                            = "adf-loja-prod"
  resource_group_name             = azurerm_resource_group.loja.name
  location                        = azurerm_resource_group.loja.location
  managed_virtual_network_enabled = true
  public_network_enabled          = false

  identity {
    type = "SystemAssigned"
  }
}

resource "azurerm_role_assignment" "adf_escreve" {
  scope                = "${azurerm_storage_account.dados.id}/blobServices/default/containers/bronze"
  role_definition_name = "Storage Blob Data Contributor"
  principal_id         = azurerm_data_factory.loja.identity[0].principal_id
}
```

As pipelines costumam ser montadas na tela do ADF e guardadas no **Git**. O Terraform cria a fábrica, e os times desenham as rotas.

## O caminhão certo

```ramos
Onde está o dado?
Na nuvem, acessível -> Azure IR
Em um banco com private endpoint -> Azure IR em rede gerenciada
Dentro da empresa, atrás do firewall -> Self-hosted IR
```

O *self-hosted* é um programa em uma máquina **sua**. Ele só faz chamadas **para fora**, então ninguém precisa abrir porta de entrada. Use dois, para não depender de um.

## Trazer só o que mudou

```fluxo
Ler a marca: última atualização copiada, 27/12 às 02:00
Copiar o que mudou depois dela
Gravar na pasta do dia
Só então avançar a marca
```

```sql so-o-novo.sql
SELECT *
FROM pedidos
WHERE atualizado_em > '2026-12-27T02:00:00Z'
  AND atualizado_em <= '2026-12-28T02:00:00Z';
```

As **duas** pontas da janela importam. Sem a de cima, o que muda durante a cópia pode ser contado duas vezes ou perdido.

> [!sim] Rodar de novo sem medo
>
> A cópia do dia 27 deve **substituir** a pasta `dia=27`, e nunca acrescentar. Assim, repetir uma falha dá o mesmo resultado.

## Disparar

| Gatilho | Quando |
| --- | --- |
| **Agenda** | Todo dia às 2h |
| **Janela** (*tumbling window*) | Uma execução por período, inclusive os que faltaram |
| **Evento** | Um arquivo chegou no Storage |

> [!atencao] ADF não é Spark
>
> Ele é ótimo para **mover e coordenar**. Para transformações pesadas, mande o [Databricks](/conceitos/azure-databricks), o SQL ou o Fabric fazer, e só espere o resultado.

> [!dominio]
>
> O **Data Factory do Fabric** é a geração seguinte, com menos peças para configurar. Quem começa hoje já dentro do [Fabric](/conceitos/microsoft-fabric) deve usá-lo. O ADF continua a escolha para quem precisa de rede privada fina, Terraform e SSIS.
