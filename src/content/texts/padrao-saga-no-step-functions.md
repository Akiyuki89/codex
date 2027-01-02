> [!definicao]
>
> Um pedido mexe em três sistemas: estoque, pagamento e entrega. Não existe um "cancelar tudo" que valha para os três ao mesmo tempo. A **saga** resolve assim: cada passo tem uma ação **contrária**. Se o terceiro falha, o fluxo executa as contrárias dos que já deram certo, **de trás para a frente**.

> [!analogia] A viagem desmarcada
>
> Você reservou o **voo**, depois o **hotel**, e o **carro** não tem. Sem carro, não há viagem. Não dá para voltar no tempo. O que se faz é **cancelar** o hotel e depois cancelar o voo. Cada cancelamento é um telefonema, às vezes com multa. No extrato ficam a compra **e** o estorno.

```animacao
viagem-desmarcada-aws
```

## O desenho

```text três idas e duas voltas
Reservar ──▶ Cobrar ──▶ Agendar ──▶ Confirmado
                 │            │
          falhou │     falhou │
                 │            ▼
                 │        Estornar
                 ▼            │
              Devolver ◀──────┘
                 │
                 ▼
             Cancelado
```

Repare nas setas: se a **cobrança** falha, só há estoque a devolver. Se a **entrega** falha, primeiro estorna, depois devolve. Cada `Catch` entra no ponto certo da escada.

## O fluxo

O estoque e o pedido ficam no DynamoDB, e os passos falam com ele direto. A entrega é uma Lambda que recusa o bairro "Serra", onde a quitanda não chega:

```py montar.py
import json

def atualizar(tabela, chave, expressao, valores, condicao=None):
    a = {"TableName": tabela, "Key": chave, "UpdateExpression": expressao, "ExpressionAttributeValues": valores}
    return {**a, "ConditionExpression": condicao} if condicao else a

PRODUTO = {"id": {"S": "{% $pedido.produto %}"}}
PEDIDO = {"id": {"S": "{% $pedido.id %}"}}
QTD = {":q": {"N": "{% $string($pedido.qtd) %}"}}
GRAVAR = "arn:aws:states:::dynamodb:updateItem"
INSISTIR = [{"ErrorEquals": ["States.ALL"], "IntervalSeconds": 1, "MaxAttempts": 8, "BackoffRate": 2}]

def situacao(s):
    return atualizar("pedidos", PEDIDO, "SET situacao = :s", {":s": {"S": s}})

def ida(argumentos, recurso, proximo, volta):
    return {"Type": "Task", "Resource": recurso, "Arguments": argumentos, "TimeoutSeconds": 30,
            "Catch": [{"ErrorEquals": ["States.ALL"], "Next": volta}], "Next": proximo}

def desfaz(argumentos, proximo):
    return {"Type": "Task", "Resource": GRAVAR, "Arguments": argumentos, "Retry": INSISTIR, "Next": proximo}

fluxo = {
    "QueryLanguage": "JSONata", "StartAt": "Receber",
    "States": {
        "Receber": {"Type": "Pass", "Assign": {"pedido": "{% $states.input %}"}, "Next": "Reservar"},
        "Reservar": ida(atualizar("estoque", PRODUTO, "SET qtd = qtd - :q", QTD, "qtd >= :q"), GRAVAR, "Cobrar", "Cancelado"),
        "Cobrar": ida(situacao("cobrado"), GRAVAR, "Agendar", "Devolver"),
        "Agendar": ida({"FunctionName": "agendar", "Payload": "{% $pedido %}"}, "arn:aws:states:::lambda:invoke", "Confirmado", "Estornar"),
        "Confirmado": {"Type": "Succeed"},
        "Estornar": desfaz(situacao("estornado"), "Devolver"),
        "Devolver": desfaz(atualizar("estoque", PRODUTO, "SET qtd = qtd + :q", QTD), "Cancelado"),
        "Cancelado": {"Type": "Fail", "Error": "PedidoCancelado"},
    },
}
json.dump(fluxo, open("saga.asl.json", "w"), indent=2, ensure_ascii=False)
```

O `Assign` do primeiro passo guarda o pedido na variável `$pedido`. Assim, os passos de volta não dependem do que o passo anterior devolveu.

Os passos de **volta** têm `Retry` com oito tentativas e não têm `Catch`. Desistir de um estorno não é opção.

Três pedidos, com dez cestas no estoque:

```text saída
P-1 (2 para Centro): Reservar -> Cobrar -> Agendar -> Confirmado
     estoque 8, cobrado
P-2 (3 para Serra): Reservar -> Cobrar -> Agendar -> Estornar -> Devolver -> Cancelado
     estoque 8, estornado
P-3 (50 para Centro): Reservar -> Cancelado
     estoque 8, nunca cobrado
```

O P-2 é a saga trabalhando: reservou três, cobrou, não conseguiu entregar, **estornou** e **devolveu**. O estoque voltou a 8. O P-3 nem chegou a reservar, e por isso não havia o que desfazer. (Rodou em um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

## O que os outros veem no meio

Entre reservar e devolver, o estoque esteve em 5. Um cliente que olhou naquele segundo viu **cinco**. Uma [transação](/conceitos/transacoes-no-dynamodb) esconderia isso; a saga não esconde.

Por isso o nome do estado importa: "reservado" é diferente de "vendido", e "processando" é diferente de "pago". A tela deve dizer a verdade do momento.

## A ordem dos passos é uma decisão

| Ponha | Porque |
|---|---|
| primeiro, o que **mais falha** e se desfaz rápido | falha cedo, com pouco a desfazer |
| por último, o que **não volta** | e-mail enviado e caminhão na rua não se desfazem |
| a conferência antes da ação | melhor recusar do que estornar |

Neste exemplo, conferir o bairro **antes** de cobrar evitaria o estorno do P-2.

## Regras para o desfazer

1. **Pode rodar duas vezes** sem estragar. O `qtd + :q` daqui não passa nesse teste: se a resposta se perder, o Retry soma de novo. Em produção, grave também "já devolvi o P-2", na mesma [transação](/conceitos/transacoes-no-dynamodb).
2. **Não depende do que falhou.** Use o pedido original, guardado no começo.
3. **Insiste muito**, e no fim chama uma pessoa. Um estorno preso precisa de um alarme.

## Quanto custa

Um pedido que dá certo anda cinco transições. O que volta do fim anda sete. Com 50 mil pedidos por mês e 5% de desistência:

```text 50 mil pedidos
Step Functions Standard  255.000 transições  US$      9,56
----------------------------------------------------------
Total do mês                                 US$      9,56
```

## Quando não usar

- **Tudo está no mesmo banco.** Uma transação comum faz melhor, mais barato e sem estado no meio. Não separe em serviços só para usar saga.
- **Não existe ação contrária** para nenhum passo. Aí a saída é conferir tudo antes.

> [!atencao] O Catch que aponta para o lugar errado
>
> Copiar e colar o `Catch` faz a falha da **cobrança** ir para `Estornar`. O cliente recebe de volta um dinheiro que nunca pagou. Teste **cada** seta de volta: force a falha de cada passo e confira o saldo no fim. São três testes, e pegam o erro mais caro do sistema.
