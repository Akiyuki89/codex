> [!definicao]
>
> Um **NEG** (Network Endpoint Group) é a lista de **quem pode responder**. Um **health check** é a verificação que diz **quem está bem** agora.

> [!analogia] Escala e chamada
>
> O NEG é a **escala do dia**: quem veio trabalhar e em qual mesa. O health check é a **chamada** a cada dez segundos: "Ana?", "presente". Quem não responde três vezes seguidas para de receber cliente.

```animacao
chamada-do-balanceador
```

## Tipos de NEG

| Tipo | Aponta para | Tem health check? |
| --- | --- | --- |
| **Zonal** | IP e porta de Pods ou VMs | Sim |
| **Serverless** | Cloud Run, functions, API Gateway | **Não** |
| **Internet** | Um endereço fora do Google Cloud | Depende do balanceador |
| **Híbrido** | Servidores no escritório ou em outra nuvem, por VPN | Sim |
| **Private Service Connect** | Um serviço publicado por outra rede | Depende do serviço |

No GKE, o NEG zonal manda o tráfego **direto para o Pod**, sem passar por outro nó no caminho. É mais rápido, e a carga fica bem dividida.

## Uma boa verificação

```hcl saude.tf
resource "google_compute_health_check" "web" {
  name = "loja-web"

  check_interval_sec  = 10
  timeout_sec         = 5
  healthy_threshold   = 2 # duas respostas boas para voltar
  unhealthy_threshold = 3 # três falhas para sair

  http_health_check {
    port         = 8080
    request_path = "/saude"
  }

  log_config {
    enable = true
  }
}
```

Com esses números, uma máquina morta para de receber gente em uns **30 segundos**. Diminuir muito deixa o sistema nervoso: uma pausa curta vira uma troca em massa.

## O que a rota de saúde deve responder

```ts saude.ts
import http from "node:http";

let encerrando = false;
process.on("SIGTERM", () => {
  encerrando = true;
});

http
  .createServer((req, res) => {
    if (req.url === "/saude") {
      // só a saúde DESTE processo: nada de consultar o banco aqui
      res.writeHead(encerrando ? 503 : 200).end();
      return;
    }
    res.end("ola");
  })
  .listen(8080);
```

> [!nao] Testar o banco na rota de saúde
>
> O banco fica lento por dez segundos, **todas** as máquinas respondem "doente", e o balanceador tira todas do ar. Um soluço virou queda total. Dependências vão para o monitoramento.

## 502 ou 503 no balanceador

| Causa | Como confirmar |
| --- | --- |
| Firewall sem as faixas de verificação | O back-end aparece `UNHEALTHY`, e o servidor não vê pedido nenhum |
| Porta ou caminho errado | O servidor registra 404 em `/saude` |
| O servidor fecha a conexão antes do balanceador | 502 raros. O tempo ocioso do servidor precisa passar de **600 segundos** |
| O pedido demora mais que o `timeout_sec` do serviço | 504 sempre no mesmo tempo |

```bash
gcloud compute backend-services get-health loja-web --global
```

> [!atencao] O 502 raro e sem explicação
>
> O balanceador de aplicação reaproveita conexões por até 600 segundos. O Node.js fecha as dele em 5 segundos por padrão. Às vezes o pedido chega bem na hora em que a porta fecha. Ajuste `server.keepAliveTimeout` para 620 segundos.

> [!dominio]
>
> Ao tirar uma máquina, o `connection_draining_timeout_sec` segura as conexões abertas até terminarem, e só então a desliga. O padrão do Terraform é 300 segundos. Combine com o desligamento gracioso do programa, e o cliente não vê a troca.
