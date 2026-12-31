> [!definicao]
>
> O **journal** é um diário onde cada mudança é anotada **antes** de ir para os arquivos definitivos. O **checkpoint** é o momento em que tudo é passado a limpo, a cada 60 segundos.

> [!analogia] Caderneta do garçom
>
> Ele anota o pedido **na hora**, em garranchos. A cada tanto, passa tudo para o sistema. Se a luz cai no meio, ninguém pergunta às mesas de novo: ele **relê a caderneta** desde a última vez que passou a limpo.

```animacao
caderneta-do-garcom-mongodb
```

## Por que duas etapas

Arrumar os arquivos de dados a cada gravação seria lento: são muitas páginas espalhadas. Escrever uma linha **no fim** de um arquivo é rápido.

**Cada gravação**

```fluxo
Muda na memória -> Anota no journal -> Responde "gravado" -> Até 60 s depois, checkpoint -> O rascunho antigo é descartado
```

## A prova: matar o banco

Um MongoDB só para este teste. Gravo e, no mesmo segundo, **mato** o processo, como em uma queda de energia:

```bash queda.sh
docker run -d --name banco mongo:8 > /dev/null
until docker exec banco mongosh --quiet --eval 1 > /dev/null 2>&1; do sleep 0.5; done
docker exec banco mongosh loja --quiet --eval '
  db.pedidos.insertMany(Array.from({ length: 5000 }, (_, i) => ({ _id: i })), { writeConcern: { w: 1, j: true } }).acknowledged'
docker kill banco > /dev/null
docker start banco > /dev/null
until docker exec banco mongosh --quiet --eval 1 > /dev/null 2>&1; do sleep 0.5; done
docker exec banco mongosh loja --quiet --eval '"depois da queda: " + db.pedidos.countDocuments()'
```

```bash
bash queda.sh
```

```text saída
true
depois da queda: 5000
```

As 5.000 estavam lá. O checkpoint ainda não tinha passado: foi o **journal** que salvou.

## Quando posso confiar?

| O que pedi | A resposta quer dizer |
| --- | --- |
| `w: 1` | Está na memória do primário. O journal vai ao disco em até 100 ms |
| `w: 1, j: true` | Está no journal do primário |
| `w: "majority"` (o padrão) | Está no journal da **maioria** dos servidores |

Com o padrão atual, você já tem a opção mais segura. Veja o [write concern](/conceitos/write-concern).

```ramos
O que me protege de quê?
O processo caiu -> Journal
A máquina queimou -> Réplica
Alguém apagou a coleção -> Backup. Journal e réplica copiam o erro
```

> [!nao] "Vou apagar a pasta journal para liberar espaço"
>
> Não. Se o MongoDB não foi desligado direito, essa pasta tem gravações que **não existem** em nenhum outro lugar. Ela se limpa sozinha.

> [!atencao] Um pico por minuto
>
> Se a latência sobe um pouco **a cada 60 segundos**, é o checkpoint em um disco lento. A saída é um disco com mais operações por segundo. Não mexa no intervalo.
