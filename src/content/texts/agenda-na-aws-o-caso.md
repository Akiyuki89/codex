> [!definicao]
>
> Um sistema de **lembretes** avisa cada pessoa em um horário só dela. Este projeto cria um **despertador por lembrete** no EventBridge Scheduler, e ele se apaga depois de tocar.

> [!analogia] O hotel e os despertadores
>
> O hóspede do 12 quer acordar às 6h10; o do 47, às 6h15. Um recepcionista com a lista, olhando o relógio a cada minuto, erra no dia em que o hotel enche. O outro hotel entrega **um despertador por quarto**, já ajustado. Ninguém vigia nada. Se o hóspede foi embora ontem, a camareira que atende o toque vê o quarto vazio e não bate na porta.

```animacao
despertador-por-quarto-aws
```

## O caso

Os técnicos da quitanda visitam clientes para instalar geladeiras de frutas:

- 50 mil visitas por mês, em todos os fusos do Brasil;
- um aviso na **véspera** e outro **duas horas antes**;
- gente remarca, cancela e marca em cima da hora;
- avisar quem cancelou irrita mais do que não avisar.

## O jeito comum e o seu limite

O primeiro desenho de quase todo mundo é uma tarefa que roda a cada minuto: "quais visitas são daqui a duas horas?".

| Problema | O que acontece |
|---|---|
| Execução pulada | os avisos daquele minuto nunca saem |
| Execução demorada | a próxima começa em cima e avisa em dobro |
| Dia cheio | às 9h são mil avisos de uma vez; às 3h, a tarefa gira à toa |
| Fusos | a pergunta "daqui a duas horas" tem uma resposta por fuso |

Com poucos lembretes, ele funciona bem, e uma regra de um em um minuto é fácil de entender. O projeto é para quando os problemas da tabela já apareceram.

## O desenho

**A vida de um lembrete**

```fluxo
Marcar | grava a visita e cria dois despertadores
Esperar | nada rodando, por dias ou meses
Tocar | o despertador põe um bilhete na fila e se apaga
Conferir | a função lê a visita: ainda está de pé?
Avisar | manda a mensagem e anota que mandou
```

## As decisões

**Por que uma fila entre o despertador e a função?** Às 9h tocam centenas juntos, e o serviço de mensagens aceita poucas por segundo. A fila segura, e a função tira no ritmo certo.

**Por que conferir de novo na hora?** Entre criar o despertador e ele tocar, tudo pode mudar. O cancelamento tenta apagá-lo, mas pode falhar ou chegar um segundo depois. A conferência no fim é a proteção que não depende de ninguém.

**Por que não o Step Functions com espera?** Serve, e espera até um ano. Mudar o horário de um fluxo em andamento exige encerrar e começar outro. Para um lembrete solto, o Scheduler é mais direto.

**Por que não o TTL do DynamoDB?** O TTL [apaga quando pode](/conceitos/streams-e-ttl-no-dynamodb), às vezes dias depois. Não é um relógio.

## A conta

```text 50 mil visitas por mês, dois lembretes cada
EventBridge Scheduler, disparos  100.000 disparos  US$      0,17
SQS Standard, chamadas           300.000 chamadas  US$      0,12
Lambda, chamadas                 100.000 chamadas  US$      0,02
DynamoDB, escritas               150.000 escritas  US$      0,14
DynamoDB, leituras               100.000 leituras  US$      0,02
----------------------------------------------------------------
Total do mês                                       US$      0,47
```

Os preços são de São Paulo, em janeiro de 2027, sem descontar as cotas gratuitas. O que pesa não está na lista: o **envio**. Um SMS no Brasil custa mais que tudo acima somado e dividido por mensagem. Veja o preço do dia na página do serviço de mensagens, e pense em aviso no aplicativo ou e-mail antes do SMS.

## O que foi testado

- Marcar, remarcar, cancelar e os quatro casos de toque rodaram contra um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack) do Scheduler e do DynamoDB.
- As contas de fuso rodaram em Python, com a tabela mundial de fusos.
- O Terraform planeja 17 recursos.
- Nenhum despertador tocou sozinho: o emulador guarda, mas não dispara. O toque foi chamado à mão. Nenhum SMS foi enviado.

A seguir, [um agendamento por pessoa](/conceitos/agenda-na-aws-um-agendamento-por-pessoa).

> [!atencao] Permissão para avisar
>
> Mandar mensagem exige que a pessoa tenha aceitado, e um jeito de parar. Um lembrete da visita que ela marcou é esperado. Uma oferta no mesmo número, aproveitando o cadastro, já é outra conversa, com outra base na [LGPD](/conceitos/lgpd).
