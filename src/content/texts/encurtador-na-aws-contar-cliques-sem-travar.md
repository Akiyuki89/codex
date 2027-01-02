> [!definicao]
>
> **Contar sem travar** é separar o clique da contagem. O clique é anotado em um arquivo, por quem já está atendendo. Mais tarde, um programa soma o arquivo inteiro e grava só os **totais**.

> [!analogia] O borderô da bilheteria
>
> O porteiro do circo não liga para o dono a cada pessoa que entra. Ele rasga o bilhete e joga o canhoto na caixa. No intervalo, alguém conta a caixa e anota **um número** no borderô. Para não contar a mesma caixa duas vezes, ela recebe um carimbo, e caixa carimbada não se abre.

```animacao
caixa-de-canhotos-aws
```

## Por que não somar a cada clique

`ADD cliques 1` no DynamoDB funciona até o dia do sucesso. Uma chave aceita até **mil gravações por segundo**. O link que aparece na televisão passa disso em instantes, e as gravações começam a ser recusadas justo nele.

Há um jeito de espalhar, com [dez contadores por link](/conceitos/particao-quente-e-como-espalhar-no-dynamodb). Só que aqui existe um problema anterior: com a resposta vindo da borda, **nenhum programa seu vê o clique**. Quem vê é o CloudFront.

## O CloudFront anota

```hcl infra/cliques.tf
# os logs do CloudFront são configurados na Virgínia, mesmo com o bucket em São Paulo
resource "aws_cloudwatch_log_delivery_source" "links" {
  provider     = aws.virginia
  name         = "quitanda-links"
  log_type     = "ACCESS_LOGS"
  resource_arn = aws_cloudfront_distribution.links.arn
}

resource "aws_cloudwatch_log_delivery_destination" "links" {
  provider      = aws.virginia
  name          = "quitanda-links"
  output_format = "w3c"
  delivery_destination_configuration { destination_resource_arn = aws_s3_bucket.logs.arn }
}

resource "aws_cloudwatch_log_delivery" "links" {
  provider                 = aws.virginia
  delivery_source_name     = aws_cloudwatch_log_delivery_source.links.name
  delivery_destination_arn = aws_cloudwatch_log_delivery_destination.links.arn
  field_delimiter          = "\t"
  record_fields            = ["date", "time", "x-edge-location", "cs-method", "cs-uri-stem", "sc-status", "cs(User-Agent)"] # sem IP
}
```

Você escolhe os campos. O **IP ficou de fora**: a pergunta é "quantos cliques", e o IP é um dado pessoal que exigiria prazo, acesso e explicação.

Os arquivos chegam ao S3 minutos depois do clique. A AWS avisa que a entrega é feita no melhor esforço: um registro pode atrasar ou, raramente, faltar. Serve para medir um cartaz. Para cobrar por clique, é preciso outra fonte.

## Somar o arquivo

```py somar.py
ROBOS = re.compile(r"bot|crawler|spider|preview|whatsapp|facebookexternalhit", re.I)

def receber(evento, _):
    for m in evento["Records"]:
        for r in json.loads(m["body"]).get("Records", []):
            somar(r["s3"]["bucket"]["name"], unquote_plus(r["s3"]["object"]["key"]))

def somar(bucket, chave):
    with gzip.open(s3.get_object(Bucket=bucket, Key=chave)["Body"], "rt") as arq:
        somas = contar(arq)
    grupos = list(somas.items())
    for n in range(0, len(grupos), 99):
        gravar(f"{chave}#{n}", grupos[n:n + 99])
    return len(grupos)

def contar(linhas):
    somas, campos = defaultdict(Counter), None
    for linha in linhas:
        if linha.startswith("#Fields:"):
            campos = linha[8:].split()
        elif not linha.startswith("#"):
            c = dict(zip(campos, linha.rstrip("\n").split("\t")))
            if c["sc-status"] == "302" and c["cs-method"] == "GET":
                quem = "robos" if ROBOS.search(unquote_plus(c["cs(User-Agent)"])) else "pessoas"
                somas[c["cs-uri-stem"].strip("/"), f"{c['date']}T{c['time'][:2]}"][quem] += 1
    return somas
```

