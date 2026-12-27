> [!definicao]
>
> O **Sensitive Data Protection**, antes chamado de **Cloud DLP**, encontra dados sensíveis e os transforma. Ele reconhece CPF, cartão, telefone, e-mail e muito mais, pelo formato e pelo contexto.

> [!analogia] O funcionário com a caneta preta
>
> Antes de publicar um documento, alguém lê tudo e **tarja** os nomes. Este funcionário lê um milhão de páginas por hora, e pode **trocar cada nome por um apelido fixo**: "Pessoa 7" é sempre a mesma, e você nunca sabe quem é.

```animacao
tarja-preta-gcp
```

## Encontrar e mascarar

```ts tarja.ts
import { DlpServiceClient } from "@google-cloud/dlp";

const dlp = new DlpServiceClient();

export async function tarjar(texto: string) {
  const [resposta] = await dlp.deidentifyContent({
    parent: "projects/loja-prod/locations/southamerica-east1",
    inspectConfig: {
      infoTypes: [
        { name: "BRAZIL_CPF_NUMBER" },
        { name: "EMAIL_ADDRESS" },
        { name: "CREDIT_CARD_NUMBER" },
      ],
      minLikelihood: "POSSIBLE",
    },
    deidentifyConfig: {
      infoTypeTransformations: {
        transformations: [{ primitiveTransformation: { replaceWithInfoTypeConfig: {} } }],
      },
    },
    item: { value: texto },
  });
  return resposta.item?.value ?? "";
}

// "Meu CPF é 529.982.247-25"  →  "Meu CPF é [BRAZIL_CPF_NUMBER]"
```

Um bom lugar para isso é **antes** de gravar a conversa do atendimento ou de mandar um texto para um modelo de IA.

## Os jeitos de esconder

| Jeito | CPF vira | Dá para voltar? | Serve para |
| --- | --- | --- | --- |
| **Apagar** | `[CPF]` | Não | Registros, chamados |
| **Mascarar** | `***.***.***-25` | Não | Tela de atendimento |
| **Código com chave** | `AX7f9...`, sempre igual | Sim, com a chave | Cruzar tabelas |
| **Generalizar** | Idade 34 vira "30 a 40" | Não | Pesquisa e estatística |

## Vigiar o que chega

```hcl vigia.tf
resource "google_data_loss_prevention_job_trigger" "entrada" {
  parent       = "projects/loja-prod/locations/southamerica-east1"
  display_name = "Arquivos de entrada, toda semana"

  triggers {
    schedule {
      recurrence_period_duration = "604800s"
    }
  }

  inspect_job {
    storage_config {
      cloud_storage_options {
        file_set {
          url = "gs://${google_storage_bucket.notas.name}/**"
        }
        # uma amostra: 10% dos arquivos, 1 MB de cada
        files_limit_percent  = 10
        bytes_limit_per_file = 1048576
      }
      timespan_config {
        enable_auto_population_of_timespan_config = true # só o que é novo
      }
    }

    inspect_config {
      min_likelihood = "LIKELY"
      info_types {
        name = "BRAZIL_CPF_NUMBER"
      }
      info_types {
        name = "CREDIT_CARD_NUMBER"
      }
    }

    actions {
      publish_summary_to_cscc {}
    }
  }
}
```

> [!atencao] Cobrado por GB examinado
>
> Varrer 50 TB de uma vez assusta na fatura. A amostra quase sempre responde à pergunta que importa, "**tem** CPF aqui?". O modo de descoberta faz isso sozinho para a organização inteira.

> [!nao] Achar que ele encontra tudo
>
> Um número de 11 dígitos pode ser CPF ou telefone, e um CPF escrito por extenso passa. O serviço reduz o risco. Ele não substitui saber **por que** você guarda aquele dado.

> [!dominio]
>
> Tirar o nome não torna um dado anônimo. CEP, data de nascimento e sexo, juntos, identificam boa parte das pessoas. Pela LGPD, dado que pode ser **ligado de volta** continua sendo pessoal, e o código com chave cai nesse caso. Trate a chave com o mesmo cuidado do CPF.
