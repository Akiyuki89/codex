> [!definicao]
>
> O Java traz **interfaces funcionais prontas**. As quatro principais se distinguem por duas perguntas: **entra** alguma coisa? **Sai** alguma coisa?

> [!analogia] Quatro pessoas da feira
>
> A do **suco** recebe laranja e devolve suco. O **fiscal** recebe a fruta e só diz “boa” ou “ruim”. O **lixeiro** recebe a casca e não devolve nada. E a **torneira** não pede nada: abriu, sai água. Entra e sai; entra e responde; só entra; só sai.

```animacao
quatro-da-feira-java
```

## As quatro

| Interface | Entra | Sai | Método |
| --- | --- | --- | --- |
| `Function<T, R>` | T | R | `apply` |
| `Predicate<T>` | T | `boolean` | `test` |
| `Consumer<T>` | T | — | `accept` |
| `Supplier<T>` | — | T | `get` |

```java Feira.java
import java.util.function.*;

void main() {
    Function<String, Integer> tamanho = nome -> nome.length();
    Predicate<Integer> caro = preco -> preco > 6;
    Consumer<String> avisar = texto -> IO.println("Atenção: " + texto);
    Supplier<String> saudacao = () -> "Bom dia!";

    IO.println(tamanho.apply("coxinha"));
    IO.println(caro.test(7));
    avisar.accept("acabou o suco");
    IO.println(saudacao.get());
}
```

Rodando com `java Feira.java`:

```text saída
7
true
Atenção: acabou o suco
Bom dia!
```

Você quase nunca chama `apply` ou `test` à mão. Quem chama são os métodos que **recebem** a lambda. Conhecer os nomes serve, principalmente, para **ler a documentação**.

## Ler uma assinatura

`removeIf(Predicate<? super E> filter)`: “me dê alguém que diga sim ou não para cada item”.

`forEach(Consumer<? super T> action)`: “me dê algo para fazer com cada um”.

`computeIfAbsent(K key, Function<? super K, ? extends V> f)`: “se faltar, me diga como criar o valor a partir da chave”.

## Supplier: só se precisar

```java SoSePrecisar.java
String procurarNoArquivo() {
    IO.println("(abrindo o arquivo, demora...)");
    return "padrão";
}

void main() {
    String nome = "Bia";
    IO.println(Objects.requireNonNullElse(nome, procurarNoArquivo()));
    IO.println("--");
    IO.println(Objects.requireNonNullElseGet(nome, () -> procurarNoArquivo()));
}
```

Rodando com `java SoSePrecisar.java`:

```text saída
(abrindo o arquivo, demora...)
Bia
--
Bia
```

Na primeira, o arquivo foi aberto **à toa**: o Java calcula o argumento antes de chamar. Na segunda, foi um bilhete, “se precisar, faça assim”, e ninguém precisou.

## As parentes

| Nome | Quando |
| --- | --- |
| `BiFunction<A, B, R>` | Entram dois |
| `UnaryOperator<T>` | Entra e sai o **mesmo** tipo |
| `BinaryOperator<T>` | Dois iguais viram um: somar, o maior |
| `IntPredicate`, `ToIntFunction`… | Com `int` puro, sem converter |
| `Runnable` | Não entra nem sai nada |

Entram três coisas? Não há pronta. Crie a sua, com um nome bom, ou junte os três em um record.

- [ ] Pergunto: entra? sai?
- [ ] Leio `Predicate` como “sim ou não”
- [ ] Uso `Supplier` para o que é caro e talvez desnecessário

> [!nao] Function<Pedido, Boolean>
>
> Funciona, mas `Predicate<Pedido>` diz o que é e tem `and`, `or` e `negate` de brinde.

> [!atencao] Exceções que atrapalham
>
> Uma lambda para essas interfaces não pode lançar exceção **checada**, como a de arquivo. É preciso tratá-la dentro. O módulo de erros explica o que é isso.
