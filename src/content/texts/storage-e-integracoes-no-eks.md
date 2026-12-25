| | EBS | EFS | S3 |
| --- | --- | --- | --- |
| **É** | Um disco | Uma pasta em rede | Um armazém de objetos |
| **Várias máquinas** | Não | Sim | Sim |
| **Zona** | Uma só | Todas | Todas |
| **Use para** | Banco, fila | Arquivos divididos | Uploads, backups |

```yaml
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: gp3
  annotations:
    storageclass.kubernetes.io/is-default-class: "true"
provisioner: ebs.csi.aws.com            # no Auto Mode: ebs.csi.eks.amazonaws.com
parameters:
  type: gp3
  encrypted: "true"
volumeBindingMode: WaitForFirstConsumer
allowVolumeExpansion: true
```

> [!atencao] PVC em Pending em um cluster novo
>
> Falta o driver, ou a permissão dele. Instale o add-on `aws-ebs-csi-driver` com uma role por Pod Identity.

## O que deixar fora do cluster

> [!analogia]
>
> Cozinhe em casa o que é a sua especialidade. **Pão, compre na padaria.**

| Preciso de | Use |
| --- | --- |
| PostgreSQL, MySQL | RDS ou Aurora |
| Redis | ElastiCache |
| Fila | SQS |
| Uploads | S3, direto pelo SDK |
| Imagens | ECR, com permissão na role da máquina |
| Segredos | Secrets Manager, com External Secrets |

Com o estado fora, o cluster vira peça trocável: dá para criar outro, mudar o tráfego e apagar o antigo.

> [!nao] A zona do disco e a zona da máquina
>
> O disco nasceu na zona A. A última máquina da zona A saiu. O pod fica em `Pending` com `volume node affinity conflict`, até haver máquina **naquela** zona.
