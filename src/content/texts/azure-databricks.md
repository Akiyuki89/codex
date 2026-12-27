> [!definicao]
>
> O **Azure Databricks** é uma plataforma de dados baseada em **Apache Spark**: engenharia de dados, SQL, aprendizado de máquina e IA sobre o seu data lake.

> [!analogia] Contar feijões
>
> Um saco de cem quilos para contar. Sozinho, uma semana. Com cinquenta pessoas, cada uma pega um **punhado**, conta, e alguém **soma**. O Spark reparte, espera e soma.

```animacao
contar-feijoes
```

## Criar

```hcl databricks.tf
resource "azurerm_databricks_workspace" "loja" {
  name                        = "dbw-loja-prod"
  resource_group_name         = azurerm_resource_group.loja.name
  location                    = azurerm_resource_group.loja.location
  sku                         = "premium"
  managed_resource_group_name = "rg-dbw-loja-gerenciado"

  custom_parameters {
    no_public_ip = true
  }
}
```

> [!atencao] Só existe Premium
>
> Desde **abril de 2026**, não se criam mais *workspaces* Standard, e os antigos começaram a ser convertidos para Premium em outubro. Tutoriais com `sku = "standard"` não servem mais.

O que vai **dentro** (clusters, jobs, permissões) usa outro provider do Terraform, o `databricks/databricks`.

## Do bronze à prata

```py prata.py
from pyspark.sql import functions as F
from delta.tables import DeltaTable

novos = (
    spark.read.json("abfss://bronze@stdadosloja.dfs.core.windows.net/pedidos/ano=2026/mes=12/dia=27/")
    .withColumn("total", F.col("total").cast("decimal(12,2)"))
    .withColumn("criado_em", F.to_timestamp("criado_em"))
    .filter(F.col("id").isNotNull())
    .dropDuplicates(["id"])
)

prata = DeltaTable.forName(spark, "loja.prata.pedidos")
(
    prata.alias("p")
    .merge(novos.alias("n"), "p.id = n.id")
    .whenMatchedUpdateAll()
    .whenNotMatchedInsertAll()
    .execute()
)
```

O `merge` atualiza quem existe e insere quem é novo. Por isso, rodar duas vezes **não duplica**.

## Quem pode ver o quê

O **Unity Catalog** organiza tudo em três níveis: `catálogo.esquema.tabela`.

```sql permissoes.sql
GRANT USE CATALOG ON CATALOG loja TO `analistas`;
GRANT USE SCHEMA, SELECT ON SCHEMA loja.ouro TO `analistas`;
```

Os analistas leem o ouro, e nem sabem onde ficam os arquivos.

## A conta

Você paga **duas** coisas: as VMs, para o Azure, e as **DBUs**, a unidade do Databricks. O jeito mais comum de gastar à toa:

| Desperdício | Correção |
| --- | --- |
| Cluster aberto a noite toda | Desligar após 15 minutos parado |
| Job rodando em cluster interativo | *Job cluster*, que é mais barato |
| Máquina enorme para um CSV | Um só nó, ou nem use Spark |

> [!nao] Spark para dez mil linhas
>
> Repartir o trabalho também custa. Para dados que cabem no seu computador, um banco ou um script em Python acaba **antes** de o cluster ligar.
