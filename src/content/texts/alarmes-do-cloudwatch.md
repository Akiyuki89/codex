> [!definicao]
>
> Um **alarme do CloudWatch** olha uma [métrica](/conceitos/metricas-do-cloudwatch) para você. Quando o número passa de um limite por tempo suficiente, ele muda de estado e faz algo: manda e-mail, chama uma função, aumenta o número de servidores.

> [!analogia] O apito da panela de pressão
>
> Ninguém fica de olho na panela. Ela **apita** quando a pressão passa do ponto. Um apito que toca a cada bolha seria ignorado no segundo dia. E uma panela que **não faz barulho nenhum** pode estar boa, ou pode estar com o fogo apagado. O silêncio também quer dizer alguma coisa.

```animacao
apito-da-panela-aws
```

## Os três estados

| Estado | Quer dizer |
|---|---|
| `OK` | dentro do limite |
| `ALARM` | passou do limite |
| `INSUFFICIENT_DATA` | não há medida suficiente para dizer |

As ações ficam ligadas à **entrada** em cada estado. Entrou em `ALARM`, manda um aviso. Continua em `ALARM` por três horas? Nenhum aviso novo.

## Um alarme de verdade, tocando

Vamos criar um tópico de avisos, um alarme ligado a ele e provocar cinco falhas. Aqui uma fila faz o papel do seu e-mail:

```bash criar.sh
aws cloudwatch put-metric-alarm --alarm-name pagamentos-falhando \
  --namespace Quitanda --metric-name PagamentosRecusados \
  --statistic Sum --period 10 --evaluation-periods 1 --threshold 3 \
  --comparison-operator GreaterThanThreshold \
  --treat-missing-data notBreaching \
  --alarm-actions arn:aws:sns:sa-east-1:123456789012:plantao
```

```text estado antes, estado depois e o aviso, no emulador
antes:  OK
depois: ALARM

o que chegou na caixa do plantão:
  AlarmName: pagamentos-falhando
  OldStateValue: OK
  NewStateValue: ALARM
  Trigger: PagamentosRecusados GreaterThanThreshold 3.0
```

O corpo do aviso é um JSON. Um e-mail mostra um texto parecido. Uma [função](/conceitos/alarme-que-acorda-alguem-plantao-e-runbook-na-aws) pode ler esses campos e escrever uma mensagem melhor.

O período de 10 segundos é para o exemplo andar. Ele só existe em alarmes de alta resolução, que custam três vezes mais. No dia a dia, use 60.

## Três em cinco

Os dois números mais importantes do alarme são `evaluation-periods` (quantas medidas olhar) e `datapoints-to-alarm` (quantas precisam estar ruins). Esta pequena simulação mostra a diferença:

```py tres_em_cinco.py
# erros por minuto: um soluço às 3, e um problema de verdade a partir de 8
erros = [0, 1, 0, 9, 0, 1, 0, 0, 8, 9, 0, 7, 9, 8]
LIMITE = 5

def avisos(m, n):
    estado, saida = "OK", []
    for i in range(len(erros)):
        ruins = sum(x > LIMITE for x in erros[max(0, i - n + 1):i + 1])
        novo = "ALARM" if ruins >= m else "OK"
        if novo == "ALARM" and estado == "OK":
            saida.append(f"minuto {i}")
        estado = novo
    return saida

print("1 em 1:", avisos(1, 1))
print("3 em 3:", avisos(3, 3))
print("3 em 5:", avisos(3, 5))
```

```text quando cada um avisa
1 em 1: ['minuto 3', 'minuto 8', 'minuto 11']
3 em 3: ['minuto 13']
3 em 5: ['minuto 11']
```

O primeiro acorda a pessoa três vezes, uma delas por nada. O segundo se confunde com um minuto bom no meio do problema e demora. O `3 em 5` avisa uma vez, na hora certa.

## Quando não chega número

| Opção | Falta de dado vira | Use em |
|---|---|---|
| `missing` (padrão) | `INSUFFICIENT_DATA` | quando você quer saber que parou de chegar |
| `notBreaching` | bom | contagem de erros: sem erro, não há número |
| `breaching` | ruim | sinal de vida, que precisa chegar sempre |
| `ignore` | fica como estava | medida que chega com buracos |

Um contador de erros que só é enviado quando há erro fica sem dado nos dias bons. Com o padrão, o alarme vive cinza. Use `notBreaching`.

O contrário também acontece. Se a função que confere os pedidos **parou de rodar**, a métrica de erros fica vazia, e o alarme fica verde. Para isso, crie um segundo alarme: "execuções por hora menor que 1", com `breaching`.

## O que um alarme pode fazer

- avisar um tópico do [SNS](/conceitos/alarme-que-acorda-alguem-plantao-e-runbook-na-aws), e dele e-mail, chat ou telefone;
- chamar uma função Lambda direto;
- mudar o número de servidores ou de tarefas;
- parar, reiniciar ou recuperar uma instância EC2.

E pode **desfazer uma publicação**: o ECS e o CodeDeploy observam alarmes enquanto trocam de versão.

## Alarme direto no log

Antes, para vigiar uma frase do log, era preciso criar um filtro que contasse a frase e virasse métrica. Desde junho de 2026 existe o **alarme de log**: você dá uma consulta do Logs Insights, a frequência e o limite. Em São Paulo custa US$ 0,10 por mês cada, mais os gigabytes que a consulta lê em cada rodada. Rodando de minuto em minuto sobre um grupo grande, a leitura custa bem mais que o alarme.

## A conta

```text dez alarmes comuns
CloudWatch, alarmes  10 alarmes  US$      1,35
----------------------------------------------
Total do mês                     US$      1,35
```

Os dez primeiros alarmes comuns da conta são grátis, e a linha acima já seria zero. O de alta resolução sai por US$ 0,405 em São Paulo. Preços de janeiro de 2027.

> [!atencao] O e-mail sem confirmação
>
> Ao cadastrar um e-mail no SNS, chega uma mensagem pedindo confirmação. Sem o clique, **nenhum aviso é entregue**, e nada no alarme mostra isso. Depois de criar, teste com `aws cloudwatch set-alarm-state --alarm-name pagamentos-falhando --state-value ALARM --state-reason teste`. Se o telefone não tocou no teste, não vai tocar na madrugada.
