> [!definicao]
>
> Em **REST**, você age sobre recursos: `GET /pedidos/42`. Em **RPC**, você chama ações: `BuscarPedido(42)`.

> [!analogia] Cardápio na rua ou comanda da cozinha
>
> REST é o cardápio na calçada: **qualquer um** lê. gRPC é a comanda da cozinha: abreviada e rápida, mas só a **equipe** entende.

## Lado a lado

| | gRPC | REST com JSON |
| --- | --- | --- |
| Contrato | Obrigatório, no `.proto` | Opcional, com OpenAPI |
| Formato | Binário | Texto legível |
| Streaming | Quatro tipos de chamada | Limitado |
| Navegador | Precisa de um tradutor | Funciona direto |
| Cache HTTP e CDN | Não | Sim |
| Testar com curl | Precisa de ferramenta | Direto |
| Erros | 17 códigos próprios | Status HTTP |

## O tamanho

O mesmo pedido com um item, medido:

```text
Protobuf:  23 bytes
JSON:     102 bytes
```

> [!atencao] Menor não é sempre mais rápido
>
> Se a chamada passa 80 ms no banco, economizar 79 bytes não muda nada. O ganho aparece com **muitas** chamadas pequenas ou muito volume. Meça a sua.

## Quando usar

| Use gRPC | Use REST |
| --- | --- |
| Serviços internos que se falam muito | API pública |
| Equipes em linguagens diferentes | Navegador direto |
| Streaming contínuo | Conteúdo que a CDN guarda |
| Contrato conferido na compilação | Um CRUD simples |

> [!sim] Os dois juntos
>
> Fora, REST. Dentro, gRPC. Quem traduz é o [gateway](/conceitos/gateway-grpc).
