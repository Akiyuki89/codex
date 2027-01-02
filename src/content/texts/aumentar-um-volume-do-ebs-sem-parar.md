> [!definicao]
>
> O volume [EBS](/conceitos/tipos-de-volume-do-ebs) pode ficar maior, mais rápido ou mudar de tipo **enquanto é usado**. O recurso se chama *Elastic Volumes*. São três passos: crescer o disco, a partição e o sistema de arquivos. Quem para no primeiro continua com "disco cheio".

> [!analogia] A mesa que estica
>
> Chegou mais gente para o almoço. Dá para puxar a mesa extensível **com os pratos em cima**. Mas esticar a madeira não basta. É preciso afastar a **toalha** e avisar que há lugares novos. Sem isso, a mesa está maior, e todo mundo continua espremido na mesma ponta.

```animacao
mesa-extensivel-aws
```

## Passo 1: o disco

Antes, uma cópia. Não há como cancelar uma mudança depois de pedida:

```bash crescer.sh
V=$(cat .v)
aws ec2 create-snapshot --volume-id $V --description "antes de crescer" >/dev/null

aws ec2 modify-volume --volume-id $V --size 60 --volume-type gp3 \
  --query 'VolumeModification.{de:OriginalSize,para:TargetSize,tipo:TargetVolumeType}'
```

```json saída
{
    "de": 20,
    "para": 60,
    "tipo": "gp3"
}
```

De quebra, trocamos o tipo de gp2 para gp3. Acompanhe com `aws ec2 describe-volumes-modifications`. O estado passa por três nomes:

**Os estados da mudança**

```fluxo
modifying | segundos
optimizing | já dá para usar o espaço novo; siga para o passo 2
completed | minutos ou horas depois; só então outra mudança é aceita
```

O emulador usado aqui responde na hora. Na AWS, um disco de 1 TiB pode levar até 6 horas em `optimizing`, **sem parar** de funcionar.

## Passo 2: a partição

Entre na máquina e olhe:

```text lsblk, em uma máquina com o disco do sistema aumentado (exemplo)
NAME          SIZE  TYPE  MOUNTPOINT
nvme0n1        60G  disk
└─nvme0n1p1    20G  part  /
```

O disco tem 60, e a partição continua com 20. Faça-a ocupar o resto:

```bash
sudo growpart /dev/nvme0n1 1        # disco, ESPAÇO, número da partição
```

O espaço antes do `1` é de propósito: são dois argumentos. Se o disco não tem partição, como um volume de dados formatado inteiro, pule este passo.

## Passo 3: o sistema de arquivos

O comando depende do formato. Veja com `df -hT`:

| Formato | Comando | O argumento é |
| --- | --- | --- |
| XFS, padrão do Amazon Linux | `sudo xfs_growfs -d /` | o **ponto de montagem** |
| ext4, padrão do Ubuntu | `sudo resize2fs /dev/nvme0n1p1` | o **dispositivo** |

Dá para ver o efeito sem nuvem, com um arquivo fazendo papel de disco:

```bash imitar.sh
truncate -s 64M disco.img
mkfs.ext4 -q disco.img
tamanho() { dumpe2fs -h disco.img 2>/dev/null | awk '/^Block count/{b=$3} /^Block size/{print b*$3/1048576 " MB"}'; }

echo "disco: $(stat -c %s disco.img | awk '{print $1/1048576}') MB, arquivos: $(tamanho)"
truncate -s 192M disco.img                      # passo 1: o disco cresceu
echo "disco: $(stat -c %s disco.img | awk '{print $1/1048576}') MB, arquivos: $(tamanho)"
e2fsck -fp disco.img >/dev/null; resize2fs disco.img >/dev/null 2>&1   # passo 3
echo "disco: $(stat -c %s disco.img | awk '{print $1/1048576}') MB, arquivos: $(tamanho)"
```

```text saída
disco: 64 MB, arquivos: 64 MB
disco: 192 MB, arquivos: 64 MB
disco: 192 MB, arquivos: 192 MB
```

A linha do meio é o "aumentei e não adiantou". O `e2fsck` só foi preciso porque o disco não estava montado. Na máquina em uso, o `resize2fs` roda direto.

## O disco já está 100% cheio

O `growpart` precisa de um pouco de espaço em `/tmp`, e falha com `no space left on device`. Duas saídas: apague um arquivo grande de log, ou empreste memória como `/tmp` por um instante:

```bash
sudo mount -o size=10M,rw,nodev,nosuid -t tmpfs tmpfs /tmp
sudo growpart /dev/nvme0n1 1
sudo umount /tmp
```

## Mudar o desempenho

O mesmo comando muda só a velocidade. Antes da promoção, mais; depois, menos:

```bash
aws ec2 modify-volume --volume-id $V --iops 8000 --throughput 500
```

Aumentar IOPS e vazão não exige nada dentro da máquina. Mas a [instância também tem um teto](/conceitos/iops-e-vazao-do-ebs).

## Os limites

- **Só cresce.** Para diminuir, crie um volume menor, copie com `rsync` e troque.
- **Quatro mudanças** em 24 horas por volume, cada uma só depois de a anterior terminar.
- O disco do **sistema** com partição antiga, do tipo MBR, não passa de 2 TiB.
- Você começa a pagar o tamanho novo assim que a mudança começa.

## Crescer sozinho?

O EBS não faz isso. As opções são um alarme que avisa com 80% e uma [automação](/conceitos/ssm-automation) que roda os três passos, ou um serviço que cresce por conta própria: o [Aurora](/conceitos/como-o-aurora-guarda-os-dados), o [EFS](/conceitos/efs-um-disco-para-varios-servidores) e o S3. No [RDS](/conceitos/criar-um-banco-gerenciado-no-rds) há uma opção de crescimento automático.

Com [gp3a](/conceitos/tipos-de-volume-do-ebs), há outra saída: nasça com um limite folgado e pague só o que gravar.

> [!atencao] Aumentar não trata a causa
>
> Um disco que enche todo mês costuma ser **log sem rotação**, imagem velha de Docker ou lixo em `/tmp`. Antes de crescer, rode `sudo du -xh / --max-depth=2 | sort -h | tail`. Senão, você paga para encher de novo, e diminuir dá trabalho.
