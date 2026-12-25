> [!definicao]
>
> O **TLS** impede que leiam o que passa na rede. A **contenção** impede que um erro em um sistema derrube os outros.

> [!analogia] O carro-forte e as portas corta-fogo
>
> O TLS é o carro-forte: ninguém vê o que vai dentro. Os limites são as portas corta-fogo: se uma sala pega fogo, o prédio não vai junto.

## Ligar o TLS

```ini rabbitmq.conf
listeners.tcp = none
listeners.ssl.default = 5671

ssl_options.cacertfile = /etc/rabbitmq/tls/ca.crt
ssl_options.certfile   = /etc/rabbitmq/tls/servidor.crt
ssl_options.keyfile    = /etc/rabbitmq/tls/servidor.key
ssl_options.verify     = verify_peer
ssl_options.fail_if_no_peer_cert = false
```

```ts
import { readFile } from "node:fs/promises";

const conexao = await amqp.connect("amqps://app:senha@rabbit.interno:5671", {
  ca: [await readFile("ca.crt")],
});
```

O TLS custa um pouco de CPU, principalmente ao **abrir** conexões. É mais um motivo para manter a mesma.

> [!nao] rejectUnauthorized: false
>
> Resolve o erro de certificado desligando a proteção. O tráfego vai criptografado, mas pode ser para o servidor errado.

## Limitar o estrago

| Risco | Freio |
| --- | --- |
| Mensagem de 200 MB | `max_message_size = 1048576` |
| Fila que cresce sem fim | [`max-length`](/conceitos/proteger-o-broker) por política |
| Aplicação que abre conexões sem parar | Limite por vhost ou usuário |
| Um producer descontrolado | Rate limit no próprio producer |
| Assuntos críticos e triviais juntos | Vhosts ou brokers separados |

> [!atencao] Portas que não vão para a internet
>
> 5672 e 5671 (AMQP), 15672 (painel), 4369 e 25672 (cluster).
