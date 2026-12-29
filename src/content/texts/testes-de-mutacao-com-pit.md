> [!definicao]
>
> **Teste de mutação** mede a qualidade dos **testes**. A ferramenta muda uma coisa pequena no código, como trocar `>` por `>=`, e roda os testes. Se nenhum falhar, eles não perceberam o defeito.

> [!analogia] O exercício de incêndio
>
> Como saber se o alarme funciona? Olhar para ele na parede não basta. Alguém sopra **fumaça de mentira** perto do sensor e espera. Tocou: ótimo. Não tocou: melhor descobrir hoje. O PIT sopra fumaça no seu código, um pouquinho em cada canto. Os testes são os sensores.

```animacao
fumaca-de-mentira-java
```

## Testes que parecem bons

```xml
<plugin>
  <groupId>org.pitest</groupId>
  <artifactId>pitest-maven</artifactId>
  <version>1.31.1</version>
  <dependencies>
    <dependency>
      <groupId>org.pitest</groupId>
      <artifactId>pitest-junit5-plugin</artifactId>
      <version>1.2.3</version>
    </dependency>
  </dependencies>
</plugin>
```

```java src/main/java/cantina/Desconto.java
package cantina;

class Desconto {
    static int aplicar(int centavos) {
        if (centavos >= 5000) {
            return centavos * 90 / 100;
        }
        return centavos;
    }
}
```

```java src/test/java/cantina/DescontoTest.java
package cantina;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class DescontoTest {
    @Test
    void compraPequena() {
        assertThat(Desconto.aplicar(1000)).isEqualTo(1000);
    }

    @Test
    void compraGrande() {
        assertThat(Desconto.aplicar(6000)).isLessThan(6000);
    }
}
```

A cobertura aqui é **100%**, de linhas e de ramos. Agora, a fumaça:

```bash
mvn test-compile org.pitest:pitest-maven:mutationCoverage
```

O relatório bonito fica em `target/pit-reports`. A lista dos mutantes, resumida:

```text saída
linha 5  ConditionalsBoundary             SURVIVED
linha 5  NegateConditionals               KILLED
linha 6  Math                             KILLED
linha 6  Math                             SURVIVED
linha 6  PrimitiveReturns                 SURVIVED
linha 8  PrimitiveReturns                 KILLED
```

*KILLED* é mutante **morto**: algum teste falhou, como devia. *SURVIVED* é mutante **vivo**: o código foi estragado e ninguém notou.

## Ler os sobreviventes

- **ConditionalsBoundary, linha 5.** Trocou `>=` por `>`. Nenhum teste usa exatamente 5000, então ninguém notou
- **Math, linha 6.** Trocou uma conta por outra, como `*` por `/`. O resultado continuou “menor que 6000”, e o teste só pede isso

Os dois mostram conferências fracas que a cobertura não mostrou.

## Consertar os testes

```java src/test/java/cantina/DescontoTest.java
package cantina;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class DescontoTest {
    @ParameterizedTest
    @CsvSource({ "1000, 1000", "4999, 4999", "5000, 4500", "6000, 5400" })
    void aplica(int compra, int esperado) {
        assertThat(Desconto.aplicar(compra)).isEqualTo(esperado);
    }
}
```

Rodando com `java src/test/java/cantina/DescontoTest.java`:

```text saída
linha 5  ConditionalsBoundary             KILLED
linha 5  NegateConditionals               KILLED
linha 6  Math                             KILLED
linha 6  Math                             KILLED
linha 6  PrimitiveReturns                 KILLED
linha 8  PrimitiveReturns                 KILLED
```

Nenhum sobrevivente. O código não mudou. Os **testes** melhoraram.

## O que ele costuma trocar

| Mutação | Exemplo |
| --- | --- |
| Borda | `>=` vira `>` |
| Condição | `==` vira `!=` |
| Conta | `+` vira `-`, `*` vira `/` |
| Retorno | Devolve `0`, `null` ou lista vazia |
| Chamada | Apaga a chamada de um método sem retorno |

## Onde usar

Cada mutante é uma rodada de testes. Em um sistema grande, são milhares. Por isso:

- Aponte para os pacotes de **regra de negócio**, com `targetClasses`
- Rode de noite, ou só nas classes que mudaram
- Precisa de testes rápidos. Se cada um liga um banco, não termina nunca

- [ ] As regras de dinheiro passam pelo PIT
- [ ] Todo sobrevivente foi lido por alguém
- [ ] Não uso o número como meta

> [!nao] Mutante equivalente
>
> Às vezes a troca não muda o resultado em caso nenhum. Esse sobrevive sempre, e está certo. Não invente um teste para ele.

> [!atencao] Querer 100% de mortos
>
> Os últimos custam caro e ensinam pouco. Leia a lista procurando **surpresas**: “como assim ninguém testa isso?”.
