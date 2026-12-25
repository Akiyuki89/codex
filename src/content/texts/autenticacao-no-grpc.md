> [!definicao]
>
> Há **duas** perguntas em uma chamada interna: **qual serviço** está chamando e **em nome de quem**. Elas têm respostas diferentes.

> [!analogia] O entregador na portaria
>
> O **crachá** prova que ele trabalha na transportadora (mTLS). A **nota** diz para qual morador é o pacote (token). Um sem o outro não basta.

## TLS e mTLS

| | O que prova |
| --- | --- |
| Sem TLS | Nada. Qualquer um na rede lê |
| **TLS** | O servidor é quem diz ser |
| **mTLS** | O servidor **e o cliente** são quem dizem ser |

```ts servidor.ts
const credenciais = grpc.ServerCredentials.createSsl(
  fs.readFileSync("ca.crt"),
  [{ private_key: fs.readFileSync("servidor.key"), cert_chain: fs.readFileSync("servidor.crt") }],
  true, // exige o certificado do cliente: mTLS
);
```

```ts cliente.ts
const credenciais = grpc.credentials.createSsl(
  fs.readFileSync("ca.crt"),
  fs.readFileSync("cliente.key"),
  fs.readFileSync("cliente.crt"),
);
```

No teste, sem o certificado, a conexão nem abre: `UNAVAILABLE`.

> [!sim] Certificado vence
>
> Trocar à mão em 30 serviços dá errado. O cert-manager ou um [service mesh](/conceitos/service-mesh) faz isso sozinho.

## O token do usuário

```ts
const metadata = new grpc.Metadata();
metadata.set("authorization", `Bearer ${token}`);
cliente.BuscarPedido({ id }, metadata, { deadline }, responder);
```

```ts autenticar.ts
export const autenticar: grpc.ServerInterceptor = (metodo, chamada) =>
  new grpc.ServerInterceptingCall(chamada, {
    start(seguir) {
      seguir({
        onReceiveMetadata(metadata, continuar) {
          const token = String(metadata.get("authorization")[0] ?? "").replace("Bearer ", "");
          verificarToken(token)
            .then(() => continuar(metadata))
            .catch(() => chamada.sendStatus({ code: grpc.status.UNAUTHENTICATED, details: "token inválido" }));
        },
      });
    },
  });
```

> [!nao] Confiar em x-user-id
>
> Se o serviço aceita `x-user-id: 1` sem conferir, quem alcançar a rede interna vira qualquer pessoa. Repasse o **token** e confira a assinatura.
