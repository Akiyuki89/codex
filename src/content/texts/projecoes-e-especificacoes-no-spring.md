> [!definicao]
>
> Uma **projeção** é uma consulta que devolve só alguns campos, em um `record` ou interface. Uma **especificação** (*Specification*) é um pedaço de filtro que se junta a outros, para montar a consulta na hora.

> [!analogia] A bagagem de mão
>
> Para passar dois dias fora, você leva uma mochila. Ninguém despacha o **guarda-roupa** para usar três camisetas. A projeção é a mochila. E o filtro é o que você diz ao abrir o armário: “só as de manga curta”, “e azuis”, “e limpas”. Você junta quantas condições quiser. Se não disser nenhuma, serve qualquer uma.

```animacao
bagagem-de-mao-java
```

## O guarda-roupa inteiro

Um produto tem foto, descrição longa, histórico. A tela de lista mostra **nome e preço**.

```java src/main/java/cantina/Produtos.java
package cantina;

import java.util.List;
import org.springframework.data.jpa.repository.*;

record Etiqueta(String nome, int centavos) { }

interface Produtos extends JpaRepository<Produto, Long>, JpaSpecificationExecutor<Produto> {

    List<Produto> findByCentavosLessThan(int limite);

    List<Etiqueta> findEtiquetasByCentavosLessThan(int limite);
}
```

A única diferença está no tipo da volta. O que fica entre `find` e `By` é só um apelido.

## O filtro que se monta

A tela de busca tem três campos, todos opcionais. Com `@Query`, seriam oito consultas, uma para cada combinação. Em vez disso, um pedaço para cada filtro:

```java src/main/java/cantina/Filtros.java
package cantina;

import org.springframework.data.jpa.domain.Specification;

class Filtros {
    static Specification<Produto> nomeCom(String trecho) {
        return (p, consulta, cb) -> trecho == null ? null
            : cb.like(cb.lower(p.get("nome")), "%" + trecho.toLowerCase() + "%");
    }
    static Specification<Produto> ate(Integer centavos) {
        return (p, consulta, cb) -> centavos == null ? null : cb.le(p.get("centavos"), centavos);
    }
    static Specification<Produto> soVeganos(boolean sim) {
        return (p, consulta, cb) -> sim ? cb.isTrue(p.get("vegano")) : null;
    }
}
```

Quem devolve `null` está dizendo “não tenho nada a exigir”, e some da consulta.

```java src/main/java/cantina/AoAbrir.java
package cantina;

import static cantina.Filtros.*;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Component;

@Component
class AoAbrir implements CommandLineRunner {
    private final Produtos produtos;
    AoAbrir(Produtos produtos) { this.produtos = produtos; }

    private void buscar(String nome, Integer ate, boolean vegano) {
        var achados = produtos.findAll(Specification.allOf(nomeCom(nome), ate(ate), soVeganos(vegano)));
        System.out.println("> achei " + achados.stream().map(p -> p.nome).toList());
    }

    public void run(String... args) {
        produtos.saveAll(List.of(new Produto("Bolo de milho", 800, false),
            new Produto("Bolo de banana", 900, true), new Produto("Suco", 700, true)));
        System.out.println("> agora as consultas");
        produtos.findByCentavosLessThan(850);
        System.out.println("> " + produtos.findEtiquetasByCentavosLessThan(850));
        buscar("bolo", null, true);
        buscar(null, 850, false);
        buscar(null, null, false);
    }
}
```

Rodando com `java src/main/java/cantina/AoAbrir.java`:

```text saída
> agora as consultas
   select id,centavos,descricao,nome,receita,vegano from produto where centavos<?
   select nome,centavos from produto where centavos<?
> [Etiqueta[nome=Bolo de milho, centavos=800], Etiqueta[nome=Suco, centavos=700]]
   select id,centavos,descricao,nome,receita,vegano from produto where lower(nome) like ? escape '' and vegano
> achei [Bolo de banana]
   select id,centavos,descricao,nome,receita,vegano from produto where centavos<=?
> achei [Bolo de milho, Suco]
   select id,centavos,descricao,nome,receita,vegano from produto
> achei [Bolo de milho, Bolo de banana, Suco]
```

A primeira consulta trouxe a descrição e a receita à toa. A segunda, só as duas colunas. E as três buscas usaram o **mesmo** código, com três filtros diferentes.

## Qual projeção

| Forma | Quando |
| --- | --- |
| `record` | **Quase sempre** |
| Interface com getters | Quando você quer um objeto aninhado |
| `<T> List<T> findBy...(Class<T> tipo)` | A mesma consulta, em tamanhos diferentes |

Uma projeção **não é** uma entidade. O Hibernate não a observa, e mudar um campo dela não grava nada. Para ler, isso é uma vantagem: menos memória e menos trabalho.

## Nomes entre aspas

`p.get("vegano")` é um texto. Se alguém trocar o nome do campo, o erro aparece só quando a consulta rodar. O **Hibernate Processor** gera uma classe `Produto_`, e você escreve `p.get(Produto_.vegano)`, que o compilador confere.

- [ ] Telas de lista usam projeção
- [ ] Todo filtro opcional é uma especificação separada
- [ ] A busca tem página e tamanho máximo
- [ ] Há um teste para o caso “nenhum filtro”

> [!nao] Combinar de outros jeitos
>
> `a.and(b)`, `a.or(b)` e `Specification.not(a)` juntam os pedaços como em uma frase.

> [!atencao] Um filtro com ifs e texto
>
> Montar JPQL com `if (nome != null) sql += " and ..."` esquece espaços, erra parênteses e abre a porta para injeção. As especificações existem para isso.
