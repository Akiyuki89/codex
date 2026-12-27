> [!definicao]
>
> O **Cloud Run** executa contêineres sem que você veja um servidor. Ele dá um endereço HTTPS, cria cópias quando chega movimento e **some com elas** quando não há ninguém.

> [!analogia] O food truck que aparece quando tem fome
>
> Não há restaurante aberto o dia todo pagando aluguel. Chegou um cliente, **surge** um food truck. Chegaram oitenta, surgem mais. Foram embora, eles **desaparecem**, e você só paga o tempo em que cozinhou.

```animacao
food-truck-sob-demanda
```

## Os quatro formatos

| Formato | Para | Exemplo |
| --- | --- | --- |
| **Service** | Responder a pedidos | API, site, webhook |
| **Job** | Fazer e terminar | Relatório, migração do banco |
| **Worker pool** | Trabalhar sem parar, sem endereço | Consumir Pub/Sub ou Kafka |
| **Instance** | Uma cópia única e longa | Um processo que só pode existir uma vez |

## O contrato do contêiner

O seu programa precisa cumprir três combinados:

1. Escutar em `0.0.0.0`, na porta da variável **`PORT`**. O padrão é 8080.
2. Não guardar estado: cada cópia pode sumir a qualquer hora, e o disco é **memória**.
3. Ao receber `SIGTERM`, terminar em até **10 segundos**.

```ts servidor.ts
import { createServer } from "node:http";

const servidor = createServer((pedido, resposta) => {
  resposta.setHeader("content-type", "application/json");
  resposta.end(JSON.stringify({ ok: true, caminho: pedido.url }));
});

servidor.listen(Number(process.env.PORT ?? 8080), "0.0.0.0");

// a cópia vai embora: termina o que começou e fecha
process.on("SIGTERM", () => servidor.close(() => process.exit(0)));
```

## Publicar

```bash
gcloud run deploy api \
  --image=southamerica-east1-docker.pkg.dev/loja-prod/imagens/api:1.4.2 \
  --region=southamerica-east1 \
  --service-account=loja-api@loja-prod.iam.gserviceaccount.com \
  --no-allow-unauthenticated
```

Nem Dockerfile é preciso: com `--source=.`, o Google monta a imagem a partir do código.

```hcl servico.tf
resource "google_cloud_run_v2_service" "api" {
  name     = "api"
  location = "southamerica-east1"
  ingress  = "INGRESS_TRAFFIC_INTERNAL_LOAD_BALANCER"

  template {
    service_account                  = google_service_account.api.email
    timeout                          = "30s"
    max_instance_request_concurrency = 80

    scaling {
      min_instance_count = 1
      max_instance_count = 20
    }

    containers {
      image = "southamerica-east1-docker.pkg.dev/loja-prod/imagens/api:1.4.2"

      resources {
        limits = {
          cpu    = "1"
          memory = "512Mi"
        }
        startup_cpu_boost = true
      }

      env {
        name = "BANCO_SENHA"
        value_source {
          secret_key_ref {
            secret  = google_secret_manager_secret.banco.secret_id
            version = "3" # fixe a versão
          }
        }
      }

      startup_probe {
        http_get {
          path = "/saude"
        }
      }
    }
  }
}
```

> [!sim] Fixe a versão do segredo
>
> Uma variável é lida **uma vez**, quando a cópia nasce. Com `latest`, metade das cópias pode estar com a senha nova e metade com a velha. Com o número, trocar a senha vira uma revisão nova, que dá para desfazer.

## Os limites que importam

| | Valor |
| --- | --- |
| Processador e memória, por cópia | Até 8 vCPUs e 32 GiB |
| Tempo de um pedido | 5 minutos, configurável até 60 |
| Pedidos ao mesmo tempo, por cópia | Até 1.000 |

> [!atencao] "The user-provided container failed to start and listen on the port"
>
> É o erro mais visto do Cloud Run. Quase sempre é um destes: escutou em `localhost`, ignorou a variável `PORT`, quebrou antes de escutar, ou a imagem foi feita em um Mac com chip da Apple. Nesse último caso, use `docker build --platform linux/amd64`.

> [!dominio]
>
> O código é portátil: é um contêiner comum, que roda igual no Kubernetes ou no seu computador. O que prende é o resto: a identidade, os gatilhos, a rede. Mantenha essas partes nas bordas do programa, e mudar de casa continua possível.
