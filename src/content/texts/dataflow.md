> [!definicao]
>
> O **Dataflow** executa **pipelines**: programas que leem dados, transformam e gravam em outro lugar, espalhando o trabalho por várias máquinas. Você escreve com o **Apache Beam**, que é aberto, e ele cuida das máquinas.

> [!analogia] A esteira da fábrica
>
> As caixas entram por uma ponta. Em cada **estação**, alguém faz uma coisa: abre, confere, etiqueta, empilha. Chegou um caminhão a mais? A fábrica **põe mais gente** em cada estação. A esteira **não para** para isso.

```animacao
esteira-que-cresce
```

## Um pipeline por inteiro

Contar pedidos por estado, a cada minuto:

```py vendas_por_minuto.py
import json
from datetime import datetime

import apache_beam as beam
from apache_beam.options.pipeline_options import PipelineOptions
from apache_beam.transforms import trigger, window


def ler_pedido(corpo: bytes):
    """Devolve o pedido, ou o separa se vier quebrado."""
    try:
        pedido = json.loads(corpo)
        quando = datetime.fromisoformat(pedido["criado_em"]).timestamp()
        # a hora em que a venda ACONTECEU, e não a hora em que chegou
        yield window.TimestampedValue((pedido["estado"], 1), quando)
    except (ValueError, KeyError):
        yield beam.pvalue.TaggedOutput("quebrados", corpo)


def montar(eventos):
    lidos = eventos | "Ler" >> beam.FlatMap(ler_pedido).with_outputs("quebrados", main="bons")
    totais = (
        lidos.bons
        | "Janela de 1 minuto" >> beam.WindowInto(
            window.FixedWindows(60),
            trigger=trigger.AfterWatermark(late=trigger.AfterCount(1)),
            allowed_lateness=600,  # aceita atrasados por 10 minutos
            accumulation_mode=trigger.AccumulationMode.ACCUMULATING,
        )
        | "Somar" >> beam.CombinePerKey(sum)
        | "Formatar" >> beam.MapTuple(lambda estado, total: {"estado": estado, "total": total})
    )
    return totais, lidos.quebrados


if __name__ == "__main__":
    with beam.Pipeline(options=PipelineOptions(streaming=True)) as p:
        eventos = p | beam.io.ReadFromPubSub(
            subscription="projects/loja-prod/subscriptions/pedidos-analise"
        )
        totais, quebrados = montar(eventos)
        totais | beam.io.WriteToBigQuery("loja-prod:vendas.por_minuto")
        quebrados | beam.io.WriteToPubSub("projects/loja-prod/topics/pedidos-quebrados")
```

```bash
python vendas_por_minuto.py --runner=DataflowRunner \
  --project=loja-prod --region=southamerica-east1 \
  --temp_location=gs://loja-prod-temp/dataflow \
  --service_account_email=dataflow@loja-prod.iam.gserviceaccount.com \
  --no_use_public_ips
```

Com `--runner=DirectRunner`, o mesmo programa roda no seu computador.

## Janela e atraso

O celular ficou sem sinal, e a venda das 14h02 chegou às 14h09. Ela é de qual minuto?

| Ideia | Significa |
| --- | --- |
| **Hora do evento** | Quando aconteceu: 14h02 |
| **Janela** | O intervalo do total: 14h02 a 14h03 |
| **Marca-d'água** | O palpite do sistema: "já chegou quase tudo até as 14h03" |
| **Atraso permitido** | Até quando aceitar e **corrigir** o total |

> [!atencao] Corrigir quer dizer gravar de novo
>
> Com o atrasado, sai um segundo total para o mesmo minuto. Quem lê precisa pegar **o mais novo**, ou a soma fica dobrada.

## Preciso escrever código?

```ramos
Do evento ao armazém
Só gravar os eventos no BigQuery -> Assinatura do Pub/Sub para o BigQuery, sem código
Copiar de um lugar conhecido para outro -> Um modelo pronto do Dataflow
Somar por janela, juntar, enriquecer -> Um pipeline seu
Transformar o que já está no BigQuery -> SQL, com Dataform
```

> [!atencao] Um pipeline contínuo nunca desliga
>
> Ele tem pelo menos uma máquina, dia e noite, mesmo sem eventos. Para dados que chegam uma vez por hora, um pipeline em lote é bem mais barato.

> [!nao] Um evento quebrado, e tudo parado
>
> Sem a saída `quebrados`, o erro faz aquele pedaço ser tentado de novo, **para sempre**, e a fila cresce atrás dele. Separe o que não dá para ler e siga.

> [!dominio]
>
> "Exatamente uma vez" vale para o que acontece **dentro** do pipeline. Se um passo chama uma API de fora, uma tentativa repetida chama de novo. Mande um identificador que a API reconheça, ou deixe o efeito externo para depois da gravação.
