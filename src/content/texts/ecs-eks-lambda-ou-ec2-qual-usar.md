> [!definicao]
>
> O mesmo programa pode rodar em uma [Lambda](/conceitos/aws-lambda), em um contêiner no [ECS](/conceitos/cluster-task-definition-e-service-no-ecs), no Kubernetes do [EKS](/conceitos/criar-um-cluster-no-eks) ou em uma [máquina EC2](/conceitos/criar-a-primeira-instancia-no-ec2). Todos funcionam. A diferença é **quanto fica com você**, e quanto custa quando ninguém está usando.

> [!analogia] Hotel, apartamento, casa
>
> No **hotel** você paga por noite, e alguém arruma a cama. Não pode furar a parede. No **apartamento**, mora-se do seu jeito, e o síndico cuida do telhado. Administrar um **condomínio** inteiro só compensa com muitas famílias. A **casa** aceita qualquer reforma, e o cano que estoura no domingo é seu.

```animacao
hotel-apartamento-casa-aws
```

## Quem cuida de quê

| | Lambda | ECS no Fargate | EKS | EC2 |
| --- | --- | --- | --- | --- |
| Você entrega | Uma função | Um contêiner | Muitos contêineres e as regras | Um servidor |
| Sistema operacional | AWS | AWS | AWS, no Auto Mode | **Você** |
| Escala | Por pedido, em segundos | Por tarefa, em um minuto ou dois | Por pod e por nó | Por máquina |
| Parado custa | Nada | As tarefas mínimas | O cluster e os nós | A máquina |
| Tempo máximo | 15 minutos por chamada | Sem limite | Sem limite | Sem limite |
| Conexão aberta, WebSocket | Com ajuda do API Gateway | Sim | Sim | Sim |
| Placa de vídeo | Não | Com [Managed Instances](/conceitos/ecs-managed-instances) | Sim | Sim |
| Atualização obrigatória | A linguagem, de tempos em tempos | Quase nada | O cluster, três vezes por ano | Tudo, sempre |

## As perguntas, em ordem

```ramos
Comece de cima
Precisa de licença presa à máquina, sistema próprio ou placa especial? -> EC2
Roda até 15 minutos por evento, e fica parado boa parte do dia? -> Lambda
É uma API ou um site, com movimento constante? -> ECS no Fargate
Um trabalho pesado, em lote? -> AWS Batch
Dezenas de serviços, vários times, ferramentas de Kubernetes? -> EKS
Nenhuma das anteriores? -> ECS no Fargate
```

Repare que o tamanho da **empresa** não aparece. Empresas enormes rodam sistemas inteiros em Lambda, e empresas de dez pessoas sofrem com um cluster que ninguém sabe atualizar.

## A conta de três tamanhos

Preços de São Paulo em 1º de janeiro de 2027, sem descontos, sem o nível gratuito e sem banco. Cada pedido leva 100 ms com 512 MB.

**Pequeno**: um milhão de pedidos por mês.

```text Em Lambda
Lambda, chamadas     1.000.000 chamadas  US$      0,20
Lambda, tempo (ARM)         50.000 GB-s  US$      0,67
API Gateway HTTP     1.000.000 chamadas  US$      1,59
------------------------------------------------------
Total do mês                             US$      2,46
```

```text No Fargate, com duas tarefas e balanceador
Fargate, CPU (ARM)                 365 vCPU-hora  US$     20,33
Fargate, memória (ARM)               730 GB-hora  US$      4,47
Application Load Balancer, ligado      730 horas  US$     24,82
---------------------------------------------------------------
Total do mês                                      US$     49,62
```

**Médio**: trezentos milhões de pedidos por mês, uns 115 por segundo.

```text Em Lambda
Lambda, chamadas     300.000.000 chamadas  US$     60,00
Lambda, tempo (ARM)       15.000.000 GB-s  US$    200,00
API Gateway HTTP     300.000.000 chamadas  US$    477,00
--------------------------------------------------------
Total do mês                               US$    737,00
```

```text No Fargate, supondo oito tarefas de 1 vCPU
Fargate, CPU (ARM)                 5.840 vCPU-hora  US$    325,29
Fargate, memória (ARM)              11.680 GB-hora  US$     71,48
Application Load Balancer, ligado        730 horas  US$     24,82
Application Load Balancer, uso      3.650 LCU-hora  US$     40,15
-----------------------------------------------------------------
Total do mês                                        US$    461,74
```

**Grande**: quarenta serviços, com 60 vCPUs e 120 GB no total.

