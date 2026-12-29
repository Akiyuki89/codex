> [!definicao]
>
> Um teste com **mocks demais** descreve cada passo interno do código. Ele deixa de responder “funciona?” e passa a responder “está escrito do jeito que eu copiei?”.

> [!analogia] O fiscal da receita
>
> Um fiscal quer saber se o bolo é bom. Um jeito é **comer** uma fatia. Outro é ficar na cozinha com uma prancheta: “pegou o ovo com a mão direita, ok; mexeu doze vezes, ok”. Se a cozinheira trocar a colher pela batedeira, o segundo fiscal **reprova** um bolo delicioso. E, se o forno estiver desligado, ele **aprova** um bolo cru, porque todos os passos foram seguidos.

```animacao
fiscal-da-receita-java
```

## O fiscal de prancheta em ação

```java src/main/java/cantina/Conta.java
package cantina;

import java.util.List;

interface Tabela { int preco(String produto); }

class Conta {
    private final Tabela tabela;

    Conta(Tabela tabela) { this.tabela = tabela; }

    int total(List<String> pedido) {
        int soma = 0;
        for (String produto : pedido) soma += tabela.preco(produto);
        return soma;
    }
}
```

```java src/test/java/cantina/ContaTest.java
package cantina;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

import java.util.List;
import org.junit.jupiter.api.Test;

class ContaTest {

    @Test
    void confereOsPassos() {
        Tabela tabela = mock();
        when(tabela.preco(anyString())).thenReturn(500);

        new Conta(tabela).total(List.of("suco", "suco"));

        verify(tabela, times(2)).preco("suco");
    }

    @Test
    void confereOResultado() {
        Tabela tabela = produto -> 500;

        assertThat(new Conta(tabela).total(List.of("suco", "suco"))).isEqualTo(1000);
    }
}
```

Os dois passam. Agora alguém **melhora** o código: agrupa os produtos iguais e pergunta o preço uma vez só. O total continua certo:

```text saída
Running cantina.ContaTest
Tests run: 2, Failures: 1, Errors: 0, Skipped: 0 <<< FAILURE -- in cantina.ContaTest
cantina.ContaTest.confereOsPassos <<< FAILURE
org.mockito.exceptions.verification.TooFewActualInvocations: 
tabela.preco("suco");
Wanted 2 times:
-> at cantina.ContaTest.confereOsPassos(ContaTest.java:19)
But was 1 time:
-> at cantina.Conta.lambda$total$2(Conta.java:15)
	at cantina.ContaTest.confereOsPassos(ContaTest.java:19)
Tests run: 2, Failures: 1, Errors: 0, Skipped: 0
BUILD FAILURE
```

Só `confereOsPassos` reclamou, de um código **correto**. Em seguida, alguém comete um erro de verdade e esquece de multiplicar pela quantidade... O teste dos passos continuaria reclamando da mesma coisa, sem dizer nada sobre o total. Quem avisa é `confereOResultado`.

## Sinais de exagero

- O teste tem mais linhas de `when` do que de conferência
- Um mock devolve outro mock, que devolve outro
- Toda mudança interna quebra dez testes
- Há `verify` para chamadas que só **leem** dados
- O teste é uma cópia do código, em outra ordem

## O que usar no lugar

| Você ia simular | Melhor |
| --- | --- |
| Um `record`, uma lista, uma data | O objeto de verdade |
| Outra classe com regra de negócio | A classe de verdade. São rápidas |
| O repositório | Um fake em memória |
| O banco | Um banco de verdade, com Testcontainers |
| Um serviço pela rede | WireMock |
| Enviar e-mail, cobrar cartão | **Aqui sim**, mock |

Sobram poucos mocks, nas **bordas**: onde o seu sistema fala com o mundo.

## Muitos mocks são um recado

Se uma classe precisa de sete mocks para ser testada, o teste não está errado. Está mostrando que a classe **depende de coisas demais**. Uma saída comum é separar em duas:

1. Uma parte que **decide**, só com contas e regras. Recebe dados, devolve dados. Não precisa de mock nenhum
2. Uma parte que **faz**, que busca, grava e envia. É curta, e poucos testes bastam

- [ ] Se eu reescrever o método sem mudar o resultado, os testes passam
- [ ] Todo `verify` é de algo que sai do sistema
- [ ] Consigo ler o teste sem abrir a classe

> [!nao] Não simule o que não é seu
>
> Simular a classe interna de uma biblioteca é adivinhar como ela funciona. Crie uma interface sua, com os poucos métodos que você usa, e simule essa.

> [!atencao] Trocar por “nunca use mocks”
>
> O extremo oposto também dói: testes que sobem o sistema inteiro para conferir uma soma. A pergunta útil é sempre: este teste vai falhar **só** quando houver um defeito?
