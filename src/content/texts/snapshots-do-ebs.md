> [!definicao]
>
> Um **snapshot** é uma cópia de um volume [EBS](/conceitos/tipos-de-volume-do-ebs) em um instante. Ele fica guardado no S3, em uma área que só a AWS enxerga, espalhado por todas as zonas da região. Serve para voltar atrás, mudar o disco de zona e criar máquinas iguais.

> [!analogia] A foto da lousa
>
> No fim de cada aula, a aluna fotografa a lousa. No primeiro dia, ela inteira. Nos seguintes, só **o canto que mudou**, com um bilhete: "o resto é igual ao de ontem". Juntando as fotos, ela remonta a lousa de qualquer dia. E jogar fora a foto de terça não estraga a de quarta: o pedaço que ainda faz falta **muda de álbum**.

```animacao
foto-do-quadro-aws
```

## Criar

```bash criar.sh
aws ec2 create-snapshot --volume-id $(cat .v) \
  --description "antes de atualizar o banco" \
  --tag-specifications 'ResourceType=snapshot,Tags=[{Key=Name,Value=quitanda-dados}]' \
  --query '{tamanho_do_volume:VolumeSize,cifrado:Encrypted,nota:Description}'
```

```json saída
{
    "tamanho_do_volume": 100,
    "cifrado": true,
    "nota": "antes de atualizar o banco"
}
```

