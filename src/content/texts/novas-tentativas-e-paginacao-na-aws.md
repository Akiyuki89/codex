> [!definicao]
>
> Em rede, um pedido às vezes se perde. **Nova tentativa** é mandar de novo, com espera no meio, e o SDK faz isso por você. **Paginação** é buscar uma lista comprida em pedaços até acabar. As duas coisas parecem detalhe, e são a origem de muito erro silencioso.

> [!analogia] Bater na porta do vizinho
>
> Você bate, e ninguém atende. Espera um pouco, bate de novo. Espera mais, bate pela última vez e vai embora. Se dez pessoas batem **no mesmo segundo**, o vizinho não ouve ninguém. Por isso cada uma espera um tempo diferente. E se ele abriu e disse "não", insistir não muda a resposta.

```animacao
bater-na-porta-aws
```

## O que muda em uma falha

```ramos
Que erro voltou?
Rede caiu, ou 500, 502, 503, 504 -> passageiro. Tenta de novo após uma pausa curta
ThrottlingException, SlowDown -> você está rápido demais. Tenta de novo após uma pausa longa
AccessDenied, ValidationException -> o pedido está errado. Devolve o erro na hora
Recurso não existe -> devolve o erro na hora
```

O servidor abaixo é de mentira e falha de propósito. O cliente é o Boto3 de verdade, com a configuração de fábrica:

```text quantas vezes o pedido saiu
503 duas vezes, depois ok   3 envios   resultado: ok
503 três vezes              3 envios   resultado: 503
limite uma vez, depois ok   2 envios   resultado: ok
pedido errado               1 envio    resultado: ValidationException
```

Na primeira linha, o seu programa **nem soube** que houve falha. Na última, um envio só.

## Quanto ele espera

A conta é pública: `sorteio entre 0 e 1 × base × 2 elevado à tentativa`, com teto de **20 segundos**.

| Tipo de erro | Base | 1ª repetição | 2ª repetição |
|---|---|---|---|
| Passageiro | 50 ms | até 50 ms | até 100 ms |
| Limite de velocidade | 1 s | até 1 s | até 2 s |

O **sorteio** (*jitter*) é a parte importante. Sem ele, mil programas que falharam juntos voltam juntos, e derrubam o serviço de novo.

## A cota que segura a multidão

Cada cliente do SDK tem **500 fichas**. Repetir um erro passageiro custa 14; repetir um limite custa 5. Chamadas que dão certo devolvem fichas. Sem ficha, não há repetição: o erro volta na hora.

```text um serviço fora do ar, e quarenta pedidos seguidos
pedidos  1 a 17, envios de cada um: [3]
pedido  18, envios: 2
pedidos 19 a 40, envios de cada um: [1]
```

O cliente insiste no começo e depois **desiste depressa**. Isso protege o serviço, que precisa respirar, e o seu programa, que não fica com todas as conexões presas.

## Mudou em novembro de 2026

Desde 10 de novembro de 2026, os SDKs usam os números acima por padrão. Antes, cada linguagem tinha os seus.

- Java, Python, PHP, Ruby e Swift deixaram o modo `legacy` e passaram para o `standard`.
- O DynamoDB faz até **4** envios, com base de 25 ms. Algumas linguagens chegavam a 12.
- Atualizou a biblioteca e surgiram mais erros? Você dependia das tentativas a mais. Peça de volta, de forma explícita.

```ini ~/.aws/config
[default]
retry_mode = standard
max_attempts = 5
```

As variáveis `AWS_RETRY_MODE` e `AWS_MAX_ATTEMPTS` fazem o mesmo. O número conta **a primeira** chamada: `1` desliga a repetição. O modo `adaptive` também segura o primeiro envio, e serve para robô que martela um recurso só. Em um site com vários clientes, um lento atrasa todos.

## Repetir sem fazer duas vezes

A resposta pode se perder **depois** de o serviço ter feito o trabalho. O SDK repete, e a cobrança sai dobrada. Muitas ações aceitam um código que as torna únicas: `ClientToken` no EC2, `MessageDeduplicationId` na fila FIFO, `ConditionExpression` no DynamoDB. O assunto inteiro está em [repetir sem cobrar duas vezes](/conceitos/idempotencia-em-funcoes-na-lambda).

Cuidado também com as camadas. Seu código repete 3 vezes, o SDK 3, a fila 3: são **27** envios para uma falha. Escolha **uma** camada para insistir.

## Página vazia não é fim

O DynamoDB lê um pedaço da tabela e **depois** aplica o filtro. Uma página pode vir sem nada e ainda haver mais:

```py atrasados.py
import boto3

pedido = dict(TableName="Pedidos", Limit=10, FilterExpression="estado = :a",
              ExpressionAttributeValues={":a": {"S": "atrasado"}})
banco = boto3.client("dynamodb")

for n, pagina in enumerate(banco.get_paginator("scan").paginate(**pedido), 1):
    print(f"página {n}: {pagina['Count']} itens, continua? {'LastEvaluatedKey' in pagina}")
```

O resultado:

```text saída de python3 atrasados.py
página 1: 0 itens, continua? True
página 2: 0 itens, continua? True
página 3: 0 itens, continua? True
página 4: 1 itens, continua? False
```

Quem para na primeira página vazia conclui que não há atraso. O paginador segue o **token**. (Tabela de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).) Em JavaScript, a mesma coisa:

```js trecho
import { paginateScan } from "@aws-sdk/client-dynamodb";
for await (const pagina of paginateScan({ client }, pedido)) tratar(pagina.Items);
```

## Limites e custo

Cada repetição e cada página é **um pedido cobrado** nos serviços que cobram por pedido. Em listas enormes, prefira um índice, o inventário do S3 ou uma exportação. E ponha um prazo total: três tentativas de 60 segundos fazem o cliente esperar três minutos por um erro.

> [!atencao] O laço que insiste para sempre
>
> `while (true) { try { … } catch { } }` vira um ataque contra a própria conta quando o erro é `AccessDenied`. Ele nunca vai passar. Repita só o que é passageiro, com limite de vezes, e registre o erro.
