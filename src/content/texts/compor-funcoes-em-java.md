> [!definicao]
>
> **Compor** é criar uma função nova **juntando** outras já prontas. O Java dá as emendas: `and`, `or`, `negate`, `andThen`.

> [!analogia] Os trilhos de brinquedo
>
> Uma reta, uma curva, uma ponte. Cada peça é boba sozinha, e todas têm **o mesmo encaixe**. Com dez peças, você monta um oito, um círculo ou uma volta no sofá. E, se o trem descarrila sempre no mesmo ponto, você troca **aquela** peça, e não a pista inteira.

```animacao
trilhos-de-brinquedo-java
```

## Juntar perguntas

```java Perguntas.java
import java.util.function.Predicate;

record Produto(String nome, int preco, boolean gelado) { }

void main() {
    Predicate<Produto> barato = p -> p.preco() <= 5;
    Predicate<Produto> gelado = Produto::gelado;

    Predicate<Produto> paraOCalor = barato.and(gelado);
    Predicate<Produto> quente = gelado.negate();

    var cardapio = List.of(new Produto("suco", 5, true),
        new Produto("sorvete", 9, true), new Produto("pão", 2, false));

    for (var p : cardapio) {
        IO.println(p.nome() + ": calor " + paraOCalor.test(p) + ", quente " + quente.test(p));
    }
}
```

Rodando com `java Perguntas.java`:

```text saída
suco: calor true, quente false
sorvete: calor false, quente false
pão: calor false, quente true
```

`barato.and(gelado)` lê-se como português. Nenhuma das duas regras foi reescrita.

Para inverter uma referência a método, há um atalho: `Predicate.not(String::isBlank)`.

## Fazer em sequência

```java Sequencia.java
import java.util.function.Function;

void main() {
    Function<String, String> aparar = String::strip;
    Function<String, String> minusculo = String::toLowerCase;
    Function<String, String> semEspacos = s -> s.replace(' ', '-');

    var endereco = aparar.andThen(minusculo).andThen(semEspacos);

    IO.println(endereco.apply("  Bolo De Cenoura "));
    IO.println(endereco.apply("Suco"));
}
```

Rodando com `java Sequencia.java`:

```text saída
bolo-de-cenoura
suco
```

O que sai de uma entra na seguinte. Os tipos precisam encaixar: se uma devolve `Integer`, a próxima tem que receber `Integer`.

| Emenda | Faz |
| --- | --- |
| `a.andThen(b)` | **a**, depois **b** |
| `a.compose(b)` | **b**, depois **a** |
| `p.and(q)`, `p.or(q)` | As duas; qualquer uma |

Prefira `andThen`: lê-se na ordem em que acontece.

## Uma lista de regras

Funções são valores, então cabem em uma lista. Veja uma conferência de senha:

```java Regras.java
import java.util.function.Predicate;

record Regra(String aviso, Predicate<String> ok) { }

void main() {
    var regras = List.of(
        new Regra("ter 12 letras ou mais", s -> s.length() >= 12),
        new Regra("não repetir o nome", s -> !s.toLowerCase().contains("bia")),
        new Regra("não ser óbvia", s -> !Set.of("123456789012", "senhasenhasenha").contains(s)));

    for (String senha : List.of("bia2026", "girassol no quintal")) {
        IO.println(senha);
        for (Regra r : regras) {
            if (!r.ok().test(senha)) IO.println("  precisa " + r.aviso());
        }
    }
}
```

Rodando com `java Regras.java`:

```text saída
bia2026
  precisa ter 12 letras ou mais
  precisa não repetir o nome
girassol no quintal
```

Regra nova? **Uma linha** na lista. O laço não muda.

- [ ] Cada função faz uma coisa
- [ ] Dei nome às partes antes de juntar
- [ ] Uso `andThen`, na ordem da leitura

> [!nao] Compor doze coisas em uma linha
>
> Quando falha no sétimo passo, o erro não diz qual foi. Dê nome a trechos de três ou quatro.

> [!atencao] Regras que dependem da ordem
>
> Se a segunda função só funciona depois da primeira, a emenda esconde essa dependência. Junte as duas em um método com nome.
