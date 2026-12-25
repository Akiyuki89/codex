> [!analogia]
>
> É o **cardápio** do depósito: "simples", "climatizado", "com seguro". O pedido só diz qual quer.

```yaml
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: rapido
provisioner: ebs.csi.aws.com
parameters:
  type: gp3
  encrypted: "true"
reclaimPolicy: Retain
allowVolumeExpansion: true
volumeBindingMode: WaitForFirstConsumer
```

```bash
kubectl get storageclass         # (default) é a usada quando você não escolhe
```

> [!atencao] Disco em uma zona, pod em outra
>
> Um disco de nuvem mora em **uma zona**. Com `Immediate`, ele pode nascer longe de onde o pod cabe, e o pod nunca sobe. `WaitForFirstConsumer` evita isso.

## Bloco, arquivo ou objeto?

| | Bloco | Arquivo | Objeto |
| --- | --- | --- | --- |
| **É como** | Um HD | Uma pasta na rede | Um cofre com etiquetas |
| **Vários ao mesmo tempo** | Não | Sim | Sim |
| **Latência** | Baixa | Média | Alta |
| **Na AWS** | EBS | EFS | S3 |
| **Use para** | Banco | Arquivos divididos | Uploads, backups |

> [!sim] Uploads no S3
>
> Grave direto pela API, sem volume nenhum. A aplicação volta a ser sem estado, e escala à vontade.

## Aumentar um disco

```bash
kubectl patch pvc uploads -p '{"spec":{"resources":{"requests":{"storage":"50Gi"}}}}'
kubectl get pvc uploads -w
```

> [!nao] Diminuir
>
> Não existe. Só criando um menor e copiando os dados. Comece pequeno e aumente.
