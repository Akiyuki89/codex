> [!definicao]
>
> Uma instância passa por **estados**: ligando, rodando, parando, parada, encerrada. O estado decide três coisas: se ela **atende**, se ela **cobra** e se os **dados** sobrevivem. Confundir "parar" com "encerrar" é o jeito mais rápido de perder um servidor.

> [!analogia] Fechar a loja
>
> No fim do dia, dá para **trancar a porta**: as prateleiras ficam, o caixa zera. Dá para trancar **deixando a mesa posta**, com a conta pela metade, e retomar amanhã do mesmo ponto. E dá para **devolver o imóvel**: amanhã tem outro lojista ali, e o que ficou foi para o lixo.

```animacao
fechar-a-loja-aws
```

## Os quatro verbos

| | Reiniciar | Parar | Hibernar | Encerrar |
| --- | --- | --- | --- | --- |
| Memória | Perde | Perde | **Guarda** | Perde |
| Disco EBS | Fica | Fica | Fica | O principal é apagado |
| [Disco local](/conceitos/instance-store) | Fica | Perde | Perde | Perde |
| IP público | Fica | **Muda** | **Muda** | Some |
| Servidor físico | O mesmo | Outro | Outro | Nenhum |
| Cobra a máquina | Sim | Não | Não | Não |
| Cobra o disco | Sim | **Sim** | **Sim** | Não, se foi apagado |

"Disco local" é o que vem preso ao servidor em alguns tipos, como `m7gd`. Quem guarda dado importante nele aprende a diferença do pior jeito.

## Ver acontecer

```bash trocar.sh
ID=$(aws ec2 describe-instances --query 'Reservations[0].Instances[0].InstanceId' --output text)
ver() { aws ec2 describe-instances --instance-ids $ID --output text --query \
  'Reservations[0].Instances[0].[State.Name,InstanceType,PublicIpAddress]'; }

ver
aws ec2 stop-instances --instance-ids $ID >/dev/null
aws ec2 wait instance-stopped --instance-ids $ID; ver

aws ec2 modify-instance-attribute --instance-id $ID --instance-type Value=t4g.medium
aws ec2 start-instances --instance-ids $ID >/dev/null
aws ec2 wait instance-running --instance-ids $ID; ver
```

```text saída
running	t4g.small	54.214.202.238
stopped	t4g.small	None
running	t4g.medium	54.214.244.90
```

A saída é do [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), que segue a regra da AWS: o endereço público sumiu na parada e voltou **outro**. Se o seu domínio aponta para o número antigo, o site saiu do ar. A solução é um [Elastic IP](/conceitos/elastic-ip-na-aws) ou, melhor, um balanceador na frente.

O meio do roteiro mostra a utilidade de parar: só parada a máquina aceita **trocar de tamanho**.

## Por que parar e ligar conserta coisas

Ao ligar de novo, a instância vai para **outro servidor físico**. Se a AWS avisou que o servidor em que ela está vai ser aposentado, ou se a verificação de sistema falhou, parar e ligar resolve. Reiniciar não: continua no mesmo lugar.

## Trava contra o dedo errado

```bash proteger.sh
ID=$(aws ec2 describe-instances --query 'Reservations[0].Instances[0].InstanceId' --output text)
aws ec2 modify-instance-attribute --instance-id $ID --disable-api-termination
aws ec2 terminate-instances --instance-ids $ID
```

```text saída
aws: [ERROR]: An error occurred (OperationNotPermitted) when calling the TerminateInstances operation: The instance 'i-563f2126febc3d7ef' may not be terminated. Modify its 'disableApiTermination' instance attribute and try again.
```

Essa trava barra o `terminate` pela API e pelo console. Ela **não** barra um `shutdown` dado dentro da máquina, se a instância estiver configurada para encerrar ao desligar. O padrão é parar.

## Hibernar

O sistema copia a memória para o disco principal e para. Ao ligar, tudo volta ao ponto: programas abertos, cache quente. Serve para quem demora a aquecer, como uma aplicação que leva dez minutos carregando dados.

As condições são várias: precisa ser pedido **na criação**, com `--hibernation-options Configured=true`; o disco principal tem de estar **cifrado** e ter espaço para a memória; no Linux, menos de 150 GB de memória; e não mais de **60 dias** hibernada.

## Quanto custa parada

Uma `t4g.medium` de teste, com 100 GB de disco, ligada o mês inteiro:

```text Sempre ligada
EC2 t4g.medium         730 horas  US$     39,13
Disco EBS gp3             100 GB  US$     15,20
Endereço IPv4 público  730 horas  US$      3,65
-----------------------------------------------
Total do mês                      US$     57,98
```

Ligada só em horário comercial, 10 horas por dia, 22 dias:

```text Só quando há gente
EC2 t4g.medium         220 horas  US$     11,79
Disco EBS gp3             100 GB  US$     15,20
Endereço IPv4 público  220 horas  US$      1,10
-----------------------------------------------
Total do mês                      US$     28,09
```

A máquina encolheu para menos de um terço, e o **disco** passou a mandar na conta. São preços de 1º de janeiro de 2027. Quem faz isso sozinho, com hora marcada, está em [desligar fora do horário](/conceitos/desligar-fora-do-horario-na-aws).

Esquecida parada por seis meses, ela ainda cobra o disco. Se não vai voltar, tire um [instantâneo](/conceitos/snapshots-do-ebs) e encerre.

```ramos
Qual verbo usar?
Programa travou -> Reiniciar o programa. Depois, a máquina
Não vou usar de noite -> Parar
Demora muito a aquecer -> Hibernar
O servidor físico está com defeito -> Parar e ligar
Acabou o projeto -> Instantâneo, e encerrar
```

> [!nao] Discos extras sobrevivem ao fim
>
> Só o disco principal é apagado no `terminate`, porque a opção `DeleteOnTermination` vem ligada nele. Os que você acrescentou ficam soltos na conta, cobrando. Procure por volumes com estado `available`.

> [!atencao] Máquina do Auto Scaling não se para
>
> O grupo entende instância parada como doente, encerra e cria outra. Para mexer em uma delas, coloque-a em `standby` primeiro.
