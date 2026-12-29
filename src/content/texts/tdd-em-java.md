> [!definicao]
>
> **TDD** (*Test-Driven Development*) é escrever o teste **antes** do código que ele confere. Funciona em ciclos curtos de três passos: vermelho, verde, arrumar.

> [!analogia] O marceneiro e o vão da porta
>
> O marceneiro não faz a porta e depois procura um vão. Ele primeiro **mede o vão**. Depois corta a madeira até caber. Encaixou? Aí ele **lixa**. Nessa ordem ele sabe a hora de parar de cortar: quando encaixa. O teste é o vão. O código é a porta. Lixar é arrumar o código com a segurança de que ela continua cabendo.

```animacao
vao-da-porta-java
```

## O ciclo

**Um passo de TDD**

```fluxo
escrever um teste que falha -> fazer passar -> arrumar -> próximo teste
```

| Passo | Pergunta | Não faça |
| --- | --- | --- |
| **Vermelho** | O que quero que aconteça? | Escrever dez testes de uma vez |
| **Verde** | Qual o jeito mais simples de passar? | Pensar no futuro |
| **Arrumar** | Dá para ler melhor? | Mudar o resultado |

## Na prática: a fidelidade da cantina

A regra: a cada 10 cafés, um é grátis.

**Volta 1, vermelho.** O caso mais simples que existe:

```java src/test/java/cantina/FidelidadeTest.java
package cantina;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class FidelidadeTest {
    @Test
    void semCafeNaoHaGratis() {
        assertThat(Fidelidade.gratis(0)).isZero();
    }
}
```

Rodando com `java src/test/java/cantina/FidelidadeTest.java`:

```text saída
[ERROR] src/test/java/cantina/FidelidadeTest.java:[10,20] cannot find symbol
```

Nem compila, porque a classe não existe. Isso **já é** o vermelho. E você acabou de decidir como ela será usada: nome, parâmetro e retorno.

**Volta 1, verde.** O mínimo:

```java src/main/java/cantina/Fidelidade.java
package cantina;

class Fidelidade {
    static int gratis(int cafes) {
        return 0;
    }
}
```

Rodando com `java src/main/java/cantina/Fidelidade.java`:

```text saída
Tests run: 1, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

Parece trapaça. É um passo honesto: o código faz **tudo o que foi pedido até agora**. Quem vai obrigá-lo a crescer é o próximo teste.

**Volta 2, vermelho.** Mais dois casos, um deles na borda:

```java src/test/java/cantina/FidelidadeTest.java
package cantina;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class FidelidadeTest {
    @ParameterizedTest
    @CsvSource({ "0, 0", "9, 0", "10, 1", "25, 2" })
    void umGratisACadaDez(int cafes, int gratis) {
        assertThat(Fidelidade.gratis(cafes)).isEqualTo(gratis);
    }
}
```

Rodando com `java src/test/java/cantina/FidelidadeTest.java`:

```text saída
Tests run: 4, Failures: 2, Errors: 0, Skipped: 0
BUILD FAILURE
```

**Volta 2, verde e arrumar:**

```java src/main/java/cantina/Fidelidade.java
package cantina;

class Fidelidade {
    private static final int CAFES_POR_BRINDE = 10;

    static int gratis(int cafes) {
        return cafes / CAFES_POR_BRINDE;
    }
}
```

Rodando com `java src/main/java/cantina/Fidelidade.java`:

```text saída
Tests run: 4, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

O número 10 ganhou nome na hora de arrumar. Rodei de novo, e continua verde.

## Por que nessa ordem

- **Você vê o teste falhar.** Um teste que nunca falhou pode estar quebrado
- **O código nasce fácil de usar**, porque o primeiro a usá-lo foi o teste
- **Você sabe quando parar.** Passou tudo e não há outro caso? Acabou
- **Arrumar deixa de dar medo**

## Quando ajuda e quando atrapalha

| Ajuda muito | Ajuda pouco |
| --- | --- |
| Regras e contas | Desenhar uma tela |
| Consertar defeito: primeiro o teste que o mostra | Experimentar uma biblioteca nova |
| Código com muitos casos | Um script que roda uma vez |

Para o segundo grupo, explore à vontade, jogue fora e só então escreva com testes.

- [ ] Vi cada teste falhar **pelo motivo certo**
- [ ] Cada volta leva poucos minutos
- [ ] Não pulei o passo de arrumar

> [!nao] Não é tudo ou nada
>
> Muita gente experiente usa TDD nas regras difíceis e escreve o teste logo depois no resto. O que não se negocia é terminar com teste.

> [!atencao] Esquecer o terceiro passo
>
> Vermelho, verde, vermelho, verde. Em um mês o código funciona e ninguém entende. O passo de arrumar é o que mantém a casa em pé.
