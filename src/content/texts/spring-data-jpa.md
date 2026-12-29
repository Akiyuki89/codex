> [!definicao]
>
> O **Spring Data JPA** cria sozinho a classe que fala com o banco. Você escreve uma **interface** que herda de `JpaRepository`, e ganha métodos prontos para buscar, gravar e apagar.

> [!analogia] O frigobar do hotel
>
> Você pega uma água na porta do frigobar. No dia seguinte, há outra. Você não viu quem repôs, nem precisa saber de onde ela veio. Mas alguém **veio**, com um carrinho, e anotou na sua conta. O Spring Data é assim: parece mágica, e é trabalho de outra pessoa. Quem esquece da conta leva um susto na saída.

```animacao
frigobar-do-hotel-java
```

## Três nomes que se confundem

**Quem chama quem**

```fluxo
seu código -> Spring Data -> Hibernate (JPA) -> JDBC -> banco
```

- **JPA** é o padrão: as etiquetas, como `@Entity`
- **Hibernate** é quem faz o trabalho
- **Spring Data** é a camada que evita escrever o repetitivo

## A interface

```java src/main/java/cantina/Produto.java
package cantina;

import jakarta.persistence.*;

@Entity
class Produto {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String nome;
    private int centavos;

    protected Produto() { }                       // o Hibernate precisa deste
    Produto(String nome, int centavos) {
        this.nome = nome;
        this.centavos = centavos;
    }
    void reajustar(int novo) { this.centavos = novo; }
    Long id() { return id; }
    @Override public String toString() { return nome + " " + centavos; }
}
```

```java src/main/java/cantina/Produtos.java
package cantina;

import org.springframework.data.jpa.repository.JpaRepository;

interface Produtos extends JpaRepository<Produto, Long> { }
```

`Produto` é o que se guarda, e `Long`, o tipo do `id`. Acabou. **Ninguém** implementa essa interface.

```java src/main/java/cantina/Loja.java
package cantina;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class Loja {
    private final Produtos produtos;
    Loja(Produtos produtos) { this.produtos = produtos; }

    @Transactional
    public Long cadastrar(String nome, int centavos) {
        return produtos.save(new Produto(nome, centavos)).id();
    }

    @Transactional
    public void reajustar(Long id, int novo) {
        produtos.findById(id).orElseThrow().reajustar(novo);      // sem save!
    }

    @Transactional(readOnly = true)
    public String ver(Long id) { return produtos.findById(id).map(Produto::toString).orElse("não achei"); }
}
```

```java src/main/java/cantina/AoAbrir.java
package cantina;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
class AoAbrir implements CommandLineRunner {
    private final Loja loja;
    AoAbrir(Loja loja) { this.loja = loja; }

    public void run(String... args) {
        System.out.println("> cadastrar");
        Long id = loja.cadastrar("Café", 500);
        System.out.println("> reajustar");
        loja.reajustar(id, 550);
        System.out.println("> ver");
        System.out.println("> " + loja.ver(id));
    }
}
```

Ligamos o registro das consultas, para ver a conta do frigobar:

```text saída
   set client_min_messages = WARNING
> cadastrar
   insert into produto (centavos,nome) values (?,?)
> reajustar
   select id,centavos,nome from produto where id=?
   update produto set centavos=?,nome=? where id=?
> ver
   select id,centavos,nome from produto where id=?
> Café 550
```

No `reajustar`, não há `save`, e mesmo assim saiu um `update`. O objeto veio do banco **dentro** da transação, e o Hibernate o estava observando. É o que explicamos em [estados da entidade](/conceitos/estados-da-entidade-no-jpa).

## O que vem pronto

| Método | Faz |
| --- | --- |
| `findById` | Busca um, e devolve `Optional` |
| `findAll(Pageable)` | Uma página |
| `save` | Grava um novo, ou junta um que veio de fora |
| `saveAll` | Vários |
| `deleteById` | Apaga |
| `count`, `existsById` | Conta, confere |

`JpaRepository` herda de `ListCrudRepository`. Se quiser oferecer **menos**, herde só de `Repository` e declare os métodos que fazem sentido. Um repositório de notas fiscais não deveria ter `deleteAll`.

## A conta

O Spring Data esconde o SQL, mas não o elimina. Todos os cuidados do módulo de banco continuam valendo:

- [ ] `findAll()` sem página não aparece em tabela que cresce
- [ ] Relacionamentos são `LAZY`, e as telas buscam o que precisam
- [ ] `spring.jpa.open-in-view` está em `false`
- [ ] Vejo o SQL gerado enquanto desenvolvo
- [ ] Em produção, `ddl-auto` é `validate` ou `none`

> [!nao] open-in-view
>
> O padrão do Boot é `true`, e ele avisa no log ao abrir. Com ele, a conexão com o banco fica presa até a resposta terminar, e consultas escapam de dentro do JSON. Desligue no primeiro dia.

> [!atencao] saveAndFlush para garantir
>
> Chamar `save` ou `saveAndFlush` depois de cada mudança não deixa nada mais seguro. Só tira do Hibernate a chance de juntar os comandos. Quem garante é a transação.
