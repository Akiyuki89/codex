> [!definicao]
>
> O **Run Command** executa um comando em uma ou em mil máquinas, sem SSH e sem entrar em nenhuma. Você diz **quais** (por etiqueta), **o quê** e **em que ritmo**. Um agente instalado em cada uma busca a ordem, executa e devolve o resultado.

> [!analogia] O recado do chefe de cozinha
>
> O chefe precisa que as vinte filiais troquem o óleo. Ele não visita uma por uma. Manda o recado, e pede: "**duas por vez**; se duas derem problema, **parem** e me liguem". Se o óleo novo estiver ruim, duas filiais descobrem. As outras dezoito seguem servindo.

```animacao
duas-filiais-por-vez-aws
```

## Enviando

```bash
aws ssm send-command \
  --document-name AWS-RunShellScript \
  --targets Key=tag:sistema,Values=loja \
  --parameters 'commands=["df -h / | tail -1","systemctl is-active loja"]' \
  --max-concurrency 10% --max-errors 2 --timeout-seconds 60 \
  --query 'Command.{documento:DocumentName,ritmo:MaxConcurrency,erros:MaxErrors}' --output table
```

```text resposta de um emulador local
------------------------------------------
|               SendCommand              |
+---------------------+--------+---------+
|      documento      | erros  |  ritmo  |
+---------------------+--------+---------+
|  AWS-RunShellScript |  2     |  10%    |
+---------------------+--------+---------+
```

O emulador aceita a ordem e não roda nada nas máquinas. Na AWS, a resposta traz um número, e com ele você consulta cada resultado:

```bash as respostas, máquina por máquina
aws ssm list-command-invocations --command-id 1a2b3c4d-... --details \
  --query 'CommandInvocations[].[InstanceId,Status,CommandPlugins[0].Output]' --output text
```

## Por que o ritmo importa

Um comando com defeito, enviado a 100 máquinas. Ele quebra 30% delas.

```py ritmo.py
import random

def enviar(maquinas, ao_mesmo_tempo, max_erros, quebra=0.3):
    random.seed(8)
    erros = feitas = 0
    while feitas < maquinas and erros <= max_erros:
        for _ in range(min(ao_mesmo_tempo, maquinas - feitas)):
            feitas += 1
            erros += random.random() < quebra
    return feitas, erros

print(f"{'por vez':>8}{'limite de erros':>17}{'receberam':>11}{'quebradas':>11}")
for vez, lim in ((100, 100), (50, 0), (10, 2), (1, 0)):
    f, e = enviar(100, vez, lim)
    print(f"{vez:>8}{lim:>17}{f:>11}{e:>11}")
```

```text simulação
 por vez  limite de erros  receberam  quebradas
     100              100        100         37
      50                0         50         19
      10                2         10          5
       1                0          1          1
```

Os dois números trabalham **juntos**. Com limite zero e cinquenta por vez, a parada chega tarde: as cinquenta já receberam. Comece com uma, depois 10%.

## Onde vai o texto da saída

A resposta guardada é cortada em 24 mil letras. Para mais, mande ao S3 ou ao CloudWatch Logs com `--output-s3-bucket-name`. E não ponha senha no comando: ele fica no histórico. Faça o script **buscar** o segredo no Secrets Manager.

## Escreva comandos que aguentam repetir

O envio pode ser repetido por você ou por uma nova tentativa.

| Frágil | Aguenta repetir |
|---|---|
| `echo "limite=100" >> app.conf` | escrever o arquivo inteiro |
| `mkdir /dados` | `mkdir -p /dados` |
| `useradd loja` | perguntar antes, com `id loja`, e criar só se faltar |

## A máquina não aparece na lista?

```ramos
O que falta?
O agente não está instalado ou está parado -> as imagens da Amazon Linux e do Ubuntu já trazem
A máquina não tem permissão -> papel com `AmazonSSMManagedInstanceCore`, ou a configuração padrão da conta
Ela não alcança o serviço -> NAT, ou endpoints privados do Systems Manager
Está desligada -> a ordem não fica esperando para sempre
```

## Quando não usar

Se as máquinas vêm de um grupo de Auto Scaling, o que você mudar nelas some na próxima troca. O conserto certo é na **imagem** ou no roteiro de partida. O Run Command serve para diagnóstico, emergência e servidores que vivem muito.

> [!atencao] O asterisco nas máquinas
>
> `--targets Key=InstanceIds,Values=*` alcança **todas** as máquinas da região, inclusive as que você não sabia que existiam. Prefira etiquetas, e antes de enviar rode uma consulta que liste quem será atingido.
