> [!definicao]
>
> O **Aurora DSQL** é um banco SQL **sem máquina**: você cria e recebe um endereço, e a capacidade aparece conforme o uso. Ele é distribuído por três zonas, pode gravar em duas regiões ao mesmo tempo e cobra pelo trabalho feito. Em troca, a sua aplicação aceita uma regra nova: **às vezes a transação é recusada no fim, e você repete**.

> [!analogia] Os balcões com um carimbo só
>
> O cliente preenche o formulário em **qualquer balcão**, sem fila e sem pegar senha. Ninguém tranca a ficha de ninguém. No fim, todos passam pelo mesmo **carimbo**. Se outra pessoa carimbou uma mudança na mesma ficha um minuto antes, o funcionário devolve: "preencha de novo com o dado atual".

```animacao
balcoes-e-carimbo-aws
```

## Três bancos da família

| | Aurora comum | Aurora Serverless | Aurora DSQL |
|---|---|---|---|
| Escolhe máquina? | sim | só a faixa | não |
| Sem uso, cobra | máquina e disco | disco, se dormir | disco |
| Acordar | não dorme | uns 15 segundos | não precisa |
| Gravar em duas regiões | não | não | sim |
| Conflito de gravação | um espera o outro | um espera o outro | um dos dois **refaz** |
| Extensões do PostgreSQL | muitas | muitas | não conte com elas |
| Entrar | senha ou IAM | senha ou IAM | só token do IAM |

## O conflito, na prática

Duas pessoas compram a última cesta no mesmo instante. No PostgreSQL comum, a segunda **espera** a primeira terminar. No DSQL, as duas trabalham em paralelo, e quem confirma por último recebe o código `40001`, com `OC000` na mensagem.

O código certo trata isso como parte da vida:

```py estoque.py
import random, time

def com_repeticao(conexao, trabalho, tentativas=8):
    for n in range(tentativas):
        try:
            conexao.run("BEGIN ISOLATION LEVEL REPEATABLE READ")
            resposta = trabalho(conexao)
            conexao.run("COMMIT")
            return resposta, n
        except Exception as erro:
            conexao.run("ROLLBACK")
            if codigo(erro) != "40001":
                raise
            time.sleep(random.uniform(0, 0.01 * 2 ** n))
    raise RuntimeError("muita disputa: tente mais tarde")

def codigo(erro):
    return erro.args[0].get("C") if erro.args and isinstance(erro.args[0], dict) else None

def vender(c):
    resta = c.run("SELECT quantidade FROM estoque WHERE produto = 'cesta'")[0][0]
    if resta < 1:
        return False
    c.run("UPDATE estoque SET quantidade = :q WHERE produto = 'cesta'", q=resta - 1)
    return True
```

Repare que o `SELECT` está **dentro** do que se repete. A decisão "ainda tem?" precisa ser tomada de novo, com o número novo.

O DSQL usa o isolamento [Repeatable Read](/conceitos/niveis-de-isolamento-no-postgresql) do PostgreSQL. Por isso dá para testar a lógica em um PostgreSQL comum nesse nível. Aqui, 30 compradores e 20 cestas:

```text saída
venderam:               20
ficaram sem:            10
sobrou no estoque:      0
transações refeitas:    24
```

Nenhuma cesta vendida duas vezes, e várias tentativas jogadas fora. Há uma diferença para o DSQL real: aqui o erro apareceu no `UPDATE`, e lá ele aparece no `COMMIT`. O laço acima serve para os dois.

## Limites que mudam o projeto

| Limite | Valor |
|---|---|
| Linhas alteradas por transação | 3.000 |
| Dados alterados por transação | 10 MiB |
| Duração de uma transação | 5 minutos |
| Duração de uma conexão | 60 minutos |
| Conexões novas | 100 por segundo, com folga de 1.000 |
| Bancos por cluster | 1 |

Carregar 1 milhão de linhas vira um laço de lotes. Índice novo se cria com `CREATE INDEX ASYNC`. Uma transação aceita **um** comando que mude a estrutura, e sozinho. Não há tabela temporária. Chave estrangeira e gatilhos, que faltavam no lançamento, hoje existem.

Use identificador **espalhado**, como UUID. Um número que só cresce joga todas as gravações no mesmo canto, e é nele que os conflitos aparecem.

## Conectar

```bash para a sua conta
aws dsql create-cluster --deletion-protection-enabled --tags Name=quitanda

export PGPASSWORD=$(aws dsql generate-db-connect-admin-auth-token --hostname $ENDERECO)
psql "host=$ENDERECO dbname=postgres user=admin sslmode=require"
```

O token é parecido com o do [RDS com IAM](/conceitos/entrar-no-banco-sem-senha-autenticacao-por-iam) e vale 15 minutos por padrão. São Paulo tem DSQL em **uma** região. O par de regiões com gravação dos dois lados só existe entre as da América do Norte, Ásia e Europa.

O preço é por **DPU**, a medida de trabalho do banco, mais o disco. Os primeiros 100 mil DPUs e 1 GB de cada mês são gratuitos. Os valores estão na [página oficial](https://aws.amazon.com/rds/aurora/dsql/pricing/).

> [!atencao] Um contador na mesma linha
>
> `UPDATE contador SET n = n + 1` chamado por todo pedido põe **todos** em conflito com todos, e as repetições crescem até ninguém passar. Grave uma linha por evento e some depois, ou divida o contador em vários pedaços.
