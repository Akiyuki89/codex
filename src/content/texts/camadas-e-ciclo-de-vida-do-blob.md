> [!definicao]
>
> As **camadas de acesso** trocam preço de **guardar** por preço de **usar**. O **ciclo de vida** é a regra que muda os arquivos de camada com o tempo.

> [!analogia] Roupa de inverno
>
> A camisa de hoje fica **na cadeira**. A de semana que vem, **no armário**. O casaco, na **caixa em cima do guarda-roupa**. O vestido de casamento, na casa da sua mãe: guardar não custa nada, mas buscar **leva um dia**.

```animacao
roupa-de-inverno
```

## As camadas

Preço por GB ao mês na Brazil South, com LRS (dez. 2026):

| | Hot | Cool | Cold | Archive |
| --- | --- | --- | --- | --- |
| Guardar 1 GB | US$ 0,0326 | US$ 0,0177 | US$ 0,0075 | US$ 0,0032 |
| Ler | Barato | Mais caro | Bem mais caro | Caro, e com espera |
| Permanência mínima | — | 30 dias | 90 dias | 180 dias |
| Tempo até abrir | Imediato | Imediato | Imediato | **Até 15 horas** |

> [!atencao] Permanência mínima
>
> Apagou um arquivo da cold com 10 dias? Você paga os **90**. Mandar para a camada fria algo que muda toda semana sai **mais caro** que deixar na hot.

## Automatizar

```hcl ciclo.tf
resource "azurerm_storage_management_policy" "notas" {
  storage_account_id = azurerm_storage_account.arquivos.id

  rule {
    name    = "notas-esfriam"
    enabled = true

    filters {
      blob_types   = ["blockBlob"]
      prefix_match = ["notas/"]
    }

    actions {
      base_blob {
        tier_to_cool_after_days_since_modification_greater_than = 30
        tier_to_cold_after_days_since_modification_greater_than = 90
        delete_after_days_since_modification_greater_than       = 1825 # 5 anos
      }

      # versões antigas também custam
      version {
        delete_after_days_since_creation = 90
      }

      snapshot {
        delete_after_days_since_creation_greater_than = 90
      }
    }
  }
}
```

A regra pode levar **até um dia** para começar a agir e trabalha aos poucos.

## Trazer do archive

```bash
az storage blob set-tier --account-name stlojaarquivos01 --auth-mode login \
  --container-name notas --name 2021/12/nf-991.pdf \
  --tier Hot --rehydrate-priority Standard
```

Com prioridade `Standard`, leva **até 15 horas**. Com `High`, arquivos de menos de 10 GB podem voltar em **menos de uma**, por um preço maior.

> [!nao] Archive para o backup que salva a empresa
>
> Se o plano é voltar em duas horas, um backup que leva 15 para abrir **não é um plano**. Além disso, o archive não funciona em contas com ZRS.

> [!sim] Não sei quem lê o quê
>
> Ligue a **smart tier**, que move cada arquivo conforme o uso, ou comece simples: tudo em hot, e cool depois de 30 dias. Só o apagamento das versões antigas já costuma cortar bastante.
