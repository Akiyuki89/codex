> [!definicao]
>
> O **Workflows** executa uma sequência de passos escrita em YAML ou JSON. Cada passo chama um serviço, guarda a resposta e decide o próximo. Você não mantém nenhum servidor para isso.

> [!analogia] A receita na mão do chef
>
> O chef não planta nem lava louça. Ele segue a **receita**: "asse por 40 minutos; se queimar, faça outro; só então chame o garçom". Cada pessoa faz a sua parte, e a receita garante a **ordem**.

```animacao
receita-do-pedido
```

## Um pedido, do começo ao fim

```yaml pedido.yaml
main:
  params: [entrada]
  steps:
    - preparar:
        assign:
          - api: ${sys.get_env("API_URL")}
          - pedido: ${entrada.pedido}

    - reservar_estoque:
        try:
          call: http.post
          args:
            url: ${api + "/estoque/reservas"}
            auth: { type: OIDC }
            headers:
              # o serviço reconhece a repetição por esta chave
              Idempotency-Key: ${sys.get_env("GOOGLE_CLOUD_WORKFLOW_EXECUTION_ID")}
            body: { pedido: "${pedido}" }
          result: reserva
        retry: ${http.default_retry}

    - cobrar:
        try:
          call: http.post
          args:
            url: ${api + "/pagamentos"}
            auth: { type: OIDC }
            body: { pedido: "${pedido}" }
          result: pagamento
        except:
          as: erro
          steps:
            - devolver_estoque:
                call: http.delete
                args:
                  url: ${api + "/estoque/reservas/" + reserva.body.id}
                  auth: { type: OIDC }
            - avisar:
                raise: ${erro}

    - fim:
        return: ${pagamento.body}
```

O bloco `except` é a **compensação**: a cobrança falhou, então o estoque volta. É o padrão [saga](/conceitos/sagas) em doze linhas.

```hcl workflow.tf
resource "google_workflows_workflow" "pedido" {
  name                = "pedido"
  region              = "southamerica-east1"
  service_account     = google_service_account.api.id
  source_contents     = file("${path.module}/pedido.yaml")
  call_log_level      = "LOG_ERRORS_ONLY"
  deletion_protection = true

  user_env_vars = {
    API_URL = google_cloud_run_v2_service.api.uri
  }
}
```

```bash
gcloud workflows run pedido --location=southamerica-east1 --data='{"pedido": "8412"}'
```

## Repetir com cuidado

| Política pronta | Repete em | Use em |
| --- | --- | --- |
| `http.default_retry` | 429, 502, 503, 504 e queda de conexão | Passos que podem rodar **duas vezes** |
| `http.default_retry_non_idempotent` | Só 429 e 503 | O que **não** pode, como cobrar |

> [!atencao] 504 não quer dizer que não aconteceu
>
> O tempo acabou, mas o outro lado pode ter cobrado o cartão. Por isso a política para passos perigosos **não** repete no 504. Melhor ainda é mandar uma [chave de idempotência](/conceitos/idempotencia).

## Esperar

- `sys.sleep` pausa sem custo de máquina.
- Um **conector** chama uma operação longa do Google, como uma exportação do BigQuery, e só segue quando ela termina.
- Um **callback** cria um endereço e espera alguém chamar: a aprovação de um gerente, por exemplo.

## Limites

| | Valor |
| --- | --- |
| Duração de uma execução | 1 ano |
| Memória para todas as variáveis | 512 KB |
| Resposta de uma chamada | 2 MB |
| Passos em paralelo, por bloco | 10 ramos |

> [!nao] Lógica de negócio em YAML
>
> Cálculo de frete com vinte condições vira um texto que ninguém testa. O workflow decide a **ordem**. A regra mora em um serviço, com testes.

> [!dominio]
>
> Orquestração e eventos se completam. Dentro de um mesmo assunto, em que a ordem importa e alguém precisa responder "em que passo está?", use um workflow. Entre assuntos diferentes, publique um [evento](/conceitos/pub-sub) e deixe cada um reagir.
