> [!definicao]
>
> No **banco de tabelas**, cada assunto vira uma tabela com colunas fixas. No **banco de documentos**, cada coisa vira uma ficha que pode carregar listas e outras fichas dentro.

> [!analogia] Mala pronta ou armário
>
> No armário, meias ficam em uma gaveta, camisas em outra. Tudo arrumado e sem repetição, mas para viajar você abre **várias gavetas**. A mala pronta já tem um conjunto completo: é só pegar e sair. O preço é que trocar uma camisa em dez malas dá mais trabalho.

```animacao
mala-ou-armario-mongodb
```

## A mesma compra, de dois jeitos

Em tabelas, um pedido com dois itens fica espalhado:

| Tabela | Linhas |
| --- | --- |
| `pedidos` | 1 linha: número, cliente, data |
| `itens` | 2 linhas: pedido, produto, quantidade |
| `clientes` | 1 linha: nome, e-mail |

Para mostrar o pedido na tela, o banco junta as três:

```sql consulta
SELECT c.nome, i.produto, i.quantidade
FROM pedidos p
JOIN clientes c ON c.id = p.cliente_id
JOIN itens i ON i.pedido_id = p.id
WHERE p.numero = 1001;
```

Em documentos, o pedido já nasce completo:

```js mongosh
db.pedidos.insertOne({
  _id: 1001,
  cliente: { nome: "Bia", email: "bia@exemplo.com" },
  itens: [
    { produto: "Caneca", quantidade: 2 },
    { produto: "Boné", quantidade: 1 }
  ]
})
db.pedidos.findOne({ _id: 1001 })
```

O resultado:

```text resposta
{ acknowledged: true, insertedId: 1001 }
{
  _id: 1001,
  cliente: { nome: 'Bia', email: 'bia@exemplo.com' },
  itens: [
    { produto: 'Caneca', quantidade: 2 },
    { produto: 'Boné', quantidade: 1 }
  ]
}
```

Uma leitura, um pedido inteiro.

## O que muda de verdade

| Pergunta | Tabelas | Documentos |
| --- | --- | --- |
| Onde fica o formato? | No banco, em colunas fixas | Na ficha; o banco pode conferir se você pedir |
| Como ligar assuntos? | Chave e JOIN | Guardar junto, ou guardar o `_id` e buscar |
| Informação repetida? | Evitada | Aceita, quando ajuda a leitura |
| Mudar o formato? | `ALTER TABLE` | Fichas novas já podem vir diferentes |
| Regra entre tabelas? | O banco garante (chave estrangeira) | A aplicação garante |
| Transação com várias coisas? | Sim, é o dia a dia | [Sim](/conceitos/transacao-com-varios-documentos), mas muitas vezes nem precisa |

## Nenhum dos dois é "sem regra" nem "antigo"

Bancos de tabelas hoje guardam JSON. O MongoDB hoje [junta coleções](/conceitos/lookup-no-mongodb), faz transações e valida formato. Eles se aproximaram. O que muda é **qual caminho é o natural** em cada um.

> [!nao] Copiar as tabelas para dentro do MongoDB
>
> Criar as coleções `pedidos`, `itens` e `clientes` com a mesma separação de antes traz o pior dos dois: você perde o JOIN rápido e não ganha a ficha completa. Primeiro veja [como pensar em documentos](/conceitos/do-sql-para-documentos).

> [!atencao] Os dois podem morar juntos
>
> Muita empresa usa tabelas para o financeiro e documentos para o catálogo. A pergunta útil é "qual combina com **este** dado?", e não "qual é o melhor?".
