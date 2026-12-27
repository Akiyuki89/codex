> [!definicao]
>
> **Labels** são pares de chave e valor que **descrevem** um recurso, úteis para filtrar e dividir a conta. **Tags** também são pares, mas **mandam**: políticas e regras de firewall decidem com base nelas.

> [!analogia] Adesivo e crachá
>
> A **label** é um adesivo na caixa: "cozinha", "frágil". Qualquer um cola, e ela só informa. A **tag** é um **crachá**: alguém autorizado emite, e portas se abrem ou se fecham por causa dele.

```animacao
adesivo-e-cracha
```

## Lado a lado

| | Label | Tag |
| --- | --- | --- |
| Serve para | Achar e cobrar | Permitir e proibir |
| Quem define | Cada recurso, na hora | A organização ou o projeto, antes |
| Quem pode usar | Quem edita o recurso | Só quem tem permissão na **tag** |
| Desce para os filhos? | Não | Sim |
| Limite por recurso | 64 | 50 anexadas direto |
| Aparece na fatura? | Sim | Sim |

## Labels que valem a pena

| Chave | Exemplo | Pergunta que responde |
| --- | --- | --- |
| `ambiente` | `prod` | Quanto custa o teste? |
| `time` | `pagamentos` | De quem é isto? |
| `sistema` | `loja` | Posso apagar? |
| `centro-custo` | `cc-102` | Quem paga? |

Só entram letras minúsculas, números, `_` e `-`. O acento é aceito, mas evite.

```hcl labels.tf
provider "google" {
  project = "loja-prod"
  region  = "southamerica-east1"

  # vale para tudo que este código criar
  default_labels = {
    ambiente     = "prod"
    time         = "plataforma"
    centro-custo = "cc-102"
  }
}
```

> [!atencao] Etiqueta não volta no tempo
>
> A label só aparece na fatura **a partir do dia** em que foi posta. Etiquetar em dezembro não explica novembro.

## Uma tag que manda

```hcl tags.tf
resource "google_tags_tag_key" "ambiente" {
  parent      = data.google_organization.loja.name
  short_name  = "ambiente"
  description = "Ambiente do recurso, usado nas politicas"
}

resource "google_tags_tag_value" "prod" {
  parent     = google_tags_tag_key.ambiente.id
  short_name = "prod"
}

# crachá na pasta: todos os projetos dali herdam
resource "google_tags_tag_binding" "producao" {
  parent    = "//cloudresourcemanager.googleapis.com/${google_folder.raiz["Producao"].name}"
  tag_value = google_tags_tag_value.prod.id
}
```

Agora dá para escrever uma permissão que só vale onde existe `ambiente=prod`, como em [deny e conditions](/conceitos/deny-e-conditions-no-gcp).

## A terceira etiqueta: network tag

As VMs têm ainda as **network tags**, um texto simples como `web`, usado por regras antigas de firewall. O problema: **qualquer pessoa que edita a VM** pode colar `web` nela e abrir a porta para si mesma.

> [!sim] No firewall, prefira a tag controlada
>
> A tag de recurso tem dono e registro de quem usou. A network tag é um adesivo que abre porta. Veja em [firewall do Google Cloud](/conceitos/firewall-do-gcp).

> [!nao] Vinte labels obrigatórias
>
> Ninguém preenche, ou preenche com `x`. Quatro que sempre existem valem mais que vinte que às vezes existem.
