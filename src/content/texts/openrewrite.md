> [!definicao]
>
> O **OpenRewrite** é uma ferramenta que altera código por **receitas**. Ele lê o programa como estrutura (classes, tipos, chamadas), muda só o que a receita manda e preserva o resto, até os espaços.

> [!analogia] A reforma ortográfica
>
> Mudou a regra: “idéia” perdeu o acento. Uma editora tem oitocentos livros. Trocar “à mão” leva anos, e cada pessoa esquece uma página diferente. “Localizar e substituir” estraga nomes próprios e palavras parecidas. A solução é um revisor que **conhece português**: muda onde a regra vale, deixa o resto igual e entrega uma lista do que mexeu. O editor lê a lista antes de mandar imprimir.

```animacao
reforma-ortografica-java
```

## Um projeto do Java 8

```java src/main/java/cantina/Relatorio.java
package cantina;

import java.util.ArrayList;
import java.util.List;

public class Relatorio {
    private final List<String> linhas = new ArrayList<String>();

    public void somar(Object valor) {
        if (valor instanceof Integer) {
            Integer centavos = (Integer) valor;
            linhas.add(String.format("%d centavos", centavos));
        }
    }

    public String texto() {
        return "<table>\n" +
               "  <tr><td>Cantina da Lia</td></tr>\n" +
               "</table>\n";
    }

    public String primeira() {
        return linhas.get(0);
    }

    public Integer nota() {
        return new Integer(10);
    }
}
```

Um comando, sem mudar o projeto para instalar nada:

```bash
mvn org.openrewrite.maven:rewrite-maven-plugin:run \
  -Drewrite.recipeArtifactCoordinates=org.openrewrite.recipe:rewrite-migrate-java:RELEASE \
  -Drewrite.activeRecipes=org.openrewrite.java.migrate.UpgradeToJava25
```

Vinte segundos depois, o que ele mudou:

```text saída
-    <maven.compiler.source>1.8</maven.compiler.source>
-    <maven.compiler.target>1.8</maven.compiler.target>
+    <maven.compiler.source>25</maven.compiler.source>
+    <maven.compiler.target>25</maven.compiler.target>
-        if (valor instanceof Integer) {
-            Integer centavos = (Integer) valor;
+        if (valor instanceof Integer centavos) {
-        return "<table>\n" +
-               "  <tr><td>Cantina da Lia</td></tr>\n" +
-               "</table>\n";
+        return """
+               <table>
+                 <tr><td>Cantina da Lia</td></tr>
+               </table>
+               """;
-        return linhas.get(0);
+        return linhas.getFirst();
-        return new Integer(10);
+        return Integer.valueOf(10);
```

Repare no que **não** é um localizar e substituir:

- O `instanceof` e a conversão eram duas linhas, e viraram uma, com o nome `centavos` no lugar certo
- O texto com `\n` virou um [bloco de texto](/conceitos/blocos-de-texto-em-java), com o recuo ajustado
- `get(0)` virou `getFirst()` porque ele sabe que `linhas` é uma `List`. Um `get(0)` de outra classe ficaria como está

## Usar com juízo

**O roteiro**

```fluxo
branch limpo, testes verdes
rodar uma receita
ler o que mudou
rodar os testes
um pedido de mudança só com isso
```

`rewrite:dryRun`, no lugar de `run`, só escreve o que **mudaria**, em um arquivo, sem tocar no código.

E separe: uma receita por pedido. “Atualização para o Java 25” com 300 arquivos iguais é fácil de revisar. A mesma mudança misturada com um conserto de regra, ninguém revisa.

## Receitas que valem conhecer

| Receita | O que faz |
| --- | --- |
| `...java.migrate.UpgradeToJava25` | Leva o código e o build ao Java 25 |
| `...java.spring.boot4...` | Migra o Spring Boot, com as propriedades |
| `...java.testing.junit5...` | JUnit 4 para as versões novas |
| `...java.migrate.jakarta...` | `javax` para `jakarta` |

Há centenas, no catálogo do site. Algumas têm licença diferente do resto: confira antes de usar em produto comercial.

Para uma mudança da **sua** empresa, como trocar um método interno por outro em trinta projetos, escreva a sua. As simples são um arquivo YAML, sem programar.

## O que ele não faz

- Não sabe se o resultado está **certo**. Os testes sabem
- Não muda o desenho: não transforma uma classe gigante em cinco boas
- Pode deixar código feio, que uma pessoa precisa arrumar
- Não lê a sua mente: aplica a receita **em tudo**, inclusive onde alguém tinha um motivo

- [ ] O projeto compila e os testes passam antes de começar
- [ ] Vi o resultado do `dryRun`
- [ ] Um pedido por receita
- [ ] Li a mudança inteira, e não só os testes

> [!nao] E um assistente de IA?
>
> Ele serve para o caso **diferente**, que pede entendimento. A receita serve para o caso **repetido**: mil vezes igual, sem inventar nada no arquivo 731. Os dois se completam.

> [!atencao] Rodar e enviar
>
> “Os testes passaram” só vale se há testes. Em código sem eles, primeiro escreva alguns para o que é importante, e aí rode o robô.
