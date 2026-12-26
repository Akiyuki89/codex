> [!definicao]
>
> No **REST**, cada endereço devolve um formato decidido pelo servidor. No **GraphQL**, um endereço aceita consultas, e o **cliente** decide os campos.

> [!analogia] Prato feito ou comanda
>
> O prato feito sai rápido, é barato e todo mundo entende. A comanda serve a mesa em que **cada um quer uma coisa**, mas dá mais trabalho para a cozinha.

## Lado a lado

| | REST | GraphQL |
| --- | --- | --- |
| Endereços | Um por recurso | Em geral, um só |
| Formato da resposta | O servidor decide | O cliente decide |
| Contrato | Opcional (OpenAPI) | Obrigatório (schema) |
| Cache | HTTP, por endereço | No cliente e com [consultas registradas](/conceitos/persisted-queries) |
| Erros | Status HTTP | Campo `errors`, muitas vezes com status 200 |
| Evoluir | Nova versão ou campo novo | Campo novo e `@deprecated` |
| Arquivos | Natural | Melhor por fora |
| Custo de cada chamada | Previsível | Varia com a consulta |

## Como decidir

```ramos
Quem consome a API?
Uma ou duas telas simples -> REST resolve com menos peças
Muitas telas, dados ligados entre si -> GraphQL
Serviços internos conversando -> gRPC ou eventos
Público externo desconhecido -> REST, ou GraphQL com consultas limitadas
```

> [!sim] Dá para ter os dois
>
> É comum o GraphQL ficar **na frente**, montando telas, e falar com serviços [REST ou gRPC](/conceitos/grpc-ou-rest) por trás. Upload e webhooks podem continuar em REST.
