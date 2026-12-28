> [!definicao]
>
> A DigitalOcean faz uma **cópia diária** e guarda também o diário de mudanças. Com os dois, dá para refazer o banco como ele estava em **qualquer instante** dos últimos sete dias. Isso se chama **PITR** (*point-in-time recovery*). O **fork** usa a mesma técnica para criar um clone.

> [!analogia] O álbum e o diário
>
> Toda noite alguém tira uma **foto** da casa. E há um **diário** com tudo o que mudou durante o dia. Quer saber como estava às 14h37 de terça? Pegue a foto de segunda à noite e refaça as anotações até essa hora.

```animacao
album-e-diario-digitalocean
```

## Quem tem o quê

| Motor | Cópia diária | Voltar a um instante |
| --- | --- | --- |
| PostgreSQL, MySQL e MongoDB | Sim, por 7 dias | Sim |
| OpenSearch | Sim | Consulte o painel |
| Valkey | **Não** | Não |
| Kafka | **Não** | Não |

As cópias já estão no preço.

## Voltar no tempo

O erro aconteceu às 14h38. Você quer o banco das 14h37:

```bash
doctl databases backups ID_DO_CLUSTER
doctl databases fork quiosque-resgate \
  --restore-from-cluster-id ID_DO_CLUSTER \
  --restore-from-timestamp 2026-12-20T17:37:00Z --wait
```

A hora é em **UTC**: 14h37 em São Paulo são 17h37.

Nasce um cluster **novo**. Daí há dois caminhos:

```ramos
O que se perdeu?
  Uma tabela ou algumas linhas
    Copie só isso do clone para o original
  Quase tudo
    Aponte o programa para o clone
    Refaça fontes confiáveis, reserva e pool
```

Copiar uma tabela de volta:

```bash
pg_dump "$URL_DO_CLONE" --table=pedidos --data-only --file=pedidos.sql
psql "$URL_ORIGINAL" --single-transaction --file=pedidos.sql
```

## A cópia que é sua

Sete dias não cobrem o erro que se descobre no mês seguinte, nem a conta invadida. Leve uma cópia para outro lugar:

```bash copiar-banco.sh
#!/usr/bin/env bash
set -euo pipefail
arquivo="quiosque-$(date -u +%F).dump"
pg_dump "$DATABASE_URL" --format=custom --file="/tmp/$arquivo"
aws s3 cp "/tmp/$arquivo" "s3://quiosque-copias/banco/diario/$arquivo" \
  --endpoint-url https://fra1.digitaloceanspaces.com --region us-east-1
rm "/tmp/$arquivo"
```

O bucket fica em **outra região**, com uma [regra de limpeza](/conceitos/ciclo-de-vida-no-spaces) e uma chave que só esta rotina usa. Um [job do App Platform](/conceitos/jobs-e-workers-no-app-platform) ou um `cron` roda o script.

> [!sim] Teste a volta
>
> Uma vez por trimestre, restaure em um cluster novo, confira uma contagem conhecida e anote quanto demorou. Esse tempo é o seu prazo real em um dia ruim.

> [!nao] Clone de produção para o time
>
> O fork traz nome, e-mail e telefone de clientes de verdade. Para testes, apague ou troque esses dados antes de dar acesso.

> [!atencao] O clone também cobra
>
> O cluster criado no fork tem o preço cheio, por hora. Terminou o resgate? Destrua-o, ou ele vira uma linha esquecida na fatura.
