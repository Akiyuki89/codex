> [!definicao]
>
> **Preparar, agir e conferir** é o formato de quase todo teste bem escrito. Em inglês, *Arrange, Act, Assert*, ou AAA. As três partes ficam separadas por uma linha em branco.

> [!analogia] A experiência do feijão no algodão
>
> Na aula de ciências: **prepare** o copo, o algodão e o feijão. **Faça uma coisa**: ponha água. **Confira** depois: brotou? Se você muda a água, a luz e o copo ao mesmo tempo e não brota, não aprendeu nada. Uma ação por experiência. O teste segue a mesma regra.

```animacao
feijao-no-algodao-java
```

## As três partes

```java src/main/java/cantina/Comanda.java
package cantina;

import java.util.ArrayList;
import java.util.List;

class Comanda {
    private final List<Integer> precos = new ArrayList<>();
    private boolean paga;

    void adicionar(int centavos) {
        if (paga) throw new IllegalStateException("comanda já paga");
        precos.add(centavos);
    }

    void pagar() { paga = true; }

    boolean paga() { return paga; }

    int total() { return precos.stream().mapToInt(Integer::intValue).sum(); }
}
```

```java src/test/java/cantina/ComandaTest.java
package cantina;

import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.*;

class ComandaTest {

    Comanda comanda;

    @BeforeEach
    void comandaComUmSuco() {
        comanda = new Comanda();
        comanda.adicionar(500);
    }

    @Test
    void adicionarSomaNoTotal() {
        comanda.adicionar(300);

        assertEquals(800, comanda.total());
    }

    @Test
    void pagarFechaAComanda() {
        comanda.pagar();

        assertTrue(comanda.paga());
        assertThrows(IllegalStateException.class, () -> comanda.adicionar(300));
    }

    @Nested
    @DisplayName("comanda vazia")
    class Vazia {
        @Test
        @DisplayName("tem total zero")
        void totalZero() {
            assertEquals(0, new Comanda().total());
        }
    }
}
```

Rodando com `java src/test/java/cantina/ComandaTest.java`:

```text saída
Running cantina.ComandaTest
Tests run: 3, Failures: 0, Errors: 0, Skipped: 0 -- in cantina.ComandaTest
Tests run: 3, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

No primeiro teste:

- **Preparar**: a comanda com um suco, feita no `@BeforeEach`
- **Agir**: `comanda.adicionar(300)`
- **Conferir**: o total é 800

Dá para ler sem abrir a classe `Comanda`. Esse é o objetivo.

## As marcas que ajudam

| Marca | Faz |
| --- | --- |
| `@BeforeEach` | Roda **antes de cada** teste. Para o preparo repetido |
| `@AfterEach` | Roda depois de cada um. Para limpar |
| `@BeforeAll` | Uma vez só, antes de todos. Para algo demorado |
| `@Nested` | Agrupa casos de uma mesma situação |
| `@DisplayName` | Um nome livre, com espaços e acentos |
| `@Disabled("motivo")` | Pula, por enquanto |

## Um motivo para falhar

Este teste faz coisas demais:

```java
@Test
void testaComanda() {
    var c = new Comanda();
    c.adicionar(500);
    assertEquals(500, c.total());
    c.adicionar(300);
    assertEquals(800, c.total());
    c.pagar();
    assertTrue(c.paga());
}
```

Se a segunda conferência falha, o resto nem roda, e o nome não diz o que quebrou. A dica: se o nome pede um “**e**” no meio, são dois testes.

Mais de uma asserção não é proibido. Pode haver várias sobre **o mesmo resultado**. O que se evita é agir, conferir, agir de novo, conferir de novo.

## Dar bons nomes

| Ruim | Bom |
| --- | --- |
| `teste1` | `adicionarSomaNoTotal` |
| `testPagar` | `comandaPagaRecusaNovoItem` |
| `deveFuncionar` | `cinquentaReaisExatosJaGanham` |

O bom nome tem a **situação** e o **resultado**. Quando ele aparece em vermelho, você já sabe o que quebrou.

- [ ] Consigo apontar as três partes
- [ ] Há uma ação só
- [ ] O nome conta a situação e o resultado

> [!nao] Preparo à vista
>
> `@BeforeEach` é bom para o que é igual em todos. O detalhe que **explica** o caso fica dentro do teste. Se o leitor precisa rolar a tela para entender o 800, traga o número para perto.

> [!atencao] Lógica dentro do teste
>
> Um `if` ou uma conta no teste pode ter o mesmo defeito do código. Escreva o resultado **na mão**: `800`, e não `500 + 300 * fator`.
