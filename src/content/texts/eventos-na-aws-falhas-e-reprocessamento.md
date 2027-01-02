> [!definicao]
>
> Um pipeline vai falhar. A pergunta é se, depois do conserto, dá para **refazer** o que se perdeu. Este texto conta uma falha inteira, do alarme ao último evento recuperado.

> [!analogia] A mala sem etiqueta
>
> No aeroporto, a mala com a etiqueta rasgada não vai para o lixo nem trava a esteira. Ela vai para uma **sala**. Alguém olha, faz uma etiqueta nova e põe a mala **de volta na esteira**. O viajante recebe no dia seguinte. Ruim é o aeroporto que não tem a sala.

```animacao
mala-sem-etiqueta-aws
```

## As três salas

| Onde parou | Onde fica | Por quanto tempo |
|---|---|---|
| A limpeza não entendeu | pasta `erros/` no S3 | até você apagar |
| O reagendamento falhou três vezes | fila `reagendar-mortos` | 14 dias |
| O barramento não conseguiu entregar | fila `entregas-sem-destino` | 14 dias |
| Passou, e o cálculo saiu **errado** | fita do EventBridge | 90 dias |

A última linha é a mais traiçoeira. Não há erro em lugar nenhum: há só um número errado.

## O dia em que o campo mudou

Às 14h, a equipe do painel troca o campo `entrega` por `numero`. Parecia arrumação. Os dois ouvintes procuram `entrega`:

```text cinco eventos, dois antes das 14h e três depois, no emulador
limpeza      Ok: 2   Dropped: 0   ProcessingFailed: 3
fila mortos: 1
```

```json o motivo, no log da limpeza
{"ruim": "r1", "motivo": "KeyError('entrega')"}
```

Os dois primeiros passaram. Os três novos foram para as salas. O painel continuou funcionando, e nenhum cliente percebeu. Em um dia comum, com todas as entregas caindo nas salas, dois destes alarmes tocam em minutos, `mortos-na-fila` e `linhas-recusadas`:

```hcl alarmes.tf
alarmes = {
  mortos-na-fila   = { ns = "AWS/SQS", m = "ApproximateNumberOfMessagesVisible", est = "Maximum", n = 0, dim = local.fila["reagendar-mortos"] }
  sem-destino      = { ns = "AWS/SQS", m = "ApproximateNumberOfMessagesVisible", est = "Maximum", n = 0, dim = local.fila["entregas-sem-destino"] }
  fila-parada      = { ns = "AWS/SQS", m = "ApproximateAgeOfOldestMessage", est = "Maximum", n = 900, dim = local.fila["reagendar"] }
  relatorio-parado = { ns = "AWS/Firehose", m = "DeliveryToS3.DataFreshness", est = "Maximum", n = 3600, dim = { DeliveryStreamName = "rastro" } }
  limpeza-com-erro = { ns = "AWS/Lambda", m = "Errors", est = "Sum", n = 0, dim = { FunctionName = "rastro-limpar" } }
  linhas-recusadas = { ns = "Rastro", m = "LinhasRuins", est = "Sum", n = 5, dim = {} }
}
```

## Passo 1: consertar

A limpeza e o reagendamento passam a aceitar **os dois nomes**:

```py
d.get("entrega") or d["numero"]
```

Os dois, e não só o novo: as salas têm eventos dos dois tipos, e a fita também. Reenviar antes de publicar o conserto só dá a volta e cai na mesma sala.

## Passo 2: devolver à esteira

Para a fila, a AWS tem um comando que devolve os mortos à fila de origem:

```bash
aws sqs start-message-move-task \
  --source-arn arn:aws:sqs:sa-east-1:123456789012:reagendar-mortos
```

Para a pasta de erros, não há botão. Este programa lê cada arquivo, tira o evento original de dentro e manda de novo:

