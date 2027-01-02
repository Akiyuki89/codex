> [!definicao]
>
> Em um sistema **orientado a eventos**, um programa anuncia "isto aconteceu" e segue em frente. Outros programas ouvem e reagem, cada um no seu ritmo. Este projeto recolhe cada mudança de entrega da quitanda, reage às que deram errado e guarda todas para perguntas.

> [!analogia] O sino da escola
>
> O sino toca **uma vez**. As turmas saem, a cantina abre, o porteiro destranca o portão. Quem toca o sino não liga para cada sala. Se a cantina atrasar, as turmas saem do mesmo jeito. E quando abrirem a biblioteca, ninguém precisa mexer no sino.

```animacao
sino-da-escola-aws
```

## O caso

O [painel de entregas](/conceitos/tres-camadas-na-aws-o-desenho) funciona. Aí chegaram três pedidos no mesmo mês:

- o Rui quer saber **quanto tempo** leva cada entrega, por cidade;
- a Jandira quer que entrega que falhou seja **remarcada sozinha**;
- o financeiro quer, um dia, pagar os entregadores por esses dados.

O jeito apressado é pôr tudo isso dentro do botão "falhou" do painel. Aí o botão fica lento, quebra quando o relatório quebra, e cada pedido novo mexe no programa que não podia parar.

| Número | Valor |
|---|---|
| Entregas por dia | 2 mil |
| Eventos por dia | 6 mil |
| Atraso aceito no relatório | 20 minutos |
| Atraso aceito no reagendamento | 1 minuto |
| Não pode | perder um evento, marcar a mesma entrega duas vezes |

## O desenho

**O que acontece com "entrega 813 falhou"**

```fluxo
Painel | grava no banco e publica EntregaMudou
Barramento entregas | copia para quem pediu, e grava na fita
Caminho 1: Firehose | junta, limpa e guarda no S3 em Parquet
Athena | responde às perguntas do Rui em SQL
Caminho 2: fila e Lambda | marca a entrega para o dia seguinte
```

```arvore
entregas/ # o barramento, no EventBridge
├── fita/ # arquivo de 90 dias, para repetir
├── relatorio/ # todos os eventos vão para o Firehose
│   ├── eventos/ # Parquet, uma pasta por dia
│   └── erros/ # o que não passou na limpeza
└── reagendar/ # só as que falharam
    ├── fila/ # com três tentativas
    └── mortos/ # o que falhou três vezes
```

Os dois caminhos não se conhecem. O relatório pode ficar parado a manhã toda, e as entregas continuam sendo remarcadas.

## O contrato

O evento é uma promessa entre equipes. Ele merece mais cuidado que o código:

```json o que o painel publica
{
  "source": "quitanda.painel",
  "detail-type": "EntregaMudou",
  "detail": {
    "entrega": 813,
    "situacao": "falhou",
    "motivo": "ninguém em casa",
    "cidade": "Santos",
    "entregador": "gil",
    "quando": "2027-01-08T09:40:00-03:00"
  }
}
```

- O nome está no **passado**: algo aconteceu. `RemarcarEntrega` seria uma ordem, e quem avisa não dá ordens.
- `quando` é a hora em que aconteceu, com o fuso. A hora em que o evento chegou é outra coisa: um celular sem sinal manda tudo meia hora depois.
- Cada evento ganha do EventBridge um número próprio, o `id`. Ele vai salvar o projeto no [último texto](/conceitos/eventos-na-aws-falhas-e-reprocessamento).

Acrescentar campo é permitido. Renomear ou tirar quebra quem ouve: [contratos de evento](/conceitos/contratos-de-evento-que-nao-quebram-na-aws).

## As decisões

