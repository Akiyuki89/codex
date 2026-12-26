> [!definicao]
>
> **OpenTelemetry** (OTel) é um conjunto de APIs, bibliotecas, ferramentas e um protocolo para **gerar e enviar** telemetria. Telemetria é o que o sistema conta sobre si mesmo: traces, métricas e logs.

> [!analogia] O rastreio da encomenda
>
> Você compra algo e recebe um código. Em cada parada, alguém escaneia o pacote: saiu do depósito, chegou à cidade, saiu para entrega.
>
> O OpenTelemetry define **como é a etiqueta e como se escaneia**. Quem mostra a página de rastreio é outra empresa.

```animacao
rastreio-da-encomenda
```

## O caminho completo

```fluxo
Instrumentar o código
Produzir sinais
Propagar o contexto entre serviços
Coletar
Processar
Exportar
Consultar
```

O OpenTelemetry cuida de tudo até **exportar**. A consulta é com o backend.

## O que ele é e o que não é

| Ele é | Ele não é |
| --- | --- |
| Um padrão para criar telemetria | Um banco de dados |
| Bibliotecas para muitas linguagens | Uma tela de gráficos |
| Um protocolo de envio, o OTLP | Um sistema de alertas |
| Um coletor no meio do caminho | Um substituto do Prometheus ou do Jaeger |

## Três palavras que se confundem

- **Telemetria:** os dados emitidos.
- **Monitoramento:** acompanhar perguntas que você já conhece. *A CPU passou de 80%?*
- **Observabilidade:** conseguir responder a perguntas novas. *Por que só os pedidos com Pix de uma loja estão lentos?*

> [!atencao] Instalar não basta
>
> Ter OpenTelemetry não deixa o sistema observável sozinho. Se o span não diz qual pedido falhou nem por quê, você só tem dados bonitos e a mesma dúvida.
