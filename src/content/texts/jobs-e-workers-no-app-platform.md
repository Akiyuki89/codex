> [!definicao]
>
> **Job** é uma tarefa com **começo e fim**: roda, termina e sai. **Worker** é um processo que fica **sempre ligado**, sem receber visitas, geralmente esperando itens de uma fila.

> [!analogia] O faxineiro e o vigia
>
> O **faxineiro** vem às seis, limpa e vai embora: você paga por hora. O **vigia** fica a noite inteira, mesmo que nada aconteça, porque precisa estar lá quando acontecer. O job é o faxineiro; o worker, o vigia.

```animacao
faxineiro-e-vigia-digitalocean
```

## Quando cada job roda

| `kind` | Momento | Bom para |
| --- | --- | --- |
| `PRE_DEPLOY` | Antes de a versão nova entrar | Migração do banco |
| `POST_DEPLOY` | Depois de dar certo | Limpar cache, avisar o time |
| `FAILED_DEPLOY` | Depois de dar errado | Avisar alguém |
| `SCHEDULED` | Na hora marcada | Relatório, limpeza, cobrança |

```yaml .do/app.yaml
name: quiosque
region: nyc

jobs:
  - name: migrar
    kind: PRE_DEPLOY
    github:
      repo: ana/quiosque
      branch: main
    source_dir: api
    run_command: npm run migrar
    instance_size_slug: apps-s-1vcpu-0.5gb
    envs:
      - key: DATABASE_URL
        scope: RUN_TIME
        value: ${db.DATABASE_URL}

  - name: fechar-caixa
    kind: SCHEDULED
    schedule:
      cron: "0 23 * * *"
      time_zone: America/Sao_Paulo
    github:
      repo: ana/quiosque
      branch: main
    source_dir: api
    run_command: node fechar-caixa.js
    instance_size_slug: apps-s-1vcpu-0.5gb

databases:
  - name: db
    engine: PG
    production: false
```

A linha do [cron](/conceitos/cron) quer dizer: minuto 0, hora 23, todos os dias. O `time_zone` evita o erro clássico: sem ele, a conta costuma ser feita em UTC, três horas à frente de São Paulo.

## Acompanhar

```bash
doctl apps list-job-invocations ID_DO_APP
doctl apps logs ID_DO_APP fechar-caixa --job-invocation ID_DA_EXECUCAO
```

## O worker

```yaml trecho do app spec
workers:
  - name: emails
    source_dir: api
    run_command: node emails.js
    instance_count: 1
    instance_size_slug: apps-s-1vcpu-0.5gb
```

O serviço guarda na fila “enviar e-mail do pedido 81” e responde ao cliente na hora. O worker pega o item e trabalha. Se o provedor de e-mail estiver fora, o item espera, e o site não trava. A fila pode ficar no [Valkey](/conceitos/valkey-na-digitalocean).

## Como escolher

```ramos
Precisa responder a uma visita?
  Sim
    Service
  Não
    Tem hora marcada?
      Sim
        Job SCHEDULED
      Não
        Chega aos poucos, o dia todo?
          Worker com fila
```

> [!sim] Tarefa que pode rodar duas vezes
>
> Uma tarefa pode falhar no meio e ser repetida. Escreva de um jeito que repetir não estrague: antes de cobrar, confira se já cobrou. Isso se chama [idempotência](/conceitos/idempotencia).

> [!nao] Cron dentro do serviço
>
> Com três cópias do serviço, o `setInterval` roda três vezes, e o cliente recebe três e-mails. Agende em **um** lugar: um job.

> [!atencao] Migração que apaga coluna
>
> O `PRE_DEPLOY` roda enquanto a versão **antiga** ainda atende. Se a migração remove uma coluna que ela usa, o site quebra antes de a nova entrar. Primeiro acrescente, depois remova.
