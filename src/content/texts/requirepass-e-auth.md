> [!definicao]
>
> De fábrica, o Redis **não pede senha**. **`requirepass`** define uma, e **`AUTH`** é o comando que a apresenta. É a tranca mais antiga do Redis e continua sendo o mínimo.

> [!analogia] A palavra de passe do balcão
>
> Até ontem, quem chegasse ao balcão podia riscar o quadro. Agora a Ana só atende quem disser a **palavra de passe**. Falou certo **uma vez**, ela atende até você ir embora. Mas preste atenção: é **a mesma palavra para todos**, e quem a sabe pode fazer **qualquer coisa**.

```animacao
palavra-de-passe-redis
```

## Ligando a senha

```text conversa
> CONFIG SET requirepass "giz-branco-e-pizza-quente-4471"
OK
Visita> GET mesa:4
(error) NOAUTH Authentication required.
Visita> AUTH errada
(error) WRONGPASS invalid username-password pair or user is disabled.
Visita> AUTH giz-branco-e-pizza-quente-4471
OK
Visita> GET mesa:4
(nil)
```

| Resposta | Quer dizer |
| --- | --- |
| `NOAUTH` | Você ainda não entrou |
| `WRONGPASS` | Entrou com a senha ou o nome errados |
| `OK` | Esta conexão está liberada até fechar |

Quem já estava conectado quando a senha foi criada **continua dentro**. Religue os programas.

Para valer sempre, a linha vai no `redis.conf`:

```ini
requirepass giz-branco-e-pizza-quente-4471
```

## Uma senha que preste

O Redis responde muito rápido, inclusive a **tentativas de senha**. Uma palavra de dicionário cai em segundos. Como ninguém precisa decorar, peça ao próprio Redis uma bem longa:

```bash
redis-cli ACL GENPASS | wc -c
```

```text saída
65
```

São 64 caracteres sorteados, mais o fim de linha. Guarde em um cofre de senhas.

## Entrar sem mostrar a senha

```bash
redis-cli -a giz-branco-e-pizza-quente-4471 PING
```

```text saída
Warning: Using a password with '-a' or '-u' option on the command line interface may not be safe.
PONG
```

Funciona, com um aviso justo: com `-a`, a senha fica no **histórico** do terminal e aparece na lista de programas em execução. Dois jeitos melhores:

- **No dia a dia**: digite `redis-cli`, entre, e escreva `AUTH`. Ou use `redis-cli --askpass`, que pede a senha sem mostrá-la.
- **Em roteiros**: a variável de ambiente `REDISCLI_AUTH`.

```bash
export REDISCLI_AUTH=$(cat senha.txt)
redis-cli PING
```

```text saída
PONG
```

## No programa

A senha vai na configuração, e a configuração vem do **ambiente**, nunca do código:

```js entrar.js
import { createClient } from 'redis'

const cliente = createClient({
  url: 'redis://127.0.0.1:6390',
  password: process.env.REDIS_SENHA,
  socket: { reconnectStrategy: false }, // no teste, não ficar tentando para sempre
})
cliente.on('error', () => {})
try {
  await cliente.connect()
  console.log('Entrou:', await cliente.ping())
} catch (erro) {
  console.log('Não entrou:', erro.message)
}
if (cliente.isOpen) cliente.destroy()
```

O resultado:

```text saída
Não entrou: WRONGPASS invalid username-password pair or user is disabled.
Entrou: PONG
```

## Trocar a senha sem parar

O usuário padrão aceita **mais de uma senha** ao mesmo tempo, e isso permite trocar com calma:

```text conversa
> ACL SETUSER default >giz-novo-9f27c1
OK
Nova> AUTH giz-novo-9f27c1
OK
> ACL SETUSER default <giz-branco-e-pizza-quente-4471
OK
Antiga> AUTH giz-branco-e-pizza-quente-4471
(error) WRONGPASS invalid username-password pair or user is disabled.
```

`>` acrescenta uma senha; `<` retira. Entre um e outro, atualize os programas. Em seguida, grave com `CONFIG REWRITE`.

## O que a senha não resolve

- **Não esconde a conversa.** A senha viaja às claras pela rede. Para isso existe o [TLS](/conceitos/tls-no-redis).
- **Não separa pessoas.** Todos são o mesmo `default`, com poder total. Para isso existem as [ACLs](/conceitos/acl-no-redis).
- **Não substitui o firewall.** Ela é a segunda porta, e não a única.

> [!atencao] A réplica também precisa entrar
>
> Com senha no principal, a réplica deixa de copiar até você pôr `masterauth` na configuração dela. Ponha a **mesma senha** nos dois sentidos, porque um dia os papéis podem se inverter.
