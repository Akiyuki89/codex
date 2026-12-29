> [!definicao]
>
> **JPQL** é uma linguagem de consulta parecida com SQL, só que fala de **classes e campos**, e não de tabelas e colunas. **Criteria** é o jeito de montar a mesma consulta com **código Java**, peça por peça.

> [!analogia] Pedir pelo nome do prato
>
> No restaurante, você pede “o bolo de cenoura”. O garçom sabe que, na cozinha, aquilo é a **ficha 0047, prateleira C**. Se a cozinha trocar a prateleira, o seu pedido continua igual. Isso é JPQL. Já em uma lanchonete de montar, você escolhe pão, recheio e molho, e **cada pessoa** sai com uma combinação diferente. Isso é Criteria.

```animacao
nome-do-prato-java
```

## JPQL

```java Baratos.java
void main() {
    try (var fabrica = Banco.abrir(Produto.class)) {
        fabrica.runInTransaction(em -> {
            var baratos = em.createQuery("""
                    select p from Produto p
                    where p.centavos < :limite
                    order by p.nome""", Produto.class)
                .setParameter("limite", 700)
                .getResultList();
            baratos.forEach(p -> IO.println(p.nome() + " " + p.centavos()));
        });
    }
}
```

Rodando com `java Baratos.java`:

```text saída
Hibernate: select p1_0.id,p1_0.preco_centavos,p1_0.nome,p1_0.tipo from Produto p1_0 where p1_0.preco_centavos<? order by p1_0.nome
bolo 650
café 400
pão 150
```

Escrevemos `p.centavos`, o nome do **campo**. No SQL gerado saiu `preco_centavos`, o nome da coluna. Se a coluna mudar, você ajusta a etiqueta na entidade, e as consultas continuam.

O `:limite` é a [lacuna](/conceitos/jdbc-em-java) de sempre, só que com nome.

## Trazer só o que precisa

Para mostrar na tela, você não vai mudar nada. Então não precisa de entidade:

```java Resumo.java
record PorTipo(String tipo, long quantos, double media) { }

void main() {
    try (var fabrica = Banco.abrir(Map.of("hibernate.show_sql", "false"), Produto.class)) {
        fabrica.runInTransaction(em -> em.createQuery("""
                select p.tipo, count(p), avg(p.centavos)
                from Produto p
                group by p.tipo
                order by p.tipo""", PorTipo.class)
            .getResultList()
            .forEach(IO::println));
    }
}
```

Rodando com `java Resumo.java`:

```text saída
PorTipo[tipo=BEBIDA, quantos=2, media=600.0]
PorTipo[tipo=COMIDA, quantos=2, media=400.0]
```

É mais leve: o banco manda três valores, e o Hibernate não acompanha ninguém. Aqui o Hibernate montou o `record` sozinho, pela ordem. No combinado do JPA, o jeito que vale em qualquer biblioteca é escrever `select new pacote.PorTipo(...)`.

## Quando o filtro varia

A tela de busca tem nome, tipo e preço máximo, e a pessoa preenche **o que quiser**. Juntar textos com `if` dá erro de vírgula e de espaço. Aí entra o Criteria:

```java Filtro.java
import jakarta.persistence.*;
import jakarta.persistence.criteria.*;

List<Produto> buscar(EntityManager em, String tipo, Integer limite) {
    CriteriaBuilder cb = em.getCriteriaBuilder();
    CriteriaQuery<Produto> consulta = cb.createQuery(Produto.class);
    Root<Produto> p = consulta.from(Produto.class);

    List<Predicate> filtros = new ArrayList<>();
    if (tipo != null) filtros.add(cb.equal(p.get("tipo"), tipo));
    if (limite != null) filtros.add(cb.lessThan(p.get("centavos"), limite));

    consulta.where(filtros.toArray(Predicate[]::new)).orderBy(cb.asc(p.get("nome")));
    return em.createQuery(consulta).getResultList();
}

void main() {
    try (var fabrica = Banco.abrir(Map.of("hibernate.show_sql", "false"), Produto.class)) {
        fabrica.runInTransaction(em -> {
            IO.println("tudo:            " + buscar(em, null, null).stream().map(Produto::nome).toList());
            IO.println("bebidas:         " + buscar(em, "BEBIDA", null).stream().map(Produto::nome).toList());
            IO.println("bebidas até 500: " + buscar(em, "BEBIDA", 500).stream().map(Produto::nome).toList());
        });
    }
}
```

Rodando com `java Filtro.java`:

```text saída
tudo:            [bolo, café, pão, suco]
bebidas:         [café, suco]
bebidas até 500: [café]
```

É mais comprido de ler. Em troca, cada filtro é uma linha, e não há como esquecer um `and`.

Os nomes `"tipo"` e `"centavos"` estão em texto, e um erro de digitação só aparece ao rodar. O Hibernate traz um gerador que cria uma classe `Produto_`, com os campos. Aí se escreve `p.get(Produto_.tipo)`, e o compilador confere.

## Qual usar

| Situação | Use |
| --- | --- |
| Pergunta fixa | JPQL |
| Filtros que a pessoa escolhe | Criteria, ou jOOQ |
| Relatório pesado, recursos do banco | SQL nativo: `em.createNativeQuery` |
| Mudar muitas linhas | `update` em JPQL, sem trazer entidades |

O último merece um exemplo: `update Produto p set p.centavos = p.centavos + 50` muda tudo em **uma** ida. Só que passa por fora do contexto: entidades já carregadas ficam com o valor antigo.

- [ ] Nenhum valor colado com `+`
- [ ] Telas de leitura recebem `record`
- [ ] Listas grandes têm `setMaxResults`

> [!nao] HQL
>
> É o dialeto do Hibernate, com mais recursos que o JPQL, como limites e funções de janela. O que você escreve em JPQL também funciona nele.

> [!atencao] Buscar tudo e filtrar no Java
>
> `getResultList().stream().filter(...)` traz a tabela **inteira** pela rede para jogar quase tudo fora. O banco tem índices para isso. Filtre lá.
