> [!definicao]
>
> As **anotações do JPA** são etiquetas que dizem como um objeto Java vira linha de tabela. Aqui estão as que aparecem em quase todo projeto.

> [!analogia] As etiquetas da mudança
>
> Cada caixa da mudança leva uma etiqueta: “cozinha”, “frágil”, “este lado para cima”. Quem carrega **não abre** a caixa. Lê e sabe onde pôr. Etiqueta errada, e as panelas acordam no banheiro. Falta de etiqueta, e alguém decide por você. A anotação é isso: uma instrução curta para quem vai carregar.

```animacao
etiquetas-da-mudanca-java
```

## Uma entidade completa

```java Pedido.java
import jakarta.persistence.*;
import java.time.Instant;
import java.util.*;

enum Situacao { ABERTO, PAGO }

@Embeddable
record Endereco(String rua, String cidade) { }

@Entity
@Table(name = "pedido", indexes = @Index(name = "pedido_cliente", columnList = "cliente"))
class Pedido {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 80)
    private String cliente;

    @Enumerated(EnumType.STRING) @Column(nullable = false)
    private Situacao situacao = Situacao.ABERTO;

    @Embedded
    private Endereco entrega;                                  // vira colunas aqui mesmo

    @OneToMany(mappedBy = "pedido", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Item> itens = new ArrayList<>();

    @Column(updatable = false)
    private Instant criadoEm = Instant.now();

    @Version
    private int versao;                                        // evita edição dupla

    @Transient
    private String rascunho;                                   // não vai para o banco

    protected Pedido() { }                                     // o JPA exige
    Pedido(String cliente, Endereco entrega) { this.cliente = cliente; this.entrega = entrega; }
    void incluir(String produto) { itens.add(new Item(this, produto)); }
}

@Entity
class Item {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "pedido_id")                            // a chave estrangeira mora aqui
    private Pedido pedido;

    private String produto;

    protected Item() { }
    Item(Pedido pedido, String produto) { this.pedido = pedido; this.produto = produto; }
}
```

As colunas que apareceram no banco, e as linhas depois de salvar um pedido com dois itens:

```text saída
 column_name |        data_type         | aceita_vazio 
-------------+--------------------------+--------------
 versao      | integer                  | NO
 criadoem    | timestamp with time zone | YES
 id          | bigint                   | NO
 cliente     | character varying        | NO
 cidade      | character varying        | YES
 rua         | character varying        | YES
 situacao    | character varying        | NO

 id | cliente | situacao | cidade | versao | produto 
----+---------+----------+--------+--------+---------
  1 | Bia     | ABERTO   | Olinda |      0 | bolo
  1 | Bia     | ABERTO   | Olinda |      0 | suco
```

`rascunho` não está lá, por causa do `@Transient`. `rua` e `cidade` viraram colunas do pedido.

## Relacionamentos

| Anotação | Se nada disser, busca | Escreva |
| --- | --- | --- |
| `@ManyToOne` | Na hora | `fetch = LAZY` |
| `@OneToOne` | Na hora | `fetch = LAZY` |
| `@OneToMany` | Só quando usar | `mappedBy = "pedido"` |
| `@ManyToMany` | Só quando usar | Prefira uma entidade no meio |

- `mappedBy`: “a chave está **do outro lado**, no campo com este nome”
- `cascade = ALL`: salvou o pai, salva os filhos. Só quando o filho **não vive sozinho**
- `orphanRemoval = true`: tirou da lista, apaga do banco

## Buscar

```java
interface Pedidos extends JpaRepository<Pedido, Long> {
    List<Pedido> findByClienteAndSituacao(String cliente, Situacao situacao);

    @EntityGraph(attributePaths = "itens")                     // traz junto: sem N+1
    Optional<Pedido> findWithItensById(Long id);

    @Query("select p from Pedido p where p.criadoEm >= :desde")
    Page<Pedido> desde(Instant desde, Pageable pagina);

    @Modifying
    @Query("update Pedido p set p.situacao = PAGO where p.id in :ids")
    int pagar(List<Long> ids);
}
```

Mais: [consultas](/conceitos/consultas-no-spring-data) e [projeções](/conceitos/projecoes-e-especificacoes-no-spring).

## Erros e consertos

| Vi isto | Motivo |
| --- | --- |
| `LazyInitializationException` | Leu a lista com a sessão já fechada: traga junto na consulta |
| Dezenas de `select` iguais | [N+1](/conceitos/n-mais-1-no-hibernate): `join fetch` ou `@EntityGraph` |
| `OptimisticLockException` | Outra pessoa salvou antes: recarregue e tente de novo |
| `No default constructor` | Falta o construtor vazio, `protected` |
| A lista muda, o banco não | Mexeu só no lado do `mappedBy` |
| Situações trocadas | Enum salvo por posição, e alguém mudou a ordem |

- [ ] Todo `@ManyToOne` tem `LAZY`
- [ ] Quem cria as tabelas em produção é o Flyway, e não o Hibernate

> [!nao] Não precisa salvar de novo
>
> Dentro da transação, mudou o objeto, mudou o banco. O `save` só é preciso para o que é **novo**.

> [!atencao] `@Data` do Lombok em entidade
>
> Ele cria um `equals` e um `toString` que passam por todos os campos, inclusive as listas. Um simples log pode buscar o banco inteiro.
