> [!definicao]
>
> Dois casos parecem difíceis de testar: um método que deve **falhar**, e um que depende da **hora**. Para o primeiro há uma asserção pronta. Para o segundo, você entrega ao código um relógio que você controla.

> [!analogia] O filme com relógio de cena
>
> No cinema, a cena se passa à meia-noite. Ninguém espera a meia-noite para filmar: a produção põe na parede um **relógio de cena**, parado na hora do roteiro. Dá para filmar às três da tarde, dez vezes, e o relógio marca sempre meia-noite. No teste é igual. Em vez de esperar o domingo, você entrega um relógio parado no domingo.

```animacao
relogio-de-cena-java
```

## O erro certo

```java src/main/java/cantina/Estoque.java
package cantina;

class Estoque {
    private int quantidade = 3;

    void retirar(int pedido) {
        if (pedido > quantidade) {
            throw new IllegalStateException("só há " + quantidade + ", pediram " + pedido);
        }
        quantidade -= pedido;
    }

    int quantidade() { return quantidade; }
}
```

```java src/test/java/cantina/EstoqueTest.java
package cantina;

import static org.assertj.core.api.Assertions.*;

import org.junit.jupiter.api.Test;

class EstoqueTest {

    @Test
    void recusaMaisDoQueTem() {
        var estoque = new Estoque();

        assertThatThrownBy(() -> estoque.retirar(5))
            .isInstanceOf(IllegalStateException.class)
            .hasMessage("só há 3, pediram 5");

        assertThat(estoque.quantidade()).isEqualTo(3);
    }
}
```

A chamada vai dentro de `() -> ...` para que o AssertJ possa executá-la **e pegar** a exceção. Sem isso, ela derrubaria o teste antes.

A última linha é a que muita gente esquece: depois da recusa, o estoque **continua com 3**.

## O problema do relógio

A cantina fecha aos domingos:

```java
boolean aberta() {
    return LocalDate.now().getDayOfWeek() != DayOfWeek.SUNDAY;
}
```

Como testar? Hoje o teste passa. No domingo, quebra, sem ninguém ter mudado o código. O `now()` é uma dependência escondida.

A saída é o `Clock`, a classe de relógio do Java. O código **recebe** um:

```java src/main/java/cantina/Horario.java
package cantina;

import java.time.*;

class Horario {
    private final Clock relogio;

    Horario(Clock relogio) { this.relogio = relogio; }

    boolean aberta() {
        var agora = LocalDateTime.now(relogio);
        return agora.getDayOfWeek() != DayOfWeek.SUNDAY
            && agora.getHour() >= 10 && agora.getHour() < 18;
    }
}
```

No programa, `new Horario(Clock.systemDefaultZone())`, o relógio de verdade. No teste, um parado:

```java src/test/java/cantina/HorarioTest.java
package cantina;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.*;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class HorarioTest {

    static final ZoneId SAO_PAULO = ZoneId.of("America/Sao_Paulo");

    @ParameterizedTest(name = "{0} -> aberta: {1}")
    @CsvSource({
        "2026-12-29T09:59, false",
        "2026-12-29T10:00, true",
        "2026-12-29T17:59, true",
        "2026-12-29T18:00, false",
        "2026-12-27T12:00, false"
    })
    void abreDasDezAsDezoitoMenosDomingo(LocalDateTime momento, boolean esperado) {
        var parado = Clock.fixed(momento.atZone(SAO_PAULO).toInstant(), SAO_PAULO);

        assertThat(new Horario(parado).aberta()).isEqualTo(esperado);
    }
}
```

Rodando com `java src/test/java/cantina/HorarioTest.java`:

```text saída
Running cantina.HorarioTest
Tests run: 5, Failures: 0, Errors: 0, Skipped: 0 -- in cantina.HorarioTest
Running cantina.EstoqueTest
Tests run: 1, Failures: 0, Errors: 0, Skipped: 0 -- in cantina.EstoqueTest
Tests run: 6, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

O dia 27 de dezembro de 2026 é um domingo. Este teste vai dar o mesmo resultado daqui a dez anos.

## Outras coisas que mudam sozinhas

O relógio é um exemplo de um problema maior: tudo o que **varia sem você mandar**.

| Fonte | Entregue ao código |
| --- | --- |
| Hora | `Clock` |
| Sorteio | `RandomGenerator` com semente fixa |
| Identificador único | Um `Supplier<UUID>` |
| Idioma e fuso da máquina | `Locale` e `ZoneId` explícitos |

## E o tempo de execução?

Para algo que não pode travar, há um limite:

```java
assertTimeoutPreemptively(Duration.ofSeconds(2), () -> servico.buscar("suco"));
```

Use com folga. O servidor de testes é mais lento que o seu computador, e um limite apertado vira alarme falso. Isso evita travar, e não mede desempenho.

- [ ] Todo `throw` do código tem um teste
- [ ] Conferi que nada mudou depois do erro
- [ ] Nenhum `now()` sem `Clock` em regra de negócio

> [!nao] Esperar algo acontecer
>
> Se um resultado chega depois, em outra thread, não use `Thread.sleep(3000)`. Uma biblioteca como a Awaitility pergunta várias vezes até acontecer, com um limite. O teste termina assim que pode.

> [!atencao] Conferir só o tipo
>
> `IllegalStateException` pode vir de outro lugar, por outro motivo, e o teste passa enganado. Confira também a mensagem, ou um dado dentro da exceção.
