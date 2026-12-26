> [!definicao]
>
> Um bom schema é **previsível**: quem conhece uma parte adivinha o resto.

> [!analogia] A placa da rua
>
> Ela diz "Hospital", não "Lote 14, quadra B". O morador quer chegar ao lugar, e não conhecer o cadastro da prefeitura. As tabelas são o cadastro. O schema é a **placa**.

## Nomes

| O quê | Padrão | Exemplo |
| --- | --- | --- |
| Tipos | PascalCase | `Pedido` |
| Campos e argumentos | camelCase | `criadoEm` |
| Valores de enum | MAIÚSCULAS | `EM_TRANSITO` |
| Entradas | Termina em Input | `CriarPedidoInput` |
| Mutations | Verbo e objeto | `cancelarPedido` |

## Não copie o banco

> [!nao] Tabela virou tipo
>
> `type Pedido { usr_id: Int, st: Int, dt_cri: String }`. O cliente precisa conhecer os seus códigos, e mudar uma coluna quebra o aplicativo.

> [!sim] Pense no domínio
>
> `type Pedido { cliente: Usuario!, status: StatusPedido!, criadoEm: DateTime! }`. O banco pode mudar por trás sem ninguém notar.

## Leitura e escrita são modelos diferentes

O que a tela **lê** (com nome do cliente, total e itens) não precisa ter o formato do que ela **grava** (só ids e quantidades). Não force um tipo a servir aos dois.

## Lista de conferência

- Ligue objetos: `autor: Autor!`, e não `autorId: ID!`.
- Dê uma [descrição](/conceitos/schema-do-graphql) ao que não for óbvio.
- Listas que crescem já nascem [paginadas](/conceitos/paginacao-por-cursor).
- Evite `JSON`: ele esconde o contrato.
- Mutations específicas (`cancelarPedido`), não genéricas (`atualizarPedido` com vinte campos opcionais).

> [!atencao] Na dúvida, deixe nulo
>
> Trocar `String` por `String!` depois é seguro na saída. O caminho contrário **quebra** quem não esperava `null`.
