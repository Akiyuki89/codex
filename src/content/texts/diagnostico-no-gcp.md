> [!definicao]
>
> **Diagnosticar** é reduzir as possibilidades, uma de cada vez, com evidência. Este artigo é um roteiro para quando algo no Google Cloud não funciona e ninguém sabe por quê.

> [!analogia] O médico do pronto-socorro
>
> Ele não abre o paciente ao chegar. Pergunta: "**desde quando?** Comeu algo **diferente**?". Mede temperatura e pressão. Se está sangrando, **estanca** antes de descobrir a causa.

```animacao
medico-do-pronto-socorro
```

## As cinco perguntas

1. **O que mudou?** Publicação, Terraform, permissão, certificado, volume de gente.
2. **Quem é atingido?** Todos, uma região, um cliente, um caminho?
3. **Desde quando?** O horário exato casa com alguma mudança?
4. **Dá para voltar?** Então volte **já**.
5. **É aqui ou é no Google?** Veja o Personalized Service Health do seu projeto.

```bash
# tudo o que foi alterado nas últimas 2 horas, por quem
gcloud logging read 'logName:"cloudaudit.googleapis.com%2Factivity"' \
  --freshness=2h --limit=30 \
  --format="table(timestamp, protoPayload.authenticationInfo.principalEmail, protoPayload.methodName, protoPayload.resourceName.basename())"
```

## O que a mensagem quer dizer

| Mensagem | Quase sempre é |
| --- | --- |
| `403 PERMISSION_DENIED` | Falta o papel, ou é a conta errada |
| `403 ... has not been used in project` | A **API** do serviço está desligada |
| `403 Request is prohibited by organization's policy` | O perímetro do VPC Service Controls |
| `400 ... violates constraint` | Uma Organization Policy |
| `429 RESOURCE_EXHAUSTED`, `Quota exceeded` | Cota da região ou do minuto |
| `ZONE_RESOURCE_POOL_EXHAUSTED` | Falta máquina **do Google** naquela zona |
| `404` em algo que existe | Projeto ou região errados no comando |
| `502` ou `503` no balanceador | Back-end doente ou porta errada |

> [!atencao] 404 também pode ser permissão
>
> Alguns serviços respondem "não existe" para quem não pode ver, para não confirmar que o recurso está lá. Confira `gcloud config list`: a conta e o projeto são os que você imagina?

## Por serviço

```ramos
Onde está o problema
Cloud Run não sobe -> Registros da revisão: porta, arquitetura da imagem, segredo sem permissão
Cloud Run lento -> Rastro do pedido, cold start, conexões do banco
GKE com Pod em Pending -> kubectl describe pod: recursos, cota ou IPs
Cloud SQL lento -> Query Insights: a consulta mais pesada
Balanceador com 502 -> Saúde do back-end e statusDetails no registro
Pub/Sub acumulando -> Idade da mais antiga, erros do consumidor
VM que não aceita SSH -> Console serial, OS Login, regra do IAP
```

Do balanceador, o campo `statusDetails` diz a causa em uma palavra:

```bash
gcloud logging read \
  'resource.type="http_load_balancer" AND httpRequest.status>=500' \
  --freshness=30m --limit=20 \
  --format="table(timestamp, httpRequest.status, jsonPayload.statusDetails, httpRequest.requestUrl)"
```

| `statusDetails` | Significa |
| --- | --- |
| `failed_to_pick_backend` | Nenhum back-end saudável |
| `backend_timeout` | A aplicação passou do tempo limite |
| `backend_connection_closed_before_data_sent_to_client` | A aplicação fechou antes: ajuste o *keep-alive* dela para mais que 600 segundos |

## O roteiro escrito

Um **runbook** cabe em uma página:

- **Sintoma**: o que o cliente vê.
- **Verificar**: três comandos, prontos para copiar.
- **Resolver agora**: como voltar ou contornar.
- **Escalar**: quem chamar, e a partir de quando.

> [!nao] Mudar três coisas ao mesmo tempo
>
> Funcionou, e ninguém sabe qual delas resolveu. As outras duas ficam lá para sempre, por superstição. Uma mudança, um teste, uma anotação com horário.

> [!dominio]
>
> Ao abrir chamado no Google, mande o que eles não conseguem adivinhar: o **horário em UTC**, o projeto, a região, um identificador de pedido que falhou e o que já foi testado. "Está lento desde ontem" vira três dias de perguntas. Com um `trace` ou `insertId`, começa na resposta.