```text No Fargate
Fargate, CPU (ARM)                 43.800 vCPU-hora  US$  2.439,66
Fargate, memória (ARM)               87.600 GB-hora  US$    536,11
Application Load Balancer, ligado         730 horas  US$     24,82
------------------------------------------------------------------
Total do mês                                         US$  3.000,59
```

```py eks.py
maquina, taxa = 0.12218, 0.014664           # c8g.large (2 vCPU, 4 GB) e taxa de 12%, por hora
for ocupacao in (0.5, 0.7, 0.9):
    nos = -(-60 // (2 * ocupacao))
    total = 730 * (0.10 + nos * (maquina + taxa) + 0.034)
    valor = f"{total:,.0f}".replace(",", ".")
    print(f"EKS com {ocupacao:.0%} das máquinas ocupado: {nos:.0f} nós, US$ {valor} por mês")
```

```text No EKS, pela ocupação das máquinas
EKS com 50% das máquinas ocupado: 60 nós, US$ 6.092 por mês
EKS com 70% das máquinas ocupado: 43 nós, US$ 4.393 por mês
EKS com 90% das máquinas ocupado: 34 nós, US$ 3.494 por mês
```

O que os números mostram:

- No pequeno, a Lambda custa uma fração, e a diferença é de dezenas de dólares.
- No médio, o Fargate ganha, **se** oito tarefas derem conta. Meça antes. Do outro lado, quase dois terços do gasto são o API Gateway, e não a Lambda.
- No grande, o EKS **não** é mais barato por si, nem com 90% de ocupação. O preço cai quando os pods reservam só o que usam, dividem a CPU ociosa, e as máquinas vêm com Spot ou desconto de compromisso.

## O custo que não vem na fatura

| Tarefa | Lambda | Fargate | EKS | EC2 |
| --- | --- | --- | --- | --- |
| Corrigir o sistema | – | – | Trocar nós | Toda semana |
| Atualizar a plataforma | – | – | Três vezes por ano | – |
| Aprender antes de publicar | Dias | Dias | Semanas a meses | Dias |
| Peças que você instala | Poucas | Poucas | Dez ou mais | Todas |

Uma pessoa dedicando um quarto do tempo ao cluster custa mais que a diferença de qualquer conta acima. Ela se paga quando a plataforma serve a **muitos** times.

## O que o EKS compra

Não é preço. É o **padrão**: o mesmo YAML na AWS, em outra nuvem e no seu prédio, milhares de ferramentas prontas, e gente que já sabe. Se nada disso lhe faz falta hoje, o ECS entrega o mesmo resultado com menos peças. Veja também [Kubernetes, Compose ou ECS](/conceitos/kubernetes-ou-compose-ou-ecs).

## Misturar é normal

```arvore
quitanda
├── site-e-API # Fargate: movimento o dia todo
├── miniatura-da-foto # Lambda: só quando chega foto
├── fechamento-do-mês # tarefa agendada no ECS
├── relatório-pesado # Batch, com Spot
└── sistema-antigo-de-notas # EC2, até ser trocado
```

Cada parte mora onde faz sentido. O que convém padronizar é a esteira de publicação, os registros e as permissões.

## Não se prender

Mantenha a regra de negócio separada da porta de entrada. Um `index.js` recebe o evento da Lambda, e outro recebe o pedido HTTP. Os dois chamam a mesma função:

```js calcular.mjs
export const totalDoPedido = (itens) =>
  itens.reduce((soma, { preco, quantidade }) => soma + preco * quantidade, 0);
```

```js lambda.mjs
import { totalDoPedido } from "./calcular.mjs";
export const handler = async (evento) => ({
  statusCode: 200,
  body: JSON.stringify({ total: totalDoPedido(JSON.parse(evento.body)) }),
});
```

```js servidor.mjs
import http from "node:http";
import { totalDoPedido } from "./calcular.mjs";
export const servidor = http.createServer(async (pedido, resposta) => {
  let corpo = "";
  for await (const parte of pedido) corpo += parte;
  resposta.end(JSON.stringify({ total: totalDoPedido(JSON.parse(corpo)) }));
});
```

```text O mesmo cálculo, pelas duas portas
pela Lambda:    {"total":17}
pelo contêiner: {"total":17}
```

> [!nao] Uma decisão que se desfaz
>
> Trocar Fargate por EKS, com a imagem pronta, é trabalho de dias. Trocar o **banco** é de meses. Gaste o seu tempo de dúvida na segunda.

> [!atencao] Cuidado com "e se crescer?"
>
> Montar para um milhão de clientes quando há duzentos atrasa o que traria os outros. Escolha o que atende aos próximos doze meses, e anote o sinal que fará mudar: um valor de fatura, um número de serviços, uma exigência.
