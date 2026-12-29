> [!definicao]
>
> O **MyBatis** liga métodos de uma **interface** Java a comandos SQL que **você escreve**. Ele preenche os parâmetros, executa e transforma as linhas em objetos.

> [!analogia] O envelope pronto
>
> A carta quem escreve é **você**, palavra por palavra. Mas o envelope já vem com o endereço, o selo e a caixa de correio na porta. Você só dobra a folha e põe dentro. Quando chega a resposta, alguém abre e já deixa em cima da sua mesa. O Hibernate escreveria a carta por você. O JDBC faria você fabricar o envelope. O MyBatis fica no meio.

```animacao
envelope-pronto-java
```

## Uma interface e o SQL

```java Produtos.java
import java.util.List;
import org.apache.ibatis.annotations.*;

public interface Produtos {

    record Produto(long id, String nome, int centavos) { }

    @Select("select id, nome, preco_centavos as centavos from produto where preco_centavos < #{limite} order by nome")
    List<Produto> maisBaratosQue(int limite);

    @Insert("insert into produto (nome, preco_centavos, tipo) values (#{nome}, #{centavos}, #{tipo})")
    int gravar(@Param("nome") String nome, @Param("centavos") int centavos, @Param("tipo") String tipo);
}
```

Você não escreve nenhuma classe que implemente isso. O MyBatis cria na hora.

```java Loja.java
import org.apache.ibatis.datasource.pooled.PooledDataSource;
import org.apache.ibatis.mapping.Environment;
import org.apache.ibatis.session.*;
import org.apache.ibatis.transaction.jdbc.JdbcTransactionFactory;

SqlSessionFactory abrir() {
    var fonte = new PooledDataSource("org.postgresql.Driver",
        "jdbc:postgresql://localhost:5432/cantina", "lia", System.getenv("BANCO_SENHA"));
    var config = new Configuration(new Environment("dev", new JdbcTransactionFactory(), fonte));
    config.addMapper(Produtos.class);
    return new SqlSessionFactoryBuilder().build(config);
}

void main() {
    try (SqlSession sessao = abrir().openSession()) {
        var produtos = sessao.getMapper(Produtos.class);
        IO.println("gravei " + produtos.gravar("pão", 150, "COMIDA"));
        produtos.maisBaratosQue(700).forEach(IO::println);
        sessao.commit();
    }
}
```

Rodando com `java Loja.java`:

```text saída
gravei 1
Produto[id=1, nome=bolo, centavos=650]
Produto[id=2, nome=café, centavos=400]
Produto[id=4, nome=pão, centavos=150]
```

Repare no `as centavos`: a coluna se chama `preco_centavos`, e o apelido faz combinar com o `record`. Com Spring, a parte de abrir some, e o `Produtos` já chega pronto.

## A diferença entre # e $

É a coisa mais importante deste artigo.

| Escreveu | O que vai para o banco |
| --- | --- |
| `#{nome}` | Uma lacuna, `?`, e o valor separado |
| `${nome}` | O texto **colado** no comando |

O segundo é a porta da [injeção de SQL](/conceitos/preparedstatement). Ele existe para nomes de coluna em casos raros, e só com valores de uma lista **sua**. Em uma revisão de código, procure por `${`.

## Consultas grandes, em XML

Uma consulta de vinte linhas fica melhor fora do Java. E, no XML, há peças para filtros que variam:

```xml
<select id="buscar" resultType="Produto">
  select id, nome, preco_centavos as centavos
  from produto
  <where>
    <if test="tipo != null">   and tipo = #{tipo} </if>
    <if test="limite != null"> and preco_centavos &lt; #{limite} </if>
  </where>
  order by nome
</select>
```

O `<where>` tira o `and` que sobra no começo. O sinal de menor precisa ser escrito `&lt;`, porque estamos dentro de um XML.

## Quando escolher

**Combina** com um banco que já existe, cheio de consultas feitas à mão e de *procedures*, e com um time que gosta de SQL.

**Não combina** quando quase tudo é gravar e buscar objetos simples. Você escreveria centenas de `insert` que o Hibernate faria de graça.

Diferente do jOOQ, aqui **ninguém confere o SQL ao compilar**. Uma coluna renomeada só quebra ao rodar. Por isso, cada método do mapper merece um teste com um banco de verdade.

- [ ] Só `#{ }` para valores
- [ ] Cada método tem um teste com banco real
- [ ] Consultas longas estão no XML

> [!nao] Você vai encontrar
>
> O MyBatis é muito usado em bancos e em grandes sistemas, principalmente na Ásia. O nome antigo era iBATIS, e por isso o pacote se chama `org.apache.ibatis`.

> [!atencao] Regra de negócio no XML
>
> Com `<if>`, `<choose>` e `<foreach>`, dá para programar ali dentro. Depois, ninguém acha a regra. Deixe no XML só a escolha de filtros.
