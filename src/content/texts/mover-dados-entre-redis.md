> [!definicao]
>
> Trocar de máquina, subir de versão, separar um cliente grande: em algum momento os dados precisam **mudar de servidor**. Há cinco caminhos. A escolha depende de **quanto** vai e de **quanto tempo** se pode parar.

> [!analogia] A mudança da pizzaria
>
> Mudar de endereço dá para fazer de dois jeitos. **Fechar por uma noite**, encaixotar tudo e abrir no novo. Ou montar o balcão novo, pôr alguém **copiando o quadro antigo ao vivo** e, quando os dois estiverem iguais, **virar a placa da porta**. O segundo dá mais trabalho, e o cliente quase não percebe.

```animacao
virar-a-placa-redis
```

## Qual caminho

```ramos
O que você precisa?
Tudo, e pode parar uns minutos -> Copiar o dump.rdb
Tudo, sem parar -> Réplica e troca
Algumas chaves -> MIGRATE
Passar por regras do seu programa, ou entre redes separadas -> DUMP e RESTORE
Encher um banco novo com milhões de comandos -> redis-cli --pipe
```

O primeiro está em [restaurar](/conceitos/restaurar-dump-rdb-e-aof). Vejamos os outros, entre a porta principal e uma segunda, a 6380.

## Réplica e troca

```bash
redis-cli MSET mesa:1 calabresa mesa:2 atum > /dev/null
redis-server --port 6380 --save "" --daemonize yes > /dev/null; sleep 0.5
redis-cli -p 6380 REPLICAOF 127.0.0.1 6379
until redis-cli -p 6380 INFO replication | grep -q link_status:up; do sleep 0.5; done
redis-cli -p 6380 INFO replication | grep -E 'role|link_status'
redis-cli SET mesa:3 bacon
sleep 0.2
redis-cli -p 6380 GET mesa:3
redis-cli -p 6380 REPLICAOF NO ONE
```

```text saída
OK
role:slave
master_link_status:up
OK
bacon
OK
```

1. `REPLICAOF` faz o novo copiar o antigo, e continuar copiando.
2. `master_link_status:up`: a primeira cópia chegou. O `until` espera por isso, alguns segundos aqui e minutos em um banco grande.
3. O que se escreve no antigo aparece no novo.
4. `REPLICAOF NO ONE` solta o novo, que passa a andar sozinho.

Na vida real, entre os passos 3 e 4: pare as escritas por alguns segundos, confira que não falta nada e mude o endereço na configuração dos programas. O destino precisa ser da **mesma versão ou mais novo**. Serviços na nuvem muitas vezes não aceitam `REPLICAOF`; procure a ferramenta de migração deles.

## Levar algumas chaves

```bash
redis-cli SET carrinho:7 "2 calabresas" EX 600
redis-cli MIGRATE 127.0.0.1 6380 carrinho:7 0 5000 COPY
redis-cli -p 6380 TTL carrinho:7
redis-cli MIGRATE 127.0.0.1 6380 "" 0 5000 REPLACE KEYS carrinho:7 mesa:1
redis-cli EXISTS carrinho:7 mesa:1
```

```text saída
OK
OK
600
OK
0
```

- `0` é o banco de destino; `5000`, o tempo máximo em milissegundos.
- `COPY` mantém a original. Sem ele, a chave é **movida**: some daqui.
- `REPLACE` escreve por cima no destino.
- O prazo foi junto.

Os dois servidores ficam **parados** durante a passagem. Leve as chaves em grupos pequenos.

## DUMP e RESTORE

`DUMP` transforma uma chave em um pacote de bytes. `RESTORE` abre o pacote em outro lugar:

```js levar.js
import { createClient, RESP_TYPES } from 'redis'
const origem = await createClient({ url: process.env.REDIS_URL }).connect()
const destino = await createClient({ url: 'redis://127.0.0.1:6380' }).connect()
await origem.hSet('ficha:7', { nome: 'Rosa', bairro: 'Centro' })
await origem.expire('ficha:7', 900)

const emBytes = origem.withTypeMapping({ [RESP_TYPES.BLOB_STRING]: Buffer })
let levadas = 0
for await (const chaves of origem.scanIterator({ MATCH: 'ficha:*' })) {
  for (const chave of chaves) {
    const [pacote, prazo] = [await emBytes.dump(chave), await origem.pTTL(chave)]
    await destino.restore(chave, Math.max(prazo, 0), pacote, { REPLACE: true })
    levadas++
  }
}
console.log('Levadas:', levadas, '| prazo no destino:', await destino.ttl('ficha:7'), 's')
console.log({ ...(await destino.hGetAll('ficha:7')) })
origem.destroy(); destino.destroy()
```

O resultado:

```text saída
Levadas: 1 | prazo no destino: 900 s
{ nome: 'Rosa', bairro: 'Centro' }
```

Dois detalhes: o pacote é **binário**, por isso o `Buffer`; e o prazo **não** vai dentro dele, por isso o `pTTL`.

## Encher um banco do zero

`redis-cli --pipe` recebe um arquivo de comandos e os manda em massa:

```bash
seq 1 50000 | sed 's/.*/SET cliente:& pizza-&/' > comandos.txt
redis-cli -p 6380 --pipe < comandos.txt
redis-cli -p 6380 GET cliente:50000
redis-cli -p 6380 SHUTDOWN NOSAVE
```

```text saída
All data transferred. Waiting for the last reply...
Last reply received from server.
errors: 0, replies: 50000
pizza-50000
```

## A conferência

- **Conte** dos dois lados com `DBSIZE`. Pequenas diferenças podem ser chaves que venceram no caminho.
- **Sorteie** umas dez chaves com `RANDOMKEY` e compare valor e `TTL`.
- **Guarde** o antigo desligado, com os dados, por alguns dias.

> [!atencao] Dois donos ao mesmo tempo
>
> Se metade dos programas escreve no antigo e metade no novo, os dados se separam, e juntar depois é quase impossível. Pare as escritas no velho **antes** de liberar o novo. Alguns segundos de pausa custam menos.
