## instrumentacao-com-opentelemetry
- Faz a aplicação emitir traces, métricas e logs em um formato comum, o OTLP.
- Carregue o SDK antes da aplicação. O que já foi importado fica sem registro, e nenhum erro aparece.
- Não crie spans dentro de laços grandes.

## opentelemetry-collector
- Fica entre as aplicações e o destino: recebe, processa e envia os sinais.
- Declarar um exporter não basta: ele precisa estar em um pipeline.
- É mais um serviço para monitorar. Se parar, os sinais podem se perder.

## rastreamento-distribuido
- O trace é a requisição inteira. Cada operação dentro dela é um span.
- Se um serviço ou uma fila não repassa o contexto, o trace se divide ali.
- Em volume alto, só uma amostra é guardada.
