> [!definicao]
>
> **Manutenção em rodízio** (*rolling*) é cuidar de um servidor por vez, enquanto os outros atendem. Serve para atualizar a versão, trocar a máquina, mudar uma configuração ou criar um índice pesado.

> [!analogia] Trocar os pneus do carro de bombeiros
>
> O quartel tem três carros. Nunca se tiram os **três** para a oficina no mesmo dia. Vai um, volta, é testado. Só então vai o próximo. E o carro que está de plantão **passa o plantão** antes de ir.

```animacao
carros-de-bombeiros-mongodb
```

## A ordem

**Um de cada vez**

```fluxo
Secundário A: para, muda, volta, fica em dia -> Secundário B: igual -> Primário: stepDown -> O antigo primário: igual
```

## Fazer, com gente gravando

Um programa grava sem parar durante todo o rodízio:

```bash gravar.sh
docker compose exec -T $1 mongosh "mongodb://mongo1,mongo2,mongo3/loja?replicaSet=rs0" --quiet --eval '
  db.vendas.drop();
  let ok = 0, erros = 0, pior = 0;
  while (!db.fim.findOne()) {
    const t = Date.now();
    try { db.vendas.insertOne({ n: ok }); ok++; } catch (e) { erros++; }
    pior = Math.max(pior, Date.now() - t);
    sleep(20);
  }
  print(`erros: ${erros}; perdidas: ${ok - db.vendas.countDocuments()}; a mais lenta levou menos de ${Math.ceil(pior / 1000)} s`);
'
```

```bash rodizio.sh
esperar() { # espera o servidor $1 voltar a ser secundário
  until docker compose exec -T $1 mongosh --quiet --eval 'quit(db.hello().secondary ? 0 : 1)' > /dev/null 2>&1; do sleep 1; done
}
for s in mongo2 mongo3; do
  docker compose restart $s 2> /dev/null; esperar $s; echo "$s pronto"
done
docker compose exec -T mongo1 mongosh --quiet --eval 'rs.stepDown().ok' > /dev/null
esperar mongo1
docker compose restart mongo1 2> /dev/null; esperar mongo1; echo "mongo1 pronto"
```

```bash trecho
bash gravar.sh cliente > resultado.txt &
sleep 2
bash rodizio.sh
docker compose exec mongo2 mongosh "mongodb://mongo1,mongo2,mongo3/loja?replicaSet=rs0" --quiet --eval 'db.fim.insertOne({}).acknowledged'
wait
cat resultado.txt
```

```text saída
mongo2 pronto
mongo3 pronto
mongo1 pronto
erros: 0; perdidas: 0; a mais lenta levou menos de 1 s
```

Os três servidores reiniciaram, e a aplicação não viu **nenhum** erro. O trabalho foi do [`retryWrites`](/conceitos/retryable-writes-e-reads), ligado por padrão: na troca do líder, o driver esperou e repetiu.

## Entre um e outro

Confira **sempre** antes de seguir:

| Conferir | Por quê |
| --- | --- |
| O estado é `SECONDARY`, e não `RECOVERING` | Ele ainda está copiando |
| O [atraso](/conceitos/atraso-de-replicacao) é quase zero | Se o primário cair agora, ele precisa estar em dia |
| A aplicação está sem erros | Pare no primeiro sinal estranho |

## Quanto tempo ele pode ficar fora

Menos que a [janela do oplog](/conceitos/oplog). Se a janela é de seis horas e a manutenção leva oito, o servidor volta perdido. Aumente o oplog **antes**.

```ramos
O que pede rodízio?
Trocar a versão -> Sim
Mudar o mongod.conf -> Sim
Trocar a máquina -> Sim: acrescente a nova, espere copiar, tire a velha
Criar um índice -> Quase nunca. O banco já cria com tudo no ar
```

> [!nao] Reiniciar os três de uma vez
>
> Uma ferramenta de automação que roda "em todos" faz isso em um segundo. Configure-a para **um por vez**, com uma conferência entre eles.

> [!atencao] Desligue com educação
>
> `docker stop`, `systemctl stop` ou `db.shutdownServer()` avisam o banco, que passa o posto e fecha os arquivos. O `kill -9` funciona, mas custa os 10 segundos da eleição e uma recuperação na volta.
