> [!definicao]
>
> Proteger o registro é responder a três perguntas: **quem pode guardar**, **quem pode pegar** e **o que há dentro** do que foi guardado.

> [!analogia] O recall do carro
>
> A fábrica vende o carro sem saber de defeito nenhum. Meses depois, descobrem que o freio falha. Quem comprou precisa ser **avisado**. A imagem é igual: ela não mudou, mas o mundo descobriu algo sobre uma peça dela.

```animacao
recall-da-imagem
```

## Quem pode o quê

| Quem | Papel |
| --- | --- |
| A esteira de entrega | `roles/artifactregistry.writer` |
| Cloud Run, GKE e VMs | `roles/artifactregistry.reader` |
| O time | `roles/artifactregistry.reader` |
| Ninguém, no dia a dia | `roles/artifactregistry.admin` |

```hcl acesso.tf
# no repositório, e não no projeto inteiro
resource "google_artifact_registry_repository_iam_member" "esteira" {
  location   = google_artifact_registry_repository.imagens.location
  repository = google_artifact_registry_repository.imagens.name
  role       = "roles/artifactregistry.writer"
  member     = google_service_account.deploy.member
}

resource "google_artifact_registry_repository_iam_member" "maquinas" {
  location   = google_artifact_registry_repository.imagens.location
  repository = google_artifact_registry_repository.imagens.name
  role       = "roles/artifactregistry.reader"
  member     = google_service_account.vm.member
}
```

> [!atencao] ImagePullBackOff em outro projeto
>
> A imagem mora no projeto `loja-ferramentas`, e o cluster, no `loja-prod`. Quem baixa é a conta de serviço **dos nós** do cluster. É ela que precisa do papel de leitura no repositório do outro projeto.

## A varredura

Com a API do **Artifact Analysis** ligada, cada imagem enviada é examinada. Ela compara os pacotes do sistema e das linguagens com as listas públicas de falhas, as **CVEs**.

```hcl varredura.tf
resource "google_project_service" "varredura" {
  service = "containerscanning.googleapis.com"
}
```

```bash
gcloud artifacts docker images describe \
  southamerica-east1-docker.pkg.dev/loja-prod/imagens/api:1.4.2 \
  --show-package-vulnerability
```

A varredura automática é **cobrada por imagem** enviada. Em repositórios de teste com centenas de builds por dia, desligue-a no próprio repositório, com `vulnerability_scanning_config`.

## O que fazer com o resultado

```ramos
Apareceu uma falha crítica
Existe versão corrigida? -> Atualize a imagem base e refaça
Não existe, e o pacote não é usado? -> Tire o pacote da imagem
Não existe, e é usado? -> Reduza a exposição e anote um prazo
```

> [!sim] Comece com uma base pequena
>
> Uma imagem *distroless* ou *slim* tem dezenas de pacotes, no lugar de centenas. Não é truque para o relatório ficar bonito: o que não está lá não pode ser explorado.

> [!nao] Barrar a entrega por qualquer falha
>
> Sempre haverá uma falha média sem correção. Se tudo barra, o time aprende a desligar a regra. Barre as **críticas com correção disponível**, e acompanhe o resto.

> [!dominio]
>
> A análise contínua para nas imagens que ninguém baixa há **30 dias**. Uma VM ligada há seis meses, com a imagem baixada no primeiro dia, roda algo que não aparece mais no relatório. Reconstrua e publique as imagens com regularidade, mesmo sem mudança no código.

Para que só imagens aprovadas **rodem**, o passo seguinte é a [Binary Authorization](/conceitos/binary-authorization).