O programa lê a linha `#Fields` para saber a ordem das colunas. Se alguém acrescentar um campo no meio, nada quebra.

## Gravar uma vez só

O S3 pode avisar duas vezes sobre o mesmo arquivo. Com `ADD`, a segunda leitura dobraria tudo.

```py somar.py
def gravar(lote, itens):
    """O recibo do lote e as somas entram juntos, ou nada entra."""
    try:
        dynamo.transact_write_items(TransactItems=[
            {"Put": {"TableName": LIDOS, "Item": {"lote": {"S": lote}}, "ConditionExpression": "attribute_not_exists(lote)"}},
            *({"Update": {"TableName": CLIQUES, "Key": {"codigo": {"S": codigo}, "hora": {"S": hora}},
                          "UpdateExpression": "ADD pessoas :p, robos :r",
                          "ExpressionAttributeValues": {":p": {"N": str(n["pessoas"])}, ":r": {"N": str(n["robos"])}}}}
              for (codigo, hora), n in itens),
        ])
    except dynamo.exceptions.TransactionCanceledException as erro:
        if erro.response["CancellationReasons"][0]["Code"] != "ConditionalCheckFailed":
            raise
```

O recibo e as somas entram na mesma [transação](/conceitos/transacoes-no-dynamodb). Se o recibo já existe, **nada** entra. Uma transação aceita 100 itens: um recibo e 99 somas.

## O teste

Um arquivo de mentira com 50 mil cliques, quatro links e duas horas:

```text saída
linhas no arquivo:   50.000
gravações na tabela: 8
tempo:               0,2 s
  natal, 02/01 às 11h: 15.881 pessoas, 1.729 robôs
  natal, 02/01 às 12h: 15.712 pessoas, 1.738 robôs
mesmo arquivo outra vez, somas iguais: sim
```

Cinquenta mil cliques viraram **oito** gravações. A tabela não sabe a diferença entre um dia calmo e um viral: o número de gravações depende de quantos links foram clicados na hora, e não de quantos cliques.

## Robôs

Quando alguém cola o link em um grupo, o aplicativo o abre sozinho para montar a prévia. São robôs honestos, que se identificam, e a expressão `ROBOS` os separa. A conta do cartaz fica com as pessoas.

Os que fingem ser gente passam. Um salto estranho, com todos os cliques em um segundo e de um só lugar, merece um olhar antes de virar comemoração.

## Perguntas maiores

A tabela responde "cliques por hora deste link". Para "quais cidades, em que aparelho, no mês inteiro", os arquivos já estão no S3: o [Athena](/conceitos/vendas-na-aws-o-caso) consulta direto, cobrando pelo que lê. Nesse caso, mude a saída para Parquet, que os logs do CloudFront também oferecem.

## Operar

| Sinal | O que fazer |
|---|---|
| Fila `quitanda-cliques` crescendo | a soma parou: veja os erros da função |
| Nenhum arquivo novo em uma hora | entrega de logs desligada ou política do bucket alterada |
| Cliques no CloudFront, zero na tabela | o nome de um campo mudou |
| 404 subindo | cartaz impresso com código errado, ou alguém adivinhando |

Para desmontar: tire a entrega de logs, desligue a distribuição, esvazie o bucket e rode `terraform destroy`. Antes, pense nas caixas com o QR code impresso.

Assim terminam os projetos de tempo real e processamento. Os de empresa começam nos [microsserviços no EKS](/conceitos/servicos-no-eks-o-caso).

> [!atencao] Mostrar o número ao vivo
>
> "Cliques agora" na tela da diretoria pede dados do segundo, e custa um fluxo de eventos ligado o dia todo. Pergunte que decisão muda com o número de um minuto atrás no lugar do de dez. Quase sempre, nenhuma.
