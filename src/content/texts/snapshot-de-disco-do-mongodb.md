> [!definicao]
>
> Um **snapshot** é uma foto do disco em um instante. O MongoDB que abre essa foto acha tudo como estava, como se a luz tivesse acabado naquele segundo.

> [!analogia] Foto da estante
>
> Copiar os 500 livros à mão leva meses, e as pessoas continuam mexendo. A **foto** sai em um instante, com todos parados. Só precisa que ninguém esteja com um livro **no ar** na hora do clique.

```animacao
foto-da-estante-mongodb
```

## Por que funciona

O [journal](/conceitos/journal-e-checkpoints) já sabe se recuperar de uma queda de energia. Abrir uma foto é, para ele, **exatamente** isso. A única exigência: dados e journal na **mesma** foto.

## Provar

Aqui, com uma cópia da pasta no lugar da foto. Como copiar leva tempo, travo as gravações:

```bash foto.sh
docker exec banco mongosh --quiet --eval '"travado: " + db.fsyncLock().ok'
docker exec banco cp -a /data/db/. /copia/
docker exec banco mongosh --quiet --eval '"solto: " + db.fsyncUnlock().ok'
docker exec banco mongosh loja --quiet --eval 'db.pedidos.insertOne({ depois: "da foto" }).acknowledged' > /dev/null
```

```bash
bash foto.sh
docker run -d --name novo -v copia:/data/db mongo:8 > /dev/null
until docker exec novo mongosh --quiet --eval 1 > /dev/null 2>&1; do sleep 0.5; done
docker exec banco mongosh loja --quiet --eval '"original: " + db.pedidos.countDocuments()'
docker exec novo mongosh loja --quiet --eval '"da foto:  " + db.pedidos.countDocuments()'
```

```text saída
travado: 1
solto: 1
original: 5001
da foto:  5000
```

## Na vida real

| Onde | Como |
| --- | --- |
| AWS | Snapshot do EBS |
| Google Cloud, Azure | Snapshot do disco |
| Servidor próprio | LVM, ou ZFS |
| Atlas | Já é assim, sozinho |

**Uma noite de backup**

```fluxo
Escolha um secundário -> Tire a foto do disco -> Copie a foto para outra região -> Apague as vencidas
```

Tire do **secundário**: se a foto pesar no disco, quem usa o sistema não sente.

```ramos
Preciso travar as gravações?
Tudo em um disco, com snapshot de verdade -> Não
Dados e journal em discos separados -> Sim: fsyncLock, foto, fsyncUnlock
Vários discos em RAID -> Sim, ou um snapshot que pegue todos juntos
Copiar a pasta com cp ou rsync -> Sim, a cópia inteira. Melhor: desligue o secundário
```

> [!nao] `fsyncLock` esquecido
>
> Enquanto está travado, **ninguém grava**. Se o script falhar no meio e não soltar, o sistema para. Use `trap` no bash para soltar sempre, e nunca trave o primário.

> [!atencao] O disco novo começa lento
>
> Na AWS, um disco criado de um snapshot busca cada pedaço **na primeira leitura**. Nas primeiras horas, o banco parece doente. Conte com isso no plano, ou pague pela opção de restauração rápida.
