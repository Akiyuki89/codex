> [!definicao]
>
> Uma **revisão** é uma foto do serviço: imagem, variáveis, memória, tudo. Publicar cria uma nova. As antigas continuam guardadas e podem voltar a receber gente.

> [!analogia] O novo prato do cardápio
>
> O chef não troca o cardápio inteiro de uma vez. Primeiro prova na cozinha (tag). Depois serve para **uma mesa em cada dez**. Ninguém passou mal? Vai para todas. Alguém reclamou? Volta o prato antigo, que **ainda está no fogão**.

```animacao
prato-novo-gcp
```

## Publicar com calma

```bash
# 1. cria a revisão, sem ninguém nela, com um endereço de teste
gcloud run deploy api --region=southamerica-east1 \
  --image=southamerica-east1-docker.pkg.dev/loja-prod/imagens/api:1.5.0 \
  --no-traffic --tag=teste

# 2. testou em https://teste---api-....run.app? Libera 10%
gcloud run services update-traffic api --region=southamerica-east1 \
  --to-tags=teste=10

# 3. tudo bem depois de meia hora? Todos
gcloud run services update-traffic api --region=southamerica-east1 \
  --to-latest
```

## Voltar

```bash
gcloud run revisions list --service=api --region=southamerica-east1

gcloud run services update-traffic api --region=southamerica-east1 \
  --to-revisions=api-00041-xyz=100
```

> [!atencao] Depois do rollback, a próxima publicação não aparece
>
> Ao apontar o tráfego para uma revisão pelo **nome**, você desligou o "sempre a mais nova". A publicação seguinte fica com 0%. Quando consertar, rode `--to-latest` para religar.

## No Terraform

```hcl trafego.tf
resource "google_cloud_run_v2_service" "vitrine" {
  name     = "vitrine"
  location = "southamerica-east1"

  template {
    # nome próprio, para poder citar a revisão abaixo
    revision = "vitrine-v15"
    containers {
      image = "southamerica-east1-docker.pkg.dev/loja-prod/imagens/vitrine:15"
    }
  }

  traffic {
    type     = "TRAFFIC_TARGET_ALLOCATION_TYPE_REVISION"
    revision = "vitrine-v14"
    percent  = 90
  }

  traffic {
    type     = "TRAFFIC_TARGET_ALLOCATION_TYPE_REVISION"
    revision = "vitrine-v15"
    percent  = 10
    tag      = "nova"
  }
}
```

> [!sim] Decida quem manda na imagem
>
> Se a esteira publica com `gcloud` e a infraestrutura usa Terraform, os dois brigam: o próximo `apply` devolve a imagem antiga. Deixe a versão com um deles. O costume é o Terraform ignorar, com `ignore_changes` na imagem.

> [!dominio]
>
> A divisão é **por pedido**, e não por pessoa: o mesmo cliente pode ver a versão nova e, no clique seguinte, a velha. Se a tela muda, isso incomoda. Ligue a **afinidade de sessão**, que tenta manter cada um na mesma cópia, ou faça a escolha com uma *feature flag* no código.
