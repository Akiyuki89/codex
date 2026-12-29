> [!definicao]
>
> O **Docker Compose** liga vários programas de uma vez a partir de um arquivo de texto. Cada um roda em um **contêiner**, uma caixa isolada que já traz tudo de que o programa precisa. Para o Prometheus, basta a imagem oficial e um arquivo de configuração.

> [!analogia] A barraca que já vem montada
>
> Você poderia comprar lona, estacas e corda e aprender a dar os nós. Ou pegar a barraca que **abre sozinha**: joga no chão, ela arma. Para ir embora, dobra e pronto, o terreno fica como estava. O Compose é a barraca de abrir.

```animacao
barraca-que-abre-sozinha
```

## A pasta

```arvore
pizzaria
  api
    Dockerfile
    api.py
  prometheus
    prometheus.yml
  compose.yaml
```

A API aqui é bem pequena. Conta visitas e mostra a página de métricas:

```py api/api.py
from http.server import BaseHTTPRequestHandler, HTTPServer
from prometheus_client import Counter, start_http_server

visitas = Counter("pizzaria_visitas_total", "Visitas ao cardápio.")

class Cardapio(BaseHTTPRequestHandler):
    def do_GET(self):
        visitas.inc()
        self.send_response(200)
        self.end_headers()
        self.wfile.write("calabresa, margherita\n".encode())

start_http_server(9100)                      # métricas, em outra porta
HTTPServer(("", 8000), Cardapio).serve_forever()
```

```dockerfile api/Dockerfile
FROM python:3-alpine
RUN pip install --no-cache-dir prometheus_client
COPY api.py /api.py
CMD ["python", "-u", "/api.py"]
```

As métricas ficam em uma **porta separada**. Assim dá para abrir a 8000 ao público e deixar a 9100 só para dentro.

## O arquivo do Compose

```yaml compose.yaml
services:
  api:
    build: ./api
    ports:
      - "8000:8000"

  prometheus:
    image: prom/prometheus:v3.15.0
    ports:
      - "127.0.0.1:9090:9090"
    volumes:
      - ./prometheus:/etc/prometheus:ro
      - dados:/prometheus
    restart: unless-stopped

volumes:
  dados:
```

- **`v3.15.0`** fixa a versão. Com `latest`, uma atualização entra sem você pedir.
- **`127.0.0.1:9090`** deixa a tela visível só para a própria máquina. O Prometheus não tem senha de fábrica, e sem isso qualquer um na rede leria tudo.
- **`:ro`** quer dizer só leitura. O contêiner não altera os seus arquivos. Montamos a **pasta**, e não o arquivo solto, porque muitos editores trocam o arquivo ao salvar, e o contêiner ficaria preso ao antigo.
- **`dados`** é um **volume**, um espaço que continua existindo quando o contêiner é apagado.

## A armadilha do localhost

A primeira tentativa de quase todo mundo é esta:

```yaml prometheus/prometheus.yml
global:
  scrape_interval: 5s

scrape_configs:
  - job_name: pizzaria
    static_configs:
      - targets: ["localhost:9100"]
```

```bash
docker compose up -d
docker compose ps --format 'table {{.Service}}\t{{.State}}'
```

```text saída
SERVICE      STATE
api          running
prometheus   running
```

Tudo ligado. Mas, em `localhost:9090/targets`, o alvo está vermelho:

```text saída
down
Get "http://localhost:9100/metrics": dial tcp [::1]:9100: connect: connection refused
```

Dentro de um contêiner, **`localhost` é o próprio contêiner**. O Prometheus procurou a API dentro de si mesmo.

O Compose coloca todos na mesma rede e dá a cada um um endereço igual ao **nome do serviço**. O certo é:

```yaml
      - targets: ["api:9100"]
```

```bash
docker compose restart prometheus
```

```text saída
up
http://api:9100/metrics
```

E as visitas que fizemos já aparecem na consulta `pizzaria_visitas_total`:

```text resposta
{"__name__":"pizzaria_visitas_total","instance":"api:9100","job":"pizzaria"}  7
```

## O volume, na prova

Apagamos os contêineres e criamos de novo:

```bash
docker compose down
docker compose up -d
```

O histórico de antes ainda está lá? Perguntamos pela primeira amostra guardada dos últimos dez minutos:

```text saída
maior valor visto: 7
valor de agora:    0
```

O contador da API voltou a zero, porque ela reiniciou. O Prometheus lembra do que já tinha visto. Quem guardou foi o volume.

Cuidado com `docker compose down -v`: esse `-v` apaga os volumes, e com eles todo o histórico.

## Vigiar algo fora do Docker

Se a API roda direto na sua máquina, e só o Prometheus está no contêiner, use o endereço especial `host.docker.internal`. No Linux, ele precisa ser declarado:

```yaml
  prometheus:
    extra_hosts:
      - "host.docker.internal:host-gateway"
```

> [!nao] Mudar o arquivo e nada acontecer
>
> O Prometheus lê a configuração **ao ligar**. Depois de editar, reinicie o serviço ou peça para recarregar.

> [!atencao] “permission denied” na pasta de dados
>
> A imagem roda com um usuário sem poderes, de número 65534. Se você trocar o volume por uma pasta sua, ela precisa pertencer a esse usuário. Com volume nomeado, isso já vem certo.
