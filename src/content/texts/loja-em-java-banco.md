> [!definicao]
>
> O **adaptador de banco** cumpre as portas do miolo usando SQL. As **migrações** são arquivos numerados que criam e mudam as tabelas, na mesma ordem em toda máquina.

> [!analogia] O talão da rifa
>
> Vender rifa **de memória** dá briga: por telefone, o Rui e a Bia ouvem “o 100 ainda está livre”, e os dois pagam. Com o talão, a venda é **rasgar o papel**. Quem rasgou, levou. O próximo olha o talão, vê que acabou e nem abre a carteira. Olhar e vender viraram um gesto só. O `update` com a condição dentro é rasgar o papel.

```animacao
talao-de-rifa-java
```

## As tabelas

```sql src/main/resources/db/migration/V1__loja.sql
create table produto (
    codigo         text   primary key,
    nome           text   not null,
    preco_centavos bigint not null check (preco_centavos > 0),
    estoque        int    not null check (estoque >= 0)
);

create table pedido (
    id        uuid        primary key,
    cliente   text        not null,
    chave     text        not null,
    situacao  text        not null check (situacao in ('AGUARDANDO_PAGAMENTO', 'PAGO', 'RECUSADO')),
    criado_em timestamptz not null,
    unique (cliente, chave)
);
create index pedido_do_cliente on pedido (cliente, criado_em desc);

create table item_do_pedido (
    pedido_id      uuid   not null references pedido (id),
    produto        text   not null references produto (codigo),
    nome           text   not null,
    preco_centavos bigint not null,
    quantidade     int    not null check (quantidade > 0),
    primary key (pedido_id, produto)
);

create table caixa_de_saida (
    id         bigint generated always as identity primary key,
    pedido_id  uuid        not null,
    criado_em  timestamptz not null default now(),
    enviado_em timestamptz
);
```

Repare em quantas regras estão aqui, e não só no Java:

- `check (estoque >= 0)`: nem um programa errado deixa o estoque negativo
- `unique (cliente, chave)`: a mesma compra não entra duas vezes
- `check (situacao in ...)`: nenhum script cria uma situação nova sem querer

O Java dá a mensagem gentil. O banco garante, mesmo com duas cópias da loja no ar.

## Rasgar o papel

```java src/main/java/loja/adaptador/banco/ProdutosNoPostgres.java
package loja.adaptador.banco;

import java.util.List;
import loja.aplicacao.*;
import loja.dominio.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
class ProdutosNoPostgres implements Catalogo, Estoque {
    private final JdbcClient banco;
    ProdutosNoPostgres(JdbcClient banco) { this.banco = banco; }

    @Override public List<Produto> todos() {
        return banco.sql("select codigo, nome, preco_centavos, estoque from produto order by nome")
            .query((r, n) -> new Produto(r.getString(1), r.getString(2), new Dinheiro(r.getLong(3)), r.getInt(4)))
            .list();
    }

    @Override public boolean retirar(String produto, int quantidade) {
        return banco.sql("update produto set estoque = estoque - :q where codigo = :p and estoque >= :q")
            .param("q", quantidade).param("p", produto).update() == 1;
    }

    @Override public void devolver(String produto, int quantidade) {
        banco.sql("update produto set estoque = estoque + :q where codigo = :p")
            .param("q", quantidade).param("p", produto).update();
    }
}
```

Olhe o `retirar`. A pergunta (`estoque >= :q`) e o desconto estão no **mesmo comando**. O PostgreSQL tranca a linha enquanto a muda. O segundo comando espera, e então confere de novo, com o valor já atualizado. Mudou uma linha? Vendeu. Mudou zero? Acabou.

E se fosse em dois passos, ler e depois gravar? Trocamos só este método e rodamos o teste das 300 pessoas para 100 bolos:

```text saída
java.lang.AssertionError: 
Expecting AtomicInteger(300) to have value:
  100
but did not.
```

A loja vendeu para **as 300**. O `check` do banco não ajudou, porque cada um gravava um número positivo que tinha lido antes.

## Linhas que viram pedidos

