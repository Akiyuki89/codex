> [!definicao]
>
> O **AssertJ** é uma biblioteca de asserções. Você escreve `assertThat(valor)` e continua a frase com o que espera dele. O JUnit continua rodando os testes.

> [!analogia] O boletim com comentário
>
> Um professor devolve a prova com um **X vermelho**. O aluno sabe que errou, e só. Outro escreve: “você listou três capitais, **faltou** Manaus e **sobrou** Campinas”. Com o mesmo erro, o segundo aluno já sabe o que estudar. O AssertJ é o segundo professor.

```animacao
prova-comentada-java
```

## A mesma conferência, duas mensagens

```java src/main/java/cantina/Cardapio.java
package cantina;

import java.util.List;

class Cardapio {
    static List<String> doDia() {
        return List.of("suco", "bolo", "coxinha");
    }
}
```

```java src/test/java/cantina/CardapioTest.java
package cantina;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class CardapioTest {

    @Test
    void comJUnit() {
        assertTrue(Cardapio.doDia().contains("pastel"));
    }

    @Test
    void comAssertJ() {
        assertThat(Cardapio.doDia()).contains("suco", "pastel");
    }
}
```

Os dois testes vão falhar, porque não há pastel hoje. Compare o que cada um conta:

```text saída
Running cantina.FrasesTest
Tests run: 2, Failures: 0, Errors: 0, Skipped: 0 -- in cantina.FrasesTest
Running cantina.CardapioTest
Tests run: 2, Failures: 2, Errors: 0, Skipped: 0 <<< FAILURE -- in cantina.CardapioTest
cantina.CardapioTest.comJUnit <<< FAILURE
org.opentest4j.AssertionFailedError: expected: <true> but was: <false>
	at cantina.CardapioTest.comJUnit(CardapioTest.java:12)

cantina.CardapioTest.comAssertJ <<< FAILURE
java.lang.AssertionError: 

Expecting ListN:
  ["suco", "bolo", "coxinha"]
to contain:
  ["suco", "pastel"]
but could not find the following element(s):
  ["pastel"]

	at cantina.CardapioTest.comAssertJ(CardapioTest.java:17)

Tests run: 4, Failures: 2, Errors: 0, Skipped: 0
BUILD FAILURE
```

O primeiro diz “esperava true, veio false”. Você precisa abrir o código e investigar. O segundo mostra a lista inteira e diz **o que faltou**.

## Frases prontas

Com `import static org.assertj.core.api.Assertions.assertThat;`:

```java src/test/java/cantina/FrasesTest.java
package cantina;

import static org.assertj.core.api.Assertions.assertThat;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;

class FrasesTest {

    record Produto(String nome, int preco) { }

    @Test
    void textoENumero() {
        assertThat("Bolo de cenoura").startsWith("Bolo").contains("cenoura").hasSize(15);
        assertThat(7).isPositive().isBetween(1, 10);
        assertThat(new BigDecimal("5.50")).isEqualByComparingTo("5.5");
        assertThat(LocalDate.of(2026, 12, 29)).isBefore(LocalDate.of(2027, 1, 1));
        assertThat(Optional.of("Bia")).contains("Bia");
    }

    @Test
    void listaDeProdutos() {
        var lista = List.of(new Produto("suco", 500), new Produto("bolo", 650));

        assertThat(lista)
            .hasSize(2)
            .extracting(Produto::nome)
            .containsExactly("suco", "bolo");

        assertThat(lista).allMatch(p -> p.preco() > 0);
    }
}
```

Rodando com `java src/test/java/cantina/FrasesTest.java`:

```text saída
Running cantina.FrasesTest
Tests run: 2, Failures: 0, Errors: 0, Skipped: 0 -- in cantina.FrasesTest
Tests run: 2, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

`extracting` pega só um pedaço de cada item, e aí a comparação fica curta.

## Para listas, escolha a palavra certa

| Método | Exige |
| --- | --- |
| `contains(a, b)` | Tem esses, pode ter outros |
| `containsExactly(a, b)` | Só esses, **nessa ordem** |
| `containsExactlyInAnyOrder(a, b)` | Só esses, em qualquer ordem |
| `containsOnly(a, b)` | Só esses valores, repetidos ou não |
| `isEmpty()` | Nenhum |

Se a ordem não importa para a regra, não a exija. Um teste que cobra demais quebra sem motivo.

## Contar o contexto

Dentro de um laço, ou com valores parecidos, dê um nome com `as`, **antes** da conferência:

```java
assertThat(total).as("total da mesa 4").isEqualTo(800);
```

Se falhar, a mensagem começa com `[total da mesa 4]`.

## Várias de uma vez

Normalmente o teste para na primeira falha. Com `assertSoftly`, ele confere todas e mostra a lista completa:

```java
SoftAssertions.assertSoftly(s -> {
    s.assertThat(cliente.nome()).isEqualTo("Bia");
    s.assertThat(cliente.pontos()).isEqualTo(12);
});
```

- [ ] A falha se explica sem abrir o código
- [ ] Exijo ordem só quando a ordem é a regra
- [ ] O projeto usa **um** estilo de asserção

> [!nao] Dinheiro com BigDecimal
>
> `isEqualTo` usa `equals`, e para o `BigDecimal` 5.50 é diferente de 5.5. Use `isEqualByComparingTo`.

> [!atencao] Esquecer a segunda metade
>
> `assertThat(lista.contains("suco"));` compila, roda e **não confere nada**. Falta dizer o que você espera: `.isTrue()`, ou melhor, `assertThat(lista).contains("suco")`.
