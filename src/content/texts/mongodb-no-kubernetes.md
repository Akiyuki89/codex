> [!definicao]
>
> Rodar o MongoDB no **Kubernetes** é entregar as três cópias a um sistema que as religa quando caem. O **operador** é um programa que conhece o MongoDB e faz as tarefas de rotina por você.

> [!analogia] Apartamento e hotel
>
> Um servidor web é **hóspede**: troca de quarto, e tanto faz. O banco é **morador**: tem os móveis dele, a caixa de correio com o nome. Não dá para mandá-lo dormir em outro quarto, vazio. O Kubernetes chama esse morador de **StatefulSet**.

```animacao
morador-e-hospede-mongodb
```

## O que o morador precisa

| Precisa | No Kubernetes |
| --- | --- |
| Nome que não muda | StatefulSet: `mongo-0`, `mongo-1`, `mongo-2` |
| Endereço próprio | Um Service sem IP: `mongo-0.mongo` |
| Disco que o acompanha | `volumeClaimTemplates` |
| Não ficarem todos na mesma máquina | `topologySpreadConstraints` |
| Não saírem dois ao mesmo tempo | `PodDisruptionBudget` |

## Com o operador

Instalado o operador (**MongoDB Controllers for Kubernetes**), a réplica é um pedido curto:

```yaml replica.yaml
apiVersion: mongodbcommunity.mongodb.com/v1
kind: MongoDBCommunity
metadata: { name: banco }
spec:
  type: ReplicaSet
  members: 3
  version: "8.0.12"
  security: { authentication: { modes: ["SCRAM"] } }
  users:
    - name: api-loja
      db: admin
      passwordSecretRef: { name: senha-da-api }
      roles: [{ name: readWrite, db: loja }]
      scramCredentialsSecretName: api-loja
```

Ele cria o StatefulSet, forma o grupo, gera as chaves, cria o usuário e troca a versão **um por vez**. Confira a versão atual e os campos no repositório do operador: eles mudam mais rápido do que este texto.

## À mão, para entender

```yaml mongo.yaml
apiVersion: v1
kind: Service
metadata: { name: mongo }
spec:
  clusterIP: None
  selector: { app: mongo }
  ports: [{ port: 27017 }]
---
apiVersion: apps/v1
kind: StatefulSet
metadata: { name: mongo }
spec:
  serviceName: mongo
  replicas: 3
  selector: { matchLabels: { app: mongo } }
  template:
    metadata: { labels: { app: mongo } }
    spec:
      terminationGracePeriodSeconds: 60
      containers:
        - name: mongo
          image: mongo:8
          args: ["--replSet", "rs0", "--bind_ip_all"]
          ports: [{ containerPort: 27017 }]
          resources:
            requests: { cpu: 250m, memory: 512Mi }
            limits: { memory: 1Gi }
          readinessProbe:
            exec: { command: ["mongosh", "--quiet", "--eval", "db.adminCommand('ping').ok"] }
            periodSeconds: 10
            timeoutSeconds: 5
          volumeMounts: [{ name: dados, mountPath: /data/db }]
  volumeClaimTemplates:
    - metadata: { name: dados }
      spec:
        accessModes: ["ReadWriteOnce"]
        resources: { requests: { storage: 20Gi } }
```

Depois, uma vez só, o `rs.initiate` com os nomes `mongo-0.mongo:27017`, `mongo-1.mongo:27017` e `mongo-2.mongo:27017`. Falta senha, chave, TLS e backup: é o que o operador já faria.

O `terminationGracePeriodSeconds` dá tempo de o MongoDB fechar direito e passar o posto de primário.

```ramos
Onde pôr o banco?
Time pequeno, sem ninguém de plantão -> Atlas, ou outro gerenciado
Já tem Kubernetes e gente que entende de disco nele -> Operador
Ambiente de testes que nasce e morre -> No Kubernetes, à vontade
Um servidor só -> Docker Compose, ou o pacote do Linux
```

> [!nao] Apagar o StatefulSet apaga os dados?
>
> O StatefulSet, não: os discos (PVC) **ficam**. Mas apagar o namespace leva tudo. E, se o disco tem a regra `Delete`, some de verdade. Tenha backup **fora** do cluster.

> [!atencao] Disco de rede ou da máquina?
>
> O disco local é rápido, e se perde junto com a máquina. Como há três cópias, dá para usar, desde que o operador saiba refazer a que sumiu. Na dúvida, o disco de rede SSD.
