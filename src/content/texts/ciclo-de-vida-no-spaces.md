> [!definicao]
>
> Uma **regra de ciclo de vida** (*lifecycle rule*) manda o Spaces **apagar sozinho** o que passou do prazo. O **versionamento** guarda a versão anterior de um objeto quando alguém o troca ou apaga.

> [!analogia] A geladeira com etiqueta
>
> Cada pote recebe uma etiqueta com a data. No domingo, tudo o que venceu vai para o lixo, sem ninguém precisar decidir pote por pote. O versionamento é a **foto** que você tira da receita antes de riscar algo nela: se estragar, a anterior está lá.

```animacao
geladeira-com-etiqueta-digitalocean
```

## As duas coisas juntas

```hcl ciclo.tf
resource "digitalocean_spaces_bucket" "copias" {
  name   = "quiosque-copias"
  region = "nyc3"
  acl    = "private"

  versioning {
    enabled = true
  }

  lifecycle_rule {
    id      = "apagar-backups-velhos"
    enabled = true
    prefix  = "banco/diario/"

    expiration {
      days = 30
    }

    noncurrent_version_expiration {
      days = 7
    }
  }

  lifecycle_rule {
    id                                     = "limpar-envios-pela-metade"
    enabled                                = true
    abort_incomplete_multipart_upload_days = 2
  }
}
```

Lendo a primeira regra: em `banco/diario/`, o que tem mais de 30 dias é apagado, e a versão antiga vive mais 7 dias.

## O que é cada parte

| Parte | Faz |
| --- | --- |
| `prefix` | Limita a regra a um começo de nome |
| `expiration` | Prazo do objeto atual |
| `noncurrent_version_expiration` | Prazo das versões antigas |
| `abort_incomplete_multipart_upload_days` | Limpa pedaços de um envio que não terminou |

Envio pela metade não aparece na listagem, mas ocupa espaço. O Spaces limpa sozinho depois de 30 dias; a regra adianta isso.

## Desfazer um engano

Com versionamento, **apagar** só coloca uma marca por cima. O arquivo parece sumido, mas a versão anterior existe:

```bash
aws s3api list-object-versions --bucket quiosque-copias \
  --prefix banco/diario/2026-12-20.dump \
  --endpoint-url https://nyc3.digitaloceanspaces.com
```

Apagando a marca (*delete marker*) pela identificação dela, o arquivo volta. O versionamento só se liga pela API ou pelo Terraform, e não pelo painel.

## Guardar por anos

O **Cold Storage** custa US$ 0,007 por GiB ao mês, contra US$ 0,02 (27/12/2026). Em troca:

- cada objeto paga ao menos **30 dias**;
- ler de volta custa US$ 0,01 por GiB;
- objeto menor que 128 KiB é cobrado como 128 KiB;
- não tem CDN nem acesso público.

O Spaces não move um objeto de Standard para Cold por regra. São buckets diferentes, e a cópia é sua, com o `rclone`.

> [!sim] Uma rotina para backup
>
> Diários por 30 dias, no Standard. O do primeiro dia do mês, no Cold, por um ano. É pouco dinheiro e cobre quase todo susto.

> [!nao] Regra sem prefixo em bucket misto
>
> Uma regra de 30 dias sem `prefix` vale para o bucket inteiro. Se as fotos dos clientes estiverem lá, elas somem em um mês. Separe por bucket.

> [!atencao] Regra errada não tem desfazer
>
> A limpeza não pergunta. Teste a regra em um bucket de mentira e ligue o versionamento **antes** dela no bucket de verdade.
