> [!definicao]
>
> Um banco como PostgreSQL ou MySQL aceita um número **limitado** de conexões abertas. A [Lambda](/conceitos/aws-lambda) cria cópias sem perguntar ao banco. Esta página mostra como abrir, reaproveitar e limitar essas conexões, com o erro de cada etapa na tela.

> [!analogia] Os carrinhos do supermercado
>
> O mercado tem 100 carrinhos. Cada cliente pega um e fica com ele **até ir embora**, mesmo parado na fila do pão. No sábado, chega o cliente 101 e não há carrinho, embora metade esteja encostada. Há duas saídas: deixar menos gente entrar por vez, ou pôr alguém na porta que **empresta o carrinho só na hora de usar**.

```animacao
carrinhos-do-mercado-aws
```

## Fora do handler

Abrir uma conexão custa várias idas e vindas pela rede: o aperto de mão, a criptografia, a senha. Fazer isso a cada chamada é o erro mais comum. O que fica fora do handler [roda uma vez por cópia](/conceitos/cold-start-da-lambda):

```py banco.py
import os
import pg8000.native
from pg8000.exceptions import InterfaceError

_conexao = None

def abrir():
    return pg8000.native.Connection(
        user=os.environ["BANCO_USUARIO"], password=os.environ["BANCO_SENHA"],
        host=os.environ["BANCO_HOST"], port=int(os.environ["BANCO_PORTA"]),
        database=os.environ["BANCO_NOME"], timeout=5)

def consultar(sql, **valores):
    global _conexao
    for tentativa in (1, 2):
        if _conexao is None:
            _conexao = abrir()
        try:
            return _conexao.run(sql, **valores)
        except InterfaceError:          # a conexão morreu, e não a consulta
            _conexao = None
            if tentativa == 2:
                raise
```

O `timeout=5` importa: sem ele, um banco fora do ar segura a função até o [tempo limite dela](/conceitos/memoria-tempo-limite-e-concorrencia-na-lambda), e você paga a espera.

```text Medido com um PostgreSQL no mesmo computador
abrindo a cada chamada:   7,1 ms
reaproveitando:           0,2 ms
```

Aqui não há distância nem criptografia, e a diferença já aparece. Entre a função e um RDS, com TLS, abrir costuma custar dezenas de milésimos.

## Quando o banco derruba a linha

Uma cópia pode ficar minutos parada entre dois clientes. Nesse tempo o banco reinicia, troca de máquina ou fecha quem está ocioso. A próxima chamada encontra um telefone mudo. Aqui derrubamos a conexão de propósito, entre duas consultas:

```text saída
pedidos: 812
(o banco derrubou a conexão)
sem reconexão: InterfaceError - network error
com a função consultar: 813
```

A repetição é segura para **ler**. Para gravar, a primeira tentativa pode ter chegado ao banco antes de a linha cair. Aí vale a [idempotência](/conceitos/idempotencia-em-funcoes-na-lambda).

## O banco cheio

Cada cópia segura a sua conexão. Aqui o usuário do banco tem direito a **3**, e 5 cópias chegam juntas:

```text saída
cópia 1: conectada
cópia 2: conectada
cópia 3: conectada
cópia 4: FATAL 53300 too many connections for role "quitanda_app"
cópia 5: FATAL 53300 too many connections for role "quitanda_app"
```

Com o limite do banco inteiro, e não do usuário, a frase muda para `too many clients already`, e **todo mundo** fica de fora, inclusive o site e você tentando consertar. Dar um teto ao usuário da função, como neste exemplo, é uma proteção barata: a função sofre sozinha.

A conta que precisa fechar:

```text Antes de publicar
cópias ao mesmo tempo × conexões por cópia  <  conexões do banco − reserva
```

Por isso, na Lambda, um *pool* de 10 conexões por cópia é desperdício. Uma cópia atende **um pedido por vez**: uma conexão chega. A exceção são as [Managed Instances](/conceitos/lambda-managed-instances-e-funcoes-duraveis), em que a mesma cópia atende vários.

## Quatro saídas

| Saída | Custa | Quando |
| --- | --- | --- |
| [Teto de concorrência](/conceitos/concorrencia-reservada-e-provisionada-na-aws) | nada | até umas dezenas de cópias |
| [RDS Proxy](/conceitos/rds-proxy) | por hora, conforme o tamanho do banco | picos, centenas de cópias |
| Data API do Aurora | por chamada | poucas consultas, função fora da VPC |
| [DynamoDB](/conceitos/tabelas-itens-e-chaves-no-dynamodb) | por leitura e escrita | o dado cabe em chave e valor |

O preço do proxy não entra na conta desta página: confira na página oficial do RDS Proxy, para a sua região.

## O que o proxy faz, e quando não faz

O RDS Proxy é a pessoa da porta do mercado. As cópias falam com ele, e ele mantém poucas conexões com o banco, emprestando uma **por transação**.

**Duzentas cópias, vinte conexões**

```fluxo
200 cópias da função | cada uma conectada ao proxy
RDS Proxy | empresta uma conexão do banco a cada transação
Banco | vê 20 conexões, sempre ocupadas
```

Há código que estraga o truque. Se a sessão guarda um estado, o proxy **prende** aquela conexão ao cliente até ele sair. É o *pinning*. No PostgreSQL, prendem:

- `SET` fora de transação (`SET LOCAL`, dentro de `BEGIN` e `COMMIT`, não prende);
- `PREPARE` e comandos preparados à mão;
- tabelas temporárias e cursores;
- `nextval` e `pg_advisory_lock`.

Com tudo preso, você paga o proxy e continua sem conexões. A métrica `DatabaseConnectionsCurrentlySessionPinned` mostra.

## A senha

Não ponha a senha em variável de ambiente, como este exemplo de estudo faz. Use o [Secrets Manager](/conceitos/aws-secrets-manager) com cache, ou entre [sem senha, pelo IAM](/conceitos/entrar-no-banco-sem-senha-autenticacao-por-iam). O código de conexão precisa buscar a credencial **de novo** ao reabrir: se a senha girou, a guardada na memória não vale mais.

> [!atencao] `close()` no fim do handler
>
> Parece educado, e desfaz todo o ganho: a próxima chamada abre de novo. Deixe aberta. Quando a AWS encerra a cópia, o banco percebe e libera. Se sobrarem muitas paradas, baixe o tempo de ociosidade no banco (`idle_session_timeout`) em vez de fechar a cada pedido.
