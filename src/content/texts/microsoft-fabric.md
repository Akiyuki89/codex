> [!definicao]
>
> O **Microsoft Fabric** junta, em um só produto, a ingestão, o data lake, o Spark, o *data warehouse*, o tempo real e o **Power BI**.

> [!analogia] Escritório mobiliado
>
> Databricks, Data Factory e Storage são **móveis avulsos**: você escolhe, monta e combina. O Fabric é a **sala pronta**: mesa, luz e internet funcionando. Menos escolhas, e muito mais rápido para começar.

```animacao
escritorio-mobiliado
```

## As peças

| Peça | Faz |
| --- | --- |
| **OneLake** | Um só lago, em Delta, para a empresa |
| **Data Factory** | Traz os dados |
| **Lakehouse** | Arquivos e tabelas, com Spark |
| **Warehouse** | Tabelas, com SQL |
| **Real-Time Intelligence** | Eventos, com [KQL](/conceitos/kql) |
| **Power BI** | Painéis |

Todos leem **a mesma cópia**. O **Direct Lake** deixa o Power BI ler o lago sem importar os dados. Os **atalhos** (*shortcuts*) apontam para um ADLS, S3 ou Google Cloud Storage sem copiar.

## Criar a capacidade

```hcl fabric.tf
variable "dono_do_fabric" {
  type        = string
  description = "E-mail de quem administra a capacidade"
}

resource "azurerm_fabric_capacity" "loja" {
  name                   = "fabricloja"
  resource_group_name    = azurerm_resource_group.loja.name
  location               = azurerm_resource_group.loja.location
  administration_members = [var.dono_do_fabric]

  sku {
    name = "F2"
    tier = "Fabric"
  }
}
```

O número é a quantidade de **unidades de capacidade** (CU). Na Brazil South (dez. 2026), cada uma custa **US$ 0,28 por hora**. Um **F2** ligado o mês inteiro sai por cerca de **US$ 409**.

## Uma caixa-d'água para todos

A capacidade é **compartilhada**. O notebook pesado de alguém pode deixar o painel da diretoria lento. O Fabric *suaviza* os picos, emprestando do futuro. Se a dívida cresce demais, ele **freia** todo mundo.

> [!sim] Separe quem não pode esperar
>
> Uma capacidade para os painéis da empresa, outra para experimentos. E **pause** a de experimentos à noite: pausada, não cobra processamento, só o armazenamento.

## Licenças, o detalhe caro

| Capacidade | Quem só **lê** painéis precisa de |
| --- | --- |
| Menor que F64 | Licença Pro, **cada pessoa** |
| **F64** ou maior | Licença gratuita |

Com poucas pessoas, F pequeno e licenças Pro. Com centenas de leitores, faça a conta do F64.

## Fabric ou Databricks?

```ramos
Quem vai usar?
Analistas de negócio e Power BI -> Fabric
Engenheiros de dados, muito Spark e ML -> Databricks
Os dois, em uma empresa grande -> Os dois, sobre o mesmo lago
```

> [!atencao] Peça para testar
>
> Há uma **avaliação de 60 dias**, sem cartão. Faça o seu caso real nela antes de comprar capacidade.
