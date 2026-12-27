> [!definicao]
>
> O Blob guarda várias cópias contra **falha de disco**. Contra **gente**, as defesas são outras: lixeira, histórico e trava.

> [!analogia] Documento no escritório
>
> A **lixeira** guarda o papel por 14 dias. O **versionamento** guarda cada rascunho. O **cofre do cartório** (*imutável*) não devolve o papel a ninguém antes do prazo, **nem ao dono**.

```animacao
cofre-do-cartorio
```

## Cada defesa e o seu alvo

| Aconteceu | Quem salva |
| --- | --- |
| Apagaram um arquivo | **Soft delete** de blobs |
| Apagaram o contêiner inteiro | **Soft delete** de contêineres |
| Gravaram por cima | **Versionamento** |
| Um script estragou mil arquivos | **Point-in-time restore** |
| Um invasor quer apagar tudo | **Imutabilidade** |
| Apagaram a **conta** | Uma [trava](/conceitos/tags-e-locks-no-azure) e uma cópia em outra conta |

## Voltar no tempo

```bash
# a lixeira
az storage blob undelete --account-name stlojaarquivos01 --auth-mode login \
  --container-name notas --name 2026/12/nf-991.pdf

# tudo que começa com produtos/42, como era às 14h
az storage blob restore --account-name stlojaarquivos01 --resource-group rg-loja-prod \
  --time-to-restore 2026-12-26T14:00:00Z \
  --blob-range produtos/42 produtos/43
```

O segundo exige versionamento, *change feed* e soft delete ligados **antes** do acidente.

## Ninguém apaga: imutabilidade

```hcl imutavel.tf
resource "azurerm_storage_container" "auditoria" {
  name               = "auditoria"
  storage_account_id = azurerm_storage_account.arquivos.id
}

resource "azurerm_storage_container_immutability_policy" "auditoria" {
  storage_container_resource_manager_id = azurerm_storage_container.auditoria.id
  immutability_period_in_days           = 365
  protected_append_writes_enabled       = true
  locked                                = false # teste assim primeiro
}
```

- **Por tempo:** ninguém altera nem apaga até o prazo.
- **Legal hold:** sem prazo, até alguém autorizado tirar. Serve para processos na Justiça.

> [!atencao] Travar não tem volta
>
> Com `locked = true`, **ninguém** reduz o prazo: nem você, nem a Microsoft. A conta também não pode ser apagada. Se errar para 3.650 dias, vai pagar por dez anos. Teste destravado, e trave só depois de conferir.

> [!dominio]
>
> A melhor defesa contra sequestro de dados junta três coisas: cópia **imutável**, em **outra assinatura**, com **outras pessoas** autorizadas. Se o invasor virar administrador da primeira, não alcança a segunda.

> [!sim] O mínimo para qualquer conta
>
> Soft delete de 14 dias em blobs e contêineres, versionamento ligado e uma regra que apaga versões com mais de 90 dias.
