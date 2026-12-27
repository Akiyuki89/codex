> [!definicao]
>
> Um pod perde tudo ao morrer. Para guardar, ele pede um **volume persistente**, e o AKS cria um disco ou uma pasta no Azure para atendê-lo.

> [!analogia] HD externo ou pasta da rede
>
> O **Azure Disk** é um HD externo: muito rápido, ligado em **um** computador. O **Azure Files** é a pasta da rede: um pouco mais lento, e **todos** abrem ao mesmo tempo.

```animacao
hd-ou-pasta
```

| Preciso de | Use | Classe pronta no AKS |
| --- | --- | --- |
| Um pod gravando rápido | Azure Disk | `managed-csi`, `managed-csi-premium` |
| Vários pods na mesma pasta | Azure Files | `azurefile-csi`, `azurefile-csi-premium` |
| Milhões de arquivos, sem edição | [Blob](/conceitos/azure-blob-storage), pela aplicação | Driver opcional |

## Um disco que muda de zona

```yaml volume.yaml
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: disco-zrs
provisioner: disk.csi.azure.com
parameters:
  skuName: Premium_ZRS
reclaimPolicy: Retain
volumeBindingMode: WaitForFirstConsumer
allowVolumeExpansion: true
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: dados
  namespace: loja
spec:
  storageClassName: disco-zrs
  accessModes: [ReadWriteOnce]
  resources:
    requests:
      storage: 64Gi
```

- **`Premium_ZRS`** mantém cópias em três zonas. Com LRS, se a zona cai, o pod fica preso em `Pending`.
- **`Retain`** guarda o disco se alguém apagar o pedido. O padrão, `Delete`, apaga **os dados junto**.
- **`WaitForFirstConsumer`** espera o pod ser agendado para criar o disco no lugar certo.

> [!atencao] "Multi-Attach error for volume"
>
> O disco ainda está preso ao nó antigo. Acontece quando um nó morre e o pod sobe em outro. O Azure leva alguns minutos para soltar. Com `Deployment`, use a estratégia `Recreate`, para o pod velho sair antes do novo entrar.

## Backup

Os arquivos YAML estão no Git, mas os **dados** dos discos não. O **AKS Backup** salva os dois: uma extensão no cluster, um **Backup vault** e uma agenda. Ele restaura um namespace inteiro, inclusive em outro cluster da mesma região e assinatura.

> [!sim] Banco fica fora
>
> [PostgreSQL gerenciado](/conceitos/azure-database-for-postgresql) já vem com backup, réplica e volta no tempo. Fazer isso dentro do cluster é um **emprego**, não um arquivo YAML.
