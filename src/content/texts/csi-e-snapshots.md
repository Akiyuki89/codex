> [!analogia]
>
> O **CSI** é a tomada: o Kubernetes tem o encaixe, e cada fabricante traz o plugue. O **snapshot** é a foto da mesa de trabalho: mostra tudo como estava, inclusive o papel **pela metade**.

## Tirar e restaurar

```yaml
apiVersion: snapshot.storage.k8s.io/v1
kind: VolumeSnapshot
metadata:
  name: uploads-antes-da-migracao
  namespace: loja
spec:
  volumeSnapshotClassName: ebs
  source:
    persistentVolumeClaimName: uploads
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: uploads-restaurado
  namespace: loja
spec:
  storageClassName: rapido
  dataSource:
    apiGroup: snapshot.storage.k8s.io
    kind: VolumeSnapshot
    name: uploads-antes-da-migracao
  accessModes: [ReadWriteOnce]
  resources:
    requests:
      storage: 20Gi
```

Restaurar cria um volume **novo**, ao lado. Confira antes de trocar.

> [!atencao] A API não vem pronta
>
> O snapshot precisa dos CRDs, de um controller e de um driver que saiba fazer. No `kind`, por exemplo, não há nenhum.

## Snapshot não é backup

| | Snapshot | Backup |
| --- | --- | --- |
| **Velocidade** | Segundos | Minutos ou horas |
| **Onde fica** | No mesmo provedor | Em outro lugar |
| **Protege de** | Uma migration errada | Conta invadida, região fora |
| **Banco em uso** | Como uma queda de energia | Consistente, se feito pela ferramenta do banco |

Para PostgreSQL, use `pg_dump`, ou backup contínuo com WAL. Veja [backup do cluster](/conceitos/backup-do-cluster).

## Multi-Attach error

O pod foi para outra máquina, e o disco ainda está preso na antiga. Acontece quando um node cai sem avisar.

```bash
kubectl get volumeattachments
kubectl describe pod POD
```

> [!nao] Forçar a exclusão do pod sem saber do node
>
> Se a máquina antiga ainda estiver viva, só sem rede, os dois vão gravar no mesmo disco. Confirme que ela está **desligada**.
