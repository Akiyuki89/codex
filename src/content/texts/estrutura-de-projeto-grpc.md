> [!definicao]
>
> O contrato **não pertence** só a quem atende nem só a quem chama. Ele precisa de um lugar comum.

> [!analogia] O contrato no cartório
>
> As duas partes têm cópia, mas o original está no **cartório**. Ninguém altera a própria cópia e diz que vale.

## Em um monorepo

```arvore
loja/
  proto/ # os contratos, a fonte da verdade
    loja/v1/pedidos.proto
    loja/v1/estoque.proto
  buf.yaml
  buf.gen.yaml
  libs/
    contratos/ # código gerado, ninguém edita
  apps/
    pedidos/
      src/
        grpc/ # traduz mensagem em regra
        dominio/ # não conhece gRPC
    estoque/
```

## Repositórios separados

| Como compartilhar | Bom | Ruim |
| --- | --- | --- |
| Pacote npm com o código gerado | Versão clara | Publicar a cada mudança |
| Buf Schema Registry | Feito para isso | Mais um serviço |
| Copiar o arquivo | Nenhum preparo | As cópias **se separam** |

## A borda

```ts
// grpc/pedidos.mapper.ts
export function paraMensagem(pedido: Pedido) {
  return {
    id: pedido.id,
    status: pedido.pago ? "STATUS_PAGO" : "STATUS_CRIADO",
    totalCentavos: String(pedido.totalCentavos),
  };
}
```

> [!nao] Usar a classe gerada no banco e na regra
>
> Um ajuste no contrato passa a exigir mudança em **tudo**. Traduza na entrada e na saída.
