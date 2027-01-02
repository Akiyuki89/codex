> [!definicao]
>
> O **Glue DataBrew** mostra os dados em uma grade, como uma planilha, e grava cada arrumação sua em uma **receita**. Os **fluxos de trabalho** (*workflows*) do Glue fazem outra coisa: põem [jobs](/conceitos/jobs-de-etl-no-glue) e [crawlers](/conceitos/catalogo-de-dados-e-crawlers-no-glue) **em sequência**.

> [!analogia] A receita da avó gravada
>
> A avó da Bia faz o doce sem medir nada. Um dia a Bia filma: "tirou o caroço, dobrou o açúcar, mexeu dez minutos". Agora existe uma **receita**, e a cozinha repete com cem quilos. E na cozinha grande há uma regra de quem começa quando: **só ponha o doce no pote depois que o fogo apagar**.

```animacao
receita-da-avo-gravada-aws
```

## DataBrew: da grade à receita

**Do arquivo à limpeza agendada**

```fluxo
Abrir uma amostra | 500 linhas em uma grade
Clicar nas arrumações | mais de 250 prontas
Ver o resultado na hora | em cada passo
Publicar a receita | com número de versão
Criar um job | roda em todos os dados
```

Por baixo, a receita é um arquivo. Esta tira linhas repetidas, tira as que não têm pedido e troca a vírgula do valor por ponto:

```json passos.json
[
  { "Action": { "Operation": "DELETE_DUPLICATE_ROWS" } },
  { "Action": { "Operation": "REMOVE_MISSING", "Parameters": { "sourceColumn": "pedido" } } },
  { "Action": { "Operation": "REPLACE_TEXT",
                "Parameters": { "sourceColumn": "valor", "pattern": ",", "value": "." } } }
]
```

```bash
aws databrew create-recipe --name limpar-vendas --steps file://passos.json >/dev/null
aws databrew publish-recipe --name limpar-vendas --description "primeira versão" >/dev/null

aws databrew describe-recipe --name limpar-vendas --recipe-version 1.0 \
  --query '[RecipeVersion, Steps[].Action.Operation | join(`, `, @)]' --output text
```

```text saída
1.0	DELETE_DUPLICATE_ROWS, REMOVE_MISSING, REPLACE_TEXT
```

(Saída do [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), que guarda a receita e não transforma arquivos.) Por ser um arquivo, a receita pode ir para o Git e ser revisada como código.

Ele combina com quem conhece o dado e não programa. A cobrança tem duas partes: as **sessões** em que alguém está com a grade aberta e as **horas de máquina** dos jobs. Aba esquecida aberta conta como sessão.

Hoje há concorrência dentro da própria AWS: o **Glue Studio** monta jobs arrastando caixas, e o [SageMaker Unified Studio](/conceitos/sagemaker-unified-studio-e-catalogo-de-dados) tem preparação visual parecida. Em projeto novo, veja os três antes de escolher.

## Fluxos de trabalho: quem começa quando

O primeiro job pode ser agendado. E o segundo? Marcar "duas horas depois" funciona até o dia em que o primeiro demora três. Um **gatilho condicional** espera o fim de verdade:

```bash
aws glue create-workflow --name fechamento-do-dia --query Name --output text

aws glue create-trigger --name as-tres --workflow-name fechamento-do-dia \
  --type SCHEDULED --schedule 'cron(0 6 * * ? *)' \
  --actions JobName=limpar-vendas --start-on-creation --query Name --output text

aws glue create-trigger --name depois-da-limpeza --workflow-name fechamento-do-dia \
  --type CONDITIONAL --start-on-creation \
  --predicate 'Logical=AND,Conditions=[{LogicalOperator=EQUALS,JobName=limpar-vendas,State=SUCCEEDED}]' \
  --actions JobName=resumir-vendas --query Name --output text
```

```text saída
fechamento-do-dia
as-tres
depois-da-limpeza
```

Se a limpeza falhar, o resumo **não** roda, e o painel continua com os dados de ontem. É o comportamento que você quer.

O fluxo também pode começar com um evento, como a chegada de um arquivo no S3. Dá para esperar **vários** eventos juntos: "comece quando chegarem dez arquivos, ou depois de quinze minutos".

## Qual orquestrador

| | Fluxos do Glue | [Step Functions](/conceitos/desenhar-um-fluxo-de-estados-no-step-functions) | [Airflow (MWAA)](/conceitos/orquestrar-com-amazon-mwaa-airflow) |
|---|---|---|---|
| Chama | só jobs e crawlers do Glue | quase toda a AWS | AWS e o que mais existir |
| Decidir caminhos, repetir só um passo | pouco | sim | sim |
| Refazer um mês passado | à mão | à mão | feito para isso |
| Parado custa? | não | não | sim, no ambiente clássico |

Até três ou quatro etapas dentro do Glue, o fluxo do Glue resolve. Na hora em que aparecer "e se for feriado?" ou "chame aquela API no meio", mude.

> [!atencao] A receita feita na amostra
>
> A grade mostra 500 linhas, e nelas está tudo certo. No arquivo inteiro há datas em três formatos, e a receita transforma duas delas em vazio **sem reclamar**. Antes de publicar, rode o **perfil** dos dados completos, que conta vazios e valores por coluna, e compare a contagem depois.
