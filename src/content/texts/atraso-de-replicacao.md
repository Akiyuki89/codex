> [!definicao]
>
> **Atraso de replicação** (*replication lag*) é o tempo entre uma mudança acontecer no primário e chegar a um secundário.

> [!analogia] Legenda ao vivo
>
> Na TV ao vivo, a legenda aparece um pouquinho depois da fala. Um segundo ninguém nota. Se o digitador é lento e o apresentador **dispara a falar**, a legenda fica um minuto atrás, e cada vez mais.

```animacao
legenda-ao-vivo-mongodb
```

## Medir

Vou congelar o `mongo3` por alguns segundos, com gravações acontecendo:

```bash medir.sh
docker compose exec -T mongo1 mongosh --quiet --eval '
  const m = rs.status().members;
  const p = m.find((x) => x.stateStr === "PRIMARY").optimeDate;
  m.filter((x) => x.stateStr !== "PRIMARY").forEach((x) => print(x.name, Math.round((p - x.optimeDate) / 1000), "s"))
'
```

```bash
docker compose exec -T mongo1 mongosh loja --quiet --eval 'db.x.insertOne({ i: 0 }); void 0'
sleep 3
echo "normal:"; bash medir.sh
docker compose pause mongo3 2> /dev/null
docker compose exec -T mongo1 mongosh loja --quiet --eval 'for (let i = 0; i < 10; i++) { db.x.insertOne({ i }, { writeConcern: { w: 1 } }); sleep(500) }; void 0'
echo "com o mongo3 congelado:"; bash medir.sh
docker compose unpause mongo3 2> /dev/null
sleep 5
echo "cinco segundos depois:"; bash medir.sh
```

```text saída
normal:
mongo2:27017 0 s
mongo3:27017 0 s
com o mongo3 congelado:
mongo2:27017 0 s
mongo3:27017 9 s
cinco segundos depois:
mongo2:27017 0 s
mongo3:27017 0 s
```

Congelado, o `mongo3` foi ficando para trás. Solto, alcançou os outros sozinho, lendo o [oplog](/conceitos/oplog). No dia a dia, o comando pronto é:

```js exemplo
rs.printSecondaryReplicationInfo()
```

## Por que atrasa

| Causa | Como perceber | Saída |
| --- | --- | --- |
| Disco mais lento que o do primário | Só aquele atrasa, sempre | Máquinas iguais |
| `updateMany` gigante | Atraso no mesmo horário | Lotes com pausa |
| Relatórios pesados no secundário | Atrasa quando o relatório roda | Um membro oculto |
| Rede entre cidades | O distante atrasa | Esperado. Aceite ou aproxime |
| Um índice sendo criado | Todos ao mesmo tempo | Fora do horário de pico |

## O que ele estraga

- Quem [lê dos secundários](/conceitos/ler-dos-secundarios) vê dados velhos.
- Gravações com `w: "majority"` ficam **lentas**: esperam por ele.
- Se passar da janela do oplog, o servidor precisa ser copiado do zero.
- Se o primário cair, a eleição demora, e o que só estava nele é [desfeito](/conceitos/particao-de-rede-no-mongodb).

## O freio automático

Quando a maioria começa a atrasar, o primário **segura as gravações** de propósito, para os outros alcançarem. É o *flow control*. Se as gravações ficaram lentas sem motivo aparente, olhe o atraso dos secundários antes de culpar o primário.

> [!nao] "0 s", e a cópia parada
>
> O número compara a **última mudança** de cada um. Se nada é gravado, ninguém parece atrasado, mesmo com o secundário morto. Olhe também o estado (`stateStr`) e a saúde (`health`).

> [!atencao] Que alerta criar
>
> Aviso em 10 segundos por mais de 5 minutos. Urgente quando o atraso passar de metade da **janela do oplog**: daí para a frente, o relógio está correndo.
