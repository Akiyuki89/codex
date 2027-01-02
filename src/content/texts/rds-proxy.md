> [!definicao]
>
> O **RDS Proxy** fica entre a aplicação e o banco. Milhares de clientes conectam nele, e ele usa **poucas conexões** com o banco, emprestando cada uma só durante a transação. Quando não há conexão livre, ele faz fila em vez de derrubar o banco.

> [!analogia] O maître do restaurante
>
> São 20 mesas e 300 pessoas na porta. Sem ninguém organizando, todos entram, não há cadeira, e a cozinha para. O **maître** anota quem chegou e dá a mesa quando vaga. A mesma mesa serve quinze grupos na noite. Mas quem **deixa o casaco na cadeira** e sai prende a mesa até voltar.

```animacao
maitre-do-restaurante-aws
```

## O problema em números

Cada conexão do PostgreSQL é um processo, com memória própria. E abrir uma custa tempo: aperto de mãos, senha, preparo. Aqui, 300 consultas de um jeito e de outro, em um PostgreSQL de verdade:

```text saída
abrindo uma conexão por consulta     6.83 ms cada
usando sempre a mesma conexão        0.14 ms cada
```

Era um banco no mesmo computador, sem criptografia. Com TLS e rede no meio, abrir fica ainda mais caro. O outro problema é o **teto**. Com um limite de 20 conexões, a vigésima primeira é recusada:

```text saída
conexão 21: FATAL: too many connections for role "recibos"
```

Quando quem acaba é o limite do banco inteiro, a frase clássica é `sorry, too many clients already`. É o que acontece quando 500 [Lambdas](/conceitos/conexao-com-banco-a-partir-da-lambda) acordam ao mesmo tempo, cada uma com a sua conexão.

## Com o proxy

**O caminho de uma consulta**

```fluxo
500 funções | cada uma conecta no endereço do proxy
Proxy | recebe todas e organiza a fila
20 conexões | abertas o tempo todo com o banco
Transação | pega uma, usa, devolve na hora
```

Criar pede três coisas: as sub-redes, o papel do IAM que lê a senha no Secrets Manager e o alvo.

```bash criar o proxy
aws rds create-db-proxy --db-proxy-name quitanda-proxy --engine-family POSTGRESQL \
  --auth AuthScheme=SECRETS,SecretArn=$SEGREDO,IAMAuth=REQUIRED \
  --role-arn $PAPEL --vpc-subnet-ids $SUBREDE_A $SUBREDE_B --require-tls

aws rds register-db-proxy-targets --db-proxy-name quitanda-proxy \
  --db-instance-identifiers quitanda-banco

aws rds modify-db-proxy-target-group --db-proxy-name quitanda-proxy --target-group-name default \
  --connection-pool-config MaxConnectionsPercent=70,MaxIdleConnectionsPercent=20,ConnectionBorrowTimeout=10
```

`MaxConnectionsPercent=70` deixa 30% para você entrar na hora do aperto. `ConnectionBorrowTimeout=10` diz quanto tempo alguém espera na fila antes de receber erro. Os comandos são para a sua conta. Na aplicação, só muda o endereço.

## O casaco na cadeira: pinning

Se o cliente muda algo que vale para a **sessão inteira**, o proxy não pode emprestar aquela conexão a mais ninguém. Ela fica **presa** até o cliente sair.

| Prende | No lugar |
|---|---|
| `SET search_path TO …` na sessão | configure no usuário ou na consulta de abertura do proxy |
| Tabela temporária | uma expressão `WITH` |
| Comando com mais de 16 KB de texto | lotes menores |
| `LISTEN` e travas de sessão | conexão direta no banco, só para isso |

A métrica `DatabaseConnectionsCurrentlySessionPinned` conta quantas estão presas. Se ela encosta no total, o proxy virou só um intermediário caro.

## Limites que surpreendem

- Ele **não** aparece na internet: só de dentro da VPC.
- Atende **um** banco, e sempre a máquina que grava, no RDS comum.
- No PostgreSQL, cancelar uma consulta pelo cliente (o Ctrl+C do `psql`) não funciona por ele.
- Muda parâmetro no banco? O proxy só percebe depois de reiniciar a instância.

O preço é por hora, pelo tamanho do banco, e não está na nossa calculadora: veja a [página oficial](https://aws.amazon.com/rds/proxy/pricing/).

## Quando não usar

Três contêineres ligados o dia todo, com dez conexões cada, já têm um [pool dentro da aplicação](/conceitos/pool-de-conexoes-no-postgresql). O proxy acrescentaria uma parada no caminho e uma linha na fatura. Quem já cuida de servidores pode usar o [PgBouncer](/conceitos/pgbouncer).

> [!atencao] Aumentar `max_connections` até parar de dar erro
>
> Cada conexão ocupa memória. Com mil abertas em uma máquina pequena, o banco fica sem memória e reinicia, e aí **todas** caem. O erro de limite estava protegendo você.
