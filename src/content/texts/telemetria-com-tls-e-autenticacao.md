> [!definicao]
>
> Proteger o envio são duas coisas diferentes: **cifrar** o caminho, com TLS, e **autenticar** quem envia, com token ou certificado.

> [!analogia] O carro-forte e o crachá
>
> O **carro-forte** impede que alguém leia o conteúdo no caminho. O **crachá** prova que quem está entregando pode entrar. Um não substitui o outro.

```animacao
carro-forte-e-cracha
```

## No Collector: exigir TLS e token

```yaml
extensions:
  bearertokenauth:
    token: ${env:TOKEN_COLETA}

receivers:
  otlp:
    protocols:
      http:
        endpoint: 0.0.0.0:4318
        auth:
          authenticator: bearertokenauth
        tls:
          cert_file: /certs/servidor.crt
          key_file: /certs/servidor.key

service:
  extensions: [bearertokenauth]
  pipelines:
    traces:
      receivers: [otlp]
      exporters: [debug]

exporters:
  debug:
```

Testado: sem token, `401`. Com token, `200`. Por HTTP comum, `400`.

## Na aplicação

```bash
export OTEL_EXPORTER_OTLP_ENDPOINT=https://coletor.exemplo.com:4318
export OTEL_EXPORTER_OTLP_HEADERS="authorization=Bearer ${TOKEN_COLETA}"
# Só se a CA for interna:
export OTEL_EXPORTER_OTLP_CERTIFICATE=/etc/ssl/ca-interna.crt
```

## gRPC ou HTTPS?

Os dois podem usar TLS. A diferença é de ambiente:

| | OTLP sobre gRPC | OTLP sobre HTTPS |
| --- | --- | --- |
| Porta comum | 4317 | 4318 ou 443 |
| Passa por proxies antigos | Nem sempre | Sim |
| Do navegador | Não | Sim |
| Desempenho | Um pouco melhor | Bom |

## Autenticação no backend

```yaml
exporters:
  otlp_http/fornecedor:
    endpoint: https://otlp.fornecedor.com
    headers:
      authorization: "Bearer ${env:TOKEN_FORNECEDOR}"
```

O Jaeger e o Prometheus abertos não têm tela de login. Coloque um **proxy com autenticação** na frente ou deixe-os só na rede interna.

> [!nao] insecure_skip_verify
>
> Essa opção aceita **qualquer** certificado, inclusive o de um impostor. Se a CA é interna, informe `ca_file`.
