> [!definicao]
>
> Uma **entidade** é uma classe ligada a uma tabela. Cada objeto dela representa **uma linha**. A ligação é feita com **anotações**, que são etiquetas presas ao código.

> [!analogia] Etiquetar as gavetas
>
> Mudança para a casa nova. Você cola etiquetas: “meias” na primeira gaveta, “camisetas” na segunda. Pronto, **qualquer pessoa** guarda a roupa lavada no lugar certo, sem perguntar. Se a gaveta já tem o mesmo nome da roupa, nem precisa etiquetar. Só vale a pena escrever quando é diferente do que se espera.

```animacao
etiquetar-gavetas-java
```

## A classe

```java Produto.java
import jakarta.persistence.*;

@Entity
@Table(name = "produto")
class Produto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 80)
    private String nome;

    @Column(name = "preco_centavos", nullable = false)
    private int centavos;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Tipo tipo;

    protected Produto() { }   // o Hibernate precisa deste

    Produto(String nome, int centavos, Tipo tipo) {
        this.nome = nome;
        this.centavos = centavos;
        this.tipo = tipo;
    }

    void mudarPreco(int novo) {
        if (novo <= 0) throw new IllegalArgumentException("preço precisa ser maior que zero");
        this.centavos = novo;
    }

    Long id() { return id; }
    String nome() { return nome; }
    int centavos() { return centavos; }
}

enum Tipo { COMIDA, BEBIDA }
```

| Etiqueta | Diz |
| --- | --- |
| `@Entity` | Esta classe é uma tabela |
| `@Table(name = ...)` | O nome dela, se for diferente |
| `@Id` | Esta é a chave |
| `@GeneratedValue` | Quem inventa o número é o banco |
| `@Column` | Nome da coluna, e se pode ficar vazia |
| `@Enumerated(STRING)` | Grave o **nome** da opção |
| `@Transient` | Este campo **não** vai para o banco |

## A tabela

```sql banco.sql
create table produto (
    id             bigint generated always as identity primary key,
    nome           varchar(80) not null,
    preco_centavos int not null,
    tipo           varchar(20) not null
);
```

## Usar

```java Loja.java
import jakarta.persistence.*;

EntityManagerFactory abrir() {
    return new PersistenceConfiguration("cantina")
        .managedClass(Produto.class)
        .property(PersistenceConfiguration.JDBC_URL, "jdbc:postgresql://localhost:5432/cantina")
        .property(PersistenceConfiguration.JDBC_USER, "lia")
        .property(PersistenceConfiguration.JDBC_PASSWORD, System.getenv("BANCO_SENHA"))
        .property("hibernate.show_sql", "true")
        .createEntityManagerFactory();
}

void main() {
    try (var fabrica = abrir()) {
        Long numero = fabrica.callInTransaction(em -> {
            var bolo = new Produto("bolo", 650, Tipo.COMIDA);
            em.persist(bolo);
            return bolo.id();
        });

        fabrica.runInTransaction(em -> {
            Produto achado = em.find(Produto.class, numero);
            IO.println(achado.nome() + " custa " + achado.centavos());
        });
    }
}
```

Rodando com `java Loja.java`:

```text saída
Hibernate: insert into produto (preco_centavos,nome,tipo) values (?,?,?)
Hibernate: select p1_0.id,p1_0.preco_centavos,p1_0.nome,p1_0.tipo from produto p1_0 where p1_0.id=?
bolo custa 650
```

As linhas com `Hibernate:` são o SQL que ele escreveu. O **`EntityManager`** (`em`) é a sua conversa com o banco. A **fábrica** é cara de criar: uma para o programa todo.

Em um projeto com Spring, essa configuração toda vira três linhas em um arquivo.

## Escolhas que importam

**Enum como texto.** O padrão é gravar a **posição**: 0, 1, 2. Se amanhã alguém puser `DOCE` no começo da lista, todo produto antigo muda de tipo. Com `STRING`, nada disso acontece.

**Chave gerada.** `IDENTITY` é simples, e o banco dá o número no `insert`. Com `SEQUENCE`, o Hibernate pega números antes e consegue gravar **em lote**. Para muito volume no PostgreSQL, prefira a segunda.

**Nada de `record`.** Uma entidade muda com o tempo, e o Hibernate precisa criar o objeto vazio e preencher. Records são ótimos para o resultado de consultas.

**`equals` com cuidado.** Compare pela chave, e lembre que um objeto novo ainda não tem chave. Se não precisar pôr entidades em um `Set`, nem escreva.

- [ ] O enum é gravado como texto
- [ ] O construtor vazio é `protected`
- [ ] Os campos são privados, e mudam por métodos com nome
- [ ] A tabela é criada por uma migração

> [!nao] ddl-auto
>
> O Hibernate sabe criar as tabelas sozinho. É prático para experimentar. Em produção, deixe em `validate`, que só **confere** se a classe e a tabela combinam.

> [!atencao] Um set para cada campo
>
> Com `setCentavos(-5)` aberto para todos, a entidade vira um saco de dados, e a regra se espalha pelo sistema. O método `mudarPreco` protege em um lugar só.
