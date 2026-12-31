> [!definicao]
>
> O **state** é um arquivo JSON em que o Terraform anota tudo que criou: o endereço no código, o identificador na nuvem e os valores de cada campo.

> [!analogia] O caderno do veterinário
>
> Na ficha está: “Rex, da dona Ana, **chip 7731**”. O chip liga o nome ao cachorro de verdade. Sem o caderno, o veterinário vê um cachorro na rua e não sabe de quem é.

```animacao
chip-do-cachorro-terraform
```

## Abrindo

```hcl main.tf
resource "random_pet" "servidor" {}
```

```bash
cat terraform.tfstate
```

```json
{
  "version": 4,
  "terraform_version": "1.17.3",
  "serial": 1,
  "lineage": "ae675e85-1866-90f6-ab9a-4351a83e5e43",
  "outputs": {},
  "resources": [
    {
      "mode": "managed",
      "type": "random_pet",
      "name": "servidor",
      "provider": "provider[\"registry.terraform.io/hashicorp/random\"]",
      "instances": [
        {
          "schema_version": 0,
          "attributes": {
            "id": "patient-hawk",
            "keepers": null,
            "length": 2,
            "prefix": null,
            "separator": "-"
          },
          "sensitive_attributes": [],
          "identity_schema_version": 0
        }
      ]
    }
  ],
  "check_results": null
}
```

## Parte por parte

| Campo | O que é |
| --- | --- |
| `version` | O formato do arquivo |
| `terraform_version` | Quem escreveu por último |
| `serial` | Um contador. Aumenta a cada mudança |
| `lineage` | O “sobrenome”. Nasce com o arquivo e nunca muda |
| `outputs` | As [respostas](/conceitos/outputs-no-terraform) do projeto |
| `resources` | A lista de tudo que foi criado |

`serial` e `lineage` são a proteção contra confusão. Se você tentar gravar um arquivo **mais velho**, ou de **outra família**, o Terraform recusa.

## Por que não perguntar tudo à nuvem?

- A nuvem não sabe que aquele servidor é o `servidor` do **seu** código.
- Ela tem coisas que não são suas. Como saber quais apagar?
- Perguntar por mil recursos leva minutos. O caderno responde na hora.

## Sem o caderno

```text terraform plan, sem o arquivo de estado
  # random_pet.servidor will be created
Plan: 1 to add, 0 to change, 0 to destroy.
```

Ele quer criar **outro**. O primeiro continua existindo e cobrando, e o Terraform esqueceu dele.

> [!nao] Abrir o arquivo e “ajeitar” um valor
>
> Uma vírgula fora do lugar, e o projeto inteiro para. Use os [comandos de state](/conceitos/comandos-de-state).

> [!atencao] `sensitive` não protege aqui
>
> Uma senha marcada como sensível está em texto puro neste arquivo. Quem lê o estado lê a senha.
