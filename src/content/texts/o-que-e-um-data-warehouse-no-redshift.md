> [!definicao]
>
> Um **data warehouse** (armazém de dados) é um banco organizado para **perguntas sobre muita coisa de uma vez**: quanto vendemos por estado, mês a mês, nos últimos três anos. O da AWS se chama **Amazon Redshift**. Ele fica **separado** do banco que a loja usa para vender.

> [!analogia] O balcão e o escritório da contadora
>
> No **balcão**, tudo é rápido e pequeno: um pedido, um troco. No fundo, a contadora espalha notas do ano inteiro sobre a mesa. Se ela fizer isso no balcão, a fila para. E as pastas dela têm outro jeito: uma pasta só de **valores**, outra só de **datas**. Para somar o ano, ela abre a pasta dos valores e nem toca nas outras.

```animacao
balcao-e-contadora-aws
```

## Dois trabalhos diferentes

| | Banco da loja (OLTP) | Warehouse (OLAP) |
|---|---|---|
| Pergunta típica | "o pedido 812 foi pago?" | "qual cesta cresceu em cada estado?" |
| Linhas lidas | uma ou poucas | milhões |
| Escrita | uma por vez, o tempo todo | em lotes, algumas vezes ao dia |
| Quem usa | clientes | gestão, painéis, análise |
| Exemplo na AWS | [Aurora](/conceitos/como-o-aurora-guarda-os-dados), [RDS](/conceitos/criar-um-banco-gerenciado-no-rds) | Redshift |

A consulta pesada no banco da loja funciona no primeiro ano. Um dia, o relatório de fim de mês roda ao meio-dia e a tela de pagamento trava.

## Por coluna, e não por linha

Um banco comum grava o pedido inteiro junto. Para somar valores, ele passa por cima de nome, endereço e observação. O warehouse grava **cada coluna em separado**. Este teste cria 200 mil pedidos e guarda dos dois jeitos:

```py colunas.py
import random, zlib
random.seed(1)
CIDADES = ["São Paulo", "Recife", "Curitiba", "Belém"]
pedidos = [(i, random.choice(CIDADES), f"Rua {random.randrange(9000)}, casa {random.randrange(300)}",
            random.choice([4990, 6990, 8990])) for i in range(200_000)]

por_linha = "\n".join("|".join(map(str, p)) for p in pedidos).encode()
colunas = {nome: "\n".join(str(p[i]) for p in pedidos).encode()
           for i, nome in enumerate(["numero", "cidade", "endereco", "valor"])}

mb = lambda b: f"{b / 1e6:5.2f} MB"
print("somar os valores, guardado por linha: ", mb(len(por_linha)))
print("somar os valores, guardado por coluna:", mb(len(colunas["valor"])))
print()
for nome, dados in colunas.items():
    print(f"{nome:9} {mb(len(dados))} -> comprimido {mb(len(zlib.compress(dados)))}")
```

O resultado:

```text saída
somar os valores, guardado por linha:   7.69 MB
somar os valores, guardado por coluna:  1.00 MB

numero     1.29 MB -> comprimido  0.42 MB
cidade     1.70 MB -> comprimido  0.10 MB
endereco   3.70 MB -> comprimido  0.89 MB
valor      1.00 MB -> comprimido  0.07 MB
```

São dois ganhos. Ler só a coluna do valor já cortou quase tudo. E uma coluna com poucos valores repetidos **encolhe muito** ao comprimir, porque os vizinhos são parecidos. Endereço, que nunca se repete, encolhe pouco.

O outro lado: buscar **um** pedido completo exige abrir todas as pastas. Por isso o warehouse é ruim no balcão.

## Fatos e dimensões

As tabelas costumam ter a forma de uma **estrela**. No centro, o **fato**: uma linha por coisa que aconteceu, com números. Em volta, as **dimensões**, que explicam quem, o quê, onde e quando.

```arvore
estrela/
├── fato_vendas/ # data, loja, cesta, quantidade, valor
├── dim_data/ # dia, mês, feriado, dia da semana
├── dim_loja/ # cidade, estado, abertura
└── dim_cesta/ # nome, tamanho, estação
```

A consulta junta o fato com as dimensões que a pergunta pede. O SQL é o comum, e por isso este exemplo roda em um PostgreSQL local:

```sql estrela.sql
CREATE TABLE dim_loja  (loja int PRIMARY KEY, estado text);
CREATE TABLE dim_cesta (cesta int PRIMARY KEY, nome text);
CREATE TABLE fato_vendas (dia date, loja int, cesta int, quantidade int, valor numeric);

INSERT INTO dim_loja  VALUES (1,'SP'),(2,'PE'),(3,'PR');
INSERT INTO dim_cesta VALUES (1,'Família'),(2,'Solteiro');
INSERT INTO fato_vendas
SELECT date '2026-01-01' + n % 365, 1 + n % 3, 1 + n % 2, 1 + n % 4, 50 + n % 40
FROM generate_series(1, 30000) n;

SELECT l.estado, c.nome, sum(f.valor) AS total
FROM fato_vendas f JOIN dim_loja l USING (loja) JOIN dim_cesta c USING (cesta)
WHERE f.dia >= '2026-12-01'
GROUP BY 1, 2 ORDER BY total DESC LIMIT 4;
```

```text saída
 estado |   nome   | total 
--------+----------+-------
 SP     | Solteiro | 29796
 PR     | Solteiro | 29737
 PE     | Solteiro | 29676
 PR     | Família  | 29316
(4 rows)
```

## Por dentro do Redshift

**Uma consulta no Redshift**

```fluxo
Nó líder | entende o SQL e divide o trabalho
Nós de cálculo | cada um lê a sua parte
Blocos que não servem | pulados, sem leitura
Resultado parcial | volta ao líder
Resposta | fica guardada para a próxima pergunta igual
```

A terceira etapa merece atenção. O Redshift guarda os dados em blocos de 1 MB e anota o **menor e o maior** valor de cada um. Se a tabela está ordenada por data e você pede dezembro, ele pula janeiro a novembro sem abrir nada.

Os discos ficam separados das máquinas: os dados moram em um armazenamento gerenciado sobre o S3, cobrado por GB. Dá para trocar o tamanho do cluster sem copiar tudo.

## Dois formatos

| Formato | Você escolhe | Combina com |
|---|---|---|
| **[Serverless](/conceitos/redshift-serverless)** | um teto de gasto | começar, uso em horários |
| **Provisionado** | máquinas `rg` ou `ra3` | uso o dia inteiro, todo dia |

As máquinas `dc2`, comuns em tutoriais, **deixaram de ser oferecidas** em novembro de 2026. E funções em Python dentro do banco perderam o suporte em 30 de junho de 2026: use SQL ou Lambda.

## Quando não usar

```ramos
Preciso de um warehouse?
Alguns GB e poucos relatórios -> Não: uma réplica de leitura do PostgreSQL
Arquivos no S3, perguntas de vez em quando -> Athena
Muitos painéis, muita gente, o dia todo -> Redshift
Cada milissegundo conta e é um registro só -> DynamoDB ou Aurora
```

O [Athena](/conceitos/sql-direto-no-s3) cobra por pergunta e não tem nada ligado. Para muita empresa pequena, ele chega antes do Redshift e fica.

> [!atencao] Usar como banco da aplicação
>
> O Redshift fala quase a mesma língua do PostgreSQL, e alguém liga o site nele. Cada busca de um pedido passa por todos os nós, e uma gravação por vez fica lenta. Além disso, ele aceita `PRIMARY KEY` na criação da tabela e **não impede duplicata**: a chave é só uma dica para o planejador. Quem garante é a carga.
