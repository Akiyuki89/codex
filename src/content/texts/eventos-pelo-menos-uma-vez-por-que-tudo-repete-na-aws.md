> [!definicao]
>
> SQS, SNS, EventBridge, S3 e Lambda avisam na documentação: um evento chega **pelo menos uma vez**. Quase sempre uma; às vezes duas. Não é defeito, e não vai ser corrigido. É uma escolha, e este artigo mostra por que ela é a certa.

> [!analogia] O recado na secretária eletrônica
>
> Você pede ao vizinho para regar as plantas, e ele deve responder "ok". Não chega resposta. Ele não ouviu? Ou ouviu, regou, e a **resposta** se perdeu? Você não tem como saber. Entre a planta seca e a planta regada duas vezes, você liga de novo.

```animacao
recado-ao-vizinho-aws
```

## Os dois silêncios

**O mesmo silêncio, duas histórias**

```fluxo
História 1 | o pedido se perdeu; nada foi feito
História 2 | o pedido chegou, foi feito, e a resposta se perdeu
Para quem espera | as duas são iguais: nenhuma resposta
```

Só há duas escolhas: desistir, e às vezes **perder**; ou repetir, e às vezes **duplicar**. Não existe uma terceira que dependa só de quem envia.

## Medindo as três estratégias

```py entrega.py
import random
random.seed(4)
PERDE = 0.02                                       # 2% das idas e 2% das voltas se perdem

def enviar(pedidos, repetir, lembrar):
    feitos, vistos = [], set()
    for p in range(pedidos):
        for _ in range(10 if repetir else 1):
            if random.random() > PERDE:            # o pedido chegou
                if not (lembrar and p in vistos):
                    feitos.append(p); vistos.add(p)
                if random.random() > PERDE: break  # a resposta voltou
    return pedidos - len(set(feitos)), len(feitos) - len(set(feitos))

print(f"{'estratégia':<34}{'perdidos':>9}{'repetidos':>11}")
for nome, r, l in (("manda uma vez", False, False), ("repete até ouvir o ok", True, False),
                   ("repete, e quem recebe lembra", True, True)):
    perdidos, repetidos = enviar(100_000, r, l)
    print(f"{nome:<34}{perdidos:>9}{repetidos:>11}")
```

```text 100 mil pedidos, simulados
estratégia                         perdidos  repetidos
manda uma vez                          1988          0
repete até ouvir o ok                     0       2086
repete, e quem recebe lembra              0          0
```

A terceira linha é o "exatamente uma vez" que existe de verdade: um lado repete, e o outro **reconhece**.

## De onde vêm as repetições

| Onde | O que acontece |
|---|---|
| SQS | o trabalho demorou mais que o tempo de invisibilidade, e outro pegou a mesma mensagem |
| Lambda assíncrona | a função deu erro no fim, depois de já ter gravado |
| SNS, EventBridge | o destino respondeu tarde |
| Kinesis e Streams | uma mensagem ruim faz o lote inteiro voltar |
| Você | a pessoa clicou duas vezes |

O segundo caso é o mais comum, e não tem nada a ver com a rede. O código fez metade e falhou.

## Como reconhecer

Use um número que **nasce junto com o pedido**, e não com o envio. Grave-o na mesma operação que faz o trabalho:

```sql
BEGIN;
INSERT INTO ja_feitos (evento) VALUES ('pedido-31-pago');  -- falha se já existir
UPDATE estoque SET quantidade = quantidade - 1 WHERE produto = 'cesta';
COMMIT;
```

As duas linhas valem juntas ou nenhuma vale. Se o número for gravado **depois** do trabalho, em outra operação, a falha no meio traz o problema de volta. Um prazo de alguns dias limpa os números antigos.

## Mudanças que aguentam repetir

```ramos
Como a mudança está escrita?
"Situação = paga" -> repetir não muda nada
"Estoque = estoque − 1" -> precisa do número
"Enviar e-mail" -> precisa do número; e aceite um e-mail dobrado de vez em quando
"Cobrar o cartão" -> mande o número também ao provedor de pagamento
```

Sempre que puder, escreva a mudança como **resultado**, e não como passo.

## E a fila FIFO?

A fila FIFO do SQS descarta repetições por **cinco minutos**. Ajuda com o envio dobrado. Não ajuda se o seu programa receber a mensagem, fizer o trabalho e cair antes de apagá-la: ela volta. O número continua necessário.

> [!atencao] Ordem também não é promessa
>
> Junto com a repetição vem a troca de ordem: "pedido cancelado" pode chegar antes de "pedido criado". Ponha a versão ou a hora do fato dentro do evento, e ignore o que for mais antigo que o já gravado.
