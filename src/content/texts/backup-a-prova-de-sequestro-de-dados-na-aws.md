> [!definicao]
>
> No **sequestro de dados** (*ransomware*), um criminoso entra, **apaga ou cifra** tudo e cobra para devolver. Ele sabe que o backup estraga o negócio dele, e por isso começa por lá. Uma cópia à prova disso tem duas qualidades: **ninguém apaga** antes do prazo e ela mora **fora do alcance** de quem invadiu.

> [!analogia] O cofre com relógio
>
> O banco da praça tem um cofre que só abre às 9h. Às 3h, o assaltante aponta a arma para o gerente, e não adianta: **o gerente também não abre**. Não é questão de coragem nem de senha. O relógio está do lado de dentro, e ninguém de fora mexe nele.

```animacao
cofre-com-relogio-aws
```

## As três camadas

**Do básico ao isolado**

```fluxo
Cofre comum | permissões próprias; quem tem poder de administrador ainda apaga
Cofre travado (Vault Lock) | ninguém apaga antes do prazo
Cofre isolado em outra conta | nem quem tomou a conta inteira chega perto
```

## Travar o cofre

```bash travar.sh
aws backup create-backup-vault --backup-vault-name cofre-de-fora >/dev/null

aws backup put-backup-vault-lock-configuration --backup-vault-name cofre-de-fora \
  --min-retention-days 35 --max-retention-days 365 --changeable-for-days 7

aws backup describe-backup-vault --backup-vault-name cofre-de-fora --output table \
  --query '{travado: Locked, minimo_dias: MinRetentionDays, maximo_dias: MaxRetentionDays}'
```

```text saída
-------------------------------------------
|           DescribeBackupVault           |
+-------------+---------------+-----------+
| maximo_dias |  minimo_dias  |  travado  |
+-------------+---------------+-----------+
|  365        |  35           |  True     |
+-------------+---------------+-----------+
```

Há dois modos, e a diferença é uma opção:

| | Governança | Conformidade |
|---|---|---|
| Como se cria | **sem** `--changeable-for-days` | **com** `--changeable-for-days` |
| Quem desfaz | quem tem uma permissão especial | ninguém: nem o root, nem a AWS |
| Arrependimento | a qualquer hora | só durante o prazo, de no mínimo 3 dias |
| Use | ensaio, e proteção contra engano | proteção contra invasor |

Passado o prazo, a conformidade é para sempre. Um cofre travado com cópias de retenção "para sempre" vira uma conta **para sempre**. Comece por governança, rode um mês, e só então mude.

O `--max-retention-days` protege de outro golpe: alguém muda o plano para guardar dez anos e a sua fatura explode.

## O cofre isolado

O **logically air-gapped vault** já nasce em modo de conformidade e fica, por dentro, separado da sua conta. Ele traz duas coisas que o comum não tem:

- pode ser **compartilhado** com uma conta limpa, que restaura direto dele, sem copiar antes;
- com a **aprovação de várias pessoas**, as cópias continuam acessíveis mesmo que a conta dona tenha sido tomada ou fechada.

```bash
aws backup create-logically-air-gapped-backup-vault --backup-vault-name isolado \
  --min-retention-days 35 --max-retention-days 365
```

Guardar nele custa cerca de 15% a mais: US$ 0,0782 por GB-mês para disco EBS em São Paulo, contra US$ 0,068 do snapshot comum. O comando foi conferido com a definição da API e não executado.

## Quanto tempo guardar

O invasor não ataca no dia em que entra. Ele fica dias ou semanas estudando. Se as suas cópias duram 7 dias e ele entrou há 20, **todas** já têm a porta dele aberta. Uma simulação, supondo que metade dos invasores fica escondida por mais de dez dias:

```py limpa.py
import math, random
random.seed(4)

def escondido(): return random.lognormvariate(math.log(10), 1.0)     # mediana de 10 dias (suposição)

casos = [escondido() for _ in range(100000)]
print("guarda por   existe uma cópia de antes da invasão")
for dias in (7, 14, 35, 90, 365):
    print(f"{dias:6} dias   {100 * sum(c < dias for c in casos) / len(casos):5.1f}%")
```

```text simulação
guarda por   existe uma cópia de antes da invasão
     7 dias    35.9%
    14 dias    63.0%
    35 dias    89.4%
    90 dias    98.6%
   365 dias   100.0%
```

O número de dez dias é uma suposição, para mostrar o formato da curva. Trinta e cinco dias com fotos diárias, mais uma por mês durante um ano, cobre quase tudo por pouco dinheiro.

## Quem pode o quê

- A conta do cofre serve **apenas** ao cofre: nenhum sistema roda nela, e ninguém entra no dia a dia.
- As pessoas que administram a loja **não** administram o cofre.
- Uma [SCP](/conceitos/o-que-e-uma-scp) proíbe `backup:DeleteRecoveryPoint` e `backup:DeleteBackupVault` nas outras contas.
- A chave do KMS também se apaga, e sem ela a cópia vira ruído. Proteja `kms:ScheduleKeyDeletion` do mesmo jeito.
- Um alarme avisa em toda tentativa de apagar cópia. Essa chamada **falhando** é um dos melhores sinais de invasão que existem.

## No dia ruim

**Voltar sem trazer o invasor**

```fluxo
Isolar | cortar o acesso e trocar as credenciais antes de qualquer restauração
Descobrir a data | quando ele entrou? a CloudTrail ajuda
Escolher uma cópia de antes | e analisá-la: o GuardDuty procura programas maliciosos em cópias
Restaurar em conta limpa | nunca na conta invadida
Trazer o que veio depois | pedidos novos, conferidos um a um
```

Restaurar antes de fechar a porta é dar ao invasor uma segunda chance. Comece pela [primeira hora](/conceitos/a-chave-vazou-o-que-fazer-na-primeira-hora-na-aws).

> [!atencao] O cofre na mesma casa
>
> O backup está travado, criptografado e testado, na **mesma conta** do sistema, com os mesmos administradores. A trava segura as cópias, e mesmo assim quem controla a conta atrapalha: suspende o plano, apaga a chave que ficou sem proteção, encerra a conta. A cópia que salva a empresa é a que o administrador da loja **não consegue ver**.
