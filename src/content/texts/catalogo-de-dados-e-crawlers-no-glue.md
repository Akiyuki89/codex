> [!definicao]
>
> O **Glue Data Catalog** é uma lista de **tabelas**. Cada uma diz: "em tal pasta do S3 há arquivos deste formato, com estas colunas". Ele não guarda os dados, só a descrição. Um **crawler** é um robô que olha a pasta e escreve essa descrição sozinho.

> [!analogia] O índice da biblioteca
>
> Na biblioteca do bairro, um **fichário** diz: "receitas antigas, corredor 4, prateleira B, em português". O fichário não tem as receitas. Um estagiário novo percorre os corredores e preenche as fichas olhando as capas. Ele acerta quase sempre. Um dia viu um livro chamado *1984* e pôs em "calendários".

```animacao
fichario-da-biblioteca-aws
```

## O que há em uma tabela

```json vendas.json
{
  "Name": "vendas",
  "TableType": "EXTERNAL_TABLE",
  "PartitionKeys": [{ "Name": "dt", "Type": "date" }],
  "StorageDescriptor": {
    "Location": "s3://quitanda-lago/tratado/vendas/",
    "Columns": [
      { "Name": "pedido", "Type": "bigint" },
      { "Name": "cep", "Type": "string", "Comment": "texto: começa com zero" },
      { "Name": "valor", "Type": "decimal(10,2)" }
    ],
    "InputFormat": "org.apache.hadoop.hive.ql.io.parquet.MapredParquetInputFormat",
    "OutputFormat": "org.apache.hadoop.hive.ql.io.parquet.MapredParquetOutputFormat",
    "SerdeInfo": { "SerializationLibrary": "org.apache.hadoop.hive.ql.io.parquet.serde.ParquetHiveSerDe" }
  }
}
```

```bash
aws glue create-table --database-name quitanda --table-input file://vendas.json

aws glue get-table --database-name quitanda --name vendas \
  --query 'Table.{tabela: Name, pasta: StorageDescriptor.Location, partes: PartitionKeys[].Name, colunas: StorageDescriptor.Columns[].join(`:`, [Name, Type])}'
```

```json saída
{
    "tabela": "vendas",
    "pasta": "s3://quitanda-lago/tratado/vendas/",
    "partes": [
        "dt"
    ],
    "colunas": [
        "pedido:bigint",
        "cep:string",
        "valor:decimal(10,2)"
    ]
}
```

Os nomes compridos com `hive` vêm de um projeto antigo, o Hive, que criou esse formato de descrição. Ninguém os digita: um `CREATE TABLE` no [Athena](/conceitos/sql-direto-no-s3) preenche por você. (Saída do [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

## O que o crawler faz

**Uma passada do crawler**

```fluxo
Lista os arquivos da pasta | conforme o caminho que você deu
Lê um pedaço de alguns | testa os formatos conhecidos
Adivinha colunas e tipos | olhando os valores
Descobre as partições | pelos nomes das pastas
Cria ou atualiza a tabela | no catálogo
```

Este programa faz a parte da adivinhação, com a mesma lógica: testa o tipo mais estreito e só desiste quando um valor não cabe.

```py adivinhar.py
import csv, sys
from datetime import date

def tipo(valores):
    for nome, teste in (("bigint", int), ("double", float), ("date", date.fromisoformat)):
        try:
            [teste(v) for v in valores]
            return nome
        except ValueError:
            pass
    return "string"

linhas = [l for arq in sys.argv[1:] for l in csv.DictReader(open(arq))]
for coluna in linhas[0]:
    print(f"{coluna:9} {tipo([l[coluna] for l in linhas])}")
```

```text Só o primeiro arquivo
pedido    bigint
cep       bigint
valor     double
entregue  date
```

```text Com o segundo arquivo
pedido    bigint
cep       bigint
valor     string
entregue  date
```

Dois erros clássicos em duas linhas:

- O **CEP** virou número, e `01310100` perdeu o zero da frente.
- Um único `N/D` transformou o **valor** em texto. Na segunda-feira, `SUM(valor)` para de funcionar, e ninguém mexeu em nada.

Por isso, em tabela que alimenta painel, muita gente usa o crawler **uma vez**, corrige os tipos e depois o impede de mudar a estrutura, com a opção de ignorar mudanças e avisar.

## Partições

Pastas no formato `nome=valor` viram **partições**, e a consulta pode pular as que não interessam:

```arvore
vendas/
├── dt=2026-12-01/
│   └── parte-0.parquet
└── dt=2026-12-02/
    └── parte-0.parquet
```

Se a pasta nova não estiver no catálogo, a consulta **não acha os dados e não dá erro**. Volta zero linhas. Há três jeitos de resolver:

| Jeito | Quando |
|---|---|
| Crawler agendado | formato desconhecido, muitas fontes |
| Quem grava avisa o catálogo | o programa registra a partição ao terminar |
| [Projeção de partições](/conceitos/particoes-parquet-e-custo-no-athena) | pastas por data, com regra fixa: não há o que registrar |

Com [tabelas Iceberg](/conceitos/tabelas-iceberg-no-athena), o problema some: a própria tabela sabe de quais arquivos é feita.

## Criar um crawler

```bash
aws glue create-crawler --name quitanda-entregas \
  --role arn:aws:iam::123456789012:role/quitanda-glue \
  --database-name quitanda \
  --targets '{"S3Targets": [{"Path": "s3://quitanda-lago/bruto/entregas/", "Exclusions": ["**/_temporario/**"]}]}' \
  --schema-change-policy UpdateBehavior=LOG,DeleteBehavior=LOG \
  --recrawl-policy RecrawlBehavior=CRAWL_NEW_FOLDERS_ONLY \
  --schedule 'cron(0 6 * * ? *)'

aws glue get-crawler --name quitanda-entregas \
  --query 'Crawler.[Name, SchemaChangePolicy.UpdateBehavior, Schedule.ScheduleExpression]' --output text
```

```text saída
quitanda-entregas	LOG	cron(0 6 * * ? *)
```

- **`UpdateBehavior=LOG`**: se a estrutura mudou, registra e não troca.
- **`CRAWL_NEW_FOLDERS_ONLY`**: lê só as pastas novas, e custa menos.
- O horário é em **UTC**: 6h são 3h em Brasília.

## Quanto custa

O catálogo guarda o primeiro milhão de itens de graça. O crawler é cobrado por DPU-hora, com **mínimo de 10 minutos por passada**. Rodar de cinco em cinco minutos para achar uma pasta nova é pagar dez minutos a cada cinco. Os valores estão na página do Glue.

> [!atencao] Uma tabela por arquivo
>
> Você aponta o crawler para uma pasta e ganha 300 tabelas. Acontece quando os arquivos são diferentes entre si ou estão misturados, como vendas e entregas juntas. Cada tipo de dado em **sua pasta**, e o caminho do crawler terminando nela.
