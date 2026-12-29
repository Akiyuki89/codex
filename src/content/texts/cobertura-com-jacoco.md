> [!definicao]
>
> **Cobertura** é a parte do código que foi executada enquanto os testes rodavam. O **JaCoCo** é a ferramenta que mede isso em Java e pinta cada linha de verde, amarelo ou vermelho.

> [!analogia] A lanterna no porão
>
> Você procura um vazamento no porão com uma lanterna. O mapa da cobertura mostra **por onde a luz passou**. Um canto escuro com certeza não foi olhado, e merece uma visita. Já um canto iluminado só diz que a luz passou ali. Se você passou correndo, **sem olhar para o chão**, pode ter pisado na poça.

```animacao
lanterna-no-porao-java
```

## Ligar

```xml
<plugin>
  <groupId>org.jacoco</groupId>
  <artifactId>jacoco-maven-plugin</artifactId>
  <version>0.8.16</version>
  <executions>
    <execution>
      <goals><goal>prepare-agent</goal></goals>
    </execution>
    <execution>
      <id>relatorio</id>
      <phase>test</phase>
      <goals><goal>report</goal></goals>
    </execution>
  </executions>
</plugin>
```

```java src/main/java/cantina/Entrega.java
package cantina;

class Entrega {
    static int taxa(int quilometros, boolean chovendo) {
        if (quilometros > 10) {
            throw new IllegalArgumentException("longe demais");
        }
        int taxa = quilometros * 100;
        if (chovendo) taxa += 300;
        return taxa;
    }
}
```

```java src/test/java/cantina/EntregaTest.java
package cantina;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class EntregaTest {
    @Test
    void tresQuilometrosSemChuva() {
        assertThat(Entrega.taxa(3, false)).isEqualTo(300);
    }
}
```

```bash
mvn test
```

O relatório fica em `target/site/jacoco/index.html`, com o código colorido. Os mesmos números estão em um arquivo CSV:

```text saída
linhas: 4 de 6
ramos: 2 de 4
```

## Linhas e ramos

Um **ramo** é cada caminho de uma decisão. Todo `if` tem dois: entrou e não entrou.

O nosso teste passou por quase todas as linhas, mas só pela **metade dos ramos**. Ninguém testou o “longe demais” nem a chuva. Olhe a linha `if (chovendo) taxa += 300;`: ela foi executada, porque o programa passou pelo `if`. Só que o acréscimo de três reais nunca aconteceu.

Por isso o número de **ramos** conta mais.

| Cor | Significa |
| --- | --- |
| Verde | Todos os caminhos daquela linha rodaram |
| Amarelo | Só alguns |
| Vermelho | Nenhum |

## O que o número não diz

Este teste cobre 100% do método `taxa`, com chuva, sem chuva e longe demais:

```java
@Test
void passeio() {
    Entrega.taxa(3, true);
    Entrega.taxa(3, false);
    try { Entrega.taxa(20, false); } catch (Exception e) { }
}
```

E não confere **nada**. Se a taxa virar um milhão, ele passa. É a lanterna sem olhar para o chão. Para medir se os testes **conferem**, existe o teste de mutação.

## Usar bem

1. Abra o relatório e procure o **vermelho em regra importante**: dinheiro, permissões, datas
2. Pergunte: “se isto quebrar, quem percebe?”
3. Escreva o caso que faltou
4. Ignore o vermelho sem risco

Dá para fazer o build falhar abaixo de um mínimo, com a tarefa `check`. O uso mais saudável é olhar o **código novo**: o que foi mudado hoje tem teste? Exigir de uma vez no sistema antigo só gera testes vazios.

## Que número é bom?

Não há um. 80% com boas conferências vale mais que 100% de passeios. Se o número **cai** de repente, alguém está escrevendo sem testar, e isso merece conversa.

- [ ] Olho ramos, e não só linhas
- [ ] O vermelho em regra de dinheiro foi visto
- [ ] Ninguém escreve teste só para subir o número

> [!nao] Deixe de fora o que não é seu
>
> Código gerado, `main` e classes de configuração distorcem o número. O JaCoCo aceita uma lista de `excludes`.

> [!atencao] Virar meta
>
> “Todo time precisa chegar a 90%” ensina as pessoas a escrever testes que passam por tudo e não conferem nada. O número sobe, e a segurança desce.
