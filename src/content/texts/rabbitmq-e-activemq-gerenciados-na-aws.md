> [!definicao]
>
> O **Amazon MQ** é um serviço que mantém um servidor de mensagens (*broker*) **RabbitMQ** ou **ActiveMQ** na AWS. Ele instala, atualiza e troca a máquina quando ela quebra. Seu programa continua falando o protocolo de sempre, como AMQP ou JMS. É o caminho para quem **já usa** um desses e quer parar de cuidar da máquina.

> [!analogia] O piano alugado com afinador
>
> A escola de música já tem as partituras e os alunos já sabem tocar. Ela **aluga um piano** que vem com **afinador**: alguém cuida das cordas e traz outro se quebrar. Trocar por um teclado eletrônico seria mais barato por mês, mas as partituras teriam que ser **reescritas**. Para uma banda que está começando agora, a conta é outra.

```animacao
piano-com-afinador-aws
```

## O que é de quem

| | A AWS cuida | Você cuida |
|---|---|---|
| Máquina e disco | sim | escolher o tamanho |
| Correções e versões pequenas | sim, na janela que você marca | versões grandes |
| Troca de um nó que morreu | sim | reconectar no programa |
| Filas, exchanges, usuários | | sim |
| Fila que cresce sem parar | | **sim**: ela enche a memória |

A última linha é a diferença para o [SQS](/conceitos/filas-standard-e-fifo-no-sqs). Aqui, existe um servidor com limite.

## Os dois motores

| | RabbitMQ | ActiveMQ Classic |
|---|---|---|
| Fala | AMQP 0-9-1, e outros por extensão | JMS, AMQP, STOMP, MQTT, OpenWire |
| Quem costuma ter | Python, Node.js, PHP, .NET | Java de empresa grande |
| Alta disponibilidade | três nós em três zonas | um ativo e um de reserva |
| Roteia por | exchanges e chaves | filas e tópicos |

Se você nunca viu o primeiro, comece por [o que é RabbitMQ](/conceitos/o-que-e-rabbitmq).

Em janeiro de 2027, o RabbitMQ aparece nas versões 4.2 e 4.3, só em máquinas `mq.m7g`, e na 3.13. No ActiveMQ, a recomendada é a 5.19, e a 5.18 perde o suporte em 15 de março de 2027. Quando uma versão vence, a AWS **atualiza sozinha** depois de avisar. Marque a data antes dela.

## Criar

```bash
aws mq create-broker --broker-name quitanda-fila \
  --engine-type RABBITMQ --engine-version 4.2 \
  --host-instance-type mq.m7g.large \
  --deployment-mode CLUSTER_MULTI_AZ \
  --no-publicly-accessible --auto-minor-version-upgrade \
  --users Username=loja,Password=uma-senha-bem-longa >/dev/null
aws mq list-brokers \
  --query 'BrokerSummaries[].[BrokerName,EngineType,DeploymentMode]' --output text
```

```text saída
quitanda-fila	RABBITMQ	CLUSTER_MULTI_AZ
```

Essa é a resposta de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), que só guarda o cadastro. Na AWS, a criação leva vários minutos, e não há um RabbitMQ rodando nesta página.

Na vida real, a senha não fica no comando: ela vem do [Secrets Manager](/conceitos/aws-secrets-manager).

`--no-publicly-accessible` deixa o broker só na rede privada. E isso **não muda** depois: quem criou público precisa criar outro.

## Conectar

O endereço usa `amqps`, com cifra, na porta **5671**. O resto é igual ao RabbitMQ de qualquer lugar:

```js enviar.mjs
import amqp from "amqplib";

const con = await amqp.connect(process.env.FILA_URL); // amqps://loja:SENHA@endereço-do-broker:5671
con.on("close", () => process.exit(1));               // caiu? morre e sobe de novo

const canal = await con.createConfirmChannel();
await canal.assertQueue("notas", {
  durable: true,
  arguments: { "x-queue-type": "quorum" },
});
canal.sendToQueue("notas", Buffer.from(JSON.stringify({ pedido: "P-1042" })), { persistent: true });
await canal.waitForConfirms();                        // só agora está guardada
await con.close();
```

Três escolhas que evitam perda de mensagem:

- `x-queue-type: quorum`: a fila fica copiada nos três nós, e a maioria precisa confirmar;
- `persistent` e `waitForConfirms`: o programa só segue quando o servidor disse "guardei";
- o `close`: durante uma manutenção, a conexão **cai**. O programa tem que voltar sozinho.

(O código não foi executado aqui: falta o servidor.)

## Um nó ou três

| | Um nó | Três nós (*cluster*) |
|---|---|---|
| Manutenção | a fila **para** por alguns minutos | um nó por vez |
| Queda de uma zona | parado até ela voltar | continua |
| Custo | um servidor | três |
| Use em | testes | produção |

Os três ficam atrás de um só endereço. O disco de cada nó é cobrado à parte.

## Quanto custa

Por **hora** de cada nó, mais o disco e o tráfego entre zonas, ligado ou ocioso. Ele não está na tabela que usamos nesta trilha: confira na [página de preços](https://aws.amazon.com/amazon-mq/pricing/). Para ter com o que comparar, dez milhões de mensagens por mês no SQS, lidas uma a uma:

```text o mesmo volume no SQS
SQS Standard, chamadas  30.000.000 chamadas  US$     12,00
----------------------------------------------------------
Total do mês                                 US$     12,00
```

Três servidores ligados o mês todo custam bem mais que isso. O que se paga no MQ é **não reescrever**.

## Vigiar

| Métrica | Por quê |
|---|---|
| `MessageReadyCount` | mensagens esperando; cresceu, ninguém está lendo |
| `RabbitMQMemUsed` e `RabbitMQMemLimit` | perto do limite, o servidor **bloqueia quem envia** |
| `RabbitMQDiskFree` | disco cheio para tudo |
| `ConsumerCount` | zero é alarme na hora |

## Quando não usar

- **Sistema novo**, sem nada em RabbitMQ: [SQS, SNS ou EventBridge](/conceitos/mq-sqs-ou-sns) não têm servidor.
- **Lambda como principal leitor.** Funciona, e o SQS encaixa melhor.
- **Milhões de mensagens por segundo ou releitura do passado**: veja [Kinesis ou MSK](/conceitos/kinesis-msk-ou-sqs).
- **Precisa de um plugin** fora da lista da AWS. Não dá para instalar.

> [!atencao] A fila como depósito
>
> O RabbitMQ trabalha melhor com filas **curtas**. Um leitor parado no fim de semana deixa cinco milhões de mensagens, a memória enche, o servidor trava os envios, e o **site** para de aceitar pedidos. Ponha um tamanho máximo, uma fila de mortos e um alarme no `ConsumerCount`. Para guardar por dias, o lugar é o SQS.
