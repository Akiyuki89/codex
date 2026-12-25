> [!definicao]
>
> Depois de saber **quem** é, a autorização decide **se pode** chamar este método com estes dados.

> [!analogia] O cartão do hotel
>
> Ele abre a academia, porque você é **hóspede** (papel). Mas só abre o quarto **312**, porque é o **seu** (dono). São duas conferências.

## Por método

O caminho chega ao interceptor pronto para usar:

```ts
const PERMISSOES: Record<string, readonly string[]> = {
  "/loja.v1.PedidoService/BuscarPedido": ["cliente", "atendente"],
  "/loja.v1.PedidoService/CancelarPedido": ["atendente"],
};

function podeChamar(caminho: string, papel: string) {
  return PERMISSOES[caminho]?.includes(papel) ?? false; // fora da tabela: não
}
```

> [!nao] Liberar o que não está na tabela
>
> Alguém cria `ApagarPedido`, esquece de cadastrar, e ele nasce **aberto**. O padrão tem de ser **negar**.

## Por dado

```ts
async function BuscarPedido(chamada, responder) {
  const { tenantId } = usuarioDa(chamada); // do token
  const pedido = await repositorio.buscar({ id: chamada.request.id, tenantId });
  if (!pedido) return responder({ code: grpc.status.NOT_FOUND, details: "pedido não existe" });
  // ...
}
```

Para o pedido de **outra** empresa, responda `NOT_FOUND`. `PERMISSION_DENIED` confirmaria que ele existe.

| Pergunta | Onde |
| --- | --- |
| Este serviço pode me chamar? | mTLS e regras de rede |
| Este papel pode usar o método? | Interceptor |
| Este dado é dele? | No método, junto da consulta |

> [!atencao] Serviço interno também confere
>
> "Só o gateway me chama" vale até o dia em que outro serviço também chamar.
