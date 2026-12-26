> [!definicao]
>
> O OpenTelemetry tem uma **especificação** única e uma implementação para cada linguagem. Aprender em uma ajuda em todas.

> [!analogia] Dirigir em outro país
>
> Volante, freio e acelerador são os mesmos. O que muda é o lado da rua e o jeito de dar a partida.

## Como se liga em cada uma

| Linguagem | Sem mexer no código | Por quê |
| --- | --- | --- |
| **JavaScript** | `--import` na partida | Troca funções quando o módulo carrega |
| **Java** | `-javaagent:opentelemetry-javaagent.jar` | Altera o bytecode ao carregar a classe |
| **Python** | `opentelemetry-instrument python app.py` | Envolve funções em tempo de execução |
| **.NET** | Variáveis do profiler | Entra pelo profiler do CLR |
| **PHP** | Uma extensão | Observa as chamadas de função |
| **Go** | eBPF, fora do processo | O binário já vem compilado e fechado |

Em Go, o mais comum continua sendo **manual**: envolver o servidor HTTP e o banco com as bibliotecas do projeto.

## Exemplos de partida

```bash Java
java -javaagent:opentelemetry-javaagent.jar \
  -Dotel.service.name=estoque -jar estoque.jar
```

```bash Python
pip install opentelemetry-distro opentelemetry-exporter-otlp
opentelemetry-bootstrap -a install
OTEL_SERVICE_NAME=notas opentelemetry-instrument python app.py
```

Repare que `OTEL_SERVICE_NAME` é a mesma variável em todas.

## E os frameworks?

```ramos
Já têm instrumentação pronta
Node -> Express, NestJS, Fastify, Koa
Java -> Spring, Quarkus, Micronaut
Python -> Django, Flask, FastAPI
.NET -> ASP.NET Core
```

Para o NestJS, há um passo a passo em [Tracing no NestJS](/conceitos/tracing-no-nestjs).

> [!atencao] NestJS 12 usa módulos ES por dentro
>
> O pacote `@nestjs/platform-express` passou a importar o Express com `import`. Mesmo em um projeto com `require`, acrescente o hook de carregamento. Sem ele, os spans HTTP ficam sem a rota.