```java src/main/java/loja/adaptador/banco/PedidosNoPostgres.java
package loja.adaptador.banco;

import java.sql.*;
import java.time.*;
import java.util.*;
import loja.aplicacao.Pedidos;
import loja.dominio.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
class PedidosNoPostgres implements Pedidos {
    private static final String LER = """
        select p.id, p.cliente, p.situacao, p.criado_em, i.produto, i.nome, i.preco_centavos, i.quantidade
        from pedido p join item_do_pedido i on i.pedido_id = p.id
        """;
    private final JdbcClient banco;
    private final JdbcTemplate emLote;

    PedidosNoPostgres(JdbcClient banco, JdbcTemplate emLote) { this.banco = banco; this.emLote = emLote; }

    @Override public boolean guardar(Pedido p, String chave) {
        int novos = banco.sql("""
                insert into pedido (id, cliente, chave, situacao, criado_em)
                values (?, ?, ?, ?, ?) on conflict (cliente, chave) do nothing""")
            .params(p.id(), p.cliente(), chave, p.situacao().name(), Timestamp.from(p.criadoEm())).update();
        if (novos == 0) return false;
        emLote.batchUpdate("insert into item_do_pedido values (?, ?, ?, ?, ?)", p.itens().stream()
            .map(i -> new Object[] {p.id(), i.produto(), i.nome(), i.preco().centavos(), i.quantidade()}).toList());
        return true;
    }

    @Override public Optional<Pedido> porId(UUID id) {
        return juntar(banco.sql(LER + "where p.id = ? order by i.produto").param(id)).stream().findFirst();
    }

    @Override public Optional<Pedido> porChave(String cliente, String chave) {
        return juntar(banco.sql(LER + "where p.cliente = ? and p.chave = ? order by i.produto")
            .params(cliente, chave)).stream().findFirst();
    }

    @Override public List<Pedido> doCliente(String cliente, int quantos) {
        return juntar(banco.sql(LER + """
            where p.id in (select id from pedido where cliente = ? order by criado_em desc limit ?)
            order by p.criado_em desc, p.id, i.produto""").params(cliente, quantos));
    }

    @Override public boolean concluir(Pedido p) {
        return banco.sql("update pedido set situacao = ? where id = ? and situacao = 'AGUARDANDO_PAGAMENTO'")
            .params(p.situacao().name(), p.id()).update() == 1;
    }

    /** Uma linha por item vira um pedido com a lista dentro: uma ida ao banco, e não uma por pedido. */
    private static List<Pedido> juntar(JdbcClient.StatementSpec consulta) {
        record Cabeca(UUID id, String cliente, Situacao situacao, Instant criadoEm) { }
        return consulta.query((ResultSet r) -> {
            var porPedido = new LinkedHashMap<Cabeca, List<ItemDoPedido>>();
            while (r.next()) {
                var cabeca = new Cabeca(r.getObject(1, UUID.class), r.getString(2),
                    Situacao.valueOf(r.getString(3)), r.getTimestamp(4).toInstant());
                porPedido.computeIfAbsent(cabeca, c -> new ArrayList<>())
                    .add(new ItemDoPedido(r.getString(5), r.getString(6), new Dinheiro(r.getLong(7)), r.getInt(8)));
            }
            return porPedido.entrySet().stream().map(e -> new Pedido(e.getKey().id(), e.getKey().cliente(),
                e.getValue(), e.getKey().criadoEm(), e.getKey().situacao())).toList();
        });
    }
}
```

Três cuidados:

1. **`on conflict do nothing`** devolve 0 quando a chave já existe. Duas repetições no mesmo instante? A segunda espera a primeira terminar, e recebe 0
2. **`batchUpdate`** manda todos os itens de uma vez
3. **`juntar`** lê pedidos e itens em **uma** consulta. Buscar os itens de cada pedido em separado seria o [N+1](/conceitos/n-mais-1-no-hibernate)

O adaptador não decide nada. Ele não sabe o que é limite de quatro, nem quando um pedido pode ser pago.

## A segunda migração

A caixa de saída cresce para sempre, e o carteiro só quer os poucos avisos **ainda não enviados**:

```sql src/main/resources/db/migration/V2__so_o_que_falta_enviar.sql
create index caixa_de_saida_pendente on caixa_de_saida (id) where enviado_em is null;
```

É um **índice parcial**: guarda só as linhas que cumprem a condição. Com um milhão de avisos enviados e dez por enviar, ele tem dez entradas.

- [ ] Toda regra que não pode falhar também está no banco
- [ ] Nenhuma migração já aplicada foi alterada
- [ ] Nenhum `select` seguido de `update` com o valor lido

> [!nao] E com JPA?
>
> Daria. O `retirar` seria um `@Modifying @Query` com o mesmo `update`. O perigo é o caminho natural do JPA, que é ler, mudar o objeto e salvar: aí você precisa de `@Version` ou de uma trava.

> [!atencao] Confiar no `synchronized`
>
> Ele tranca dentro de **um** programa. Com duas cópias da loja, cada uma tem a sua tranca, e as duas vendem o último bolo.
