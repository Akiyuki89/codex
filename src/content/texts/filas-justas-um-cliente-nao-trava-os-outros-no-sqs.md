> [!definicao]
>
> Muitos sistemas atendem vários clientes com **uma fila só**. Se um deles despeja dez mil mensagens, quem chega depois espera as dez mil. A **fila justa** (*fair queue*) é um recurso da fila standard: você diz de qual cliente é cada mensagem, e o SQS passa a **entregar antes** as dos clientes que não estão abusando.

> [!analogia] O carrinho cheio na fila do caixa
>
> Há um só corredor para os caixas. Na sua frente, uma pessoa com **três carrinhos cheios**. Você tem um pão. Um bom gerente olha e diz: "quem tem pouca coisa, **pode passar**". O do carrinho cheio continua sendo atendido, um pouco depois. E o pão não espera quarenta minutos.

```animacao
carrinho-cheio-aws
```

## Ligar é uma linha

Não há nada para criar na fila. Você só precisa mandar o **grupo** em cada mensagem de uma fila **standard**:

```bash
URL=$(aws sqs create-queue --queue-name relatorios --query QueueUrl --output text)
aws sqs send-message --queue-url $URL \
  --message-body '{"relatorio": "vendas", "mes": "2026-12"}' \
  --message-group-id loja-jandira \
  --query MessageId
```

```json saída
"fdbb9956-8256-4b2b-a445-e5d430efab7f"
```

Quem **lê** não muda nada. Na fila standard, o grupo **não** traz ordem nem trava: mensagens do mesmo grupo continuam saindo ao mesmo tempo. Não confunda com o mesmo campo na [FIFO](/conceitos/filas-standard-e-fifo-no-sqs), onde ele quer dizer ordem.

## O que muda, em um modelo

O [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack) aceita o campo, mas não imita a justiça. Por isso, este é um **modelo em Python** da ideia, e não uma medida do SQS. Dez trabalhadores, um segundo por mensagem. A loja grande despeja mil pedidos de relatório, e depois quatro lojas pequenas mandam cinco cada:

```py justa.py
from collections import Counter, deque

def simular(justa, trabalhadores=10):
    fila = deque([("grande", 0)] * 1000)
    for n in range(20):
        fila.append((f"pequena-{n % 4}", 0))
    espera, t = {}, 0
    while fila:
        fazendo = Counter()
        for _ in range(min(trabalhadores, len(fila))):
            escolhida = 0
            if justa and fazendo[fila[0][0]] >= trabalhadores * 0.3:      # este cliente já ocupa muito
                escolhida = next((i for i, m in enumerate(fila) if fazendo[m[0]] < trabalhadores * 0.3), 0)
            cliente, chegou = fila[escolhida]
            del fila[escolhida]
            fazendo[cliente] += 1
            espera.setdefault("grande" if cliente == "grande" else "pequenas", []).append(t - chegou)
        t += 1
    return espera, t

for nome, justa in [("fila comum", False), ("fila justa", True)]:
    espera, total = simular(justa)
    print(f"{nome}: pequenas esperam até {max(espera['pequenas']):3} s | "
          f"grande até {max(espera['grande'])} s | tudo pronto em {total} s")
```

O resultado:

```text saída do modelo
fila comum: pequenas esperam até 101 s | grande até 99 s | tudo pronto em 102 s
fila justa: pequenas esperam até   2 s | grande até 101 s | tudo pronto em 102 s
```

As pequenas saíram de quase dois minutos para poucos segundos. A grande quase não sentiu, e o tempo **total** é o mesmo: a fila justa não cria capacidade, só muda quem passa primeiro.

## Como o SQS decide

Ele observa quantas mensagens de cada grupo estão **sendo processadas** naquele momento. Se um grupo ocupa uma parte grande demais, vira um **vizinho barulhento**, e as mensagens dos outros passam na frente. Quando ele se acalma, volta ao normal.

Três consequências:

- com trabalhadores **sobrando**, ninguém espera, e a fila justa não faz nada;
- não existe "no máximo 10 por cliente". Se só a loja grande tem trabalho, ela usa tudo;
- o prazo de [visibilidade](/conceitos/visibility-timeout-no-sqs) e a fila de mortos funcionam igual.

## Medir

O SQS publica métricas separadas para os grupos **quietos**, como `ApproximateNumberOfMessagesVisibleInQuietGroups`. Compare com o total: se a fila inteira tem dez mil esperando e os quietos têm três, está funcionando.

## As alternativas

| Jeito | Bom | Ruim |
|---|---|---|
| uma fila standard **justa** | nada para administrar | sem limite fixo por cliente |
| uma fila **por cliente** | separação total | mil filas para ler e vigiar |
| duas filas, normal e pesada | controle na mão | alguém decide quem é pesado |
| FIFO com grupo por cliente | ordem de cada um | menos vazão, e um erro trava o cliente |

## Quanto custa

As mensagens com grupo em fila standard têm um **adicional** sobre o preço do pedido. Ele não está na tabela que usamos nesta trilha: confira em [preços do SQS](https://aws.amazon.com/sqs/pricing/). Se a fila tem um dono só, não mande o grupo.

## Quando não usar

- **Um cliente só**, ou clientes que nunca se atrapalham.
- Você vendeu um plano com **limite**, como "cem relatórios por hora". Isso é regra de negócio: conte e recuse na **entrada**.
- O gargalo é o **banco**. A fila fica justa, e o relatório da loja grande continua travando as tabelas de todos.

> [!atencao] O grupo errado
>
> O grupo deve ser **quem** disputa: a loja, o cliente. Se você mandar o número do **pedido**, cada mensagem será um grupo, ninguém parecerá barulhento, e a fila volta a ser comum. E se mandar o **tipo** do trabalho, protege os tipos, e não as pessoas.
