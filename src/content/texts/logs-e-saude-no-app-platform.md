> [!definicao]
>
> O App Platform **pergunta** ao seu programa, de tempos em tempos, se ele está bem. Isso é o **teste de saúde** (*health check*). Já o **registro** (*log*) é o que o programa conta por conta própria. Com os dois, você descobre o que houve.

> [!analogia] O professor e o diário
>
> Antes de a prova começar, o professor pergunta: “**prontos?**” Quem não está pronto não recebe a folha. Durante a prova, ele olha se alguém **desmaiou**, e nesse caso chama ajuda. E cada aluno tem um **diário** onde anota o que aconteceu no dia.

```animacao
professor-e-diario-digitalocean
```

## Dois testes diferentes

| | Prontidão (`health_check`) | Vida (`liveness_health_check`) |
| --- | --- | --- |
| Pergunta | Posso mandar visitas? | Você travou? |
| Se falhar | Fica fora da roda, e a publicação não avança | O contêiner é **reiniciado** |
| Deve conferir | Se o programa já consegue trabalhar | Só se o programa responde |

```yaml trecho do app spec
services:
  - name: api
    http_port: 3000
    health_check:
      http_path: /saude
      initial_delay_seconds: 10
      period_seconds: 10
      timeout_seconds: 3
      failure_threshold: 5
    liveness_health_check:
      http_path: /viva
      period_seconds: 30
      failure_threshold: 3
```

Sem nada configurado, a plataforma só confere se a **porta** abriu. Isso não prova que o programa funciona.

## Ler os registros

```bash
doctl apps logs ID_DO_APP api --follow
doctl apps logs ID_DO_APP api --type build
doctl apps logs ID_DO_APP api --type run_restarted
doctl apps console ID_DO_APP api
```

`run_restarted` mostra o que o contêiner **anterior** escreveu antes de cair. É lá que está a causa de um reinício. O `console` abre um terminal dentro do contêiner, para olhar.

Escreva sempre na **saída padrão**, uma linha por acontecimento, de preferência em JSON:

```js registro.js
export function registrar(nivel, mensagem, dados = {}) {
  console.log(JSON.stringify({ nivel, mensagem, hora: new Date().toISOString(), ...dados }));
}
```

## Guardar por mais tempo

O painel não é arquivo morto. Para buscar e guardar, encaminhe:

```yaml trecho do app spec
services:
  - name: api
    log_destinations:
      - name: busca
        open_search:
          cluster_name: quiosque-logs
```

Os destinos são OpenSearch (o [da DigitalOcean](/conceitos/opensearch-na-digitalocean) ou outro), Datadog e Better Stack. Cada linha encaminhada tem no máximo 2.048 bytes.

## Alertas

```yaml trecho do app spec
alerts:
  - rule: DEPLOYMENT_FAILED
  - rule: DOMAIN_FAILED

services:
  - name: api
    alerts:
      - rule: CPU_UTILIZATION
        operator: GREATER_THAN
        value: 80
        window: TEN_MINUTES
      - rule: RESTART_COUNT
        operator: GREATER_THAN
        value: 3
        window: TEN_MINUTES
```

O aviso vai por e-mail e, se você ligar, pelo Slack.

> [!sim] Reinício é pista, não solução
>
> Se `RESTART_COUNT` sobe toda madrugada, algo cresce até estourar a memória. A plataforma esconde o sintoma, e o gráfico mostra a causa.

> [!nao] Conferir o banco no teste de vida
>
> O banco ficou fora por um minuto, e o teste de vida reinicia **todos** os contêineres, que não tinham defeito. Banco, quando muito, entra na prontidão.

> [!atencao] Hora diferente da sua
>
> Os registros aparecem em **UTC**. Um erro às 23h em São Paulo está marcado como 2h do dia seguinte.
