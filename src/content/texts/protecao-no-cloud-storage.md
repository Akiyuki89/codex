> [!definicao]
>
> O Cloud Storage não perde os seus arquivos: ele foi feito para uma durabilidade de **onze noves**. O perigo é outro: **alguém apagar**. As três proteções deste artigo cuidam disso.

> [!analogia] Lixeira, caderno e cofre
>
> A **lixeira** guarda por uns dias o que você jogou fora. O **caderno à caneta** mostra o que estava escrito antes. O **cofre com hora marcada** não abre antes do dia, nem com o dono gritando.

```animacao
lixeira-e-cofre
```

## Qual protege do quê

| Problema | Soft delete | Versionamento | Retenção |
| --- | --- | --- | --- |
| Apaguei sem querer | **Sim** | **Sim** | Impede de apagar |
| Gravei por cima | **Sim** | **Sim** | Impede de gravar |
| Apagaram o bucket inteiro | **Sim** | Não | Impede |
| Invasor com permissão de administrador | Em parte | Não | **Só se travada** |
| A lei exige guardar 5 anos | Não | Não | **Sim** |

## Recuperar

```bash
# o que está na lixeira
gcloud storage ls gs://loja-prod-fotos/produtos/ --soft-deleted --recursive

# traz de volta: o número é a geração do objeto
gcloud storage restore gs://loja-prod-fotos/produtos/8412.jpg#1735171200000000

# apagaram o bucket? Também tem volta
gcloud storage ls --buckets --soft-deleted
```

O **soft delete** vem ligado em bucket novo, com **7 dias**. Dá para escolher de 3 a 90, ou desligar.

> [!atencao] A lixeira é cobrada
>
> O objeto apagado continua custando o preço da classe dele até sair de lá. Em um bucket de arquivos temporários, que são criados e apagados o dia todo, isso pode **multiplicar** a conta. Nesse, desligue.

## O cofre

```hcl cofre.tf
resource "google_storage_bucket" "auditoria" {
  name                        = "loja-prod-auditoria"
  location                    = "southamerica-east1"
  uniform_bucket_level_access = true
  public_access_prevention    = "enforced"

  retention_policy {
    retention_period = 157788000 # 5 anos, em segundos
    is_locked        = false     # true NÃO TEM VOLTA
  }

  encryption {
    default_kms_key_name = google_kms_crypto_key.dados.id
  }
}
```

Nenhum objeto pode ser apagado ou trocado antes de cinco anos. Com `is_locked = true`, ninguém mais **reduz nem remove** a regra, nem o administrador, nem o suporte.

> [!nao] Travar para experimentar
>
> Você pagará por cinco anos por aqueles arquivos de teste, sem poder apagá-los. O projeto também fica preso enquanto o bucket existir. Teste com a política destravada e com prazo de minutos.

Se cada arquivo precisa do **seu** prazo, use a retenção por objeto, que se liga na criação do bucket.

## A chave é sua

Com **CMEK**, os objetos são cifrados com uma chave do seu [Cloud KMS](/conceitos/cloud-kms). Desativar a chave torna tudo ilegível na hora.

> [!atencao] A conta que usa a chave não é a sua
>
> Quem cifra é o **agente de serviço** do Cloud Storage. Se ele não tem `roles/cloudkms.cryptoKeyEncrypterDecrypter` na chave, a criação do bucket falha com uma mensagem que cita uma conta que você nunca viu.

> [!dominio]
>
> Nada disso é **backup**, porque tudo mora no mesmo projeto. Quem tem poder sobre o projeto pode desligar a proteção não travada e esperar. Para o que não pode ser perdido, copie para um bucket em **outro projeto**, com outros administradores e com retenção travada.
