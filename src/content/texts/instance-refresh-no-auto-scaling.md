> [!definicao]
>
> O **instance refresh** troca, em levas, todos os servidores de um Auto Scaling group por servidores feitos com a versão nova do [launch template](/conceitos/launch-template-no-auto-scaling). Entre uma leva e outra, ele espera os novos ficarem saudáveis.

> [!analogia] Os pneus da frota
>
> A Jandira precisa trocar os pneus de dez vans. Se parar as dez no mesmo dia, ninguém entrega. Então ela **aluga uma van**, tira uma da rua, troca, devolve e chama a próxima. Na primeira, olha bem se o pneu novo é bom. Só depois segue com as outras nove.

```animacao
pneus-da-frota-aws
```

## Os dois números que mandam

- **Porcentagem mínima saudável** (`MinHealthyPercentage`): quanto da frota tem de continuar atendendo durante a troca.
- **Porcentagem máxima saudável** (`MaxHealthyPercentage`): até quanto a frota pode crescer enquanto troca.

Uma simulação com dez servidores e quatro minutos para cada leva ficar pronta:

```py levas.py
import math

N, PRONTO = 10, 4                       # servidores; minutos por leva

def troca(minimo, maximo):
    piso, teto = math.ceil(N * minimo / 100), math.floor(N * maximo / 100)
    extra, fora = max(0, teto - N), max(0, N - piso)
    leva = max(1, extra + fora)         # quantos entram por vez
    return leva, N - fora if extra + fora else N, N + extra, math.ceil(N / leva) * PRONTO

print("mín/máx     por leva  menor frota  maior frota  minutos")
for par in ((100, 110), (90, 100), (100, 150), (50, 100), (0, 100)):
    leva, menor, maior, minutos = troca(*par)
    print(f"{par[0]:3}/{par[1]:3}  {leva:11}  {menor:11}  {maior:11}  {minutos:7}")
```

```text simulação
mín/máx     por leva  menor frota  maior frota  minutos
100/110            1           10           11       40
 90/100            1            9           10       40
100/150            5           10           15        8
 50/100            5            5           10        8
  0/100           10            0           10        4
```

- **100/110**: lento e seguro. Liga um, espera, desliga um. Nunca faltou força.
- **90/100**: uma máquina a menos durante a troca, e nenhuma a mais na conta.
- **50/100**: metade da frota some de uma vez. Aceitável de madrugada.
- **0/100**: derruba tudo. Serve para ambiente de teste.

## Começar uma troca

```json preferencias.json
{
  "Strategy": "Rolling",
  "DesiredConfiguration": {
    "LaunchTemplate": { "LaunchTemplateName": "quitanda-site", "Version": "3" }
  },
  "Preferences": {
    "MinHealthyPercentage": 100,
    "MaxHealthyPercentage": 110,
    "InstanceWarmup": 90,
    "SkipMatching": true,
    "CheckpointPercentages": [10, 50, 100],
    "CheckpointDelay": 900,
    "BakeTime": 600,
    "AutoRollback": true,
    "AlarmSpecification": { "Alarms": ["quitanda-erros-5xx"] }
  }
}
```

```bash
aws autoscaling start-instance-refresh --auto-scaling-group-name quitanda-site \
  --cli-input-json file://preferencias.json

aws autoscaling describe-instance-refreshes --auto-scaling-group-name quitanda-site \
  --query 'InstanceRefreshes[0].[Status, PercentageComplete, StatusReason]' --output text
```

Linha por linha, o que protege você:

| Opção | Faz |
|---|---|
| `DesiredConfiguration` | diz a versão alvo; se der errado, o grupo sabe para qual voltar |
| `SkipMatching` | pula quem já está na versão certa |
| `CheckpointPercentages` | para em 10%, em 50% e no fim |
| `CheckpointDelay` | quanto tempo fica parado em cada ponto: 15 minutos |
| `BakeTime` | observa mais 10 minutos antes de declarar pronto |
| `AlarmSpecification` + `AutoRollback` | se o alarme tocar, volta tudo à versão anterior |

O emulador usado nesta trilha não executa o refresh. Os parâmetros foram conferidos com a definição oficial da API.

## Trocar só o disco

Desde novembro de 2025 existe a estratégia `ReplaceRootVolume`: em vez de um servidor novo, o mesmo servidor recebe um **disco principal** novo, com a imagem nova. O endereço de rede e os outros discos ficam. É útil em máquinas com muitos dados locais ou raras de conseguir, como as de GPU. Ela não funciona em grupos com balanceador da família ELB, e por isso não serve para o site da quitanda.

## Refresh ou outra coisa

```ramos
Como publicar?
O servidor nasce de uma imagem pronta -> instance refresh
Mudou só o código, e a máquina continua a mesma -> CodeDeploy
Quer duas frotas completas e trocar o tráfego de uma vez -> dois grupos e troca no balanceador
Roda em contêiner -> a atualização do próprio ECS ou do EKS
```

O primeiro caminho é o mais previsível: a imagem testada é a que vai para produção, sem nada instalado na hora. Para fabricá-la, use o [EC2 Image Builder](/conceitos/imagens-prontas-com-ec2-image-builder). Publicação por [CodeDeploy](/conceitos/aws-codedeploy) tem artigo próprio.

> [!atencao] Saudável em dez segundos, quebrado em dez minutos
>
> O refresh só sabe o que a página de saúde conta. Um vazamento de memória passa por ela com folga, e a troca termina com a frota inteira doente. Por isso existem o ponto de parada e o tempo de observação: ponha o primeiro em 10% e espere pelo menos o dobro do tempo que os seus defeitos costumam levar para aparecer.
