> [!definicao]
>
> **Dados em tempo real** são processados **enquanto chegam**, em segundos, em vez de uma vez por noite.

> [!analogia] Rio e reservatório
>
> De noite, você mede a água do **reservatório**. Para saber da enchente **agora**, precisa de uma régua no **rio**. Os dois servem, para perguntas diferentes.

## Você precisa mesmo?

```ramos
O que muda se o dado chegar em uma hora?
Nada -> Lote. É mais simples e barato
A decisão perde o valor: fraude, alarme -> Tempo real
"Seria legal ver ao vivo" -> Atualize a cada 5 minutos
```

## O desenho

```fluxo
Sensores ou aplicações enviam eventos
Event Hubs recebe e guarda por alguns dias
Um processador conta em janelas de tempo
Caminho quente: alerta e painel em segundos
Caminho frio: tudo no data lake, para depois
```

```animacao
regua-no-rio
```

| Peça | Escolha |
| --- | --- |
| Entrada | **[Event Hubs](/conceitos/azure-event-hubs)**; **IoT Hub** quando são dispositivos com identidade e comandos de volta |
| Processar | **Fabric Real-Time Intelligence**, **Stream Analytics**, Spark no Databricks ou uma Function |
| Consultar | Eventhouse com [KQL](/conceitos/kql), ou [Cosmos DB](/conceitos/azure-cosmos-db) por chave |
| Guardar | [Data Lake](/conceitos/azure-data-lake-storage) |

## Janelas

*"Quantas vendas?"* não tem resposta em um rio que não para. *"Quantas **por minuto**?"* tem.

| Janela | Exemplo |
| --- | --- |
| **Fixa** (*tumbling*) | A cada minuto, sem sobreposição |
| **Deslizante** (*hopping*) | Os últimos 5 minutos, a cada 1 minuto |
| **De sessão** | Enquanto a pessoa não para por 10 minutos |

```sql consulta.asaql
SELECT
    lojaId,
    COUNT(*) AS vendas,
    SUM(total) AS valor,
    System.Timestamp() AS fim
INTO painel
FROM entrada TIMESTAMP BY criadoEm
GROUP BY lojaId, TumblingWindow(minute, 1)
```

`TIMESTAMP BY` usa a hora em que a venda **aconteceu**, e não a hora em que chegou.

> [!atencao] O evento atrasado
>
> O caixa ficou sem internet por dez minutos e mandou tudo de uma vez. Defina **quanto esperar** por atrasados e o que fazer com quem passa do limite.

> [!nao] A mesma chave para tudo
>
> Se todos os eventos vão com a chave `brasil`, caem em **uma** partição, e as outras 31 dormem. Use uma chave que se espalhe, como o ID da loja.
