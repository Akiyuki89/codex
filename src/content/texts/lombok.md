> [!definicao]
>
> O **Lombok** é uma biblioteca que gera código repetitivo enquanto o programa compila. Você escreve uma anotação, como `@Getter`, e os métodos aparecem no `.class` sem aparecer no seu arquivo.

> [!analogia] A massa de bolo de caixinha
>
> Com a massa pronta, o bolo sai com três ingredientes e quinze minutos. Ninguém precisa medir farinha. Em troca, você **não vê** o que tem na caixa, depende daquela marca continuar à venda, e, se o bolo solou, fica difícil saber por quê. Para muitos dias, a caixinha é ótima. Mas hoje a sua cozinha já vem com uma batedeira que mede sozinha: os **records**.

```animacao
massa-de-caixinha-java
```

## O que ele faz

Um cliente com dois campos, do jeito antigo, pede construtor, getters, `equals`, `hashCode` e `toString`: umas cinquenta linhas. Com Lombok:

```java src/main/java/cantina/Cliente.java
package cantina;

import lombok.Builder;
import lombok.Getter;
import lombok.ToString;

@Getter
@ToString
@Builder
class Cliente {
    private final String nome;
    private final int pontos;
}
```

```java src/main/java/cantina/Cantina.java
package cantina;

class Cantina {
    void main() {
        Cliente bia = Cliente.builder().nome("Bia").pontos(12).build();
        IO.println(bia);
        IO.println(bia.getNome());
    }
}
```

```text saída
Cliente(nome=Bia, pontos=12)
Bia
```

O `getNome()` não está em lugar nenhum do arquivo. Está no `.class`. O comando `javap` mostra o que há dentro de uma classe compilada:

```text saída
Compiled from "Cliente.java"
class cantina.Cliente {
  cantina.Cliente(java.lang.String, int);
  public static cantina.Cliente$ClienteBuilder builder();
  public java.lang.String getNome();
  public int getPontos();
  public java.lang.String toString();
}
```

## Como entra no pom

A dependência é `provided`, porque só serve para compilar, e o compilador precisa ser avisado:

```xml
<dependency>
  <groupId>org.projectlombok</groupId>
  <artifactId>lombok</artifactId>
  <version>1.18.48</version>
  <scope>provided</scope>
</dependency>
```

```xml
<annotationProcessorPaths>
  <path>
    <groupId>org.projectlombok</groupId>
    <artifactId>lombok</artifactId>
    <version>1.18.48</version>
  </path>
</annotationProcessorPaths>
```

O segundo trecho vai na configuração do `maven-compiler-plugin`. Desde o Java 23, o compilador só roda esse tipo de gerador quando você pede.

## O record já resolve muito

```java
record Cliente(String nome, int pontos) { }
```

Construtor, leitura, `equals`, `hashCode` e `toString`, sem biblioteca nenhuma. E tudo o que existe está **escrito na linguagem**.

| Você quer | Lombok | Sem Lombok |
| --- | --- | --- |
| Dados que não mudam | `@Value` | `record` |
| Getters e setters | `@Getter`, `@Setter` | A IDE gera |
| Montar com muitos campos | `@Builder` | Um builder à mão, quando precisar |
| Registro de log | `@Slf4j` | Uma linha com `LoggerFactory` |
| Construtor com tudo | `@RequiredArgsConstructor` | A IDE gera |

## A favor e contra

**A favor:** menos linhas em classes que não podem ser record, como entidades de banco. Muitos sistemas de empresa usam, então você vai encontrar.

**Contra:** ele mexe por dentro do compilador, de um jeito que não é oficial. Versão nova do Java às vezes pede versão nova do Lombok antes de funcionar. A IDE precisa entender também. E quem lê precisa saber de cor o que cada anotação gera.

## A decisão

- **Projeto novo**: comece sem. Records e a IDE cobrem quase tudo
- **Projeto que já usa**: siga usando, com poucas anotações combinadas. Trocar tudo não paga o esforço
- **Quer sair**: o comando `delombok` escreve o código gerado nos arquivos

- [ ] Sei dizer o que cada anotação usada gera
- [ ] A equipe combinou quais são permitidas
- [ ] Onde cabe um record, é record

> [!nao] Combine poucas
>
> `@Getter`, `@Builder` e `@Slf4j` são simples de prever. `@SneakyThrows` esconde exceções checadas, e `@UtilityClass` muda a classe inteira. Quanto mais mágica, mais difícil de depurar.

> [!atencao] @Data em entidade de banco
>
> `@Data` cria `equals`, `hashCode` e `toString` com **todos** os campos. Em uma entidade ligada a outras, imprimir uma pode carregar meio banco, ou girar em círculo até estourar a pilha.
