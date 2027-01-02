> [!definicao]
>
> Na Lambda, a **memória** também decide o processador: com 1.769 MB, a função tem um inteiro. A conta é memória vezes tempo. Dobrar a memória pode cortar o tempo pela metade e sair **pelo mesmo preço**. Ou pode não mudar nada, e dobrar a conta. Esta página mostra como descobrir de que lado está a sua função.

> [!analogia] Os carregadores da mudança
>
> Um carregador leva oito horas. Dois levam quatro, e a diária somada é a **mesma**, com a casa pronta no almoço. Com vinte, eles se trombam na escada, e você paga gente parada. E, se o que demora é o **caminhão atravessar a cidade**, contratar mais braços não muda nada.

```animacao
carregadores-na-mudanca-aws
```

## Dois tipos de função

Esta calcula: gera o resumo de um arquivo grande. Esta outra espera: chama um serviço que demora 150 ms.

```py trabalho.py
import hashlib, sys, time

def calcula():
    dado = b"cesta" * 1600
    for _ in range(60_000):
        dado = hashlib.sha256(dado).digest() * 250

def espera():
    time.sleep(0.15)                    # banco, API, rede

inicio = time.perf_counter()
{"calcula": calcula, "espera": espera}[sys.argv[1]]()
print(round((time.perf_counter() - inicio) * 1000))
```

## Medir

Rodamos cada uma com o processador limitado na **mesma proporção** da Lambda: 128 MB recebem 7% de um processador, 512 MB recebem 29%, 1.769 MB recebem 100%.

```text Tempo medido, preço calculado
calcula
  memória    tempo     1 milhão de chamadas
    128 MB   3222 ms   US$   5,37
    512 MB    735 ms   US$   4,90
  1.024 MB    352 ms   US$   4,69
  1.769 MB    227 ms   US$   5,23
  3.008 MB    227 ms   US$   8,89
espera
  memória    tempo     1 milhão de chamadas
    128 MB    150 ms   US$   0,25
    512 MB    150 ms   US$   1,00
  1.024 MB    150 ms   US$   2,00
  1.769 MB    150 ms   US$   3,46
  3.008 MB    150 ms   US$   5,88
```

O tempo saiu de um computador comum com o limite aplicado, e não da Lambda. O preço é o da execução em ARM, de São Paulo, em 1º de janeiro de 2027. Os números da sua função serão outros. O **desenho** da curva é este:

- Na que **calcula**, até perto de 1.769 MB o tempo despenca, e o preço quase não se mexe. Ficar em 128 MB é esperar mais de dez vezes mais tempo sem economizar.
- Acima disso, o tempo para de cair, porque o programa usa um processador só. Daí em diante é dinheiro jogado fora.
- Na que **espera**, o tempo é igual em todos os tamanhos. A menor memória que não estoura é a melhor.

## Na sua função

A ferramenta aberta **AWS Lambda Power Tuning** faz isso na nuvem. Ela cria um fluxo no [Step Functions](/conceitos/standard-e-express-no-step-functions) que chama a sua função dezenas de vezes em cada tamanho e devolve um gráfico. Você instala na sua conta e passa um pedido assim:

```json pedido.json
{
  "lambdaARN": "arn:aws:lambda:sa-east-1:123456789012:function:quitanda-etiquetas",
  "powerValues": [128, 256, 512, 1024, 1769, 3008],
  "num": 50,
  "payload": { "pedido": "P812" },
  "strategy": "balanced"
}
```

`strategy` diz o que otimizar: `cost`, `speed` ou `balanced`. Ela chama a função **de verdade**. Se a função cobra cartão ou envia e-mail, aponte para um ambiente de teste.

Há também o **Compute Optimizer**, da própria AWS, que olha o uso passado e recomenda. Ele só analisa funções x86.

## Ler o que já está nos registros

Antes de qualquer ferramenta, a linha `REPORT` conta metade da história. Esta consulta do [Logs Insights](/conceitos/logs-e-logs-insights-no-cloudwatch) mostra quanto sobra:

```sql
filter @type = "REPORT"
| stats max(@memorySize) / 1000000        as reservada_mb,
        max(@maxMemoryUsed) / 1000000     as maior_uso_mb,
        pct(@duration, 50)                as metade_ms,
        pct(@duration, 99)                as piores_ms
```

Sobra de memória **não** significa que dá para baixar. Ela pode estar lá pelo processador. Só o teste responde.

## ARM ou x86

O mesmo tempo custa 20% menos em [ARM](/conceitos/graviton):

```text 3 milhões de chamadas, 200 ms, 1 GB
Lambda, tempo (x86)  600.000 GB-s  US$     10,00
Lambda, tempo (ARM)  600.000 GB-s  US$      8,00
```

Em Python e Node, trocar costuma ser mudar uma opção, `--architectures arm64`. Biblioteca compilada, como as de imagem, precisa da versão para ARM no pacote. Senão, a função falha ao carregar.

## Um roteiro

**Uma hora de trabalho, uma vez por trimestre**

```fluxo
Liste as funções | pela que mais gasta, não pela que mais incomoda
Pegue as cinco primeiras | o resto costuma somar centavos
Meça em cinco tamanhos | com um evento real e outro grande
Escolha o joelho da curva | onde o tempo para de cair
Anote o motivo | no código da infraestrutura, ao lado do número
```

## Quando a resposta é outra

- A função **espera** outra API por 20 segundos: memória não ajuda. Use uma fila, ou uma [função durável](/conceitos/lambda-managed-instances-e-funcoes-duraveis), que não cobra a espera.
- Ela carrega 400 MB de bibliotecas a cada partida: o problema é o [pacote](/conceitos/cold-start-da-lambda).
- Ela roda sem parar, o dia todo: compare com [contêiner](/conceitos/quando-serverless-fica-caro-na-aws).

> [!atencao] O pico decide, e não a média
>
> Uma função que usa 300 MB quase sempre e 900 MB no pedido grande não pode ter 512. Quando falta memória, a cópia é morta no meio, com `Runtime exited with error: signal: killed`, e o cliente do pedido grande é justamente o maior. Meça com o pior evento.
