> [!definicao]
>
> A classe `Pedido` das regras pode ser a **mesma** que o JPA grava, com `@Entity`, ou pode haver **duas**: uma do domínio e outra só para o banco. As duas escolhas funcionam, com preços diferentes.

> [!analogia] A pessoa e o RG
>
> No cartório, a Bia é um papel: nome, número, filiação, foto. O formato é **do cartório**. Se mudarem o tamanho da foto, a Bia não muda. Se ela cortar o cabelo, o papel continua igual por um tempo. São duas coisas, com um vínculo. Dá para viver só com o papel? Em uma fila de banco, sim. Para jantar com ela, não.

```animacao
pessoa-e-rg-java
```

## O que o JPA pede

| Exigência | O que ela atrapalha |
| --- | --- |
| Um construtor **sem argumentos** | “Nasce sempre válido” |
| Campos que ele possa preencher | `final` |
| A classe não pode ser `final` nem `record` | Objetos de valor como entidade |
| Relações com carga adiada | Uma leitura inocente vira consulta |
| Listas trocadas pelas dele | `List.copyOf` no campo |

Nenhuma é o fim do mundo. O construtor pode ser `protected`, e um comentário resolve.

## Uma classe só, bem cuidada

```java
@Entity
@Table(name = "pedido")
public class Pedido {
    @Id private Integer numero;
    private String cliente;
    @Enumerated(EnumType.STRING) private Situacao situacao;
    @ElementCollection @OrderColumn(name = "posicao") private List<Item> itens = new ArrayList<>();

    protected Pedido() { }                                  // só para o JPA

    public Pedido(int numero, String cliente) { ... }       // o nosso, que confere
    public void fechar() { ... }                            // a regra continua aqui
}
```

Sem setters, com as regras dentro e o construtor escondido, isto ainda é um **bom domínio**. As anotações são ruído, e não veneno.

## Duas classes

```java src/main/java/cantina/adaptador/banco/PedidoLinha.java
package cantina.adaptador.banco;

import cantina.dominio.*;
import jakarta.persistence.*;
import java.util.*;

@Entity
@Table(name = "pedido")
class PedidoLinha {
    @Id Integer numero;
    String cliente;
    String situacao;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "item", joinColumns = @JoinColumn(name = "pedido"))
    @OrderColumn(name = "posicao")
    List<ItemLinha> itens = new ArrayList<>();

    @Embeddable
    record ItemLinha(String nome, int quantidade, int centavos) { }

    void copiarDe(Pedido p) {
        numero = p.numero();
        cliente = p.cliente();
        situacao = p.situacao().name();
        itens.clear();
        p.itens().forEach(i -> itens.add(new ItemLinha(i.nome(), i.quantidade(), i.preco().centavos())));
    }

    Pedido paraDominio() {
        var lista = itens.stream().map(i -> new Item(i.nome(), i.quantidade(), new Dinheiro(i.centavos()))).toList();
        return new Pedido(numero, cliente, lista, Pedido.Situacao.valueOf(situacao));
    }
}
```

```java src/main/java/cantina/adaptador/banco/PedidosComJpa.java
package cantina.adaptador.banco;

import cantina.aplicacao.Pedidos;
import cantina.dominio.Pedido;
import jakarta.persistence.EntityManager;
import java.util.Optional;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

@Repository
@Transactional
class PedidosComJpa implements Pedidos {
    private final EntityManager em;
    PedidosComJpa(EntityManager em) { this.em = em; }

    public int proximoNumero() {
        return ((Number) em.createNativeQuery("select nextval('numero_do_pedido')").getSingleResult()).intValue();
    }

    public Optional<Pedido> comNumero(int n) { return Optional.ofNullable(em.find(PedidoLinha.class, n)).map(PedidoLinha::paraDominio); }

    public void guardar(Pedido p) {
        var linha = em.find(PedidoLinha.class, p.numero());
        boolean nova = linha == null;
        if (nova) linha = new PedidoLinha();
        linha.copiarDe(p);
        if (nova) em.persist(linha);
    }
}
```

```text saída
Recibo[numero=41, total=R$ 28,50]
FECHADO [suco, bolo]
o pedido 41 já foi fechado
```

`FecharPedido` é o mesmo arquivo de antes, sem uma vírgula a mais. O `PedidoLinha` pode ficar feio à vontade: ninguém o vê fora deste pacote.

## O que se perde

Com uma classe só, o JPA **vigia** o pedido e grava as mudanças sozinho. Com duas, ele vigia a *linha*, e você precisa copiar de volta e chamar `guardar`. Perde-se também a carga adiada das listas, e o `@Version` tem de viajar junto se você usa [trava otimista](/conceitos/travas-otimista-e-pessimista-no-jpa).

## Como escolher

| Situação | Sugestão |
| --- | --- |
| Tabelas novas, parecidas com as regras | **Uma** classe |
| Tabela antiga, com nomes e formatos estranhos | Duas |
| Regras complexas, muitos objetos de valor | Duas |
| Um conjunto espalhado em cinco tabelas | Duas |
| A equipe está aprendendo JPA | Uma |

Começar com uma e separar **aquela** que doer é um bom caminho. Não precisa ser igual em todo o sistema.

- [ ] Com uma classe: sem setters e com regras dentro
- [ ] Com duas: a do banco não é pública
- [ ] A versão da trava não se perdeu na tradução
- [ ] Há um teste de ida e volta no banco de verdade

> [!nao] Spring Data JDBC
>
> Fica no meio do caminho. Aceita `record`, não vigia nada e não tem carga adiada. Combina bem com uma classe só, com pouca anotação.

> [!atencao] Duas classes, e a do domínio vazia
>
> Se o `Pedido` do domínio só tem `get` e `set`, você paga por duas e não tem nenhuma. Primeiro ponha as regras dentro dele.
