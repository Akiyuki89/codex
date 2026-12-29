> [!definicao]
>
> Um **JAR** é um arquivo que guarda as classes do programa, parecido com um zip. Um **JAR executável** sabe qual classe iniciar e leva junto as bibliotecas, então basta `java -jar programa.jar`.

> [!analogia] O kit de acampamento
>
> A Bia manda ao primo uma caixa escrito “acampamento”. Ele abre no meio do mato: tem a barraca, mas faltam as **estacas** (“ah, isso tinha que comprar”) e não há **manual** dizendo por onde começar. Na segunda tentativa, ela põe tudo dentro e cola na tampa: “comece aqui”. As estacas são as bibliotecas. O papel na tampa é o **manifesto**.

```animacao
kit-de-acampamento-java
```

## Os dois erros de sempre

O projeto tem uma biblioteca e uma classe:

```java src/main/java/cantina/Cantina.java
package cantina;

import org.apache.commons.lang3.StringUtils;

class Cantina {
    void main() {
        IO.println(StringUtils.center(" CANTINA DA LIA ", 30, '*'));
    }
}
```

**Erro 1: falta o papel na tampa.**

```bash
mvn -q package
java -jar target/cantina-1.0.0.jar
```

```text saída
no main manifest attribute, in target/cantina-1.0.0.jar
```

O Java abriu a caixa e não achou por onde começar.

**Erro 2: faltam as estacas.** Dizendo a classe na mão, ele começa e logo para:

```bash
java -cp target/cantina-1.0.0.jar cantina.Cantina
```

```text saída
Exception in thread "main" java.lang.NoClassDefFoundError: org/apache/commons/lang3/StringUtils
	at cantina.Cantina.main(Cantina.java:7)
```

A biblioteca está no `.m2` do seu computador, e não dentro do JAR.

## A caixa completa

O `maven-shade-plugin` abre as bibliotecas, junta com as suas classes e escreve o manifesto. Entra no `pom.xml`, dentro de `<project>`:

```xml
<build>
  <plugins>
    <plugin>
      <groupId>org.apache.maven.plugins</groupId>
      <artifactId>maven-shade-plugin</artifactId>
      <version>3.6.2</version>
      <executions>
        <execution>
          <phase>package</phase>
          <goals><goal>shade</goal></goals>
          <configuration>
            <createDependencyReducedPom>false</createDependencyReducedPom>
            <transformers>
              <transformer implementation="org.apache.maven.plugins.shade.resource.ManifestResourceTransformer">
                <mainClass>cantina.Cantina</mainClass>
              </transformer>
              <transformer implementation="org.apache.maven.plugins.shade.resource.ServicesResourceTransformer"/>
            </transformers>
          </configuration>
        </execution>
      </executions>
    </plugin>
  </plugins>
</build>
```

| Parte | Para quê |
| --- | --- |
| `<phase>package</phase>` | Roda quando você pede `mvn package` |
| `ManifestResourceTransformer` | Escreve qual classe tem o `main` |
| `ServicesResourceTransformer` | Junta arquivos de configuração que várias bibliotecas têm com o mesmo nome |

```text saída
******* CANTINA DA LIA *******
antes: 1914 bytes
depois: 765412 bytes
```

Um arquivo só, que você copia para qualquer lugar. Chamam isso de *fat jar* ou *uber jar*, “jar gordo”.

## Outras formas de entregar

| Forma | Quem recebe precisa de | Quando |
| --- | --- | --- |
| JAR executável | Java instalado | Ferramentas, servidores simples |
| Spring Boot | Java instalado | O plugin dele já gera o JAR executável |
| `jlink` | Nada | Programa que leva o próprio Java |
| `jpackage` | Nada | Instalador para Windows, macOS ou Linux |
| Contêiner | Docker | O mais comum em servidores |

- [ ] `java -jar` funciona em uma pasta vazia
- [ ] Testei com a mesma versão do Java de quem vai usar
- [ ] O JAR não tem senha dentro

> [!nao] Versão do Java
>
> Compilado para o 25, o programa não roda no 21. O erro é `UnsupportedClassVersionError`, com números como 69 e 65. O 69 é o Java 25, e o 65 é o 21: basta diminuir 44.

> [!atencao] Achar que o JAR esconde o código
>
> Qualquer pessoa abre um JAR e lê o que tem dentro, inclusive textos e senhas. Trate o conteúdo como público.
