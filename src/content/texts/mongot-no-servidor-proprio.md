> [!definicao]
>
> O **`mongot`** é o programa que faz as buscas de texto e de vetores. O banco (`mongod`) recebe o seu pedido e **repassa** para ele a parte da busca.

> [!analogia] Restaurante e confeitaria
>
> São duas cozinhas. O garçom é um só: você pede, e ele leva a sobremesa **da confeitaria ao lado**. A confeitaria acompanha o cardápio do restaurante e se atualiza sozinha. Se ela fecha, o almoço continua; a sobremesa, não.

```animacao
restaurante-e-confeitaria-mongodb
```

## O atalho para estudar

```bash trecho
docker run -d --name busca -p 27017:27017 mongodb/mongodb-atlas-local
```

Vem com o banco, o replica set e o `mongot`. A documentação avisa: é para desenvolvimento, e não para produção.

## Montar as duas peças

A senha do usuário do `mongot` fica em um arquivo. O `printf` evita uma quebra de linha no fim, que estragaria a senha:

```bash
printf 'uma-senha-longa' > senha-mongot && chmod 400 senha-mongot
```

```yaml mongot.yml
syncSource:
  replicaSet:
    hostAndPort: "banco:27017"
    scramAuth:
      username: "mongotUser"
      passwordFile: "/senha-mongot"
      authSource: "admin"
      tls:
        enabled: false
storage:
  dataPath: "/data/mongot"
server:
  grpc:
    address: "busca:27028"
    tls:
      mode: "disabled"
healthCheck:
  address: "busca:8080"
```

```yaml compose.yaml
services:
  banco:
    image: mongo:8.3
    command: >
      --replSet rs0 --bind_ip_all
      --setParameter mongotHost=busca:27028
      --setParameter searchIndexManagementHostAndPort=busca:27028
      --setParameter skipAuthenticationToSearchIndexManagementServer=false
      --setParameter useGrpcForSearch=true
      --setParameter searchTLSMode=disabled
    ports: ["127.0.0.1:27017:27017"]
    volumes: ["dados:/data/db"]
  busca:
    image: mongodb/mongodb-community-search:1.80.0
    depends_on: [banco]
    volumes:
      - ./mongot.yml:/mongot-community/config.default.yml:ro
      - ./senha-mongot:/senha-mongot:ro
      - indices:/data/mongot
volumes: { dados: {}, indices: {} }
```

Falta o usuário, com o papel feito para isso:

```js exemplo
rs.initiate()
db.getSiblingDB("admin").createUser({ user: "mongotUser", pwd: "uma-senha-longa", roles: ["searchCoordinator"] })
```

## Está vivo?

```bash
docker compose exec busca curl -s busca:8080/health
```

```text saída
{"status":"SERVING"}
```

`SERVING` diz que o programa está ligado. Se um índice já responde, quem conta é o [`getSearchIndexes()`](/conceitos/criar-indice-de-busca-no-mongodb).

## Como ele acompanha o banco

**Da gravação até a busca**

```fluxo
Você grava -> O mongod anota no oplog -> O mongot lê a mudança -> O índice é atualizado
```

É um [change stream](/conceitos/change-streams) por dentro. Daí o pequeno atraso.

## Em produção

- **Memória e disco próprios.** O índice é uma segunda cópia dos textos. Os dois na mesma máquina brigam por memória.
- **TLS e senha** dos dois lados. O exemplo acima desliga o TLS, e só serve dentro do seu computador.
- **Uma cópia do `mongot` só** é um ponto único de falha para a busca.
- A documentação recomenda gerenciar pelo operador do Kubernetes.

```ramos
O mongot caiu
find, insert, update -> Continuam normais
$search e $vectorSearch -> Dão erro
Quando ele volta -> Continua de onde parou, pelo oplog
Ficou fora tempo demais -> Refaz os índices do zero
```

> [!nao] "Using $search and $vectorSearch ... requires additional configuration"
>
> O `mongod` foi ligado sem o `mongotHost`. Os parâmetros entram na **partida**: pare, acrescente e ligue de novo.

> [!atencao] Os índices não vão no `mongodump` como dados
>
> A definição vai; o conteúdo é **refeito** na volta. Reserve tempo para isso no seu plano de recuperação.
