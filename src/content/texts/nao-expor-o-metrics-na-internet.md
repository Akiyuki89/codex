> [!definicao]
>
> O `/metrics` é uma página **sem senha**, feita para o Prometheus. **Expor na internet** é deixar que qualquer pessoa a abra. Acontece quase sempre sem querer, porque ela mora na **mesma porta** da API pública.

> [!analogia] O quadro de avisos da cozinha
>
> Na cozinha do restaurante há um quadro: quem está de folga, o que está em falta, a senha do alarme “provisória”. Para a equipe, é ótimo. O erro é pendurar esse quadro **na vitrine**.

```animacao
quadro-na-vitrine
```

## O que se lê ali

Um pedaço da página da nossa pizzaria:

```text saída
http_requests_total{metodo="GET",rota="/cardapio",status="200"} 1.0
http_requests_total{metodo="POST",rota="/pedidos",status="201"} 1.0
pizzaria_forno_vagas 12.0
python_info{implementation="CPython",major="3",minor="12",patchlevel="3",version="3.12.3"} 1.0
process_start_time_seconds 1.79859636309e+09
```

Sem invadir nada, um estranho já sabe:

- a **versão** do programa e da linguagem, para procurar falhas conhecidas;
- **todas as rotas**, inclusive a de administração que ninguém divulgou;
- quantos pedidos você vende, minuto a minuto. O concorrente agradece;
- se uma tentativa dele fez algum efeito, olhando o contador de erros.

## Caminho 1: outra porta

O melhor. A API atende o público em uma porta. As métricas ficam em **outra**, que só a rede interna alcança:

```py
from prometheus_client import start_http_server

start_http_server(9100, addr="127.0.0.1")
```

```bash
ss -ltn
```

```text saída
0.0.0.0:8001
127.0.0.1:9100
```

`0.0.0.0` atende **qualquer** endereço da máquina. `127.0.0.1` só atende quem está **dentro** dela. Se o Prometheus roda em outra máquina, use o endereço da rede interna no lugar.

No Docker, o cuidado é com o `ports:`. Uma porta que não está ali **não sai** da rede do Compose:

```yaml
services:
  api:
    ports:
      - "8000:8000"
    expose:
      - "9100"
```

## Caminho 2: fechar no proxy

Quando a página tem de ficar na mesma porta, o proxy da frente barra:

```nginx nginx.conf
server {
    listen 80;

    location /metrics {
        return 404;
    }

    location / {
        proxy_pass http://127.0.0.1:8000;
    }
}
```

O Prometheus não passa pelo proxy. Ele vai direto à API, por dentro.

Visto de fora e de dentro:

```text saída
de fora, /cardapio   200
de fora, /metrics    404
por dentro, /metrics 200
```

Por que 404 e não 403? “Proibido” confirma que **existe** algo ali.

## Caminho 3: senha

Alguns frameworks permitem exigir autenticação só nessa rota. O Prometheus manda a senha com `basic_auth`, ou um token com `authorization`. É o que resta quando a coleta precisa passar pela internet, sempre com HTTPS.

## Os parentes esquecidos

O `/metrics` raramente está sozinho. Confira, **nos seus endereços**:

| Endereço | O que é |
| --- | --- |
| `/actuator` | painel do Spring; `/actuator/env` mostra a configuração |
| `/debug/pprof` | diagnóstico de programas em Go |
| `/server-status`, `/nginx_status` | estado do Apache e do Nginx |
| portas 9090, 9093, 9100, 3000 | Prometheus, Alertmanager, Node Exporter e Grafana |

## Conferir para sempre

Hoje está fechado. Daqui a seis meses, alguém troca o proxy. O [Blackbox Exporter](/conceitos/blackbox-exporter) pode visitar a **sua** página pública a cada minuto e considerar sucesso quando ela **não** abre:

```yaml
modules:
  deve_estar_fechado:
    prober: http
    http:
      valid_status_codes: [401, 403, 404]
```

```yaml
- alert: MetricasExpostas
  expr: probe_success{job="deve-estar-fechado"} == 0
  annotations:
    summary: "{{ $labels.instance }} abriu para a internet"
```

É um teste ao contrário: o alerta toca quando a porta **abre**. Ele também toca se o site cair. Tudo bem, você quer saber dos dois.

## Se já esteve aberto

1. Feche.
2. Veja no log do proxy quem acessou, e desde quando.
3. Releia a página com olhos de estranho. Havia **senha, token ou e-mail** em algum label? Troque o que vazou.

> [!nao] “Ninguém vai achar”
>
> Robôs varrem a internet inteira todos os dias, procurando exatamente esses caminhos. Um endereço difícil de adivinhar não é proteção.

> [!atencao] Revise os labels
>
> A melhor defesa é não ter o que esconder. Se a página não traz nomes de clientes nem segredos, um descuido vira um susto pequeno.
