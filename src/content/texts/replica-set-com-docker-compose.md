> [!definicao]
>
> Este arquivo do **Docker Compose** sobe um [replica set](/conceitos/replica-set) de três membros, com senha, chave interna e espera pela eleição.

> [!analogia] Banda que começa junta
>
> Três músicos chegam à garagem. Cada um sabe tocar, mas ninguém começa sozinho. Alguém conta "**um, dois, três**", e viram uma banda. A senha secreta garante que só os três entrem na garagem.

```animacao
banda-na-garagem-mongodb
```

## O arquivo

```yaml compose.yaml
x-membro: &membro
  image: mongo:8
  mem_limit: 700m
  restart: unless-stopped
  environment: &conta
    MONGO_INITDB_ROOT_USERNAME: chefe
    MONGO_INITDB_ROOT_PASSWORD: ${SENHA:?crie o arquivo .env}
  configs: [{ source: chave, target: /chave.txt }]
  entrypoint: ["bash", "-c"]
  command:
    - >
      install -m 400 -o mongodb -g mongodb /chave.txt /etc/mongo-chave &&
      exec docker-entrypoint.sh mongod --replSet rs0 --keyFile /etc/mongo-chave --bind_ip_all

services:
  mongo1:
    <<: *membro
    volumes: ["dados1:/data/db"]
  mongo2:
    <<: *membro
    environment: {}
    volumes: ["dados2:/data/db"]
  mongo3:
    <<: *membro
    environment: {}
    volumes: ["dados3:/data/db"]

  formar:
    image: mongo:8
    environment: *conta
    volumes: ["./formar.sh:/formar.sh:ro"]
    entrypoint: ["bash", "/formar.sh"]

configs:
  chave: { file: ./chave.txt }
volumes: { dados1: , dados2: , dados3: }
```

O `install` copia a chave com a permissão que o MongoDB exige: só o dono lê. Sem isso, ele se recusa a subir.

```bash formar.sh
#!/bin/bash
U="mongodb://$MONGO_INITDB_ROOT_USERNAME:$MONGO_INITDB_ROOT_PASSWORD@mongo1/admin?directConnection=true"
until mongosh "$U" --quiet --eval 1 > /dev/null 2>&1; do sleep 1; done
mongosh "$U" --quiet --eval '
  try { rs.status(); print("já formado") } catch {
    rs.initiate({ _id: "rs0", members: [1, 2, 3].map((n) => ({ _id: n, host: `mongo${n}:27017` })) });
    const prontos = () => rs.status().members.map((m) => m.stateStr).sort().join();
    while (prontos() !== "PRIMARY,SECONDARY,SECONDARY") sleep(500);
    print("formado:", rs.status().members.map((m) => m.name + " " + m.stateStr).join(", "));
  }'
```

Pode rodar de novo quantas vezes quiser: se o grupo já existe, ele não faz nada.

## Subir

```bash
openssl rand -base64 756 > chave.txt
echo "SENHA=$(openssl rand -hex 16)" > .env
docker compose up -d
docker compose logs --no-log-prefix -f formar
```

```text saída
formado: mongo1:27017 PRIMARY, mongo2:27017 SECONDARY, mongo3:27017 SECONDARY
```

A senha do `mongo1` chega aos outros dois **pela cópia**: por isso, só ele a recebe.

## Conectar

De outro contêiner, na mesma rede do Compose:

```text endereço
mongodb://chefe:SENHA@mongo1,mongo2,mongo3/loja?replicaSet=rs0&authSource=admin
```

```ramos
Do meu computador, fora do Docker
O driver tenta ir a "mongo1", nome que só existe lá dentro -> Não conecta
Só um nó, para desenvolver -> directConnection=true resolve
Os três -> Ponha mongo1, mongo2 e mongo3 no /etc/hosts, com portas diferentes
Ou rode a sua aplicação também no Compose -> O mais tranquilo
```

> [!nao] Isso não é alta disponibilidade
>
> Os três contêineres moram na **mesma máquina**. Ela cai, caem os três. Em produção, é um membro por servidor, em zonas diferentes. Este arquivo serve para desenvolver e ensaiar.

> [!atencao] Para o dia a dia
>
> Se você só precisa de transações, um membro basta: `--replSet rs0` e um `rs.initiate()`. Gasta um terço da memória. Guarde os três para testar quedas.
