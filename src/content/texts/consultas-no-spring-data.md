> [!definicao]
>
> Uma **consulta derivada** é a que o Spring Data monta a partir do **nome do método**, como `findByNome`. Uma **consulta personalizada** é a que você escreve na anotação **@Query**.

> [!analogia] O pedido ao marceneiro
>
> “Mesa, quadrada, de quatro lugares.” O marceneiro ouve e faz. Agora: “mesa quadrada de quatro lugares com gaveta do lado direito maior que a do esquerdo e pés que não sejam redondos a não ser que seja de pinho”. Ele vai errar, e a culpa não é dele. Para esse caso, leve um **desenho**. O nome do método é a frase falada. A `@Query` é o desenho.

```animacao
desenho-para-o-marceneiro-java
```

## O nome vira consulta

```java src/main/java/cantina/Pedidos.java
package cantina;

import java.util.*;
import org.springframework.data.jpa.repository.*;

interface Pedidos extends JpaRepository<Pedido, Long> {

    List<Pedido> findByClienteAndPagoFalse(String cliente);

    List<Pedido> findTop3ByOrderByCentavosDesc();

    boolean existsByCliente(String cliente);

    @Query("select p from Pedido p join fetch p.itens where p.pago = false order by p.id")
    List<Pedido> abertosComItens();

    @Modifying
    @Query("update Pedido p set p.pago = true where p.cliente = :cliente and p.pago = false")
    int quitar(String cliente);
}
```

```java src/main/java/cantina/AoAbrir.java
package cantina;

import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
class AoAbrir implements CommandLineRunner {
    private final Pedidos pedidos;
    AoAbrir(Pedidos pedidos) { this.pedidos = pedidos; }

    @Transactional
    public void run(String... args) {
        pedidos.saveAllAndFlush(List.of(
            new Pedido("Bia", 900, false, "café", "bolo"),
            new Pedido("Bia", 1500, false, "torta"),
            new Pedido("Rui", 400, true, "pão")));
        System.out.println("> agora as consultas");
        System.out.println("> da Bia, em aberto: " + pedidos.findByClienteAndPagoFalse("Bia").size());
        System.out.println("> o mais caro: " + pedidos.findTop3ByOrderByCentavosDesc().getFirst().centavos);
        System.out.println("> Ana já comprou? " + pedidos.existsByCliente("Ana"));
        System.out.println("> abertos com itens: " + pedidos.abertosComItens().size());
        System.out.println("> quitados: " + pedidos.quitar("Bia"));
    }
}
```

Rodando com `java src/main/java/cantina/AoAbrir.java`:

```text saída
> agora as consultas
   select id,centavos,cliente,pago from pedido where cliente=? and pago=false
> da Bia, em aberto: 2
   select id,centavos,cliente,pago from pedido order by centavos desc fetch first ? rows only
> o mais caro: 1500
   select id from pedido where cliente=? fetch first ? rows only
> Ana já comprou? false
   select id,centavos,cliente,pedido_id,id,produto,pago from pedido join item on id=pedido_id where pago=false order by id
> abertos com itens: 2
   update pedido set pago=true where cliente=? and pago=false
> quitados: 2
```

Leia cada linha `>` com a consulta que está logo **acima** dela.

## As palavras

| No nome | Vira |
| --- | --- |
| `And`, `Or` | `and`, `or` |
| `LessThan`, `Between` | `<`, `between` |
| `Containing`, `StartingWith` | `like` |
| `IgnoreCase` | `upper(...)` |
| `In` | `in (...)` |
| `True`, `False`, `IsNull` | `= true`, `is null` |
| `OrderBy...Desc` | `order by` |
| `Top3`, `First` | `limit` |

O nome é conferido **ao abrir** o programa. `findByCiente` não compila a consulta, e o programa nem sobe, dizendo que `Ciente` não existe.

## Quando trocar por @Query

`findByClienteAndPagoFalseAndCentavosGreaterThanOrderByIdDesc` funciona, mas ninguém lê isso. Passou de duas condições, escreva a consulta e dê ao método um nome de **negócio**: `dividasAltas`.

A `@Query` usa **JPQL**, que fala de classes e campos, e não de tabelas. Os valores entram com `:nome`, e nunca colados no texto.

## Mudar muitos de uma vez

O `quitar` fez um `update` só, para todos. Trazer cada pedido, mudar e deixar o Hibernate gravar faria um comando por pedido.

Há um preço: o `update` vai direto ao banco e **não avisa** os objetos que já estão na memória. Eles continuam dizendo `pago = false`. Use `@Modifying(clearAutomatically = true)` para esvaziar a memória do Hibernate depois.

## SQL puro

```java
@NativeQuery("select date_trunc('day', criado) as dia, count(*) from pedido group by 1")
List<Object[]> porDia();
```

Use quando precisar de algo que só o seu banco tem. Se o projeto tem muitas dessas, olhe para o [jOOQ](/conceitos/jooq).

- [ ] Nomes de método com no máximo duas condições
- [ ] Toda lista tem limite ou página
- [ ] As telas que mostram itens usam `join fetch`
- [ ] Conferi o SQL que saiu

> [!nao] Parâmetros pelo nome
>
> `:cliente` se liga ao parâmetro `cliente` porque o projeto compila com `-parameters`. Sem isso, seria preciso anotar com `@Param("cliente")`.

> [!atencao] join fetch com página
>
> Juntar uma lista e paginar ao mesmo tempo obriga o Hibernate a trazer **tudo** e cortar na memória. Ele avisa no log. Busque primeiro os `id` da página, e depois os objetos com seus itens.
