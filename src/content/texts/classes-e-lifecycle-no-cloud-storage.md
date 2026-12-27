> [!definicao]
>
> A **classe** de um objeto define o preço de guardar e o de ler. O **ciclo de vida** é a lista de regras que muda a classe ou apaga o objeto com o passar do tempo.

> [!analogia] A geladeira, o freezer e o depósito
>
> O leite de hoje fica na **geladeira**. A carne do mês, no **freezer**. A decoração de Natal, no **depósito** do outro lado da cidade: quase de graça, mas ir buscar custa a gasolina. Ninguém guarda leite no depósito.

```animacao
geladeira-e-deposito
```

## As quatro classes

Preços em São Paulo, por GB, em dezembro de 2026:

| Classe | Guardar, por mês | Ler | Tempo mínimo | Para |
| --- | --- | --- | --- | --- |
| **Standard** | US$ 0,035 | Grátis | Nenhum | Uso diário |
| **Nearline** | US$ 0,02 | US$ 0,01 | 30 dias | Lido uma vez por mês |
| **Coldline** | US$ 0,007 | US$ 0,02 | 90 dias | Lido a cada três meses |
| **Archive** | US$ 0,003 | US$ 0,05 | 365 dias | Guardado por obrigação |

Diferente de outras nuvens, a Archive **não** precisa ser "descongelada". Ela responde na hora. A trava é o preço.

```text
1 TB guardado por um mês e lido 3 vezes no período

Standard   1.000 × 0,035              =  US$ 35
Nearline   1.000 × 0,02  + 3.000 × 0,01 =  US$ 50   ← a "barata" saiu mais cara
```

## Regras

```hcl ciclo.tf
resource "google_storage_bucket" "notas_fiscais" {
  name                        = "loja-prod-notas-fiscais"
  location                    = "southamerica-east1"
  uniform_bucket_level_access = true

  versioning {
    enabled = true
  }

  lifecycle_rule {
    condition {
      age = 60
    }
    action {
      type          = "SetStorageClass"
      storage_class = "COLDLINE"
    }
  }

  lifecycle_rule {
    condition {
      age = 365
    }
    action {
      type          = "SetStorageClass"
      storage_class = "ARCHIVE"
    }
  }

  # versões antigas: fica só com as 3 últimas, por 30 dias
  lifecycle_rule {
    condition {
      num_newer_versions         = 3
      days_since_noncurrent_time = 30
    }
    action {
      type = "Delete"
    }
  }

  # envios que começaram e nunca terminaram
  lifecycle_rule {
    condition {
      age = 7
    }
    action {
      type = "AbortIncompleteMultipartUpload"
    }
  }
}
```

> [!atencao] Mudar a regra não freia na hora
>
> Uma alteração leva até **24 horas** para valer. Quem percebe que a regra de apagar está errada ainda pode perder objetos nesse meio tempo. O que salva é o *soft delete*.

> [!atencao] Milhões de arquivos pequenos
>
> Mudar de classe custa **por objeto**. Para arquivos de 5 KB, a mudança pode custar mais do que anos de economia. Junte-os em um arquivo só antes.

## Autoclass: ele decide

Com o **Autoclass**, cada objeto esfria sozinho quando ninguém o lê e volta à Standard quando é lido. Não há taxa de leitura nem multa por apagar cedo. Há uma pequena taxa de gestão por objeto.

```ramos
Como os arquivos são lidos
Sei, e segue um padrão claro -> Regras de ciclo de vida
Não faço ideia, ou varia muito -> Autoclass
Só arquivos pequenos e de vida curta -> Standard, sem regra
```

> [!dominio]
>
> A fatura tem três partes: **guardar**, **operações** e **saída** para a internet. Muita gente passa semanas ajustando classes e descobre que 80% do valor é saída, a US$ 0,19 por GB no Brasil. Nesse caso, a economia está em uma [CDN](/conceitos/cloud-cdn) na frente. Olhe a fatura por SKU antes de escolher o que otimizar.