Na AWS o estado é `pending` no começo, e a cópia anda em segundo plano. O instante da foto é o do **comando**: o que você gravar depois não entra, mesmo com a cópia em andamento. (Resposta de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

A foto é do **disco**. O que ainda estava na memória do programa não sai nela. Para um banco, pare as gravações por um segundo, ou use a cópia do [RDS](/conceitos/backups-e-restauracao-no-rds), que cuida disso.

## Só a diferença

Este programa imita a ideia, com um disco de 8 blocos:

```py diferenca.py
disco = {n: "v1" for n in range(8)}
guardado = {}                        # o que cada snapshot precisou gravar
anterior = {}

def fotografar(nome):
    global anterior
    guardado[nome] = {n: v for n, v in disco.items() if anterior.get(n) != v}
    anterior = dict(disco)
    print(f"{nome}: gravou {len(guardado[nome])} de {len(disco)} blocos")

fotografar("segunda")
disco[2] = disco[5] = "v2"
fotografar("terça")
disco[5] = "v3"
fotografar("quarta")

def apagar(nome, seguinte):
    for n, v in guardado.pop(nome).items():
        guardado[seguinte].setdefault(n, v)     # o que ainda faz falta é herdado

apagar("segunda", "terça")
print("sem segunda, terça tem", len(guardado["terça"]), "blocos: dá para restaurar inteira")
```

O resultado:

```text saída
segunda: gravou 8 de 8 blocos
terça: gravou 2 de 8 blocos
quarta: gravou 1 de 8 blocos
sem segunda, terça tem 8 blocos: dá para restaurar inteira
```

Duas consequências:

- Apagar um snapshot libera **só o que era exclusivo** dele. Apagar o mais antigo pode não baixar a conta quase nada.
- O tamanho cobrado é o dos blocos **gravados**, e não o do volume. Um disco de 200 GB com 50 usados gera 50 no primeiro.

A conta de um mês com cópia diária, em um disco com 80 GB gravados e 2% de mudança por dia:

```text 30 dias de snapshots
Snapshot do EBS  126,40 GB  US$      8,60
-----------------------------------------
Total do mês                US$      8,60
```

Preço de São Paulo em 1º de janeiro de 2027. Trinta cópias saem por menos do que duas inteiras.

## Automatizar

A AWS **não** copia seus discos sozinha. Duas ferramentas fazem isso:

| | Data Lifecycle Manager | [AWS Backup](/conceitos/aws-backup) |
| --- | --- | --- |
| Cobre | EBS e imagens de máquina | EBS, RDS, DynamoDB, EFS, S3 e mais |
| Custa | nada além dos snapshots | o mesmo, mais os recursos extras |
| Use quando | só há EC2 | há vários serviços, ou exigência de auditoria |

Para o primeiro, uma regra por etiqueta resolve:

```json politica.json
{
  "ResourceTypes": ["VOLUME"],
  "TargetTags": [{ "Key": "backup", "Value": "diario" }],
  "Schedules": [{
    "Name": "toda-madrugada",
    "CreateRule": { "Interval": 24, "IntervalUnit": "HOURS", "Times": ["06:00"] },
    "RetainRule": { "Count": 14 },
    "CopyTags": true
  }]
}
```

```bash
aws dlm create-lifecycle-policy --description "copia diaria" --state ENABLED \
  --execution-role-arn arn:aws:iam::123456789012:role/AWSDataLifecycleManagerDefaultRole \
  --policy-details file://politica.json
```

O horário é em **UTC**: 06:00 são 3 da manhã em Brasília. Este exemplo é para a sua conta; o emulador não cobre esse serviço por inteiro.

## Restaurar

Restaurar é **criar um volume novo** a partir da foto. Pode ser em outra zona:

```bash restaurar.sh
S=$(aws ec2 describe-snapshots --owner-ids self \
  --filters Name=tag:Name,Values=quitanda-dados \
  --query 'sort_by(Snapshots,&StartTime)[-1].SnapshotId' --output text)

aws ec2 create-volume --snapshot-id $S --availability-zone sa-east-1b \
  --volume-type gp3 --query '[AvailabilityZone,Size,VolumeType]' --output text
```

```text saída
sa-east-1b	100	gp3
```

Depois é trocar o disco da máquina. **Não** monte o velho e o novo na mesma máquina XFS sem cuidado: os dois têm o mesmo UUID, e o sistema recusa o segundo (`mount -o nouuid` resolve).

## "Restaurei, e está lento"

O volume novo aparece pronto em segundos, mas os dados ainda estão vindo do S3. A **primeira leitura** de cada bloco espera a viagem. Um banco nesse disco parece doente por horas.

```ramos
Como evitar a lentidão?
Dá para esperar -> Leia o disco inteiro uma vez, com dd ou fio, antes de usar
Precisa de prazo certo -> Peça uma taxa na criação, com --volume-initialization-rate, de 100 a 300 MiB/s
Precisa já nascer pronto -> Fast snapshot restore, cobrado por hora e por zona
```

A terceira opção é cara quando esquecida: a cobrança é por snapshot, por zona e **por hora ligada**, use ou não. Confira o preço antes, e desligue depois.

## Protegido de quem?

- **Exclusão sem querer**: a *Recycle Bin* guarda snapshots, imagens e volumes apagados pelo prazo que você definir. Não há taxa extra além do espaço.
- **Região fora do ar**: copie para outra, com `aws ec2 copy-snapshot`. Veja [backup e restore](/conceitos/backup-e-restore-na-aws).
- **Invasor com acesso à conta**: o *snapshot lock* impede apagar antes do prazo, e uma [cópia em outra conta](/conceitos/backup-a-prova-de-sequestro-de-dados-na-aws) fica fora do alcance dele.
- **Exposição**: um snapshot pode ser tornado **público**, com todos os dados do disco. Bloqueie na região: `aws ec2 enable-snapshot-block-public-access --state block-all-sharing`.

> [!nao] Arquivar nem sempre economiza
>
> Há uma camada de arquivo até 75% mais barata, com mínimo de 90 dias. Mas, ao entrar nela, o snapshot vira **cópia inteira**. Para o último de um projeto encerrado, ótimo. Para um no meio da fila diária, pode sair mais caro.

> [!atencao] Backup que ninguém restaurou é esperança
>
> Marque no calendário: uma vez por trimestre, crie um volume a partir do último snapshot, monte e abra um arquivo. O roteiro está em [testar a restauração](/conceitos/testar-a-restauracao-na-aws).
