> [!definicao]
>
> Depois da base, há três provas do nível Associate voltadas a um tipo de trabalho. As três têm 65 questões, 130 minutos e custam 150 dólares. O que muda é o **lado da mesa**: quem escreve, quem opera e quem cuida dos dados.

> [!analogia] A mesma obra, três ofícios
>
> Na mesma casa, o **pedreiro** ergue, o **zelador** mantém funcionando e o **encanador** leva a água aonde ela é usada. Os três conhecem a planta. Mas perguntar ao zelador sobre o traço do cimento, ou ao pedreiro sobre a bomba que falha à noite, é perguntar à pessoa errada.

```animacao
pedreiro-zelador-encanador-aws
```

## Developer Associate (DVA-C03)

| Assunto | Peso |
|---|---|
| Desenvolver com serviços da AWS | 30% |
| Segurança | 26% |
| Testes e publicação | 22% |
| Diagnóstico e otimização | 22% |

A versão C03 está em uso desde dezembro de 2026. Estude Lambda a fundo ([gatilhos](/conceitos/gatilhos-da-lambda), [erros e novas tentativas](/conceitos/erros-novas-tentativas-e-dlq-na-lambda), [versões e aliases](/conceitos/versoes-aliases-e-publicacao-gradual-na-lambda)), DynamoDB ([chaves](/conceitos/escolher-a-partition-key-no-dynamodb), [índices](/conceitos/indices-gsi-e-lsi-no-dynamodb)), API Gateway, Cognito, SQS e o [SAM](/conceitos/aws-sam). Caem detalhes de código: o que acontece com a mensagem quando a função falha, qual parâmetro evita a leitura atrasada.

**Treino.** Uma função lê de uma fila SQS em lotes de dez. Quando uma mensagem falha, as dez voltam, e nove são processadas de novo. Como resolver, com a menor mudança?

- **A.** Diminuir o lote para um
- **B.** Aumentar o tempo de invisibilidade
- **C.** Ligar a resposta parcial do lote, e devolver só as que falharam
- **D.** Trocar por uma fila FIFO

> [!resposta] Resposta: C
> É para isso que existe `ReportBatchItemFailures`. A letra A resolve, e multiplica as chamadas. A B só adia a repetição. A D mudaria a ordem e o limite, e o lote continuaria voltando inteiro.

## CloudOps Engineer Associate (SOA-C03)

| Assunto | Peso |
|---|---|
| Monitorar, registrar, corrigir e otimizar | 22% |
| Confiabilidade e continuidade | 22% |
| Publicação e automação | 22% |
| Rede e entrega de conteúdo | 18% |
| Segurança e conformidade | 16% |

É a antiga SysOps. Estude [alarmes](/conceitos/alarmes-do-cloudwatch), [Logs Insights](/conceitos/logs-e-logs-insights-no-cloudwatch), Systems Manager ([Run Command](/conceitos/run-command-no-systems-manager), [Automation](/conceitos/ssm-automation)), CloudFormation com [drift](/conceitos/change-sets-drift-e-volta-atras-no-cloudformation), Auto Scaling, cópias e Route 53. As perguntas começam com "parou de funcionar" ou "precisa ser automático".

**Treino.** Às 9h, o tráfego triplica todos os dias, e o grupo de Auto Scaling demora a reagir. O que fazer?

- **A.** Aumentar o máximo do grupo
- **B.** Criar uma ação agendada que sobe a capacidade às 8h45
- **C.** Diminuir a checagem de saúde
- **D.** Trocar o balanceador

> [!resposta] Resposta: B
> O horário é conhecido, então dá para chegar antes. A letra A não acelera nada, se o máximo não foi atingido. A C troca máquinas mais cedo, e não cria mais. A D não tem relação com o problema.

## Data Engineer Associate (DEA-C01)

| Assunto | Peso |
|---|---|
| Receber e transformar dados | 34% |
| Guardar e organizar | 26% |
| Operar e dar suporte | 22% |
| Segurança e governança | 18% |

Estude [Glue](/conceitos/jobs-de-etl-no-glue), [Athena](/conceitos/particoes-parquet-e-custo-no-athena), [Kinesis](/conceitos/amazon-kinesis-data-streams), [Redshift](/conceitos/o-que-e-um-data-warehouse-no-redshift), [Lake Formation](/conceitos/permissoes-por-tabela-e-coluna-no-lake-formation) e Step Functions. SQL cai de verdade.

**Treino.** Consultas no Athena sobre um ano de vendas em CSV estão caras. Quase todas filtram por dia e usam três colunas. O que mais reduz o custo?

- **A.** Comprimir os CSVs
- **B.** Converter para Parquet, particionado por dia
- **C.** Mudar a classe do S3
- **D.** Aumentar a memória da consulta

> [!resposta] Resposta: B
> O Athena cobra pelo que lê. O Parquet permite ler só três colunas, e a partição, só o dia. A letra A ajuda, e ainda lê todas as colunas. A C mexe no custo de guardar. A D não existe como ajuste comum.

## Como escolher

```ramos
O que você faz na maior parte do dia?
Escreve funções e APIs -> Developer
Recebe o alarme -> CloudOps
Monta tabelas, painéis e cargas -> Data Engineer
Ainda nenhum dos três -> Solutions Architect primeiro
```

Das três, só a Developer tem versão em português, em janeiro de 2027. Nas outras, a leitura em inglês faz parte do preparo.

> [!atencao] Material com o código antigo
>
> Cursos e livros levam meses para acompanhar a troca de versão. Antes de pagar por um, procure o **código** na capa: DVA-C03 e SOA-C03. O guia oficial traz uma comparação entre a versão antiga e a nova. Comece por ela.
