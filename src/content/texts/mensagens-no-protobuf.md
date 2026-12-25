> [!definicao]
>
> Uma **mensagem** é um conjunto de campos com tipo. Além dos simples, há listas, dicionários, escolhas e datas.

> [!analogia] Peças de encaixe
>
> Poucos formatos de peça, combinados, montam qualquer coisa. O segredo é saber qual delas **não aguenta peso**.

## Os simples

| Tipo | Para | Cuidado |
| --- | --- | --- |
| `string` | Texto em UTF-8 | — |
| `bytes` | Binário | — |
| `bool` | Sim ou não | — |
| `int32` | Número inteiro | Até 2 bilhões |
| `int64` | Inteiro grande, centavos | **Não cabe no `number`** |
| `double` | Medida | Nunca para dinheiro |

> [!nao] int64 como number
>
> O JavaScript só é exato até 9.007.199.254.740.991. O próximo ímpar, `...993`, vira outro valor **sem avisar**. Com `longs: String`, chegou intacto no nosso teste.

## Os compostos

```proto
message Pedido {
  repeated Item itens = 1;             // lista
  map<string, string> etiquetas = 2;   // dicionário
  google.protobuf.Timestamp criado_em = 3;

  oneof pagamento {                    // um OU outro
    string chave_pix = 4;
    Cartao cartao = 5;
  }
}
```

| Tipo | Limite |
| --- | --- |
| `repeated` | Vazio e ausente são iguais |
| `map` | Sem ordem garantida; não aceita `repeated`; chave só texto, inteiro ou bool |
| `oneof` | Preencher um **apaga** o outro |

No Node, o `oneof` traz um campo a mais dizendo qual veio:

```ts
if (pedido.pagamento === "chavePix") cobrarPix(pedido.chavePix);
```

## Enum começa em zero

```proto
enum Status {
  STATUS_UNSPECIFIED = 0; // "ninguém informou"
  STATUS_PAGO = 1;
}
```

> [!nao] Pôr um estado real no zero
>
> Se `PAGO = 0`, todo pedido com o campo **esquecido** aparece como pago.
