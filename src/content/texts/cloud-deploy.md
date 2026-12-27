> [!definicao]
>
> O **Cloud Deploy** leva uma versão pronta por uma sequência de ambientes, no **Cloud Run** ou no **GKE**. Ele guarda o que foi publicado, onde, quando e quem aprovou.

> [!analogia] A estreia da peça
>
> O mesmo elenco e o mesmo texto passam pela **sala de ensaio**, pelo **ensaio geral** e pela **estreia**. Ninguém reescreve o texto no camarim. Na estreia, o diretor dá o **sinal**, e a primeira noite tem **pouca gente**.

```animacao
noite-de-estreia
```

## O pipeline

```hcl entrega.tf
resource "google_clouddeploy_target" "teste" {
  name     = "teste"
  location = "southamerica-east1"
  run {
    location = "projects/loja-teste/locations/southamerica-east1"
  }
}

resource "google_clouddeploy_target" "producao" {
  name             = "producao"
  location         = "southamerica-east1"
  require_approval = true # alguém precisa dizer sim
  run {
    location = "projects/loja-prod/locations/southamerica-east1"
  }
}

resource "google_clouddeploy_delivery_pipeline" "api" {
  name     = "api"
  location = "southamerica-east1"

  serial_pipeline {
    stages {
      target_id = google_clouddeploy_target.teste.name
      profiles  = ["teste"]
    }
    stages {
      target_id = google_clouddeploy_target.producao.name
      profiles  = ["producao"]
      strategy {
        canary {
          runtime_config {
            cloud_run {
              automatic_traffic_control = true
            }
          }
          canary_deployment {
            percentages = [10, 50] # depois, 100
            verify      = true
          }
        }
      }
    }
  }
}
```

O que muda entre os ambientes, como memória e variáveis, fica em arquivos do serviço, um para cada perfil:

```yaml skaffold.yaml
apiVersion: skaffold/v4beta7
kind: Config
metadata:
  name: api
deploy:
  cloudrun: {}
profiles:
  - name: teste
    manifests:
      rawYaml: [servico-teste.yaml]
    verify: &fumaca
      - name: fumaca
        container:
          name: fumaca
          image: curlimages/curl
          command: ["sh", "-c"]
          args: ["curl --fail --retry 5 $CLOUD_RUN_SERVICE_URLS/saude"]
  - name: producao
    manifests:
      rawYaml: [servico-producao.yaml]
    verify: *fumaca
```

## O dia a dia

```bash
# congela a versão e publica no primeiro ambiente
gcloud deploy releases create api-7f3a21c \
  --delivery-pipeline=api --region=southamerica-east1 \
  --images=api=southamerica-east1-docker.pkg.dev/loja-prod/imagens/api@sha256:7d865e959b2466918c9863afca942d0fb89d7c9ac0c99bafc3749504ded97730

# leva a mesma versão para o próximo
gcloud deploy releases promote --release=api-7f3a21c \
  --delivery-pipeline=api --region=southamerica-east1

# volta à anterior
gcloud deploy targets rollback producao \
  --delivery-pipeline=api --region=southamerica-east1
```

Na produção, o lançamento **para** em cada fase, 10% e 50%, até alguém mandar avançar. Uma **automação** pode avançar sozinha depois de um tempo sem alertas.

> [!atencao] A verificação de fumaça testa o quê?
>
> Bater em `/saude` diz que o programa subiu. Ela não diz que o pagamento funciona. Faça a verificação passar por **um caminho de verdade**, com dados de teste.

> [!atencao] O banco não volta junto
>
> O rollback troca o **programa**. Se a versão nova apagou uma coluna, a antiga quebra. Mude o banco em dois tempos: primeiro **acrescente**, e só remova quando nenhuma versão usar mais.

## Preciso disso?

| Situação | Use |
| --- | --- |
| Um serviço, um ambiente | `gcloud run deploy` na esteira |
| Vários ambientes, com aprovação e histórico | **Cloud Deploy** |
| Tudo no Kubernetes, com o Git mandando | Argo CD ou Config Sync |

> [!dominio]
>
> O pipeline com um só alvo não paga. Com mais de um, há uma mensalidade por pipeline **ativo** no mês, além dos minutos de Cloud Build que cada etapa consome. Em troca, você ganha a resposta pronta para a pergunta da auditoria: "quem aprovou o que está em produção agora?".
