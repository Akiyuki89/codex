> [!definicao]
>
> O **JSpecify** é um conjunto pequeno de anotações, combinado entre várias empresas, para dizer se um valor **pode ser null**. Uma ferramenta lê essas marcas e acusa onde você esqueceu de tratar.

> [!analogia] Pode conter nozes
>
> Na cantina, a regra é: os pratos **não têm nozes**. Quando um tem, ganha uma plaquinha. Quem é alérgico come tranquilo o que não tem placa, e para diante do que tem. Sem a regra, ele teria de perguntar em **todos** os pratos, ou arriscar. `@NullMarked` é a regra da casa: aqui nada é null. `@Nullable` é a plaquinha.

```animacao
pode-conter-nozes-java
```

## O silêncio do Java

```java
Cliente buscar(String nome)
```

Se não achar, devolve null ou lança exceção? A assinatura não conta. Você descobre lendo o código, ou com um `NullPointerException` às três da manhã.

## As marcas

O `@NullMarked` pode ir na classe ou, melhor, no pacote inteiro. Para o pacote, existe um arquivo com nome especial, `package-info.java`:

```java src/main/java/cantina/package-info.java
@NullMarked
package cantina;

import org.jspecify.annotations.NullMarked;
```

A partir daí, tudo no pacote é “nunca null”. Só a exceção leva marca:

```java src/main/java/cantina/Clientes.java
package cantina;

import java.util.Map;
import org.jspecify.annotations.Nullable;

class Clientes {
    private final Map<String, String> apelidos = Map.of("Beatriz", "Bia");

    @Nullable String apelidoDe(String nome) {
        return apelidos.get(nome);
    }
}
```

`@Nullable String` se lê “um texto, ou nada”.

## A ferramenta que cobra

Sozinhas, as anotações são um recado. Quem cobra é o **NullAway**, que roda junto com o Error Prone na compilação. Este código esqueceu a plaquinha:

```java src/main/java/cantina/Cantina.java
package cantina;

class Cantina {
    void main() {
        String apelido = new Clientes().apelidoDe("Rui");
        IO.println("Oi, " + apelido.toUpperCase());
    }
}
```

```bash
mvn compile
```

```text saída
[ERROR] src/main/java/cantina/Cantina.java:[6,36] [NullAway] dereferenced expression 'apelido' is @Nullable
```

“Você usou algo que pode ser null.” O erro mudou de lugar: saiu do computador do cliente e veio para a sua tela.

Trate o caso, e ele se cala:

```java src/main/java/cantina/Cantina.java
package cantina;

class Cantina {
    void main() {
        String apelido = new Clientes().apelidoDe("Rui");
        if (apelido == null) {
            IO.println("Oi, visitante!");
            return;
        }
        IO.println("Oi, " + apelido.toUpperCase());
    }
}
```

```text saída
Oi, visitante!
```

Depois do `if`, a ferramenta entende que ali `apelido` existe.

## O que entra no pom

- A dependência `org.jspecify:jspecify`, com as anotações
- O Error Prone e o `com.uber.nullaway:nullaway` no compilador, com as opções `-Xep:NullAway:ERROR` e `-XepOpt:NullAway:OnlyNullMarked=true`

A última diz: “cobre só os pacotes marcados”. É ela que permite adotar aos poucos.

## Optional ou @Nullable?

| Situação | Use |
| --- | --- |
| Método que devolve “talvez um” | [`Optional`](/conceitos/optional-em-java) ou `@Nullable`. Escolha um e mantenha |
| Parâmetro que pode faltar | `@Nullable`, ou dois métodos |
| Campo que pode faltar | `@Nullable` |

Existe uma proposta para o próprio Java ter essa marca no tipo, algo como `String?` e `String!`. Até lá, o JSpecify é o combinado mais aceito. O Spring Framework 7, por exemplo, usa essas anotações no próprio código.

- [ ] Os pacotes novos nascem com `@NullMarked`
- [ ] A ferramenta barra o build, e não só avisa
- [ ] `@Nullable` aparece pouco

> [!nao] Use as do JSpecify
>
> Há várias `@Nullable` por aí: do JetBrains, do Android, da antiga JSR 305. Em código novo, importe de `org.jspecify.annotations`.

> [!atencao] Espalhar @Nullable para calar o erro
>
> Marcar tudo como “pode ser null” devolve o problema para quem usa. A pergunta certa é: esse valor **precisa** poder faltar? Quase sempre a resposta é não.
