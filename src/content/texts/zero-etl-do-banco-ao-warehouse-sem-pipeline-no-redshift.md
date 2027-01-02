> [!definicao]
>
> **ETL** é o trabalho de tirar dados de um lugar, arrumar e pôr em outro. Uma integração **zero-ETL** cuida sozinha da parte da cópia: ela leva o banco inteiro para o [Redshift](/conceitos/o-que-e-um-data-warehouse-no-redshift) e, dali em diante, repete lá cada inclusão, mudança e exclusão.

> [!analogia] O papel carbono no talão
>
> Antes, a cada noite, o Rui copiava o caderno de vendas para o caderno da contadora. Às vezes pulava uma linha. Agora o talão tem **papel carbono**: escreveu em cima, sai embaixo, na hora. A contadora não pode rabiscar a folha de baixo. E o carbono copia **tudo igual**, até a letra feia: quem quer um resumo bonito ainda precisa fazer.

```animacao
papel-carbono-no-talao-aws
```

## O que some e o que fica

| Antes | Com zero-ETL |
|---|---|
| Programa agendado para copiar | some |
| Controle de "até onde já copiei" | some |
| Tratar linha apagada na origem | some |
| Juntar, limpar e traduzir códigos | **continua**, em SQL no destino |
| Conferir se os números batem | **continua** |

O nome promete mais do que entrega: a letra **T** (transformar) ainda é sua.

## De onde e para onde

| Origem | Observação |
|---|---|
| Aurora MySQL e Aurora PostgreSQL | as mais usadas |
| RDS | MySQL, PostgreSQL e Oracle, conforme versão e região |
| DynamoDB | a partir das exportações contínuas da tabela |
| Aplicativos como Salesforce, SAP, Zendesk e ServiceNow | pelo Glue |
| MySQL, Oracle e SQL Server instalados por você | pelo Glue |

O destino pode ser o Redshift ou uma casa de dados em [tabelas Iceberg](/conceitos/tabelas-iceberg-no-athena). A lista de regiões muda por origem e está na documentação de cada uma.

## Preparar

**Antes de criar a integração**

```fluxo
Ligar o registro detalhado na origem | parâmetros do Aurora ou do RDS
Conferir as chaves primárias | sem chave, a tabela não vai
Preparar o destino | Redshift Serverless, RG ou RA3, com criptografia
Ligar maiúsculas e minúsculas | o destino precisa diferenciar os nomes
Autorizar a origem | uma política no warehouse
```

A chave primária é o tropeço mais comum. Esta consulta acha as tabelas que ficariam de fora. Ela roda em qualquer PostgreSQL:

```sql sem_chave.sql
SELECT t.table_name AS tabela_sem_chave
FROM information_schema.tables t
LEFT JOIN information_schema.table_constraints c
  ON c.table_name = t.table_name AND c.table_schema = t.table_schema
 AND c.constraint_type = 'PRIMARY KEY'
WHERE t.table_schema = 'public' AND c.constraint_name IS NULL
ORDER BY 1;
```

O resultado:

```text saída
 tabela_sem_chave 
------------------
 cupom_usado
 log_de_precos
(2 rows)
```

Duas tabelas precisam de conserto antes. Para `cupom_usado`, a chave pode ser o par pedido e cupom. Para `log_de_precos`, uma coluna numerada.

## Criar

Os comandos abaixo são para a sua conta:

```bash
aws rds create-integration --integration-name quitanda-vendas \
  --source-arn arn:aws:rds:sa-east-1:123456789012:cluster:quitanda-loja \
  --target-arn arn:aws:redshift-serverless:sa-east-1:123456789012:namespace/ID-DO-NAMESPACE \
  --data-filter 'include: loja.pedidos, include: loja.clientes'
```

`--data-filter` escolhe o que vai. Não mande a tabela de senhas nem a de sessões para o warehouse.

Depois, no Redshift, um banco é criado **a partir** da integração:

```sql criar.sql
CREATE DATABASE loja FROM INTEGRATION 'ID-DA-INTEGRACAO' DATABASE 'quitanda';

SELECT estado, count(*) FROM loja.public.pedidos GROUP BY 1;
```

Ele é **só de leitura**. As suas tabelas de resumo moram em outro banco do mesmo warehouse, e uma consulta pode juntar os dois.

## Guardar a história

A cópia mostra o estado de agora. Se o preço mudou ontem, o de antes sumiu. O **modo histórico**, ligado por tabela, guarda cada versão com data de início e de fim. Serve para responder "quanto custava a cesta em outubro?" sem criar nada na loja.

## Atraso e custo

A documentação fala em dados disponíveis em segundos, e você pode **espaçar** com `REFRESH_INTERVAL`. Espaçar costuma valer a pena no [Serverless](/conceitos/redshift-serverless): a chegada constante de mudanças mantém o warehouse acordado. Se os painéis são da manhã, a cada hora resolve.

Você paga o armazenamento no destino, o processamento que aplica as mudanças e, na origem, o registro extra que ela grava. Compare com a hora de quem mantinha o programa de cópia.

## Quando não usar

- Precisa arrumar o dado **antes** de ele chegar, para esconder CPF, por exemplo: [Glue](/conceitos/jobs-de-etl-no-glue).
- A origem é um arquivo de parceiro: `COPY` ou Glue.
- Uma cópia por dia atende: exporte para o S3 de madrugada.

> [!atencao] A alteração que derruba a cópia
>
> Um time muda a estrutura de uma tabela na loja, e a integração passa a ressincronizar tudo ou deixa a tabela em erro. O painel segue mostrando o número de ontem, **sem avisar**. Ponha um aviso para o estado da integração e uma consulta diária que compare a contagem dos dois lados.
