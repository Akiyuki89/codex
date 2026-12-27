> [!definicao]
>
> O **Identity-Aware Proxy** (IAP) fica na frente de uma aplicação e só deixa passar quem fez **login** e tem **permissão**. A aplicação não precisa de tela de senha.

> [!analogia] O prédio com crachá em cada sala
>
> A VPN é a **porta do prédio**: entrou, anda por tudo. O IAP põe um leitor **em cada sala**. A Ana abre o financeiro, o Beto não. E a mesma Ana, em um computador desconhecido, pode ser barrada.

```animacao
cracha-em-cada-sala
```

## Ligar em um painel interno

No Cloud Run, é um campo:

```hcl painel.tf
resource "google_cloud_run_v2_service" "painel" {
  name        = "painel"
  location    = "southamerica-east1"
  iap_enabled = true

  template {
    containers {
      image = "southamerica-east1-docker.pkg.dev/loja-prod/imagens/painel:3"
    }
  }
}

# quem pode abrir
resource "google_iap_web_cloud_run_service_iam_member" "financeiro" {
  project                = "loja-prod"
  location               = "southamerica-east1"
  cloud_run_service_name = google_cloud_run_v2_service.painel.name
  role                   = "roles/iap.httpsResourceAccessor"
  member                 = "group:financeiro@loja.example"
}

# quem chama o serviço é o IAP, e não a pessoa
data "google_project" "painel" {}

resource "google_cloud_run_v2_service_iam_member" "iap" {
  name     = google_cloud_run_v2_service.painel.name
  location = "southamerica-east1"
  role     = "roles/run.invoker"
  member   = "serviceAccount:service-${data.google_project.painel.number}@gcp-sa-iap.iam.gserviceaccount.com"
}
```

Para VMs e GKE, ele se liga no serviço de back-end do balanceador.

## Quem é a pessoa

A cada pedido, o IAP manda um cabeçalho **assinado** com a identidade. Confira a assinatura, sempre:

```ts quem.ts
import { createRemoteJWKSet, jwtVerify } from "jose";

const chaves = createRemoteJWKSet(new URL("https://www.gstatic.com/iap/verify/public_key-jwk"));
const publico = "/projects/123456789012/locations/southamerica-east1/services/painel";

export async function quemPediu(cabecalho: string | undefined) {
  if (!cabecalho) throw new Error("não veio pelo IAP");

  const { payload } = await jwtVerify(cabecalho, chaves, {
    issuer: "https://cloud.google.com/iap",
    audience: publico, // o token foi feito para ESTA aplicação
  });
  return String(payload["email"]);
}

// uso: await quemPediu(pedido.headers["x-goog-iap-jwt-assertion"])
```

> [!atencao] Existe um cabeçalho mais fácil, e ele engana
>
> `x-goog-authenticated-user-email` traz o e-mail em texto puro. Se alguém chegar ao serviço por fora do IAP, escreve ali o e-mail que quiser. Use só o assinado.

## SSH sem abrir a porta

```bash
gcloud compute ssh web-1 --zone=southamerica-east1-a --tunnel-through-iap

# e serve para qualquer porta: aqui, um banco em uma VM
gcloud compute start-iap-tunnel banco-1 5432 \
  --local-host-port=localhost:5433 --zone=southamerica-east1-a
```

A VM não tem IP público. O firewall só precisa aceitar a faixa `35.235.240.0/20`, que é a do IAP. O passo a passo está em [SSH e OS Login](/conceitos/ssh-e-os-login).

## Mais do que a senha

Com os **níveis de acesso**, a regra olha também o aparelho e o lugar: "só de computador da empresa, com disco cifrado". O Google usa esse modelo por dentro, e o chama de **BeyondCorp**: a rede em que você está não prova nada.

> [!nao] Usar o IAP no site dos clientes
>
> Ele foi feito para **funcionários e parceiros**, que entram com uma conta gerenciada. Para o público, use o Identity Platform ou o login da sua aplicação.

> [!dominio]
>
> Chamadas entre programas também passam por ele, com um token de conta de serviço no lugar do login. É o ponto que mais dá erro **401**: a audiência do token precisa ser a que o IAP espera, e não o endereço do serviço. Se ninguém humano usa aquele endereço, dispense o IAP e fique só com o `run.invoker`.
