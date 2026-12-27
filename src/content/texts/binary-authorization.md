> [!definicao]
>
> A **Binary Authorization** confere cada imagem **no momento de rodar**, no GKE e no Cloud Run. Se ela não cumpre a regra, o contêiner não sobe.

> [!analogia] O lacre do remédio
>
> A farmácia não abre cada caixa. Ela confere o **lacre** da fábrica. Caixa sem lacre não vai para a prateleira, mesmo que o conteúdo seja bom. E o lacre é daquela caixa: não dá para tirar e colar em **outra**.

```animacao
lacre-do-remedio-gcp
```

## A política

```hcl politica.tf
resource "google_binary_authorization_policy" "loja" {
  # imagens que o próprio Google usa no cluster
  global_policy_evaluation_mode = "ENABLE"

  # tudo o que veio do nosso repositório de terceiros aprovados
  admission_whitelist_patterns {
    name_pattern = "southamerica-east1-docker.pkg.dev/loja-prod/terceiros/**"
  }

  # o resto precisa do carimbo da esteira
  default_admission_rule {
    evaluation_mode         = "REQUIRE_ATTESTATION"
    enforcement_mode        = "DRYRUN_AUDIT_LOG_ONLY" # depois: ENFORCED_BLOCK_AND_AUDIT_LOG
    require_attestations_by = [google_binary_authorization_attestor.esteira.name]
  }
}

resource "google_kms_crypto_key" "carimbo" {
  name     = "carimbo-de-imagem"
  key_ring = google_kms_key_ring.loja.id
  purpose  = "ASYMMETRIC_SIGN"

  version_template {
    algorithm = "EC_SIGN_P256_SHA256"
  }
}

data "google_kms_crypto_key_version" "carimbo" {
  crypto_key = google_kms_crypto_key.carimbo.id
}

resource "google_container_analysis_note" "esteira" {
  name = "esteira"
  attestation_authority {
    hint {
      human_readable_name = "Esteira de entrega da loja"
    }
  }
}

resource "google_binary_authorization_attestor" "esteira" {
  name = "esteira"
  attestation_authority_note {
    note_reference = google_container_analysis_note.esteira.name
    public_keys {
      id = data.google_kms_crypto_key_version.carimbo.id
      pkix_public_key {
        public_key_pem      = data.google_kms_crypto_key_version.carimbo.public_key[0].pem
        signature_algorithm = data.google_kms_crypto_key_version.carimbo.public_key[0].algorithm
      }
    }
  }
}
```

## Carimbar, na esteira

Depois dos testes e da varredura:

```bash
R=southamerica-east1-docker.pkg.dev/loja-prod/imagens/api
D=$(gcloud artifacts docker images describe "$R:1.4.2" --format='value(image_summary.digest)')

gcloud beta container binauthz attestations sign-and-create \
  --artifact-url="$R@$D" \
  --attestor=esteira \
  --keyversion-project=loja-prod \
  --keyversion-location=southamerica-east1 \
  --keyversion-keyring=loja \
  --keyversion-key=carimbo-de-imagem \
  --keyversion=1
```

> [!atencao] Publique pelo digest
>
> A assinatura é do `sha256:...`, e não da tag. Um deploy com `api:1.4.2` é recusado, porque a tag pode mudar de lugar. Use `api@sha256:...` no manifesto. O [Cloud Deploy](/conceitos/cloud-deploy) faz a troca sozinho.

## Ligar

| Onde | Como |
| --- | --- |
| GKE | `binary_authorization` no cluster, com `PROJECT_SINGLETON_POLICY_ENFORCE` |
| Cloud Run | `binary_authorization { use_default = true }` no serviço |
| Todos, sem exceção | Uma [Organization Policy](/conceitos/organization-policy) que obrigue |

## A emergência

São 3h, a esteira está fora do ar, e a correção precisa subir. No Kubernetes, um rótulo no Pod, `image-policy.k8s.io/break-glass: "true"`, deixa passar. O uso aparece nos registros: ponha um **alerta** nele.

> [!nao] Bloquear no primeiro dia
>
> Você vai descobrir que o agente de monitoramento, o ingress e três imagens antigas não têm carimbo. Fique em `DRYRUN_AUDIT_LOG_ONLY` até uma semana inteira sem surpresas.

> [!dominio]
>
> O carimbo só vale se a **esteira** for confiável. Se qualquer pessoa roda um build que assina, o lacre virou adesivo. Só a conta de serviço da esteira usa a chave, e a esteira só constrói o que está no ramo principal e revisado. É esse conjunto que o padrão **SLSA** descreve em níveis.
