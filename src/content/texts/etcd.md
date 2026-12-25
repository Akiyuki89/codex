> [!analogia] A ata da reunião
>
> Uma decisão só vale quando a **maioria** assinou a ata. Com 3 pessoas, bastam 2. Se 2 faltarem, ninguém decide nada, para não existirem duas atas diferentes.

```animacao
quorum-do-etcd
```

## Quantos membros?

| Membros | Maioria | Aguenta perder |
| --- | --- | --- |
| 1 | 1 | 0 |
| 2 | 2 | **0** |
| **3** | 2 | 1 |
| 4 | 3 | 1 |
| **5** | 3 | 2 |

Quatro é pior que três: custa mais e aguenta o mesmo. Por isso, use sempre **ímpar**.

## Por dentro

- **Raft:** o acordo entre os membros. Um líder recebe as escritas e os outros confirmam.
- **Revisão:** cada mudança ganha um número. É dela que sai o `resourceVersion` dos objetos.
- **Watch:** quem se interessa é avisado da mudança, sem ficar perguntando.
- **Compactação e defrag:** jogam fora as revisões velhas e devolvem o espaço em disco.

## Backup

```bash
etcdctl snapshot save copia.db \
  --endpoints=https://127.0.0.1:2379 \
  --cacert=/etc/kubernetes/pki/etcd/ca.crt \
  --cert=/etc/kubernetes/pki/etcd/server.crt \
  --key=/etc/kubernetes/pki/etcd/server.key
etcdutl snapshot status copia.db -w table
```

> [!atencao] Disco lento derruba o cluster
>
> O etcd grava no disco a cada decisão. Dê a ele um SSD rápido, sem dividir com mais ninguém.

> [!sim] No EKS, GKE e AKS
>
> Você nem vê o etcd. O provedor cuida dele e do backup. O que está nos **seus volumes** continua sendo responsabilidade sua.
