> [!definicao]
>
> Uma **política de escala** é a regra que muda o número de servidores de um [Auto Scaling group](/conceitos/launch-template-no-auto-scaling). A mais usada é o **target tracking** (seguir um alvo): você diz "quero a CPU média perto de 50%", e o grupo liga ou desliga máquinas para ficar por ali.

> [!analogia] A barca da travessia
>
> Na travessia do rio há uma regra pintada no muro: "se a fila passar da **marca amarela**, sai mais uma barca". Ninguém discute. A barca extra leva alguns minutos para soltar as cordas, e por isso a marca não fica no fim do cais: fica antes, com espaço para a fila crescer enquanto a barca se prepara.

```animacao
barca-na-travessia-aws
```

## Os três tipos

| Tipo | Como você escreve a regra | Use quando |
|---|---|---|
| **Target tracking** | "mantenha a CPU em 50%" | quase sempre |
| **Step scaling** | "de 60 a 80%, mais 2; acima de 80%, mais 5" | precisa de reações diferentes para cada tamanho de susto |
| Simple scaling | "passou de 60%, mais 1, e espere" | sistemas antigos; não escolha para algo novo |

## Uma política pronta

```json alvo.json
{
  "PredefinedMetricSpecification": { "PredefinedMetricType": "ASGAverageCPUUtilization" },
  "TargetValue": 50
}
```

```bash
aws autoscaling put-scaling-policy --auto-scaling-group-name quitanda-site \
  --policy-name cpu-perto-de-50 --policy-type TargetTrackingScaling \
  --target-tracking-configuration file://alvo.json
```

Por trás, a AWS cria dois [alarmes](/conceitos/alarmes-do-cloudwatch) no CloudWatch: um para subir, que dispara depois de poucos minutos acima do alvo, e um para descer, que espera bem mais. Não edite esses alarmes à mão: a política os refaz.

## Por que a conta funciona

Quatro servidores com 75% de CPU fazem o trabalho de 4 × 75 = 300 "pontos". Para que a média volte a 50, são necessários 300 ÷ 50 = **6** servidores. É essa divisão que o target tracking faz.

Ela só funciona com uma métrica que **cai quando entram mais servidores**:

| Métrica | Serve? | Por quê |
|---|---|---|
| CPU média | sim | o trabalho se divide |
| Pedidos **por servidor** (`ALBRequestCountPerTarget`) | sim | com o dobro de servidores, cada um recebe metade |
| Pedidos totais no balanceador | não | o total é o mesmo com 2 ou com 20 servidores |
| Tempo de resposta | não | pode subir por causa do banco, e mais servidores pioram o banco |
| Tamanho da fila | só se dividido pelo número de servidores | é "mensagens por servidor" que diz se falta gente |

## Testar o alvo antes de publicar

Uma simulação: a loja sai de 200 para 900 pedidos por segundo em dez minutos. Cada servidor aguenta 100, e um novo leva três minutos entre o alarme e o primeiro pedido atendido.

```py escala.py
import math

CAPACIDADE, LIGAR = 100, 3          # pedidos/s por servidor; minutos até ficar útil

def chegada(m):                     # sobe de 200 a 900 entre os minutos 5 e 15
    return 200 + 700 * min(max(m - 5, 0), 10) / 10

def dia(alvo):
    prontos, ligando, recusados, pico = math.ceil(200 / alvo), [], 0, 0
    for m in range(40):
        prontos += sum(1 for t in ligando if t == m)
        ligando = [t for t in ligando if t > m]
        pedidos = chegada(m)
        recusados += max(0, pedidos - prontos * CAPACIDADE) * 60
        querem = math.ceil(pedidos / alvo)      # alvo de 50% = 50 pedidos/s por servidor
        faltam = querem - prontos - len(ligando)
        ligando += [m + LIGAR] * max(0, faltam)
        pico = max(pico, prontos)
    return pico, recusados

print("alvo  servidores no pico  pedidos recusados")
for alvo in (90, 80, 70, 60, 50):
    pico, recusados = dia(alvo)
    print(f"{alvo:3}%  {pico:18}  {recusados:17,.0f}".replace(",", "."))
```

```text simulação
alvo  servidores no pico  pedidos recusados
 90%                  10             58.800
 80%                  12             28.800
 70%                  13             18.000
 60%                  15                600
 50%                  18                600
```

Com alvo de 90%, a conta é menor e milhares de clientes veem erro: quando o alarme toca, já não há folga para os três minutos de espera. O alvo certo **não sai de um livro**. Ele depende de duas coisas suas: a velocidade com que o movimento cresce e o tempo que um servidor leva para ficar pronto.

## Por que demora a descer

Ligar um servidor à toa custa centavos. Desligar um que fazia falta custa clientes. Por isso a AWS sobe rápido e desce devagar, e, quando há várias políticas, obedece à que pede **mais** servidores. Para subir, uma política sozinha decide. Para descer, todas precisam concordar.

Duas configurações deixam a resposta mais rápida:

- **monitoramento detalhado**: sem ele, a CPU do EC2 chega a cada cinco minutos; com ele, a cada um;
- **`DefaultInstanceWarmup`**: o tempo em que um servidor recém-ligado não entra na média. Sem isso, a CPU alta da inicialização parece mais demanda, e o grupo liga outro, e outro.

> [!atencao] O grupo que respira
>
> O número de servidores sobe e desce a cada poucos minutos, sem parar. Quase sempre falta o aquecimento (`--default-instance-warmup`), ou o alvo está colado no valor de descida com dois ou três servidores: tirar um de dois dobra a carga do que ficou, e o alarme de subir toca de novo. Com grupos pequenos, aumente o mínimo.
