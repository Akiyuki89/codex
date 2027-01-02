> [!definicao]
>
> **AWS DMS** (*Database Migration Service*) copia dados de um banco para outro **com o primeiro em uso**. Ele faz a cópia inicial e segue aplicando cada inclusão, mudança e exclusão que acontece na origem.

> [!analogia] O copista que continua anotando
>
> Um copista precisa duplicar o livro de contas enquanto o caixa continua escrevendo nele. Ele começa da primeira página. Ao lado, um ajudante anota num bloco **tudo que mudou** desde que a cópia começou. Terminada a última página, o copista aplica o bloco. Daí em diante, cada linha nova no original vira uma linha na cópia, com segundos de atraso.

```animacao
copista-do-livro-aws
```

## As peças

**Do MySQL da loja ao banco na AWS**

```fluxo
Banco de origem | o DMS lê as tabelas e o diário (binlog, no MySQL)
Endpoint de origem | endereço, usuário, opções
Máquina de replicação, ou modo serverless | na sua VPC. É quem trabalha
Endpoint de destino
Banco de destino | recebe por SQL comum
```

A **tarefa** junta tudo: quais tabelas, e qual dos três modos.

| Modo | O que faz | Quando |
| --- | --- | --- |
| `full-load` | Só a cópia inicial | O sistema pode parar |
| `cdc` | Só as mudanças, de um ponto do diário em diante | A carga foi feita por outra ferramenta |
| `full-load-and-cdc` | As duas | O caso geral |

## Por dentro, em trinta linhas

Para ver por que as mudanças precisam ser anotadas **desde o começo** da cópia, aqui está uma miniatura com dois bancos SQLite:

```py copista.py
import sqlite3

origem, destino = sqlite3.connect(":memory:"), sqlite3.connect(":memory:")
for b in (origem, destino):
    b.execute("create table pedidos (id integer primary key, estado text)")
origem.executemany("insert into pedidos values (?, 'novo')", [(i,) for i in range(1, 7)])

diario = []                                      # o "binlog" da origem
def muda(sql, *v):
    origem.execute(sql, v); diario.append((sql, v))

inicio = len(diario)                             # 1. marca a posição ANTES de copiar
destino.executemany("insert into pedidos values (?,?)",
                    origem.execute("select * from pedidos where id <= 3").fetchall())
# a loja continua vendendo no meio da cópia
muda("update pedidos set estado = 'pago' where id = ?", 2)
muda("insert into pedidos values (?, 'novo')", 7)
muda("delete from pedidos where id = ?", 5)
destino.executemany("insert into pedidos values (?,?)",
                    origem.execute("select * from pedidos where id > 3").fetchall())

def iguais():
    q = "select * from pedidos order by id"
    return origem.execute(q).fetchall() == destino.execute(q).fetchall()
print("cópia terminada. Iguais?", iguais())

for sql, v in diario[inicio:]:                   # 2. aplica o que mudou desde a marca
    destino.execute(sql.replace("insert into", "insert or replace into"), v)
print("mudanças aplicadas. Iguais?", iguais())
muda("update pedidos set estado = 'entregue' where id = ?", 2)
print("atraso agora:", len(diario) - 3, "mudança esperando")
```

```bash
python3 copista.py
```

```text saída
cópia terminada. Iguais? False
mudanças aplicadas. Iguais? True
atraso agora: 1 mudança esperando
```

Repare no `insert or replace`: o pedido 7 entrou na cópia **e** no diário. O DMS também lida com repetições nessa fase, e é por isso que toda tabela precisa de **chave primária**. Sem ela, uma alteração não tem como achar a linha certa.

## O que ele não leva

Ele cuida de **dados**, e cria no destino só o mínimo: tabelas e chaves primárias. Ficam por sua conta:

- índices secundários, chaves estrangeiras e valores padrão;
- visões, procedimentos e gatilhos;
- usuários e permissões;
- o contador das sequências. No PostgreSQL, o primeiro `insert` depois da virada tenta o id 1, e falha por repetição.

O caminho certo é criar a estrutura **antes**, com a ferramenta do próprio banco (`mysqldump --no-data`, `pg_dump --schema-only`), deixar chaves estrangeiras e gatilhos para depois da carga, e mandar o DMS só preencher.

## Campos grandes: cuidado

Textos longos, imagens e, no PostgreSQL, **colunas JSON** são tratados como LOB. No modo padrão, *limited LOB*, o que passa de **32 KB é cortado**, sem erro na tarefa, só um aviso no registro. Meça o maior campo antes e ajuste `LobMaxSize`:

```sql
SELECT MAX(OCTET_LENGTH(descricao)) FROM produtos;
```

## DMS ou a ferramenta do banco?

```ramos
Que migração é esta?
Mesmo tipo de banco, pode parar uma hora -> mysqldump ou pg_dump. Sem DMS
Mesmo tipo, não pode parar, MySQL ou PostgreSQL -> Migração homogênea do DMS, ou réplica nativa
Tipos diferentes -> DMS, com a conversão de esquema
Só algumas tabelas, ou com filtro de linhas -> DMS
Copiar mudanças para sempre, para o S3 ou o Kinesis -> Funciona, mas compare com o zero-ETL
```

A **migração homogênea** é um modo sem servidor que usa as ferramentas nativas por baixo. Leva índices, visões e o resto, e funciona em São Paulo. Em compensação, não traz a validação embutida.

## Limites

Carrega 8 tabelas em paralelo, no padrão. Uma transação só é aplicada como unidade dentro da mesma tarefa: tabelas que mudam juntas ficam na mesma. E não há promessa de atraso máximo: depende do volume de escrita e da máquina.

> [!nao] Preço
>
> Cobra a máquina de replicação por hora, com um pouco de disco incluído, ou a capacidade usada no modo serverless. A conversão de esquema não é cobrada. Os valores de São Paulo estão na página do serviço. Apague a máquina no fim: parada, ela cobra igual.

> [!atencao] A origem também trabalha
>
> A carga inicial lê tabelas inteiras do banco em produção, e o diário precisa ser guardado por dias. Confira o espaço em disco da origem. Um binlog que enche o disco para a loja, e a migração vira o incidente.
