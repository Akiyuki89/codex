> [!definicao]
>
> O **Atlas Stream Processing** roda uma **agregação contínua** sobre dados que não param de chegar, como os de um Kafka ou de um [change stream](/conceitos/change-streams).

> [!analogia] Esteira de separação
>
> Na agregação comum, as caixas estão **paradas**, e você as conta. Aqui, passam em uma **esteira**. Alguém anota: "neste minuto, vinte vermelhas". E no minuto seguinte começa outra contagem.

```animacao
esteira-de-caixas-mongodb
```

## As três partes

**Um processador**

```fluxo
$source: de onde vem -> Filtrar, transformar, agrupar por janela -> $merge ou $emit: para onde vai
```

## Um exemplo

A temperatura média de cada sensor, minuto a minuto:

```js exemplo
const origem = { $source: { connectionName: "kafka-fabrica", topic: "sensores" } };
const limpar = { $match: { temperatura: { $type: "number" } } };
const janela = { $tumblingWindow: {
  interval: { size: 1, unit: "minute" },
  pipeline: [{ $group: { _id: "$sensor", media: { $avg: "$temperatura" }, leituras: { $sum: 1 } } }],
} };
const destino = { $merge: { into: { connectionName: "principal", db: "fabrica", coll: "por_minuto" } } };

sp.createStreamProcessor("media", [origem, limpar, janela, destino]);
sp.media.start();
sp.media.stats();
```

Para experimentar sem criar nada, `sp.process([...])` mostra o resultado na tela, até você parar. O `sp` só existe quando o mongosh está ligado a um *workspace* de streams.

## As janelas

| Janela | Exemplo |
| --- | --- |
| `$tumblingWindow` | De minuto em minuto, sem repetir |
| `$hoppingWindow` | A última hora, recalculada a cada 5 minutos |
| `$sessionWindow` | Enquanto a pessoa estiver ativa |

## Eventos atrasados

O sensor ficou sem sinal e mandou **agora** o dado de dez minutos atrás. A janela já fechou. Você escolhe quanto tempo esperar. O que passar disso, ou vier estragado, vai para a **dead letter queue**: uma coleção para olhar depois.

```ramos
Preciso disso?
Reagir a mudanças no meu banco, em pouco volume -> Change stream no seu código
Já tenho Kafka e quero somar por minuto -> Sim
Relatório de ontem -> Agregação comum, à noite
Milhares de eventos por segundo, com regras complexas -> Compare com o Flink
```

> [!nao] Esquecer ligado
>
> O processador cobra **por hora**, mesmo sem chegar evento nenhum. Depois dos testes, `sp.media.stop()` e `sp.media.drop()`.

> [!atencao] Comece pelo change stream
>
> Muita gente quer "tempo real" para dez eventos por minuto. Quarenta linhas de código com um change stream resolvem, sem Kafka e sem mais um serviço na fatura.
