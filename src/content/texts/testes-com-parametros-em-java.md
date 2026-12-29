> [!definicao]
>
> Um **teste com parâmetros** é um método que roda várias vezes, uma para cada conjunto de valores. Serve para conferir a **mesma regra** em muitos casos.

> [!analogia] A régua do parque
>
> No portão do brinquedo há uma régua: a partir de 1,20 m, pode entrar. O funcionário não inventa um teste novo para cada criança. É a **mesma pergunta**, com alturas diferentes. E ele presta mais atenção em quem está **perto da linha**: 1,19, 1,20 e 1,21. Ninguém erra com um adulto de 1,80.

```animacao
regua-do-parque-java
```

## Uma tabela de casos

```java src/main/java/cantina/Desconto.java
package cantina;

class Desconto {
    static int aplicar(int centavos) {
        if (centavos < 0) throw new IllegalArgumentException("valor negativo: " + centavos);
        return centavos >= 5000 ? centavos * 90 / 100 : centavos;
    }
}
```

```java src/test/java/cantina/DescontoTest.java
package cantina;

import static org.assertj.core.api.Assertions.*;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.*;

class DescontoTest {

    @ParameterizedTest(name = "{0} centavos vira {1}")
    @CsvSource({
        "0,    0",
        "1000, 1000",
        "4999, 4999",
        "5000, 4500",
        "5001, 4500",
        "6000, 5400"
    })
    void aplicaDesconto(int compra, int esperado) {
        assertThat(Desconto.aplicar(compra)).isEqualTo(esperado);
    }

    @ParameterizedTest
    @ValueSource(ints = { -1, -5000 })
    void recusaNegativo(int compra) {
        assertThatThrownBy(() -> Desconto.aplicar(compra)).hasMessageContaining("negativo");
    }
}
```

Rodando com `java src/test/java/cantina/DescontoTest.java`:

```text saída
Running cantina.DescontoTest
Tests run: 8, Failures: 0, Errors: 0, Skipped: 0 -- in cantina.DescontoTest
Tests run: 8, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

Dois métodos, **oito** testes. Cada linha da tabela conta como um.

Olhe os valores escolhidos: `4999`, `5000` e `5001`. São os três em volta da linha. Testar 6000, 7000 e 8000 seria repetir o mesmo caso.

## Quando uma linha falha

Suponha que alguém escreva `>` no lugar de `>=`:

```text saída
Running cantina.DescontoTest
Tests run: 6, Failures: 1, Errors: 0, Skipped: 0 <<< FAILURE -- in cantina.DescontoTest
cantina.DescontoTest.aplicaDesconto(int, int)[4] <<< FAILURE
org.opentest4j.AssertionFailedError: 
expected: 4500
 but was: 5000
	at cantina.DescontoTest.aplicaDesconto(DescontoTest.java:20)
Tests run: 6, Failures: 1, Errors: 0, Skipped: 0
BUILD FAILURE
```

O `[4]` diz que foi a **quarta linha** da tabela, a do `5000`. As outras cinco passaram. O nome bonito que você deu em `name` aparece na IDE e nos relatórios.

## De onde vêm os valores

| Anotação | Para |
| --- | --- |
| `@ValueSource(ints = {1, 2})` | Um valor por vez |
| `@CsvSource({"a, 1", "b, 2"})` | Entrada e resultado, em texto |
| `@CsvFileSource(resources = "/casos.csv")` | Tabela grande, em arquivo |
| `@EnumSource(Tamanho.class)` | Todos os valores de um enum |
| `@NullAndEmptySource` | null e texto vazio |
| `@MethodSource("casos")` | Objetos montados por um método |

Quando os casos são objetos, use o último:

```java
static Stream<Arguments> casos() {
    return Stream.of(
        arguments(List.of(), 0),
        arguments(List.of(500, 300), 800));
}

@ParameterizedTest
@MethodSource("casos")
void somaOsPrecos(List<Integer> precos, int total) { ... }
```

## Quando não usar

Se dentro do teste aparece `if (caso == 3)`, as linhas não são a mesma regra. Separe. Um teste parametrizado também esconde o **porquê** de cada caso. Se um valor merece explicação, dê a ele um `@Test` com nome próprio, ou uma coluna de descrição na tabela:

```java
@CsvSource({
    "exatos cinquenta reais, 5000, 4500",
    "um centavo abaixo,      4999, 4999"
})
```

- [ ] A tabela tem os valores em volta de cada limite
- [ ] Tem zero, vazio e o maior valor possível
- [ ] Não há `if` dentro do teste

> [!nao] Todos os valores de um enum
>
> `@EnumSource` tem um bônus: quando alguém cria um valor novo no enum, o teste já o inclui, e acusa se ninguém tratou.

> [!atencao] Calcular o esperado
>
> Escrever `isEqualTo(compra * 90 / 100)` repete a conta do código. Se a conta estiver errada, o teste erra junto e passa. Escreva o número pronto na tabela.
