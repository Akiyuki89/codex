> [!definicao]
>
> O **Mockito** é uma biblioteca que cria **objetos de mentira** para testes. Eles têm os mesmos métodos do objeto verdadeiro, mas respondem o que o teste combinou.

> [!analogia] O ator que faz o cliente
>
> No treinamento da cantina, a Lia chama um amigo para fingir que é **cliente**. Ele recebe um papel: “se perguntarem o tamanho, diga grande”. O funcionário novo treina de verdade, sem cliente de verdade e sem dinheiro de verdade. No fim, a Lia pergunta ao amigo: “ele **ofereceu** a sobremesa?”. O Mockito cria esse amigo. `when` é o papel. `verify` é a pergunta do fim.

```animacao
ator-cliente-java
```

## A classe que depende de outras

O caixa cobra pelo cartão, usando uma máquina, e avisa o cliente. No teste, você não quer cobrar ninguém:

```java src/main/java/cantina/Caixa.java
package cantina;

interface Maquininha { boolean cobrar(String cartao, int centavos); }

interface Avisos { void enviar(String cliente, String texto); }

class Caixa {
    private final Maquininha maquininha;
    private final Avisos avisos;

    Caixa(Maquininha maquininha, Avisos avisos) {
        this.maquininha = maquininha;
        this.avisos = avisos;
    }

    boolean fechar(String cliente, String cartao, int centavos) {
        if (!maquininha.cobrar(cartao, centavos)) return false;
        avisos.enviar(cliente, "Pago: " + centavos + " centavos");
        return true;
    }
}
```

Repare que o `Caixa` **recebe** as duas pelo construtor. É isso que permite trocá-las no teste.

## O teste

```java src/test/java/cantina/CaixaTest.java
package cantina;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class CaixaTest {

    @Mock Maquininha maquininha;
    @Mock Avisos avisos;
    @InjectMocks Caixa caixa;

    @Test
    void cartaoAceitoAvisaOCliente() {
        when(maquininha.cobrar("1234", 800)).thenReturn(true);

        boolean pagou = caixa.fechar("Bia", "1234", 800);

        assertThat(pagou).isTrue();
        verify(avisos).enviar("Bia", "Pago: 800 centavos");
    }

    @Test
    void cartaoRecusadoNaoAvisaNinguem() {
        when(maquininha.cobrar("1234", 800)).thenReturn(false);

        boolean pagou = caixa.fechar("Bia", "1234", 800);

        assertThat(pagou).isFalse();
        verifyNoInteractions(avisos);
    }
}
```

Rodando com `java src/test/java/cantina/CaixaTest.java`:

```text saída
Running cantina.CaixaTest
Tests run: 2, Failures: 0, Errors: 0, Skipped: 0 -- in cantina.CaixaTest
Tests run: 2, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

| Peça | Faz |
| --- | --- |
| `@ExtendWith(MockitoExtension.class)` | Liga o Mockito nesta classe de teste |
| `@Mock` | Cria o objeto de mentira |
| `@InjectMocks` | Cria o objeto **de verdade**, entregando os de mentira |
| `when(x).thenReturn(y)` | “Se chamarem assim, responda isto” |
| `verify(x).metodo(...)` | “Confira que chamaram assim” |

## Quando a combinação não bate

Um mock que ninguém ensinou responde o **vazio** do tipo: `false`, `0`, `null` ou lista vazia. E se o código chama com outro valor, o Mockito reclama. Este teste combinou 800 e chamou com 900:

```java src/test/java/cantina/TrocadoTest.java
package cantina;

import static org.mockito.Mockito.*;

import org.junit.jupiter.api.Test;

class TrocadoTest {
    @Test
    void valorErrado() {
        Avisos avisos = mock(Avisos.class);
        avisos.enviar("Bia", "Pago: 900 centavos");

        verify(avisos).enviar("Bia", "Pago: 800 centavos");
    }
}
```

Rodando com `java src/test/java/cantina/TrocadoTest.java`:

```text saída
cantina.TrocadoTest.valorErrado <<< FAILURE
Argument(s) are different! Wanted:
avisos.enviar("Bia", "Pago: 800 centavos");
-> at cantina.TrocadoTest.valorErrado(TrocadoTest.java:13)
Actual invocations have different arguments at position [1]:
avisos.enviar("Bia", "Pago: 900 centavos");
-> at cantina.TrocadoTest.valorErrado(TrocadoTest.java:11)
	at cantina.TrocadoTest.valorErrado(TrocadoTest.java:13)
```

A mensagem mostra o que ele queria e o que veio, lado a lado.

## Mais combinações

```java
when(maquininha.cobrar(anyString(), anyInt())).thenReturn(true);       // qualquer valor
when(maquininha.cobrar(eq("9999"), anyInt())).thenThrow(new RuntimeException("sem sinal"));
verify(avisos, times(2)).enviar(any(), any());
verify(avisos, never()).enviar(eq("Rui"), any());
```

Uma regra que confunde: se **um** argumento usa `any...`, **todos** precisam usar. O valor fixo vira `eq("9999")`.

## O aviso no Java novo

No Java 21 ou mais, você pode ver `Mockito is currently self-attaching`. O Mockito se conecta à máquina virtual durante a execução, e o Java vai deixar de permitir isso. A correção é declarar no `pom.xml`, nos plugins `maven-dependency-plugin` (tarefa `properties`) e `maven-surefire-plugin`:

```xml
<argLine>-javaagent:${org.mockito:mockito-core:jar}</argLine>
```

A documentação do Mockito traz o trecho completo.

- [ ] A classe testada é de verdade
- [ ] Só simulo o que ela **recebe** de fora
- [ ] Confiro o resultado, e uso `verify` só quando a chamada **é** o resultado

> [!nao] Não simule tudo
>
> Um `record`, uma lista ou uma regra simples se usam de verdade. Simular `List` para testar uma soma é mais difícil de ler e prova menos.

> [!atencao] Testar o próprio mock
>
> Se o teste ensina o mock a devolver 8 e depois confere que o mock devolveu 8, ele não passou pelo seu código. Procure no teste: onde está a classe de verdade?