| Escolhi | E não | Porque |
|---|---|---|
| **EventBridge** | SNS | as regras filtram pelo conteúdo, e há arquivo para repetir |
| **Firehose** | Lambda gravando no S3 | ele junta 15 minutos em um arquivo, em vez de 6 mil arquivinhos |
| **Fila** antes da Lambda | o barramento chamar direto | a fila segura o pico e guarda o que falhou |
| **S3 com Athena** | outro banco | o relatório é aberto algumas vezes por dia |
| **Parquet por dia** | tabela Iceberg | nada é corrigido depois; só se acrescenta |
| Sem Kinesis | um stream | ninguém precisa reler em ordem, e 6 mil por dia é pouco |

E quando não usar nada disto: se só existe **um** ouvinte e a resposta é necessária na hora, uma chamada direta é melhor. Evento demais transforma um sistema que se lê em um que se adivinha.

## E se o painel gravar e não avisar?

O painel grava no banco e depois publica. Se ele cair **entre** as duas coisas, a mudança existe e ninguém fica sabendo. Para o relatório, a quitanda aceitou: uma conferência noturna compara os totais. Para o que envolve dinheiro, use a [caixa de saída](/conceitos/outbox-com-dynamodb-streams), que grava o aviso na mesma transação.

## A conta

```text 180 mil eventos por mês
EventBridge, eventos próprios   180.000 eventos  US$      0,18
Lambda, chamadas                12.000 chamadas  US$      0,00
Lambda, tempo (ARM)                    900 GB-s  US$      0,01
SQS Standard, chamadas         900.000 chamadas  US$      0,36
DynamoDB, escritas               6.000 escritas  US$      0,01
S3 Standard, guardar                       1 GB  US$      0,04
S3, envios e listagens             5.000 envios  US$      0,03
Athena, 3 mil consultas           0,03 TB lidos  US$      0,27
CloudWatch Logs, receber                   1 GB  US$      0,90
CloudWatch, métricas próprias        1 métricas  US$      0,30
CloudWatch, alarmes                   6 alarmes  US$      0,81
--------------------------------------------------------------
Total do mês                                     US$      2,92
```

```text cem vezes mais
EventBridge, eventos próprios  18.000.000 eventos  US$     18,00
Lambda, chamadas               1.000.000 chamadas  US$      0,20
Lambda, tempo (ARM)                  125.000 GB-s  US$      1,67
SQS Standard, chamadas         5.000.000 chamadas  US$      2,00
DynamoDB, escritas               600.000 escritas  US$      0,56
S3 Standard, guardar                        60 GB  US$      2,43
S3, envios e listagens              20.000 envios  US$      0,14
Athena, 3 mil consultas             0,90 TB lidos  US$      8,10
CloudWatch Logs, receber                    20 GB  US$     18,00
CloudWatch, métricas próprias          1 métricas  US$      0,30
CloudWatch, alarmes                     6 alarmes  US$      0,81
----------------------------------------------------------------
Total do mês                                       US$     52,21
```

Fora da tabela, o Firehose: em São Paulo, US$ 0,058 por GB recebido e US$ 0,035 por GB convertido, e **cada evento conta como 5 KB**. São US$ 0,08 por mês hoje, e US$ 8,37 com cem vezes mais. O arquivo do EventBridge também é pago por GB. Preços de janeiro de 2027.

A linha do SQS chama atenção: a Lambda pergunta à fila o tempo todo, mesmo vazia. Os 900 mil pedidos são quase só perguntas.

## As partes

1. [Receber e transformar](/conceitos/eventos-na-aws-receber-e-transformar)
2. [Consultar com Athena](/conceitos/eventos-na-aws-consultar-com-athena)
3. [Falhas e reprocessamento](/conceitos/eventos-na-aws-falhas-e-reprocessamento)

Se os dados já estão em um banco e o relatório pode esperar uma hora, o projeto certo é outro: o [data lake de vendas](/conceitos/vendas-na-aws-o-caso), que copia em lotes.

> [!atencao] Evento não é fofoca
>
> "Algo mudou na entrega 813" obriga todo ouvinte a ligar de volta perguntando o quê, e o painel recebe a carga que queria evitar. O contrário também dói: pôr nome, endereço e telefone do cliente no evento espalha dado pessoal por cinco sistemas. Leve o que os ouvintes precisam, e só.
