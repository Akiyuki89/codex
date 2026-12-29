> [!definicao]
>
> Uma **propriedade** é uma frase que vale **sempre**, como “o desconto nunca deixa o preço negativo”. Um **teste baseado em propriedades** sorteia muitos valores e confere se a frase continua verdadeira.

> [!analogia] O irmão mais novo
>
> Você monta um brinquedo e testa: abre, fecha, funciona. Aí chega o **irmão de quatro anos**. Ele puxa, vira de ponta-cabeça, enfia massinha. Em cinco minutos acha um jeito de travar que você nunca imaginou. A ferramenta é esse irmão, com educação: além de quebrar, ela mostra o **menor** gesto que quebra.

```animacao
irmao-mais-novo-java
```

## Um método que parece certo

Dividir a conta entre amigos, em centavos:

```java src/main/java/cantina/Rateio.java
package cantina;

import java.util.ArrayList;
import java.util.List;

class Rateio {
    static List<Integer> dividir(int centavos, int pessoas) {
        var partes = new ArrayList<Integer>();
        for (int i = 0; i < pessoas; i++) partes.add(centavos / pessoas);
        return partes;
    }
}
```

Exemplo: 900 centavos para 3 pessoas dá 300 para cada. Certo. Muita gente pararia aqui.

Agora a **propriedade**: a soma das partes é igual à conta. **Sempre.**

```xml
<dependency>
  <groupId>net.jqwik</groupId>
  <artifactId>jqwik</artifactId>
  <version>1.10.2</version>
  <scope>test</scope>
</dependency>
```

```java src/test/java/cantina/RateioTest.java
package cantina;

import static org.assertj.core.api.Assertions.assertThat;

import net.jqwik.api.*;
import net.jqwik.api.constraints.IntRange;

class RateioTest {

    @Property(seed = "42")
    void aSomaDasPartesDaAConta(
            @ForAll @IntRange(min = 0, max = 100_000) int centavos,
            @ForAll @IntRange(min = 1, max = 20) int pessoas) {

        var partes = Rateio.dividir(centavos, pessoas);

        assertThat(partes.stream().mapToInt(Integer::intValue).sum()).isEqualTo(centavos);
    }
}
```

`@Property` diz que é uma regra geral. `@ForAll` diz “para todo valor”. `@IntRange` limita ao que faz sentido.

```text saída
Shrunk Sample (2 steps)
-----------------------
  centavos: 1
  pessoas: 2
Original Sample
---------------
  centavos: 81
  pessoas: 16
expected: 1
 but was: 0
```

Leia de baixo para cima. O sorteio achou primeiro 81 centavos para 16 pessoas (*Original Sample*). Depois a ferramenta **reduziu** até o menor exemplo que ainda falha (*Shrunk Sample*): 1 centavo para 2 pessoas. Esse é fácil de entender. Um centavo não se divide por dois, as duas pagam zero, e a cantina perde o centavo.

## Consertar

Os centavos que sobram vão para as primeiras pessoas, um para cada:

```java src/main/java/cantina/Rateio.java
package cantina;

import java.util.ArrayList;
import java.util.List;

class Rateio {
    static List<Integer> dividir(int centavos, int pessoas) {
        int parte = centavos / pessoas;
        int sobra = centavos % pessoas;
        var partes = new ArrayList<Integer>();
        for (int i = 0; i < pessoas; i++) partes.add(i < sobra ? parte + 1 : parte);
        return partes;
    }
}
```

Rodando com `java src/main/java/cantina/Rateio.java`:

```text saída
tries = 1000                  | # of calls to property
checks = 1000                 | # of not rejected calls
Tests run: 1, Failures: 0, Errors: 0, Skipped: 0
```

*Tries* são os casos sorteados: **mil**, em um teste de poucas linhas.

## Como achar propriedades

| Pergunte | Exemplo |
| --- | --- |
| Algo se conserva? | A soma das partes é a conta |
| Ir e voltar dá no mesmo? | Virar JSON e ler de volta devolve o igual |
| Fazer duas vezes muda? | Ordenar uma lista já ordenada não muda nada |
| Há um limite? | O desconto nunca passa do preço |
| Existe um jeito lento e certo? | A versão rápida dá o mesmo que a simples |

Nem toda regra tem uma propriedade boa. “A taxa para 3 km é R$ 3,00” é um **exemplo**, e deve ser testada como exemplo.

## Quando falhar

O relatório mostra a **semente** (*seed*), o número que gerou o sorteio. Com a mesma semente, os valores se repetem, e você consegue investigar. Depois de consertar, copie o caso pequeno para um teste comum. Assim ele fica guardado para sempre.

- [ ] A propriedade cabe em uma frase com “sempre” ou “nunca”
- [ ] Os limites dos valores fazem sentido
- [ ] O caso achado virou um exemplo fixo

> [!nao] Sem repetir a conta
>
> Se a propriedade refaz o cálculo do código, ela erra junto. Procure uma **consequência** do cálculo, como a soma, e não o cálculo.

> [!atencao] Limitar demais
>
> Se o teste falha com zero e você troca o mínimo para 1, calou o irmão mais novo em vez de ouvi-lo. Antes, responda: o que **deveria** acontecer com zero?
