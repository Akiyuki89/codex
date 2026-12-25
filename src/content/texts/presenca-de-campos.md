> [!definicao]
>
> **Presença** é poder saber se um campo **foi informado**. No proto3, um campo comum com `0`, `""` ou `false` simplesmente **não vai** na mensagem.

> [!analogia] O formulário em branco
>
> "Número de filhos: ____". Em branco quer dizer **zero** filhos, ou a pessoa **pulou** a pergunta? Sem uma caixinha "não respondi", ninguém sabe.

## O problema

```proto
message AtualizarProdutoRequest {
  string id = 1;
  int32 estoque = 2;
}
```

Chegou `estoque` igual a 0. É para **zerar** o estoque, ou a pessoa só queria mudar o nome?

## A solução: optional

```proto
message AtualizarProdutoRequest {
  string id = 1;
  optional int32 estoque = 2;
  optional string nome = 3;
}
```

```ts
if (pedido.estoque !== undefined) await mudarEstoque(pedido.id, pedido.estoque);
```

No proto-loader, use `defaults: false`. Com `true`, o ausente vira zero nos campos comuns.

| Campo | Dá para saber se veio? |
| --- | --- |
| `int32 x` | Não |
| `optional int32 x` | **Sim** |
| Uma mensagem, como `Timestamp` | Sim |
| Dentro de um `oneof` | Sim |
| `repeated` e `map` | Não: vazio e ausente são iguais |

Os *wrappers* (`google.protobuf.Int32Value`) são o jeito antigo de fazer isso. Em contratos novos, prefira `optional`.

## Atualizar só alguns campos

```proto
import "google/protobuf/field_mask.proto";

message AtualizarProdutoRequest {
  Produto produto = 1;
  google.protobuf.FieldMask campos = 2; // "nome", "estoque"
}
```

A lista diz **o que mudar**, inclusive para esvaziar um campo. Aceite só nomes que você conhece.
