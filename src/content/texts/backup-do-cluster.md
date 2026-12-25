> [!analogia] O incêndio na cozinha
>
> A **receita** está no Git. Os **ingredientes** são os dados. A **chave do cofre** são as credenciais. Quem só guardou a receita não serve jantar.

| O quê | Como guardar |
| --- | --- |
| **Objetos** | Git, e Velero para o que não está nele |
| **Volumes** | Snapshot, copiado para fora |
| **Banco** | A ferramenta do banco, com WAL |
| **etcd** | Snapshot, em cluster próprio |
| **Segredos e chaves** | O cofre, e a chave **fora** do cluster |

## Velero

```bash
velero schedule create diario --schedule "0 2 * * *" \
  --include-namespaces loja --ttl 720h
velero backup get
velero restore create --from-backup diario-20261225020000 \
  --namespace-mappings loja:loja-teste
```

A última linha restaura **ao lado**, em outro namespace. É assim que se testa.

## etcd

```bash
etcdctl snapshot save /backup/etcd.db
etcdutl snapshot status /backup/etcd.db --write-out=table
etcdutl snapshot restore /backup/etcd.db --data-dir /var/lib/etcd-novo
```

Restaurar o etcd volta o cluster **inteiro** no tempo. Os volumes e o banco, não: os dois podem discordar.

## O ensaio

1. Crie um cluster vazio.
2. Instale a base e aponte o GitOps.
3. Traga os segredos, os volumes e o banco.
4. Faça uma compra de teste.
5. Anote o **tempo** e o que faltou.

> [!dominio]
>
> Todo primeiro ensaio falha. É para isso que ele serve.

> [!nao] Backup no mesmo cluster, na mesma conta
>
> Uma credencial vazada apaga o original e a cópia. Outra conta, com exclusão bloqueada.
