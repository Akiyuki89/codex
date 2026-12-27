> [!definicao]
>
> **Tags** são etiquetas `nome = valor` nos recursos. **Locks** são cadeados que impedem apagar ou alterar, mesmo por quem tem permissão.

> [!analogia] Mudança organizada
>
> A **tag** é a etiqueta na caixa: *"cozinha, da Ana, frágil"*. O **lock** é a fita com cadeado na caixa dos documentos: até quem mora na casa precisa **parar e abrir** antes de jogar fora.

```animacao
fita-com-cadeado
```

## Poucas tags, sempre as mesmas

| Tag | Exemplo | Responde |
| --- | --- | --- |
| `projeto` | `loja` | De qual sistema? |
| `ambiente` | `prod` | Posso desligar à noite? |
| `dono` | `time-pagamentos` | Quem eu chamo? |
| `centro_custo` | `cc-1020` | Quem paga? |

Com Terraform, defina uma vez e reaproveite:

```hcl tags.tf
locals {
  tags = {
    projeto      = "loja"
    ambiente     = "prod"
    dono         = "time-plataforma"
    centro_custo = "cc-1020"
  }
}

resource "azurerm_resource_group" "loja" {
  name     = "rg-loja-prod"
  location = "brazilsouth"
  tags     = local.tags
}

resource "azurerm_log_analytics_workspace" "loja" {
  name                = "log-loja-prod"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  tags                = merge(local.tags, { dono = "time-sre" })
}
```

> [!atencao] Tag não é herdada
>
> Colocar a tag no resource group **não** a coloca nos recursos. Para a fatura, o Cost Management tem a opção de herdar tags. Para o recurso de verdade, repita no código ou use uma [política](/conceitos/azure-policy) que copia a tag.

> [!nao] Segredo em tag
>
> Tags aparecem em relatórios, exportações e para qualquer pessoa com leitura. Nada de senha, e nada de dado pessoal.

## Os dois cadeados

| Lock | Ler | Alterar | Apagar |
| --- | --- | --- | --- |
| `CanNotDelete` | Sim | Sim | **Não** |
| `ReadOnly` | Sim | **Não** | **Não** |

```hcl lock.tf
resource "azurerm_management_lock" "dados" {
  name       = "nao-apagar"
  scope      = azurerm_resource_group.dados.id
  lock_level = "CanNotDelete"
  notes      = "Banco de produção. Fale com o time de plataforma."
}
```

O cadeado **desce**: colocado no grupo, vale para tudo o que está nele, inclusive o que for criado depois.

> [!atencao] ReadOnly morde
>
> Ele bloqueia operações que parecem leitura, mas são pedidos do tipo POST, como **listar as chaves** de uma conta de armazenamento. Coisas param de funcionar de um jeito estranho. Prefira `CanNotDelete`.

> [!dominio]
>
> Lock protege o **recurso**, não o **conteúdo**. Com `CanNotDelete` no servidor PostgreSQL, ninguém apaga o servidor, mas um `DROP TABLE` funciona do mesmo jeito. Para o conteúdo, existem backup, exclusão reversível e permissão mínima.
