> [!definicao]
>
> O OpenTelemetry é um conjunto de peças que se encaixam. Você não precisa de todas no primeiro dia, mas precisa saber **qual faz o quê**.

> [!analogia] A agência dos correios
>
> **API:** o formulário que você preenche. **SDK:** a máquina que imprime a etiqueta. **OTLP:** o caminhão. **Collector:** a central de triagem. **Backend:** o arquivo, onde se consulta tudo depois.

```animacao
pecas-do-otel
```

## Peça por peça

| Peça | Papel | Onde vive |
| --- | --- | --- |
| **API** | As funções que o código chama | Dentro da aplicação |
| **SDK** | Cria, amostra, agrupa e envia | Dentro da aplicação |
| **Instrumentações** | Observam bibliotecas conhecidas | Dentro da aplicação |
| **Exporter** | Envia a um destino | No SDK e no Collector |
| **OTLP** | O protocolo de envio | Na rede |
| **Collector** | Recebe, trata e repassa | Processo separado |
| **Convenções semânticas** | Os nomes combinados | No papel, e nas bibliotecas |

## Do mais simples ao completo

**Para estudar**

```fluxo
Aplicação com SDK
Backend
```

**Para produção**

```fluxo
Aplicações com SDK
Collector
Um ou mais backends
```

Com o Collector no meio, senha do backend, novas tentativas e limpeza de dados saem da aplicação.

> [!atencao] Exporter aparece duas vezes
>
> O SDK tem exporter e o Collector também. São programas diferentes com o mesmo nome de papel: **mandar para o próximo**.
