> [!definicao]
>
> O **Microsoft Defender for Cloud** faz duas coisas: confere se a sua nuvem está **bem configurada** e avisa quando algo parece **ataque**.

> [!analogia] Vistoria e alarme
>
> A **vistoria** passa e anota: *"janela do fundo sem tranca"*. O **alarme** toca quando alguém **está** na janela. Você quer os dois, mas a tranca custa menos.

```animacao
vistoria-e-alarme
```

## As duas metades

| | Postura (CSPM) | Proteção (planos Defender) |
| --- | --- | --- |
| Pergunta | *"Está bem trancado?"* | *"Tem alguém entrando?"* |
| Exemplo | Storage aberto ao público | Download estranho do Storage |
| Preço | Básico **grátis**; avançado pago | Por recurso protegido |

## Ligar com critério

```hcl defender.tf
resource "azurerm_security_center_contact" "seguranca" {
  name                = "default"
  email               = "seguranca@loja.example"
  alert_notifications = true
  alerts_to_admins    = true
}

resource "azurerm_security_center_subscription_pricing" "planos" {
  for_each = toset(["KeyVaults", "Arm", "Containers"])

  tier          = "Standard"
  resource_type = each.key
}

resource "azurerm_security_center_subscription_pricing" "storage" {
  tier          = "Standard"
  resource_type = "StorageAccounts"
  subplan       = "DefenderForStorageV2"

  extension {
    name = "OnUploadMalwareScanning"

    additional_extension_properties = {
      CapGBPerMonthPerStorageAccount = "100" # teto de gasto
    }
  }
}
```

> [!atencao] Ligar tudo de uma vez
>
> Cada plano cobra **por servidor, por conta, por milhão de chamadas**. Comece pelo que guarda dado sensível. A procura por vírus em arquivos cobra por GB: use o teto.

## Por onde começar na lista

A primeira visita mostra 200 recomendações. Não ande de cima para baixo:

1. O que está **exposto à internet** e tem falha grave.
2. **Contas** sem MFA e com poder demais.
3. **Segredos** em código ou em VM.
4. O resto, um grupo por semana.

O plano avançado (**Defender CSPM**) desenha o **caminho do ataque**: *esta VM pública tem uma falha, e a identidade dela lê este banco*. É isso que decide a ordem.

## Regra vira trava

A mesma falha três meses seguidos não precisa de mais um lembrete. Precisa de uma [Azure Policy](/conceitos/azure-policy) que **impeça** a criação.

> [!sim] Também olha para fora
>
> Ele se conecta à AWS, ao GCP e ao GitHub, e mostra tudo na mesma lista.
