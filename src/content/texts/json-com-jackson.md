> [!definicao]
>
> **JSON** é um jeito de escrever dados em texto, entendido por quase toda linguagem. **Jackson** é a biblioteca mais usada em Java para ir do objeto ao JSON e voltar.

> [!analogia] O móvel desmontado
>
> Para mandar o armário pelo correio, você o **desmonta**: as peças vão planas, em uma caixa, com cada uma **etiquetada**. Do outro lado, alguém lê as etiquetas e **monta de novo**. JSON é a caixa com as peças. Jackson é quem desmonta e monta. Se uma etiqueta veio com o nome errado, sobra um buraco no armário.

```animacao
movel-desmontado-java
```

## Desmontar e montar

```java Movel.java
import tools.jackson.databind.json.JsonMapper;

record Produto(String nome, BigDecimal preco, LocalDate validade, List<String> avisos) { }

void main() {
    var json = JsonMapper.builder().build();

    var bolo = new Produto("bolo", new BigDecimal("6.50"), LocalDate.of(2026, 12, 31), List.of("glúten"));
    String texto = json.writeValueAsString(bolo);
    IO.println(texto);

    Produto deVolta = json.readValue(texto, Produto.class);
    IO.println(deVolta.preco().add(BigDecimal.ONE));
    IO.println(deVolta.equals(bolo));
}
```

Rodando com `java -cp "lib/*" Movel.java`, em que `lib` tem os arquivos do Jackson:

```text saída
{"nome":"bolo","preco":6.50,"validade":"2026-12-31","avisos":["glúten"]}
7.50
true
```

`readValue` precisa de `Produto.class`, porque o texto não diz que classe montar. Os nomes das etiquetas são os **componentes do record**.

Usei o **Jackson 3**, cujo pacote começa com `tools.jackson`. Em projetos com o 2, você verá `com.fasterxml.jackson.databind.ObjectMapper`. A ideia é a mesma, com dois cuidados: no 2, datas pedem um módulo à parte, e a leitura lança exceção checada.

## Uma lista

```java Lista.java
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

record Produto(String nome, int preco) { }

void main() {
    var json = JsonMapper.builder().build();
    String texto = """
        [ {"nome": "suco", "preco": 5, "cor": "laranja"},
          {"nome": "bolo"} ]
        """;
    List<Produto> lista = json.readValue(texto, new TypeReference<List<Produto>>() {});
    lista.forEach(IO::println);
}
```

Rodando com `java Lista.java`:

```text saída
Produto[nome=suco, preco=5]
Produto[nome=bolo, preco=0]
```

Três coisas para reparar:

- `TypeReference` é o jeito de dizer “lista **de Produto**”, já que `List<Produto>.class` [não existe](/conceitos/apagamento-de-tipos-em-java)
- `cor` veio sobrando e foi **ignorada**, que é o padrão do Jackson 3. O 2 cairia
- O bolo veio **sem preço**, e virou **0**, calado

Essa última é perigosa. O Jackson monta o que veio; quem confere se faz sentido é **você**. Um construtor compacto resolve: `if (preco <= 0) throw ...`.

## Nomes diferentes

O outro sistema chama de `product_name`? Uma etiqueta resolve:

```java Nomes.java
import com.fasterxml.jackson.annotation.*;
import tools.jackson.databind.json.JsonMapper;

record Produto(@JsonProperty("product_name") String nome, @JsonIgnore String anotacaoInterna) { }

void main() {
    var json = JsonMapper.builder().build();
    IO.println(json.writeValueAsString(new Produto("suco", "fornecedor atrasou")));
}
```

Rodando com `java Nomes.java`:

```text saída
{"product_name":"suco"}
```

| Etiqueta | Faz |
| --- | --- |
| `@JsonProperty("x")` | Usa outro nome |
| `@JsonIgnore` | Não manda |
| `@JsonInclude(NON_NULL)` | Omite o que é null |

## JSON quebrado

```java Quebrado.java
import tools.jackson.core.JacksonException;
import tools.jackson.databind.json.JsonMapper;

record Produto(String nome, int preco) { }

void main() {
    try {
        JsonMapper.builder().build().readValue("{\"nome\": \"suco\", \"preco\": \"caro\"}", Produto.class);
    } catch (JacksonException e) {
        IO.println("JSON recusado: " + e.getOriginalMessage());
    }
}
```

Rodando com `java Quebrado.java`:

```text saída
JSON recusado: Cannot deserialize value of type `int` from String "caro": not a valid `int` value
```

- [ ] Um `JsonMapper` só, compartilhado
- [ ] Confiro os valores depois de montar
- [ ] Não envio campos internos ou secretos

> [!nao] Montar JSON com +
>
> `"{\"nome\": \"" + nome + "\"}"` quebra no primeiro nome com aspas, e abre brecha para quem quiser injetar campos. Use a biblioteca sempre.

> [!atencao] Mandar a entidade inteira
>
> Transformar em JSON o mesmo objeto do banco acaba entregando o hash da senha um dia. Crie um record só com o que o outro lado precisa.
