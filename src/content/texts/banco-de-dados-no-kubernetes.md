> [!analogia] O aquário
>
> As aplicações são plantas de plástico: caiu, põe outra. O banco é um **aquário com peixes**. Dá para mudar de sala, mas ninguém joga fora e compra igual.

```ramos
Onde fica o banco?
Time pequeno, ou sem quem cuide de banco: gerenciado, como o RDS
Precisa ficar dentro, e tem quem cuide: um operator
Desenvolvimento e testes: StatefulSet simples
```

## Com um operator

```yaml
apiVersion: postgresql.cnpg.io/v1
kind: Cluster
metadata:
  name: loja-db
  namespace: loja
spec:
  instances: 3                 # um principal e duas réplicas
  storage:
    storageClass: rapido
    size: 50Gi
```

O CloudNativePG cria os pods, liga a replicação e, se o principal cair, **promove uma réplica**. Ele também cria os endereços: `loja-db-rw` para gravar e `loja-db-ro` para ler.

## O que continua sendo seu

- [ ] Backup em outro lugar, com o WAL.
- [ ] **Teste de restauração**, com data marcada.
- [ ] Alerta de disco, de atraso da réplica e de conexões.
- [ ] Um pool de conexões. 50 pods com 10 conexões são 500.
- [ ] As réplicas em zonas diferentes.
- [ ] O plano de atualização de versão.

> [!nao] `replicas: 3` em um StatefulSet de Postgres
>
> Nascem três bancos vazios e independentes. O Service sorteia um a cada conexão, e o dado "some" e "volta".

> [!dominio]
>
> Kubernetes resolve o **container** do banco. O **banco** continua sendo um trabalho.
