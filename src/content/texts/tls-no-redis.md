> [!definicao]
>
> **TLS** é a mesma proteção do cadeado do navegador. Ele **embaralha a conversa**, para ninguém no caminho ler, e prova com um **certificado** que o servidor é quem diz ser. O Redis tem TLS próprio desde a versão 6.

> [!analogia] O bilhete no envelope lacrado
>
> Da mesa ao balcão, o bilhete passa de mão em mão, e **qualquer um pode ler**. Com o TLS, ele vai em um **envelope lacrado**. Antes de entregar, o garçom ainda confere o **crachá da Ana**, emitido pelo Beto, para saber que não é uma impostora com avental. E o balcão pode pedir o crachá **do garçom** também.

```animacao
envelope-lacrado-redis
```

## Os três arquivos

| Arquivo | O que é | Quem pode ver |
| --- | --- | --- |
| `ca.crt` | O carimbo da autoridade: "confio em quem ela assinar" | Todos |
| `redis.crt` | O crachá do servidor | Todos |
| `redis.key` | O segredo que prova que o crachá é dele | **Só o servidor** |

Em empresas, a equipe de infraestrutura entrega esses arquivos. Para estudar, criamos uma autoridade **nossa**:

```bash
openssl req -x509 -newkey rsa:2048 -nodes -days 365 -subj "/CN=Autoridade do Beto" \
  -keyout ca.key -out ca.crt
openssl req -newkey rsa:2048 -nodes -subj "/CN=balcao" -keyout redis.key -out redis.csr
printf 'subjectAltName=DNS:localhost,IP:127.0.0.1' > nomes.txt
openssl x509 -req -in redis.csr -CA ca.crt -CAkey ca.key -CAcreateserial -days 365 \
  -extfile nomes.txt -out redis.crt
openssl verify -CAfile ca.crt redis.crt
```

```text saída
redis.crt: OK
```

O `subjectAltName` lista os **nomes** pelos quais o servidor será chamado. Se o programa se conecta por `redis.interno`, esse nome precisa estar ali.

## O servidor com TLS

```ini seguro.conf
port 0
tls-port 6380
tls-cert-file ./redis.crt
tls-key-file ./redis.key
tls-ca-cert-file ./ca.crt
tls-auth-clients no
save ""
daemonize yes
```

- `port 0` **fecha** a porta comum. Sem isso, ela continuaria aberta ao lado.
- `tls-auth-clients no`: por enquanto, só o servidor mostra crachá. De fábrica é `yes`.

```bash
redis-server ./seguro.conf
redis-cli -p 6380 PING
redis-cli -p 6380 --tls --cacert ca.crt PING
```

```text saída
Error: Connection reset by peer
PONG
```

Sem TLS, a conversa é cortada. Com TLS e a autoridade certa, responde.

## No programa

```js cifrado.js
import { createClient } from 'redis'
import { readFileSync } from 'node:fs'

async function tentar(nome, url, socket) {
  const c = createClient({ url, socket: { ...socket, reconnectStrategy: false } }).on('error', () => {})
  try {
    await c.connect()
    console.log(nome.padEnd(22), await c.ping())
  } catch (erro) {
    console.log(nome.padEnd(22), erro.message)
  }
  if (c.isOpen) c.destroy()
}

const ca = readFileSync('ca.crt')
await tentar('com a autoridade', 'rediss://localhost:6380', { ca })
await tentar('sem a autoridade', 'rediss://localhost:6380')
await tentar('sem TLS (um s só)', 'redis://localhost:6380')
```

O resultado:

```text saída
com a autoridade       PONG
sem a autoridade       self-signed certificate in certificate chain
sem TLS (um s só)      Socket closed unexpectedly
```

Note o endereço: **`rediss://`**, com dois "s". Uma letra, e a conversa muda.

> [!nao] A linha que não se copia
>
> Na internet, o conselho para o segundo erro é `rejectUnauthorized: false`. Isso mantém o embaralhado e **joga fora a conferência do crachá**: qualquer impostor serve. O conserto certo é entregar o `ca.crt` ao programa.

## Crachá dos dois lados

Com `tls-auth-clients yes`, só entra quem tiver um certificado assinado pela sua autoridade. Isso se chama **mTLS**, "TLS mútuo":

```bash
redis-cli -p 6380 --tls --cacert ca.crt CONFIG SET tls-auth-clients yes
redis-cli -p 6380 --tls --cacert ca.crt PING
redis-cli -p 6380 --tls --cacert ca.crt --cert redis.crt --key redis.key PING
```

```text saída
OK
Error: Server closed the connection
PONG
```

O segundo `PING` chegou sem crachá e foi recusado. Aqui reaproveitamos o do servidor para testar; na vida real, cada serviço tem o seu.

## Réplicas e cluster

| Opção | Cifra |
| --- | --- |
| `tls-replication yes` | A cópia entre principal e réplica |
| `tls-cluster yes` | A conversa entre os nós do cluster |

A conversa entre nós do cluster **não tem senha** por si só. Sem `tls-cluster`, quem alcança aquela porta pode se passar por um nó. Feche-a no firewall, de qualquer jeito.

## Quanto custa

O começo de cada conexão fica mais demorado, e embaralhar usa processador. Com conexões mantidas abertas (um pool), a diferença costuma ser aceitável. Meça no seu caso com `redis-benchmark --tls`.

## Quando usar

- Redis fora da sua rede, em uma nuvem gerenciada: **sempre**.
- Dados pessoais, mesmo na rede interna: sim.
- Mesma máquina, por `127.0.0.1`: não há caminho para espionar.

> [!atencao] Certificado vence
>
> No dia em que ele vence, tudo para ao mesmo tempo, e o erro fala de "certificado", e não de Redis. Anote a data, crie um alerta para trinta dias antes e pratique a troca: `CONFIG SET tls-cert-file` com o novo arquivo vale para conexões novas, sem religar.
