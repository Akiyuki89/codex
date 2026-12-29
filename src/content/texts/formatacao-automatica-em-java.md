> [!definicao]
>
> **Formatação automática** é deixar um programa arrumar espaços, recuos e quebras de linha. O código faz a mesma coisa de antes. Só fica com a mesma cara em todos os arquivos.

> [!analogia] A cama do hotel
>
> Em um hotel, todos os quartos têm a cama arrumada **do mesmo jeito**. Não é o jeito mais bonito do mundo, e cada camareira arrumaria diferente em casa. Mas ali ninguém discute lençol, e se algo está fora do lugar, salta aos olhos. O formatador é a regra da cama: ninguém escolhe, todos seguem, e a atenção vai para o que importa.

```animacao
cama-do-hotel-java
```

## O problema que parece pequeno

O Rui usa quatro espaços. A Ana usa dois. Cada um abre o arquivo do outro, a IDE arruma do seu jeito, e o Git mostra **duzentas linhas mudadas**. No meio delas há uma mudança de verdade, e quem revisa não acha.

## Spotless

O **Spotless** é um plugin que chama um formatador. Aqui, o `google-java-format`, feito pelo Google e com quase nenhuma opção, de propósito:

```xml
<plugin>
  <groupId>com.diffplug.spotless</groupId>
  <artifactId>spotless-maven-plugin</artifactId>
  <version>3.12.0</version>
  <configuration>
    <java>
      <googleJavaFormat>
        <version>2.0.0</version>
        <style>AOSP</style>
      </googleJavaFormat>
      <removeUnusedImports/>
    </java>
  </configuration>
  <executions>
    <execution>
      <goals><goal>check</goal></goals>
      <phase>verify</phase>
    </execution>
  </executions>
</plugin>
```

O estilo `AOSP` usa quatro espaços. O padrão do Google usa dois.

Este código funciona, mas dói de ler:

```java src/main/java/cantina/Conta.java
package cantina;
import java.util.*;
import java.util.List;
class Conta{
  static int total(List<Integer> precos,int desconto){
      int soma=0;
    for(int p:precos){soma+=p;}
        return soma-desconto;}
}
```

O `check`, que roda junto com o `verify`, recusa:

```text saída
The following files had format violations:
Run 'mvn spotless:apply' to fix these violations.
```

Ele mostra as diferenças e diz qual comando arruma:

```bash
mvn spotless:apply
cat src/main/java/cantina/Conta.java
```

```java
package cantina;

import java.util.*;
import java.util.List;

class Conta {
    static int total(List<Integer> precos, int desconto) {
        int soma = 0;
        for (int p : precos) {
            soma += p;
        }
        return soma - desconto;
    }
}
WARNING: A terminally deprecated method in sun.misc.Unsafe has been called
WARNING: sun.misc.Unsafe::staticFieldBase has been called by com.diffplug.spotless.java.ModuleHelper (file:/t/libs/m2/com/diffplug/spotless/spotless-lib/4.12.0/spotless-lib-4.12.0.jar)
WARNING: Please consider reporting this to the maintainers of class com.diffplug.spotless.java.ModuleHelper
WARNING: sun.misc.Unsafe::staticFieldBase will be removed in a future release
```

Você não decidiu nada, e o arquivo ficou legível.

## Adotar em um projeto que já existe

1. Combine com a equipe e escolha **um dia calmo**, sem muita gente com mudança aberta
2. Rode `spotless:apply` no projeto inteiro
3. Guarde **só isso** em um commit, sem misturar com outra mudança
4. Anote o código desse commit em `.git-blame-ignore-revs`. Assim o Git não aponta esse dia como autor de cada linha
5. Ligue o `check` no servidor de integração

Se arrumar tudo de uma vez assusta, a opção `ratchetFrom` do Spotless formata **só os arquivos que mudaram**.

## EditorConfig

Um arquivo `.editorconfig` na raiz ensina o básico a qualquer editor, inclusive para os arquivos que não são Java:

```ini
root = true

[*]
charset = utf-8
end_of_line = lf
insert_final_newline = true

[*.java]
indent_style = space
indent_size = 4

[*.{yml,xml}]
indent_size = 2
```

- [ ] O formatador roda com um comando
- [ ] O servidor recusa código fora do padrão
- [ ] A IDE usa a mesma regra
- [ ] A grande arrumação está em um commit separado

> [!nao] Ligue na IDE também
>
> IntelliJ, VS Code e Eclipse têm extensão para o `google-java-format`. Com “formatar ao salvar” ligado, você nunca vê o erro do `check`.

> [!atencao] Meses escolhendo o estilo
>
> Duas ou quatro casas não muda a qualidade do programa. Pegue um padrão pronto e siga. O ganho vem de ser **igual em todo lugar**.
