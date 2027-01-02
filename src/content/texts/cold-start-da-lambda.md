> [!definicao]
>
> A [Lambda](/conceitos/gatilhos-da-lambda) só cria a cópia da função quando alguém chama. Criar leva tempo: achar um lugar, baixar o código, ligar a linguagem e rodar o seu preparo. Esse atraso da primeira chamada é o **cold start**, a partida a frio. As seguintes usam a mesma cópia e pulam tudo isso.

> [!analogia] A lanchonete que abre quando chega gente
>
> De madrugada, a lanchonete está fechada. Chega um cliente: o dono acende a luz, liga a chapa, espera esquentar e só então faz o lanche. O segundo cliente pega a **chapa quente**. Mas, se chegam três ao mesmo tempo e só há uma chapa, outras duas precisam ser acesas. Depois de um tempo sem ninguém, ele apaga tudo.

```animacao
chapa-fria-aws
```

## Medindo

Esta função finge um preparo de um segundo, como carregar uma biblioteca grande:

```py funcao.py
import time

inicio = time.perf_counter()
time.sleep(1)                       # o preparo: bibliotecas, configuração, conexão
PREPARO = round((time.perf_counter() - inicio) * 1000)
chamadas = 0

def handler(evento, contexto):
    global chamadas
    chamadas += 1
    time.sleep(evento.get("demora", 0))
    return {"chamada_nesta_copia": chamadas, "preparo_ms": PREPARO if chamadas == 1 else 0}
```

```py medir.py
import boto3, json, time
from concurrent.futures import ThreadPoolExecutor

nuvem = boto3.client("lambda")

def chamar(nome, demora=0):
    t = time.perf_counter()
    r = nuvem.invoke(FunctionName="quitanda-preco", Payload=json.dumps({"demora": demora}))
    corpo = json.loads(r["Payload"].read())
    ms = (time.perf_counter() - t) * 1000
    return f"{nome}: {ms:5.0f} ms  {corpo}"

for i in (1, 2, 3):
    print(chamar(f"chamada {i}"))

print("três ao mesmo tempo:")
with ThreadPoolExecutor(3) as grupo:
    print("\n".join(grupo.map(lambda i: chamar(f"cliente {i}", 0.5), (1, 2, 3))))
```

O resultado:

```text saída
chamada 1:  1441 ms  {'chamada_nesta_copia': 1, 'preparo_ms': 1000}
chamada 2:    30 ms  {'chamada_nesta_copia': 2, 'preparo_ms': 0}
chamada 3:    13 ms  {'chamada_nesta_copia': 3, 'preparo_ms': 0}
três ao mesmo tempo:
cliente 1:   521 ms  {'chamada_nesta_copia': 4, 'preparo_ms': 0}
cliente 2:  2007 ms  {'chamada_nesta_copia': 1, 'preparo_ms': 1000}
cliente 3:  1994 ms  {'chamada_nesta_copia': 1, 'preparo_ms': 1000}
```

A primeira pagou o preparo inteiro. A segunda e a terceira responderam em milésimos. Nas três simultâneas, uma cópia quente atendeu **um** cliente, e os outros dois esperaram cópias novas. Cold start não é "só a primeira do dia": é toda vez que falta lugar quente.

A medida vem de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), e inclui ligar um contêiner local. Na AWS, a partida sem preparo costuma ficar entre 100 ms e 1 segundo, e Java e .NET pesados passam de alguns segundos.

## As fases

**O que acontece**

```fluxo
Lugar e código | a AWS reserva uma microVM e traz o seu pacote
Linguagem | liga o Python, o Node ou o Java
Preparo | roda tudo o que está FORA do handler
Handler | atende o pedido
Congelar | a cópia fica parada, sem custo, esperando outra chamada
Desligar | minutos ou horas depois, sem aviso
```

O preparo tem até 10 segundos. Nos registros da AWS, ele aparece na linha `REPORT` como `Init Duration`, e só nas partidas a frio. Desde agosto de 2025, esse tempo entra na cobrança para todos.

## Escreva a favor da cópia quente

```py com_conexao.py
import boto3
tabela = boto3.resource("dynamodb").Table("quitanda-produtos")   # uma vez por cópia

def handler(evento, contexto):
    return tabela.get_item(Key={"id": evento["id"]})["Item"]     # a cada chamada
```

Conexão, configuração e biblioteca ficam **fora**. Dados do pedido ficam **dentro**. Uma variável de fora guarda o que o cliente anterior deixou nela. Uma lista global que cresce a cada chamada mistura o pedido da Ana com o do Bruno.

## Quatro formas de diminuir

| | O que faz | Custo |
| --- | --- | --- |
| Pacote menor | Menos a baixar e a carregar. Traga só o pedaço do SDK que usa | Nenhum |
| Mais memória | Mais [processador](/conceitos/memoria-tempo-limite-e-concorrencia-na-lambda) no preparo | Às vezes nenhum |
| **SnapStart** | Tira uma "foto" da memória depois do preparo e parte dela | Grátis em Java. Em Python e .NET, paga pela foto e por uso |
| **Concorrência provisionada** | N cópias sempre quentes | Por hora |

O SnapStart vale para Java 11 ou mais novo, Python 3.12 ou mais novo e .NET 8 ou mais novo, só em [versões publicadas](/conceitos/versoes-aliases-e-publicacao-gradual-na-lambda). Node e Ruby ficam de fora. E o que foi fotografado é **igual em todas** as cópias: um número sorteado no preparo sai repetido. Sorteie dentro do handler.

Cinco cópias de 1 GB mantidas quentes o mês inteiro, sem contar o uso:

```text Concorrência provisionada
Lambda, concorrência provisionada  13.140.000 GB-s  US$     87,21
-----------------------------------------------------------------
Total do mês                                        US$     87,21
```

Por cerca de US$ 87, pense se duas [tarefas pequenas no Fargate](/conceitos/containers-sem-servidor-aws-fargate) não fazem o mesmo trabalho. Preços de São Paulo em 1º de janeiro de 2027. Para horário comercial, agende: provisionada das 8h às 20h, zero no resto.

## Precisa resolver?

```ramos
Quem espera por essa função?
Ninguém, ela lê uma fila -> Não faça nada
Uma pessoa, e 1% das vezes demora 400 ms a mais -> Provavelmente nada. Meça antes
Uma pessoa, e leva 6 segundos -> Pacote, memória e SnapStart
Um contrato com prazo em milésimos -> Provisionada, ou um serviço sempre ligado
```

Aquele truque de chamar a função a cada cinco minutos aquece **uma** cópia. Ele não ajuda quando chegam dez clientes juntos, e é o que o preço da provisionada resolve de forma honesta.

> [!nao] A VPC não é mais a vilã
>
> Até 2019, pôr a função em uma [VPC](/conceitos/lambda-dentro-da-vpc) somava dez segundos à partida. Isso acabou. Conselho antigo para fugir da VPC por causa do cold start não vale mais.

> [!atencao] Meça pelo percentil
>
> A média esconde o problema. Olhe o p99 da duração, no [CloudWatch](/conceitos/metricas-do-cloudwatch), e conte quantas linhas `REPORT` trazem `Init Duration`.
