> [!definicao]
>
> O **JUnit** é a ferramenta de testes mais usada em Java. Ele encontra os métodos marcados com `@Test`, roda cada um e conta quantos passaram.

> [!analogia] O teste do interfone
>
> Antes de entregar o prédio, o técnico tem uma lista: apartamento 11, 12, 13. Em cada um, **aperta** o botão e **confere** se tocou naquele. Se o 12 toca no 13, ele anota “12: esperava 12, tocou 13” e **continua** com os outros. O JUnit é esse técnico. Cada `@Test` é um botão da lista.

```animacao
interfone-java
```

## Preparar o projeto

Acrescente ao `pom.xml`:

```xml
<dependencies>
  <dependency>
    <groupId>org.junit.jupiter</groupId>
    <artifactId>junit-jupiter</artifactId>
    <version>6.1.3</version>
    <scope>test</scope>
  </dependency>
</dependencies>
```

O escopo `test` impede que o JUnit vá para o cliente. *Jupiter* é o nome da parte do JUnit em que você escreve os testes.

O código a testar, ainda com o defeito do `>`:

```java src/main/java/cantina/Desconto.java
package cantina;

class Desconto {
    static int aplicar(int centavos) {
        return centavos > 5000 ? centavos * 90 / 100 : centavos;
    }
}
```

O teste, em **outra pasta** e no **mesmo pacote**:

```java src/test/java/cantina/DescontoTest.java
package cantina;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

class DescontoTest {

    @Test
    void compraPequenaPagaOPrecoCheio() {
        assertEquals(1000, Desconto.aplicar(1000));
    }

    @Test
    void compraGrandeGanhaDezPorCento() {
        assertEquals(5400, Desconto.aplicar(6000));
    }

    @Test
    void cinquentaReaisExatosJaGanham() {
        assertEquals(4500, Desconto.aplicar(5000));
    }
}
```

| Parte | Quer dizer |
| --- | --- |
| `DescontoTest` | Nome da classe com `Test` no fim. O Maven procura por isso |
| `@Test` | “Rode este método” |
| Nome do método | O caso, em português. É o que aparece quando falha |
| `assertEquals(a, b)` | “Tem que ser igual”. O **esperado** vem primeiro |

*Assert* é “afirmar”. Por isso chamam essas linhas de **asserções**.

## Rodar

```bash
mvn test
```

A saída, resumida:

```text saída
Running cantina.DescontoTest
Tests run: 3, Failures: 1, Errors: 0, Skipped: 0 <<< FAILURE -- in cantina.DescontoTest
cantina.DescontoTest.cinquentaReaisExatosJaGanham <<< FAILURE
org.opentest4j.AssertionFailedError: expected: <4500> but was: <5000>
	at cantina.DescontoTest.cinquentaReaisExatosJaGanham(DescontoTest.java:21)

Tests run: 3, Failures: 1, Errors: 0, Skipped: 0
BUILD FAILURE
```

Leia com calma, porque é assim que todo teste quebrado fala:

1. Qual falhou: `cinquentaReaisExatosJaGanham`
2. O que houve: esperava 4500, veio 5000
3. Onde: a linha do teste
4. Os outros dois rodaram e passaram. Um que falha não impede os demais

E o Maven **parou** o build. Com teste quebrado, nada é empacotado.

## Consertar

Troque `>` por `>=` e rode de novo:

```text saída
Running cantina.DescontoTest
Tests run: 3, Failures: 0, Errors: 0, Skipped: 0 -- in cantina.DescontoTest
Tests run: 3, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

## Asserções mais usadas

| Asserção | Confere |
| --- | --- |
| `assertEquals(esperado, veio)` | São iguais, com `equals` |
| `assertTrue(condicao)` | É verdade |
| `assertNull(valor)` | É null |
| `assertThrows(Tipo.class, () -> ...)` | Lançou aquela exceção |

## Um teste não depende do outro

O JUnit cria um **objeto novo** da classe para cada `@Test`. O que um mudou nos campos, o outro não vê. E não promete a ordem em que rodam. Se um teste só passa depois de outro, os dois estão errados.

- [ ] A classe termina em `Test` e está em `src/test/java`
- [ ] O nome do método conta o caso
- [ ] Vi o teste **falhar** pelo menos uma vez

> [!nao] JUnit 5 e 6
>
> O 6 pede Java 17 ou mais e se escreve igual ao 5: os pacotes continuam sendo `org.junit.jupiter`. Se você vir `import org.junit.Test`, sem `jupiter`, é o antigo JUnit 4.

> [!atencao] Trocar a ordem
>
> `assertEquals(Desconto.aplicar(5000), 4500)` funciona, só que a mensagem sai ao contrário: “esperava 5000, veio 4500”. Quem lê vai procurar o defeito no lugar errado.
