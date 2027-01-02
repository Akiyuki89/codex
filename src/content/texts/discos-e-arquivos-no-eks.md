> [!definicao]
>
> O disco de um pod some com ele. Para guardar algo, o pod pede um volume por meio de um [PVC](/conceitos/persistentvolume-e-pvc), um bilhete que diz "preciso de 20 GB". No EKS, um **driver CSI** lê o bilhete e cria a coisa de verdade: um disco [EBS](/conceitos/tipos-de-volume-do-ebs) ou uma pasta no [EFS](/conceitos/efs-um-disco-para-varios-servidores).

> [!analogia] O armário pessoal e o depósito comum
>
> No clube, cada sócio pode ter um **armário** no vestiário: rápido, só dele, e fica **naquele prédio**. Se o sócio treina em outra unidade, o armário não vai junto. Há também o **depósito comum**, aberto a todos, de qualquer unidade: um pouco mais longe, mais caro por prateleira, e vários entram ao mesmo tempo.

```animacao
armario-e-deposito-aws
```

## Qual deles

| | EBS | EFS |
| --- | --- | --- |
| É | Um disco | Uma pasta de rede |
| Quem usa ao mesmo tempo | Um nó (`ReadWriteOnce`) | Muitos (`ReadWriteMany`) |
| Zonas | **Uma** | Todas |
| Velocidade em arquivos pequenos | Alta | Bem menor |
| Tamanho | Você escolhe, e só aumenta | Cresce e encolhe sozinho |
| Pod no Fargate | Não | Sim |
| Bom para | Banco, fila, índice de busca | Imagens enviadas, arquivos de um sistema antigo |

```ramos
O pod precisa guardar algo?
Não sobrevive a um reinício -> emptyDir, sem custo
Arquivo que o usuário envia -> S3, direto pelo programa. Nada de volume
Um disco rápido para um pod -> EBS
A mesma pasta em vários pods -> EFS
Banco de dados da empresa -> RDS ou Aurora, fora do cluster
```

A segunda e a última linha resolvem a maioria dos casos **sem** volume algum.

## EBS

```yaml disco.yaml
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: gp3
  annotations:
    storageclass.kubernetes.io/is-default-class: "true"
provisioner: ebs.csi.aws.com
volumeBindingMode: WaitForFirstConsumer
allowVolumeExpansion: true
reclaimPolicy: Retain
parameters:
  type: gp3
  encrypted: "true"
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: fila
spec:
  storageClassName: gp3
  accessModes: [ReadWriteOnce]
  resources:
    requests:
      storage: 20Gi
```

No [Auto Mode](/conceitos/node-groups-fargate-e-auto-mode), a linha do `provisioner` é outra: `ebs.csi.eks.amazonaws.com`, e não há nada a instalar. Nos outros modos, o driver é um add-on e precisa de um papel. Trocar um pelo outro é um tropeço comum ao copiar exemplos.

## O disco preso na zona

```py zona.py
nos = {"no-1": "sa-east-1a", "no-2": "sa-east-1b", "no-3": "sa-east-1c"}

def onde(disco=None, cheios=()):
    bons = [n for n, z in nos.items() if n not in cheios and disco in (None, z)]
    return bons[0] if bons else "Pending: nenhum nó na zona do disco"

print("Immediate, disco criado em 1c e no-3 cheio:")
print("  ", onde(disco="sa-east-1c", cheios=["no-3"]))
no = onde(cheios=["no-3"])
print("WaitForFirstConsumer: o pod escolhe", no, "e o disco nasce em", nos[no])
print("Mais tarde, a zona 1a cai:")
print("  ", onde(disco=nos[no], cheios=["no-1"]))
```

```text Uma imitação do que o Kubernetes decide
Immediate, disco criado em 1c e no-3 cheio:
   Pending: nenhum nó na zona do disco
WaitForFirstConsumer: o pod escolhe no-1 e o disco nasce em sa-east-1a
Mais tarde, a zona 1a cai:
   Pending: nenhum nó na zona do disco
```

`WaitForFirstConsumer` cria o disco **depois** de o pod ter um nó, e resolve o primeiro caso. Não resolve o segundo: um disco EBS não muda de zona. Por isso bancos de dados em cluster põem uma cópia em cada zona, com um disco próprio para cada. Um `StatefulSet` com três réplicas e `volumeClaimTemplates` faz isso.

