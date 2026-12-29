> [!definicao]
>
> O **Micronaut** é um framework Java que gera, **durante a compilação**, o código que liga as partes do programa. Ao abrir, não há o que procurar: basta executar.

> [!analogia] O caminho traçado em casa
>
> Duas pessoas vão a um sítio. Uma sai e descobre o caminho **dirigindo**: para, pergunta, volta. A outra abriu o mapa em casa, traçou a rota inteira e anotou cada curva em um papel. Notou ali, na mesa, que uma das ruas **não existe**. Na estrada, só segue o papel. Funciona até onde não pega sinal de celular.

```animacao
caminho-tracado-java
```

## A cantina

```java src/main/java/cantina/Item.java
package cantina;

import io.micronaut.data.annotation.*;
import io.micronaut.serde.annotation.Serdeable;

@Serdeable
@MappedEntity
public record Item(@Id @GeneratedValue Integer id, String nome, int centavos) { }
```

```java src/main/java/cantina/Itens.java
package cantina;

import io.micronaut.data.jdbc.annotation.JdbcRepository;
import io.micronaut.data.model.query.builder.sql.Dialect;
import io.micronaut.data.repository.CrudRepository;
import java.util.List;

@JdbcRepository(dialect = Dialect.POSTGRES)
interface Itens extends CrudRepository<Item, Integer> {
    List<Item> findByCentavosLessThanEqualsOrderByCentavos(int limite);
}
```

```java src/main/java/cantina/ItemController.java
package cantina;

import io.micronaut.http.annotation.*;
import java.util.List;

@Controller("/itens")
class ItemController {
    private final Itens itens;

    ItemController(Itens itens) { this.itens = itens; }

    @Get("{?ate}")
    List<Item> listar(@QueryValue(defaultValue = "100000") int ate) {
        return itens.findByCentavosLessThanEqualsOrderByCentavos(ate);
    }

    @Post
    Item criar(@Body Item novo) { return itens.save(novo); }
}
```

Quem veio do Spring se sente em casa: construtor recebendo as peças, repositório que é só uma interface, consulta escrita no nome do método.

```text saída
{"id":1,"nome":"bolo","centavos":1250}
{"id":2,"nome":"suco","centavos":800}
[{"id":2,"nome":"suco","centavos":800}]
Startup completed in 781ms
```

## A diferença aparece no erro

Vamos errar o nome de um campo: `centavo`, sem o `s`.

```java
List<Item> findByCentavoLessThanEquals(int limite);
```

No Spring, isso compila, e o programa quebra **ao abrir**. Aqui:

```text saída
Itens.java:[10,16] Unable to implement Repository method: 
cantina.Itens.findByCentavoLessThanEquals(int limite). Cannot query entity [Item] on 
non-existent property: Centavo [nome, centavos]
```

O compilador leu o nome do método, tentou montar o SQL e viu que o campo não existe. O SQL pronto fica gravado dentro da classe: não há nada para montar quando a consulta roda.

## Como ele faz

Com **processadores de anotação**, os mesmos que o Lombok e o MapStruct usam. Para cada `@Controller`, `@Singleton` ou repositório, ele escreve uma classe a mais, com o código de ligação. Vantagens:

- Abre rápido, e o tempo cresce pouco com o tamanho do programa
- Quase sem [reflexão](/conceitos/reflexao-em-java), o que combina com a [imagem nativa](/conceitos/imagem-nativa-com-graalvm)
- O erro chega cedo

E o preço: compilar demora mais, e uma classe sem a anotação certa simplesmente não é vista. O `@Serdeable`, por exemplo, é obrigatório para virar JSON.

## Quando olhar para ele

- Funções e serviços pequenos, que abrem muitas vezes
- Equipe que gosta do jeito do Spring e quer partida rápida sem ajustes
- Aplicativos de linha de comando que falam com serviços

Pese também o outro lado: menos exemplos, menos gente que conhece, menos vagas. Na dúvida, fique com o que a equipe sabe.

- [ ] O processador de anotações está configurado no build
- [ ] As classes que viram JSON têm `@Serdeable`
- [ ] Comparei com o Spring Boot **no meu caso**
- [ ] A versão ainda recebe correções

> [!nao] Parecido, e não igual
>
> `@Singleton`, `@Get` e `@Controller` têm nomes próximos aos do Spring, mas vêm de outros pacotes. Confira o `import` que a IDE sugere.

> [!atencao] Escolher pelos milissegundos
>
> Abrir em 0,5 segundo em vez de 2 não muda nada em um servidor que reinicia uma vez por semana.