```py reenviar.py
total = 0
for pagina in s3.get_paginator("list_objects_v2").paginate(Bucket=balde, Prefix="erros/processing-failed/"):
    for arquivo in pagina.get("Contents", []):
        linhas = s3.get_object(Bucket=balde, Key=arquivo["Key"])["Body"].read().decode().splitlines()
        eventos = [base64.b64decode(json.loads(l)["rawData"]) for l in linhas if l]
        for n in range(0, len(eventos), 500):
            r = firehose.put_record_batch(DeliveryStreamName=canal, Records=[{"Data": e} for e in eventos[n:n + 500]])
            if r["FailedPutCount"]:
                sys.exit(f"{arquivo['Key']}: {r['FailedPutCount']} recusados; rode de novo")
        total += len(eventos)
        s3.copy_object(Bucket=balde, CopySource={"Bucket": balde, "Key": arquivo["Key"]}, Key="refeitos/" + arquivo["Key"])
        s3.delete_object(Bucket=balde, Key=arquivo["Key"])
print("reenviados:", total)
```

Cada arquivo tratado muda para `refeitos/`. Se o programa parar no meio, rodar de novo não repete o que já foi.

```text depois do conserto
reenviados: 3
limpeza      Ok: 3   Dropped: 0   ProcessingFailed: 0
fila mortos: 0
reagendada   820	2027-01-09	endereço errado
reagendada   821	2027-01-09	ninguém em casa
pasta erros: 0
```

As três linhas entraram no relatório, e a entrega 821 foi remarcada com uma hora de atraso. Zero eventos perdidos.

## Passo 3: e se o cálculo saiu errado?

Outro dia, outra história: a limpeza gravou a hora com três horas a mais, das 9h às 11h. Nada falhou. As salas estão vazias. O que salva é a fita:

```bash repetir duas horas, só para o relatório
aws events start-replay --replay-name conserto-da-hora \
  --event-source-arn arn:aws:events:sa-east-1:123456789012:archive/entregas \
  --event-start-time 2027-01-08T12:00:00Z --event-end-time 2027-01-08T14:00:00Z \
  --destination '{"Arn": "arn:aws:events:sa-east-1:123456789012:event-bus/entregas",
    "FilterArns": ["arn:aws:events:sa-east-1:123456789012:rule/entregas/relatorio"]}'
```

`FilterArns` é a parte que ninguém pode esquecer. Sem ela, a repetição chega também ao **reagendamento**.

Aqui, ele se defenderia, porque cada evento tem número. Mas um ouvinte que manda e-mail mandaria tudo outra vez. Uma demonstração completa está em [arquivar e repetir eventos](/conceitos/arquivar-e-repetir-eventos-no-eventbridge).

## Repetiu. E agora?

Os mesmos cinco eventos, mandados de novo ao relatório:

```text a tabela, depois da repetição
linhas: 10   eventos diferentes: 5
```

Dez linhas, cinco eventos. A [visão](/conceitos/eventos-na-aws-consultar-com-athena) escolhe uma de cada. Só que, no caso da hora errada, as duas linhas do mesmo evento são **diferentes**, e a visão precisa escolher a mais nova. Duas saídas:

1. Apagar do S3 os arquivos da faixa errada **antes** de repetir. É o caminho mais limpo.
2. Gravar também a hora do processamento e ordenar por ela na visão, da mais nova para a mais velha.

Se correções assim virarem rotina, troque os arquivos soltos por uma [tabela Iceberg](/conceitos/tabelas-iceberg-no-athena), que sabe substituir linhas.

## O roteiro

**Quando o alarme tocar**

```fluxo
Ler um | um só evento da sala, inteiro
Decidir | o evento está errado, ou o programa está?
Consertar | e publicar
Devolver dez | e conferir o resultado
Devolver o resto | e ver as salas vazias
```

"Devolver dez" poupa muita vergonha. Um conserto incompleto com 40 mil eventos na esteira enche as salas de novo.

## Desmontar

Pare o painel de publicar. Espere 15 minutos, para o último malote fechar. Esvazie o balde e rode `terraform destroy`. A fita vai junto com o barramento, e com ela a chance de repetir: exporte antes o que puder fazer falta.

```text terraform validate e terraform plan
Success! The configuration is valid.

Plan: 41 to add, 0 to change, 0 to destroy.
```

A história do campo rodou no emulador, com um programa fazendo a parte do Firehose. A repetição da fita, com o filtro, foi descrita pela documentação.

> [!atencao] O conserto apressado que apaga a prova
>
> No susto, alguém esvazia a fila de mortos "para o alarme parar". O alarme para, e as entregas somem. Uma sala cheia é um **estoque de trabalho**, e não sujeira. Antes de esvaziar qualquer fila, copie as mensagens para um arquivo.