## EFS

```yaml pasta.yaml
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: pasta
provisioner: efs.csi.aws.com
parameters:
  provisioningMode: efs-ap
  fileSystemId: fs-0a1b2c3d4e5f60718
  directoryPerms: "700"
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: fotos
spec:
  storageClassName: pasta
  accessModes: [ReadWriteMany]
  resources:
    requests:
      storage: 5Gi
```

Cada PVC ganha um **access point**, uma pasta com dono próprio dentro do mesmo sistema de arquivos. O `5Gi` é obrigatório no formulário e **não limita** nada: o EFS cresce sozinho, e a conta também.

O sistema de arquivos precisa existir antes, com um ponto de montagem em cada zona e a porta 2049 aberta para os nós.

## O PVC em Pending

`kubectl describe pvc fila` conta o motivo:

| Mensagem | O que é |
| --- | --- |
| `waiting for first consumer to be created before binding` | Normal. Falta criar o pod |
| `no persistent volumes available for this claim and no storage class is set` | Cluster novo não traz uma classe padrão. Crie a sua |
| `failed to provision volume with StorageClass`, com `UnauthorizedOperation` | O driver sem [permissão](/conceitos/permissoes-para-pods-no-eks) |
| `Waiting for a volume to be created either by the external provisioner …` | O driver não está instalado, ou o `provisioner` é o errado |

E quando o volume existe e o **pod** não liga:

| Mensagem | O que é |
| --- | --- |
| `node(s) didn't match PersistentVolume's node affinity` | O disco está em outra zona. Até a versão 1.32, o texto era `volume node affinity conflict` |
| `Multi-Attach error` | O disco ainda está preso ao nó antigo. O Kubernetes espera até seis minutos antes de forçar a soltura |
| `mount.nfs: Connection timed out` | Porta 2049 fechada, ou zona sem ponto de montagem |

## Aumentar, copiar, apagar

- **Aumentar**: mude o `storage` do PVC e aplique. O disco cresce sem parar. Não há como diminuir, e há uma espera entre um aumento e outro.
- **Copiar**: um `VolumeSnapshot` vira um [snapshot do EBS](/conceitos/snapshots-do-ebs). Precisa de um componente à parte, o *snapshot controller*.
- **Apagar**: com `reclaimPolicy: Delete`, que é o padrão, apagar o PVC **apaga o disco**. Com `Retain`, o disco fica, e alguém precisa removê-lo depois.

## Quanto custa

```text 100 GB em disco EBS
Disco EBS gp3  100 GB  US$     15,20
------------------------------------
Total do mês           US$     15,20
```

```text Os mesmos 100 GB em EFS
EFS Standard  100 GB  US$     57,00
-----------------------------------
Total do mês          US$     57,00
```

No EBS paga-se o tamanho **pedido**, mesmo vazio. No EFS, o que está guardado. Um disco de 100 GB com 20 GB usados custa quase o mesmo que 27 GB no EFS. Preços de São Paulo em 1º de janeiro de 2027.

Discos sem dono somem da vista do Kubernetes e continuam na fatura:

```bash orfaos.sh
aws ec2 create-volume --size 20 --volume-type gp3 --availability-zone sa-east-1a \
  --tag-specifications 'ResourceType=volume,Tags=[{Key=kubernetes.io/created-for/pvc/name,Value=fila}]' >/dev/null

aws ec2 describe-volumes \
  --filters Name=status,Values=available Name=tag-key,Values=kubernetes.io/created-for/pvc/name \
  --query "Volumes[].[Size,Tags[?Key=='kubernetes.io/created-for/pvc/name']|[0].Value]" --output text
```

```text Um disco que ninguém usa, com o nome do PVC que o criou
20	fila
```

> [!nao] Limite de discos por máquina
>
> Cada máquina aceita um número máximo de discos e placas somados. Com muitos pods pequenos e um disco para cada, esse limite chega antes da CPU.

> [!atencao] Volume não é backup
>
> O disco tem cópias dentro da zona, e nenhuma protege contra um `DELETE` errado. Use o [AWS Backup](/conceitos/aws-backup) ou snapshots com agenda, e ensaie a volta.
