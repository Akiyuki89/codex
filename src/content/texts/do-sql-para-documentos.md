> [!definicao]
>
> Passar do SQL para documentos é **reagrupar**: o que estava espalhado em várias tabelas, para não repetir, volta a ficar junto, para ler de uma vez.

> [!analogia] Desmontar o guarda-roupa
>
> Para caber no caminhão, o móvel foi em tábuas, parafusos e portas. Na casa nova, você **monta de novo**. Deixar as peças em caixas separadas e montar toda vez que quer uma camisa não faz sentido.

```animacao
montar-o-guarda-roupa-mongodb
```

## Quatro tabelas, uma ficha

```sql antes
pedidos(id, cliente_id, estado_id, criado_em)
itens(pedido_id, produto_id, quantidade, preco)
estados(id, nome)
enderecos_entrega(pedido_id, rua, cidade)
```

```js depois
{
  _id: 1001,
  cliente: { _id: 7, nome: "Bia" },
  estado: "pago",
  criadoEm: ISODate("2026-08-10T14:00:00Z"),
  itens: [{ produtoId: 3, nome: "Caneca", quantidade: 2, preco: 30 }],
  entrega: { rua: "Rua das Flores, 10", cidade: "Santos" }
}
```

## O que vira o quê

| No SQL | No MongoDB |
| --- | --- |
| Tabela principal | Coleção |
| Tabela de detalhes, um para um | Ficha de dentro |
| Tabela de itens | Lista de fichas |
| Tabela de códigos (estado, tipo) | Texto no próprio campo |
| Tabela de ligação simples | Lista de `_id` |
| Coluna que quase sempre é nula | Campo que só existe quando há valor |
| Chave estrangeira | `_id` guardado, sem garantia do banco |

## Fazer a conversão

O SQL já sabe montar o JSON. No PostgreSQL:

```sql exporta.sql
SELECT json_build_object(
  '_id', p.id,
  'cliente', json_build_object('_id', c.id, 'nome', c.nome),
  'estado', e.nome,
  'itens', (
    SELECT json_agg(json_build_object('produtoId', i.produto_id, 'quantidade', i.quantidade, 'preco', i.preco))
    FROM itens i WHERE i.pedido_id = p.id
  )
)
FROM pedidos p
JOIN clientes c ON c.id = p.cliente_id
JOIN estados e ON e.id = p.estado_id;
```

Cada linha do resultado é uma ficha. Salve em um arquivo e use o [mongoimport](/conceitos/mongoimport-e-mongoexport). A MongoDB também oferece o **Relational Migrator**, um programa que lê as tabelas e ajuda a desenhar as fichas.

Atenção às **datas** e ao **dinheiro**: em JSON, chegam como texto e número comum. Converta depois, com um [update com pipeline](/conceitos/atualizar-com-pipeline).

## Sem parar o sistema

**Uma parte por vez**

```fluxo
Escolha um assunto com poucas ligações, como o catálogo
Copie os dados e compare as quantidades
O sistema grava nos dois bancos
Compare as respostas dos dois por alguns dias
As leituras passam para o novo
As escritas no antigo param
```

> [!nao] Uma coleção para cada tabela
>
> É a migração mais rápida de fazer e a pior de usar: cada tela precisa de quatro buscas. Se é para manter as tabelas, fique no SQL.

> [!atencao] O que o SQL fazia por você
>
> `NOT NULL`, chave estrangeira e `CHECK` não vêm junto. Reescreva as regras importantes na [validação da coleção](/conceitos/validacao-com-json-schema-no-mongodb) e no código.
