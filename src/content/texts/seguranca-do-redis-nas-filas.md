> [!definicao]
>
> O Redis confia em quem se conecta. Proteger a fila é controlar **quem chega até ele** e **o que está escrito lá dentro**.

> [!analogia] O balcão de comandas na calçada
>
> Se o balcão ficar na rua, qualquer um lê os pedidos e pendura uma comanda falsa. O cozinheiro vai cozinhar, porque a comanda parece igual às outras.

## O básico

1. **Rede privada.** A porta 6379 não aparece na internet.
2. **Usuário próprio.** Cada aplicação tem o seu, com senha.
3. **TLS** quando o tráfego sai da rede privada.

```ts
import { Queue } from "bullmq";

const fila = new Queue("emails", {
  connection: {
    host: process.env.REDIS_HOST,
    port: 6380,
    username: "loja",
    password: process.env.REDIS_PASSWORD,
    tls: {},
  },
});
```

## O conteúdo do job

Os dados ficam **em texto puro**, e aparecem no painel e nos backups.

| Em vez de | Mande |
| --- | --- |
| O token de acesso | O id da integração; o worker busca o token no cofre |
| O CPF e o endereço | O id do cliente |
| A senha provisória | Um link de uso único, criado pelo worker |

> [!sim] Valide na entrada do worker
>
> Trate `job.data` como o corpo de uma requisição: confira o formato antes de usar.
