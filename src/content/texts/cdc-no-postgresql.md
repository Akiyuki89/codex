> [!definicao]
>
> **CDC** (*captura de mudanças*) transforma cada `INSERT`, `UPDATE` e `DELETE` num **evento**, lendo o [diário](/conceitos/wal) do banco. Outros sistemas acompanham sem consultar as tabelas.

> [!analogia] A câmera da porta
>
> Para saber quem entrou, você pode perguntar a **cada pessoa**, ou olhar a gravação da **câmera** da porta. A câmera não esquece ninguém, não incomoda, e pega até quem entrou de madrugada pela janela do escritório.

```animacao
camera-da-porta
```

## Ver o diário em forma de evento

```sql
SELECT 'criado' AS slot FROM pg_create_logical_replication_slot('demonstracao', 'test_decoding');
```

```sql
INSERT INTO categorias (nome) VALUES ('Jogos');
UPDATE produtos SET preco = 21 WHERE id = 1;
DELETE FROM itens_pedido WHERE pedido_id = 4;
```

```sql
SELECT data AS evento FROM pg_logical_slot_get_changes('demonstracao', NULL, NULL) WHERE data LIKE 'table%';
```

| evento |
| --- |
| table public.categorias: INSERT: id[integer]:6 nome[text]:'Jogos' categoria_pai_id[integer]:null |
| table public.produtos: UPDATE: id[integer]:1 nome[text]:'Caderno' categoria_id[integer]:2 preco[numeric]:21.00 estoque[integer]:12 |
| table public.itens_pedido: DELETE: pedido_id[integer]:4 produto_id[integer]:2 |

```sql
SELECT pg_drop_replication_slot('demonstracao');
```

Na vida real, quem lê é um programa, como o **Debezium**, que publica cada evento no Kafka.

## O antes e o depois

Por padrão, o `UPDATE` traz só os valores novos, e o `DELETE`, só a chave. Para receber também a linha antiga inteira:

```sql
ALTER TABLE produtos REPLICA IDENTITY FULL;
```

Custa mais diário. Use só onde faz falta.

## Para que serve

- Manter um **buscador** ou um **cache** em dia.
- Levar os dados para o **depósito de análise**, sem carga noturna.
- **Migrar** de um sistema antigo que ninguém pode alterar.

## CDC ou outbox?

| | CDC das tabelas | [Outbox](/conceitos/outbox-e-inbox-no-postgresql) |
| --- | --- | --- |
| Muda a aplicação | Não | Sim |
| O evento diz | “a coluna `status` virou 3” | “`PedidoPago`” |
| Renomear uma coluna | **Quebra** quem ouve | Ninguém nota |
| Bom para | Copiar dados | Avisar outros **sistemas** |

Os dois combinam: o Debezium lê **só a tabela outbox** e publica os eventos bem escritos.

> [!nao] Expor todas as tabelas
>
> Dez sistemas ouvindo as suas tabelas internas. Agora nenhuma coluna pode mudar sem uma reunião.

> [!atencao] A primeira carga
>
> Antes de seguir as mudanças, a ferramenta copia o que já existe. Numa tabela enorme, isso leva horas e o [slot](/conceitos/replication-slots) segura o diário o tempo todo. Faça com folga de disco e fora do pico.
