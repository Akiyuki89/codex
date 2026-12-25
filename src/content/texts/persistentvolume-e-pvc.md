> [!analogia] O depósito alugado
>
> Você preenche a ficha: "quero 20 m², uma chave" (**PVC**). A administradora acha ou constrói um box (**PV**) e entrega a chave. Você nunca precisa saber em qual corredor ele fica.

```animacao
pedido-de-disco
```

```yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: uploads
  namespace: loja
spec:
  storageClassName: rapido
  accessModes: [ReadWriteOnce]
  resources:
    requests:
      storage: 20Gi
```

## Quem pode montar

| Modo | Quer dizer | Exemplo |
| --- | --- | --- |
| **ReadWriteOnce** | Uma **máquina** por vez | EBS, disco comum |
| **ReadWriteOncePod** | Um **pod** por vez | O mais seguro para banco |
| **ReadWriteMany** | Várias máquinas | EFS, NFS |
| **ReadOnlyMany** | Várias, só para ler | Conteúdo pronto |

> [!atencao] RWO não protege de dois pods
>
> Dois pods na **mesma** máquina montam o mesmo disco RWO. Para garantir um só, use `ReadWriteOncePod`.

## E quando eu apagar?

| `reclaimPolicy` | O que acontece |
| --- | --- |
| **Delete** | O disco é apagado junto. É o padrão na nuvem |
| **Retain** | O disco fica, em `Released`, esperando você decidir |

> [!nao] Produção com `Delete`
>
> Um `kubectl delete pvc` errado, e o banco some. Use uma classe com `Retain` para o que importa, **e** tenha backup.

## PVC em Pending

1. `kubectl describe pvc uploads` e leia os eventos.
2. `waiting for first consumer` não é erro: falta um pod usar.
3. Classe que não existe, tamanho acima da cota ou zona sem disco são as causas comuns.
