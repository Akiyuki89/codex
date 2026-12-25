> [!definicao]
>
> Um bom **contrato** é previsível: quem conhece um serviço da empresa já sabe usar o próximo.

> [!analogia] As tomadas da casa
>
> Se cada cômodo tivesse um tipo de tomada, você viveria procurando adaptador. O padrão é chato de combinar uma vez, e um alívio todos os dias.

## Listas com páginas

```proto
message ListarPedidosRequest {
  int32 page_size = 1;   // padrão 50, máximo 200
  string page_token = 2; // vazio na primeira página
  FiltroPedidos filtro = 3;
}

message ListarPedidosResponse {
  repeated Pedido pedidos = 1;
  string next_page_token = 2; // vazio: acabou
}
```

O token é **opaco**: o cliente só devolve o que recebeu. Assim, você muda o que há dentro sem quebrar ninguém.

> [!nao] Lista sem teto
>
> Funciona com 100 pedidos. Com 100 mil, passa de 4 MB e [falha](/conceitos/tamanho-de-mensagens-no-grpc).

## Filtros com nome

```proto
message FiltroPedidos {
  StatusPedido status = 1;
  string cliente_id = 2;
  google.protobuf.Timestamp criado_depois_de = 3;
}
```

> [!nao] string filtro = "status = 'PAGO' AND ..."
>
> Vira uma linguagem dentro do contrato, sem tipo, difícil de validar e perto de uma injeção de SQL.

## Criar sem duplicar

`string chave_idempotencia` no pedido de criação. Se a resposta se perder, o cliente repete com a mesma chave.

## Contrato primeiro

```fluxo
Escrevam o .proto juntos
Revisem no pull request
Gerem o código dos dois lados
Cada equipe implementa a sua parte
```

As duas equipes trabalham **ao mesmo tempo**, sem uma esperar a outra.

## Lista de conferência

- [ ] Campos com unidade no nome: `total_centavos`, `prazo_segundos`
- [ ] Datas em `Timestamp`, e não em texto
- [ ] Erros descritos em comentário no método
- [ ] Nenhum campo chamado `dados` ou `info`
- [ ] Enum começando em `_UNSPECIFIED`
