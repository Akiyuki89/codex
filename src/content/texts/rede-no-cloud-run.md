> [!definicao]
>
> Um serviço do Cloud Run tem duas fronteiras. Na **entrada**, você decide de onde e de quem vêm os pedidos. Na **saída**, se ele enxerga ou não a sua rede privada.

> [!analogia] A casa com portão e porta
>
> O **portão** (*ingress*) decide de que rua dá para chegar. A **porta** (IAM) confere quem é. Passar no portão não abre a porta. E a **saída dos fundos** é o caminho até o quintal, onde fica o banco.

```animacao
portao-e-porta
```

## Entrada: de onde

| `ingress` | Aceita |
| --- | --- |
| `INGRESS_TRAFFIC_ALL` | Qualquer lugar, direto no endereço `run.app` |
| `INGRESS_TRAFFIC_INTERNAL_LOAD_BALANCER` | A sua rede e o seu balanceador externo |
| `INGRESS_TRAFFIC_INTERNAL_ONLY` | Só a sua rede e serviços do Google, como Pub/Sub e Scheduler |

> [!atencao] Balanceador na frente, janela aberta atrás
>
> Você configurou Cloud Armor no balanceador, mas o endereço `run.app` continua aceitando todo mundo. O atacante usa esse. Com balanceador, use sempre a segunda opção da tabela.

## Entrada: quem

```hcl quem-chama.tf
# o serviço "web" pode chamar o serviço "api"
resource "google_cloud_run_v2_service_iam_member" "web_chama_api" {
  name     = google_cloud_run_v2_service.api.name
  location = google_cloud_run_v2_service.api.location
  role     = "roles/run.invoker"
  member   = google_service_account.web.member
}

resource "google_service_account" "web" {
  account_id   = "loja-web"
  display_name = "Site da loja"
}
```

Quem chama manda um **token de identidade**, e a biblioteca do Google cuida dele:

```ts chama-api.ts
import { GoogleAuth } from "google-auth-library";

const api = "https://api-123456789012.southamerica-east1.run.app";
const auth = new GoogleAuth();

// o token é feito para este destino, e só vale nele
const cliente = await auth.getIdTokenClient(api);
const resposta = await cliente.request<{ ok: boolean }>({ url: `${api}/pedidos` });

console.log(resposta.data);
```

Um site público, sem login do Google, precisa liberar para todos: `roles/run.invoker` para `allUsers`, ou `invoker_iam_disabled = true`. O login dos seus clientes é outra história, feita pela aplicação.

> [!atencao] Erro 403 e o log da aplicação vazio
>
> O pedido foi barrado **antes** de chegar ao programa. Ou falta o papel `run.invoker`, ou o token não foi mandado, ou foi feito para outro endereço.

## Saída: alcançar o banco privado

```hcl saida.tf
resource "google_cloud_run_v2_service" "pedidos" {
  name     = "pedidos"
  location = "southamerica-east1"

  template {
    containers {
      image = "southamerica-east1-docker.pkg.dev/loja-prod/imagens/pedidos:8"
    }

    vpc_access {
      egress = "PRIVATE_RANGES_ONLY" # só o que é privado passa pela VPC
      network_interfaces {
        network    = google_compute_network.loja.id
        subnetwork = google_compute_subnetwork.app.id
      }
    }
  }
}
```

| `egress` | O que passa pela VPC |
| --- | --- |
| `PRIVATE_RANGES_ONLY` | Só os endereços privados |
| `ALL_TRAFFIC` | Tudo. Com o [Cloud NAT](/conceitos/cloud-nat), a saída ganha um **IP fixo** |

Esse é o **Direct VPC egress**. O modelo antigo, o conector, mantém máquinas ligadas e cobradas.

> [!atencao] A sub-rede precisa de espaço
>
> Cada cópia usa endereços da sub-rede, e na troca de revisão as duas convivem. A menor aceita é uma `/26`. Reserve bem mais do que o máximo de cópias.

## Domínio próprio

Em produção, ponha um [Application Load Balancer](/conceitos/application-load-balancer-do-gcp) na frente. Ele traz o domínio, o certificado, a CDN e o Cloud Armor. O mapeamento direto de domínio do Cloud Run continua em Preview, só em algumas regiões, e o Google não o recomenda para produção.

> [!dominio]
>
> Para uma ferramenta **interna**, ligue o [Identity-Aware Proxy](/conceitos/identity-aware-proxy) direto no serviço, com `iap_enabled = true`. A pessoa faz login com a conta da empresa, e a sua aplicação não precisa de nenhuma tela de senha.
