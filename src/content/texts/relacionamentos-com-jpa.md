> [!definicao]
>
> Um **relacionamento** liga duas entidades. No Java, é um campo que aponta para outro objeto. No banco, é uma coluna com o **número** da outra linha, a chave estrangeira.

> [!analogia] A pulseirinha da maternidade
>
> Na maternidade, quem usa a pulseira com o nome da mãe é o **bebê**. A mãe não anda com uma lista de bebês no braço. Para saber quais são os filhos dela, você olha as pulseiras. Se alguém trocar a pulseira, trocou a mãe, não importa o que ela diga. No banco é igual: o **item** guarda o número do pedido. O pedido só sabe porque alguém olhou os itens.

```animacao
pulseirinha-java
```

## Os dois lados

```java Pedido.java
import jakarta.persistence.*;

@Entity
class Pedido {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String cliente;

    @OneToMany(mappedBy = "pedido", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Item> itens = new ArrayList<>();

    protected Pedido() { }
    Pedido(String cliente) { this.cliente = cliente; }

    void adicionar(String produto, int quantidade) {
        itens.add(new Item(this, produto, quantidade));
    }

    void tirar(String produto) {
        itens.removeIf(i -> i.produto().equals(produto));
    }

    Long id() { return id; }
    List<Item> itens() { return List.copyOf(itens); }
}
```

```java Item.java
import jakarta.persistence.*;

@Entity
class Item {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "pedido_id")
    private Pedido pedido;

    private String produto;
    private int quantidade;

    protected Item() { }
    Item(Pedido pedido, String produto, int quantidade) {
        this.pedido = pedido;
        this.produto = produto;
        this.quantidade = quantidade;
    }

    String produto() { return produto; }
}
```

- **`@ManyToOne`** está no item: muitos itens, um pedido. Ele tem a coluna `pedido_id`. É o lado que **manda**
- **`@OneToMany(mappedBy = "pedido")`** diz: “a ligação já está no campo `pedido` do item, eu só consulto”

Sem o `mappedBy`, o Hibernate acha que são **duas** ligações diferentes e cria uma tabela a mais.

## Gravar

```java Atender.java
void main() {
    try (var fabrica = Banco.abrir(Pedido.class, Item.class)) {
        Long numero = fabrica.callInTransaction(em -> {
            var pedido = new Pedido("Bia");
            pedido.adicionar("bolo", 1);
            pedido.adicionar("suco", 2);
            em.persist(pedido);
            return pedido.id();
        });

        IO.println("--- tirar o suco");
        fabrica.runInTransaction(em -> em.find(Pedido.class, numero).tirar("suco"));
    }
}
```

`Banco.abrir` é a configuração do [artigo anterior](/conceitos/jdbc-em-java), guardada em uma classe.

```text saída
Hibernate: insert into Pedido (cliente) values (?)
Hibernate: insert into Item (pedido_id,produto,quantidade) values (?,?,?)
Hibernate: insert into Item (pedido_id,produto,quantidade) values (?,?,?)
--- tirar o suco
Hibernate: select p1_0.id,p1_0.cliente from Pedido p1_0 where p1_0.id=?
Hibernate: select i1_0.pedido_id,i1_0.id,i1_0.produto,i1_0.quantidade from Item i1_0 where i1_0.pedido_id=?
Hibernate: delete from Item where id=?
```

Só mandamos gravar o **pedido**, e os itens foram junto. Só tiramos da **lista**, e a linha foi apagada. São as duas opções do `@OneToMany`:

| Opção | Faz |
| --- | --- |
| `cascade = ALL` | O que acontece com o pai acontece com os filhos |
| `orphanRemoval = true` | Filho tirado da lista é apagado |

Use as duas só quando o filho **não existe sem o pai**. Item sem pedido não faz sentido. Já `Produto` vive sozinho: apagar um pedido não pode apagar o bolo do cardápio.

## Preguiçoso por padrão

`fetch = LAZY` quer dizer “só busque quando alguém pedir”. O `@OneToMany` já é assim. O `@ManyToOne`, por razões históricas, **não**: ele busca junto, sempre. Escreva `LAZY` em todos.

## Muitos para muitos

Alunos e turmas: cada um tem vários do outro. O banco precisa de uma **tabela no meio**. Existe `@ManyToMany`, que a esconde. Só que, em pouco tempo, alguém quer guardar a **data da matrícula**, e não há onde.

Crie logo a entidade do meio, com nome próprio: `Matricula`, com um `@ManyToOne` para cada lado. Fica mais claro.

- [ ] Todo `@ManyToOne` tem `fetch = LAZY`
- [ ] O `mappedBy` está no lado sem a coluna
- [ ] Há um método que ajusta os **dois** lados
- [ ] `cascade` só onde o filho depende do pai

> [!nao] Precisa mesmo da lista?
>
> Muitas vezes, basta o `@ManyToOne`. Uma `List<Pedido>` dentro de `Cliente` vai crescer para sempre, e alguém vai carregá-la inteira. Para isso, faça uma consulta.

> [!atencao] Mexer só na lista
>
> `pedido.itens().add(item)` sem ajustar `item.pedido` não grava a ligação. Quem manda é o item. É por isso que existe o método `adicionar`.
