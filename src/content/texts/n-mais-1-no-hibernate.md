> [!definicao]
>
> O **problema N+1** acontece quando **uma** consulta traz uma lista, e depois o programa faz **mais uma para cada item** dela. Com 100 pedidos, são 101 idas ao banco.

> [!analogia] O carteiro que volta à central
>
> São cem cartas para a mesma rua. O carteiro pega **uma**, entrega, volta à central, pega a segunda, entrega, volta. Ele não é lento. Cada viagem é rápida. Só que são **cem viagens**. O bom carteiro sai da central com a **sacola cheia**. O tempo que se perde não está na entrega. Está no caminho.

```animacao
carteiro-e-central-java
```

## Ver o problema

Três pedidos, e queremos quantos itens tem cada um:

```java Lento.java
void main() {
    try (var fabrica = Banco.abrir(Pedido.class, Item.class)) {
        fabrica.runInTransaction(em -> {
            var pedidos = em.createQuery("select p from Pedido p", Pedido.class).getResultList();
            for (Pedido p : pedidos) {
                IO.println(p.cliente() + ": " + p.itens().size() + " itens");
            }
        });
    }
}
```

Rodando com `java Lento.java`:

```text saída
Hibernate: select ... from Pedido
Hibernate: select ... from Item
Bia: 2 itens
Hibernate: select ... from Item
Rui: 1 itens
Hibernate: select ... from Item
Ana: 1 itens
```

Uma para a lista e **uma para cada pedido**. Com três, ninguém nota. O programa vai para produção, a cantina cresce, e a tela que levava 5 ms leva 3 segundos.

O pior é que o código **parece inocente**. `p.itens()` tem cara de ler memória.

## Trazer junto

```java Junto.java
void main() {
    try (var fabrica = Banco.abrir(Pedido.class, Item.class)) {
        fabrica.runInTransaction(em -> {
            var pedidos = em.createQuery(
                "select p from Pedido p left join fetch p.itens order by p.id", Pedido.class).getResultList();
            for (Pedido p : pedidos) {
                IO.println(p.cliente() + ": " + p.itens().size() + " itens");
            }
        });
    }
}
```

Rodando com `java Junto.java`:

```text saída
Hibernate: select ... from Pedido left join Item ...
Bia: 2 itens
Rui: 1 itens
Ana: 1 itens
```

**Uma** consulta. O `join fetch` diz: traga o pedido e já encha a lista. O `left` mantém os pedidos sem nenhum item.

## Três jeitos de resolver

| Jeito | Quando |
| --- | --- |
| `join fetch` | Você sabe, naquela consulta, que vai precisar da lista |
| `@EntityGraph` ou *fetch graph* | O mesmo, dito fora da consulta. Comum no Spring Data |
| Lotes: `hibernate.default_batch_fetch_size=50` | Rede de proteção: em vez de cem, busca de 50 em 50 |

A terceira é uma linha de configuração e diminui o estrago no sistema inteiro. Não substitui pensar, mas vale ligar.

E há um quarto, que costuma ser o melhor: **não traga entidades**. Se a tela só quer o nome e a quantidade, peça isso:

```java
record Linha(String cliente, long itens) { }

em.createQuery("""
    select new Linha(p.cliente, count(i))
    from Pedido p left join p.itens i
    group by p.id, p.cliente""", Linha.class)
```

## Duas armadilhas do join fetch

**Duas listas de uma vez.** Pedido com 10 itens e 5 pagamentos vira 50 linhas, porque o banco combina tudo com tudo. Traga uma lista com `join fetch` e a outra em uma segunda consulta.

**Com paginação.** Pedir “os 20 primeiros” junto com `join fetch` de uma lista faz o Hibernate trazer **todos** para a memória e cortar lá. Busque primeiro os 20 números e, depois, os pedidos com os itens.

## Contar, para não voltar

Um teste que conta consultas segura o problema para sempre:

```java Contar.java
import org.hibernate.SessionFactory;

void main() {
    try (var fabrica = Banco.abrir(Map.of("hibernate.show_sql", "false"), Pedido.class, Item.class)) {
        var contador = fabrica.unwrap(SessionFactory.class).getStatistics();
        fabrica.runInTransaction(em ->
            em.createQuery("select p from Pedido p", Pedido.class).getResultList().forEach(p -> p.itens().size()));
        IO.println("consultas feitas: " + contador.getPrepareStatementCount());
    }
}
```

Rodando com `java Contar.java`:

```text saída
consultas feitas: 4
```

As estatísticas precisam estar ligadas: `hibernate.generate_statistics=true`. No teste, um `assertThat(...).isEqualTo(1)` avisa no dia em que alguém puser um laço ali.

- [ ] Olhei o SQL desta tela com **várias** linhas no banco
- [ ] Nenhuma consulta dentro de laço
- [ ] O tamanho de lote está configurado
- [ ] Os índices das chaves estrangeiras existem

> [!nao] Teste com volume
>
> Com três linhas, tudo é rápido. Encha o banco de testes com dez mil. Metade dos problemas de desempenho aparece na mesma hora.

> [!atencao] Trocar para EAGER
>
> `EAGER` busca a lista **sempre**, até nas telas que não precisam. E, em consultas JPQL, ele ainda pode fazer uma por item. Você trocou um problema visível por um escondido.
