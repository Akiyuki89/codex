> [!definicao]
>
> O passo `Map` repete um trabalho para cada item de uma lista. No modo comum, a lista precisa caber em 256 KB. No modo **distribuído**, ele lê a lista do **S3**, com milhões de linhas ou de arquivos, divide em **pacotes** e abre uma **execução filha** para cada um. Até **dez mil** trabalham ao mesmo tempo.

> [!analogia] O censo
>
> Um recenseador batendo em todas as portas do país levaria a vida inteira. O **censo** divide o mapa em quarteirões, entrega **um envelope** para cada recenseador e manda todos para a rua. Alguns encontram cachorro bravo e voltam sem resposta. Tudo bem, até um certo número. Se **metade** voltar vazia, algo está errado, e o censo para.

```animacao
censo-por-quarteirao-aws
```

## Comum ou distribuído

| | `Map` comum (*inline*) | Distribuído |
|---|---|---|
| A lista vem de | dentro do fluxo | S3, ou de dentro do fluxo |
| Ao mesmo tempo | até 40 | até **10.000** |
| Histórico | no do pai, que tem 25.000 eventos | um por filha |
| Funciona em | Standard e Express | só em Standard |

Use o comum para os itens de um pedido. O distribuído, para os pedidos de um **ano**.

## O fluxo

A quitanda vai mudar o preço de quarenta produtos. A planilha está no S3, e algumas linhas estão erradas de propósito:

```json precos.asl.json
{
  "QueryLanguage": "JSONata",
  "StartAt": "CadaPacote",
  "States": {
    "CadaPacote": {
      "Type": "Map",
      "ItemReader": {
        "Resource": "arn:aws:states:::s3:getObject",
        "ReaderConfig": { "InputType": "CSV", "CSVHeaderLocation": "FIRST_ROW" },
        "Arguments": { "Bucket": "quitanda-planilhas", "Key": "precos.csv" }
      },
      "MaxConcurrency": 4,
      "ToleratedFailurePercentage": 10.0,
      "ItemProcessor": {
        "ProcessorConfig": { "Mode": "DISTRIBUTED", "ExecutionType": "STANDARD" },
        "StartAt": "Atualizar",
        "States": {
          "Atualizar": {
            "Type": "Task",
            "Resource": "arn:aws:states:::lambda:invoke",
            "Arguments": { "FunctionName": "atualizar", "Payload": "{% $states.input %}" },
            "Output": "{% $states.result.Payload %}",
            "End": true
          }
        }
      },
      "Output": "{% 'conferido' %}",
      "End": true
    }
  }
}
```

```py atualizar.py
def tratar(linha, context):                      # {"produto": "item-7", "preco": "12"}
    if float(linha["preco"]) <= 0:
        raise ValueError(f"preço inválido: {linha['produto']}")
    return {"produto": linha["produto"]}         # aqui entraria a gravação no banco
```

```text saída
fluxo:   SUCCEEDED "conferido"
itens:   total 40, certos 38, com erro 2
filhas:  total 40, certos 38, com erro 2
```

Quarenta linhas, quarenta execuções filhas, quatro por vez. Duas linhas tinham preço negativo e falharam. Como 5% é menos que o limite de 10%, o fluxo terminou bem, com trinta e oito. (Rodou em um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

## Juntar em pacotes

Uma execução por linha é caro e lento. Com o `ItemBatcher`, cada filha recebe um **pacote**:

```json uma linha a mais no passo Map
"ItemBatcher": { "MaxItemsPerBatch": 100 }
```

A função passa a receber `{"Items": [ … ]}` e precisa de um laço. (O emulador que usamos não aceita esse campo: ele fica para a sua conta.)

O pacote tem um preço: se **uma** linha ruim lança um erro, as cem falham juntas. Trate linha por linha e devolva a lista das que não deram certo, como na [fila com resposta parcial](/conceitos/consumir-fila-sqs-com-lambda).

## As peças

| Peça | Para que serve |
|---|---|
| `ItemReader` | de onde vem a lista: CSV, JSON, JSONL, Parquet, ou os arquivos de uma pasta |
| `ItemBatcher` | quantos itens por filha |
| `MaxConcurrency` | quantas filhas juntas; **zero ou nada** quer dizer 10.000 |
| `ToleratedFailurePercentage` | quantos por cento podem falhar antes de parar tudo |
| `ResultWriter` | grava os resultados no S3, em vez de devolver |

Sem o `ResultWriter`, os resultados de todas as filhas precisam caber em 256 KB. Com milhares de filhas, **não cabem**. Ele também separa em arquivos diferentes o que deu certo e o que falhou.

## Filhas Standard ou Express

Express cobra por tempo, e costuma sair muito mais barato para um trabalho de segundos. Dois limites: cinco minutos por filha e sem espera por jobs. Comece em `EXPRESS` para processar linhas, e em `STANDARD` quando cada filha demora. As diferenças estão em [Standard e Express](/conceitos/standard-e-express-no-step-functions).

## A conta muda com o pacote

Um milhão de linhas, com filhas Standard de **duas** transições cada, na nossa estimativa:

```text pacotes de 1
Step Functions Standard  2.000.000 transições  US$     75,00
------------------------------------------------------------
Total do mês                                   US$     75,00
```

```text pacotes de 100
Step Functions Standard  20.000 transições  US$      0,75
---------------------------------------------------------
Total do mês                                US$      0,75
```

Um pacote maior custa menos e perde mais quando falha. De 50 a 500 linhas é um bom começo. E a função precisa terminar dentro do tempo limite dela.

## Quando não usar

- **Até algumas dezenas de itens:** `Map` comum.
- **Um trabalho pesado só**, que precisa de muita memória por horas: [AWS Batch](/conceitos/filas-e-definicoes-de-job-no-aws-batch).
- **A conta é uma soma por grupo:** o [Athena](/conceitos/particoes-parquet-e-custo-no-athena) lê a planilha com uma linha de SQL.
- **Itens que chegam o dia todo**, um a um: isso é uma fila.

> [!atencao] Dez mil funções contra um banco
>
> Sem `MaxConcurrency`, o mapa solta tudo que pode. O banco, que aceita cem conexões, cai em segundos, e o **site** cai junto. Ponha um número baixo, olhe o banco, aumente aos poucos. O trabalho da madrugada não tem pressa.
