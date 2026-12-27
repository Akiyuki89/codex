> [!definicao]
>
> Um **projeto** é a caixa onde os recursos moram. Ele define **quem** entra, **quais APIs** estão ligadas, **quanto** pode ser usado e **quem paga**.

> [!analogia] A loja com chave própria
>
> Cada projeto é uma loja do shopping: tem **chave**, **relógio de luz** e **alvará** próprios. O funcionário da padaria não abre a farmácia, e o gasto de uma não se mistura com o da outra.
>
> Fechou a loja? Vai tudo o que está dentro.

## Os três nomes

| Nome | Exemplo | Muda? | Onde aparece |
| --- | --- | --- | --- |
| **Nome** | `Loja Produção` | Sim, à vontade | Só no console |
| **ID** | `loja-prod` | **Nunca** | Comandos, URLs, Terraform |
| **Número** | `482910337562` | Nunca | Contas internas do Google e algumas permissões |

O ID tem de 6 a 30 caracteres, com letras minúsculas, números e hífens, e é **único no mundo inteiro**. Como `loja-prod` provavelmente já tem dono, o costume é acrescentar um sufixo aleatório.

> [!atencao] O ID é público
>
> Ele aparece em endereços e mensagens de erro. Não ponha nome de cliente nem informação sigilosa nele.

## Como dividir

```ramos
Um projeto ou dois?
Ambientes diferentes, como produção e teste -> Dois projetos
Times diferentes, com permissões diferentes -> Dois projetos
Duas partes da mesma aplicação, do mesmo time -> Um projeto só
Um experimento de uma tarde -> Um projeto só dele, apagado no fim
```

Projeto não custa nada. O que custa é o que se põe nele. Então separar sai de graça, e juntar demais sai caro.

## Criar um projeto pronto para usar

```hcl projeto.tf
resource "random_id" "sufixo" {
  byte_length = 2
}

resource "google_project" "app" {
  name            = "Loja Producao"
  project_id      = "loja-prod-${random_id.sufixo.hex}"
  folder_id       = google_folder.raiz["Producao"].name
  billing_account = data.google_billing_account.loja.id

  # sem a rede "default", que já vem com portas abertas
  auto_create_network = false

  # o Terraform se recusa a apagar o projeto por engano
  deletion_policy = "PREVENT"

  labels = {
    ambiente = "prod"
    time     = "loja"
  }
}

resource "google_project_service" "app" {
  for_each = toset(["compute.googleapis.com", "run.googleapis.com", "sqladmin.googleapis.com"])
  project  = google_project.app.project_id
  service  = each.value

  disable_on_destroy = false
}
```

## A rede que vem de brinde

Todo projeto novo ganha uma rede chamada `default`, com uma sub-rede por região e regras que aceitam SSH e RDP **do mundo inteiro**. Ela existe para facilitar o primeiro dia. Em empresa, não a deixe nascer: use `auto_create_network = false` ou a política `compute.skipDefaultNetworkCreation`.

## Apagar

```bash
gcloud projects delete loja-dev       # para tudo agora
gcloud projects undelete loja-dev     # dá para voltar atrás por 30 dias
```

> [!atencao] Voltar o projeto não garante os dados
>
> Alguns recursos somem antes dos 30 dias. O Cloud Storage é o exemplo mais citado. A lixeira do projeto não é backup.

> [!dominio]
>
> Para impedir que alguém apague um projeto importante, existe a **lien**, um cadeado contra exclusão: `gcloud alpha resource-manager liens create`. A rede compartilhada cria uma automaticamente no projeto dono da rede.
