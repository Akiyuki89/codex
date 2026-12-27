> [!definicao]
>
> O **Azure Data Lake Storage** (ADLS) é o [Blob Storage](/conceitos/azure-blob-storage) com **pastas de verdade** e permissão por pasta. É feito para guardar e processar muitos dados.

> [!analogia] Da horta à mesa
>
> A caixa chega com terra (**bronze**). Alguém lava e separa (**prata**). O chef monta o prato (**ouro**). E a caixa original fica guardada: se o prato sair errado, dá para refazer.

```animacao
horta-a-mesa
```

## As três camadas

```arvore
stdadosloja/
├── bronze/ # como chegou, sem mexer
│   └── pedidos/ano=2026/mes=12/dia=27/
├── prata/ # limpo, sem repetidos, com tipos certos
│   └── pedidos/
└── ouro/ # respostas prontas para o negócio
    └── vendas_por_dia/
```

- **Bronze** nunca é corrigido. É a prova do que chegou.
- **Prata** é onde os times de dados trabalham.
- **Ouro** é o que o painel lê.

## Criar

```hcl lago.tf
resource "azurerm_storage_account" "dados" {
  name                            = "stdadosloja"
  resource_group_name             = azurerm_resource_group.loja.name
  location                        = azurerm_resource_group.loja.location
  account_tier                    = "Standard"
  account_replication_type        = "ZRS"
  is_hns_enabled                  = true # liga as pastas de verdade
  shared_access_key_enabled       = false
  allow_nested_items_to_be_public = false
}

resource "azurerm_storage_data_lake_gen2_filesystem" "camada" {
  for_each = toset(["bronze", "prata", "ouro"])

  name               = each.key
  storage_account_id = azurerm_storage_account.dados.id
}
```

> [!atencao] Decida no começo
>
> Ligar o *hierarchical namespace* depois exige uma migração, e **não dá para desligar**. Alguns recursos do Blob comum, como o versionamento, não existem com ele.

## Por que pastas de verdade?

No Blob comum, `pedidos/2026/` é só parte do nome. Renomear a pasta copia **cada arquivo**. Aqui, é uma operação só. O Spark renomeia pastas o tempo todo, então isso muda tudo.

## Quem pode ler

| Camada de permissão | Vale para |
| --- | --- |
| **Papel** (RBAC) | A conta ou o contêiner **inteiro** |
| **ACL** | Uma pasta ou um arquivo |

> [!nao] A ACL não consegue tirar
>
> O Azure olha o **papel primeiro**. Quem tem *Storage Blob Data Reader* no contêiner lê tudo, mesmo que a ACL da pasta de salários diga que não. Para restringir por pasta, **não dê** o papel.

## Formato do arquivo

| | CSV | Parquet | Delta |
| --- | --- | --- | --- |
| Lê só as colunas pedidas | Não | Sim | Sim |
| Tamanho | Grande | Pequeno | Pequeno |
| Atualizar e apagar linhas | Não | Não | **Sim** |
| Voltar no tempo | Não | Não | **Sim** |

> [!atencao] Um milhão de arquivos de 10 KB
>
> Cada arquivo tem um custo para abrir. A consulta passa mais tempo abrindo que lendo. Junte em arquivos de **128 MB a 1 GB**.
