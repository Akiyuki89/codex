> [!definicao]
>
> O **ArchUnit** é uma biblioteca que confere a **organização** do código dentro de um teste. Você escreve uma regra sobre pacotes e classes, e ele aponta quem não a segue.

> [!analogia] O portão da cozinha
>
> A regra da cantina é “cliente não entra na cozinha”. Está em um cartaz, desbotado, que ninguém lê mais. Um dia alguém entra só para pegar um guardanapo. No mês seguinte, é um corredor. A Lia tira o cartaz e põe um **portão que apita**. A regra é a mesma. A diferença é que agora ela se defende sozinha.

```animacao
portao-da-cozinha-java
```

## Uma regra que alguém quebrou

O projeto tem dois pacotes. `dominio` guarda as regras da cantina, e `banco`, o que fala com o banco de dados. O combinado: **o domínio não conhece o banco**.

```java src/main/java/cantina/banco/PedidoTabela.java
package cantina.banco;

public class PedidoTabela {
    public void gravar(int total) { /* fala com o banco */ }
}
```

```java src/main/java/cantina/dominio/Pedido.java
package cantina.dominio;

import cantina.banco.PedidoTabela;

public class Pedido {
    private int total;

    public void fechar() {
        new PedidoTabela().gravar(total);
    }
}
```

Compila, funciona, e quebrou o combinado. Em uma revisão com quarenta arquivos, passa.

## O teste

```xml
<dependency>
  <groupId>com.tngtech.archunit</groupId>
  <artifactId>archunit-junit5</artifactId>
  <version>1.5.1</version>
  <scope>test</scope>
</dependency>
```

```java src/test/java/cantina/ArquiteturaTest.java
package cantina;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.*;

import com.tngtech.archunit.junit.*;
import com.tngtech.archunit.lang.ArchRule;

@AnalyzeClasses(packages = "cantina")
class ArquiteturaTest {

    @ArchTest
    static final ArchRule dominioNaoConheceOBanco =
        noClasses().that().resideInAPackage("..dominio..")
            .should().dependOnClassesThat().resideInAPackage("..banco..")
            .because("as regras da cantina não mudam se o banco mudar");
}
```

Leia em voz alta: “nenhuma classe que mora em *domínio* deve depender de classes que moram em *banco*, porque...”. Os dois pontos em `..dominio..` querem dizer “com qualquer coisa antes ou depois”.

```text saída
Running cantina.ArquiteturaTest
Tests run: 1, Failures: 1, Errors: 0, Skipped: 0 <<< FAILURE -- in cantina.ArquiteturaTest
cantina.ArquiteturaTest.dominioNaoConheceOBanco <<< FAILURE
java.lang.AssertionError: 
Architecture Violation [Priority: MEDIUM] - Rule 'no classes that reside in a package '..dominio..' should depend on classes that reside in a package '..banco..', because as regras da cantina não mudam se o banco mudar' was violated (2 times):
Method <cantina.dominio.Pedido.fechar()> calls constructor <cantina.banco.PedidoTabela.<init>()> in (Pedido.java:9)
Method <cantina.dominio.Pedido.fechar()> calls method <cantina.banco.PedidoTabela.gravar(int)> in (Pedido.java:9)
Tests run: 1, Failures: 1, Errors: 0, Skipped: 0
BUILD FAILURE
```

Ele diz a regra, o **motivo** que você escreveu e a linha exata do `Pedido.java`. Quem quebrou sem saber aprende na hora.

## Regras que valem a pena

```java
// nada de pacotes em círculo: A usa B, que usa A
slices().matching("cantina.(*)..").should().beFreeOfCycles();

// cada camada só fala com a de baixo
layeredArchitecture().consideringAllDependencies()
    .layer("web").definedBy("..web..")
    .layer("dominio").definedBy("..dominio..")
    .layer("banco").definedBy("..banco..")
    .whereLayer("web").mayNotBeAccessedByAnyLayer()
    .whereLayer("banco").mayNotBeAccessedByAnyLayer();

// ninguém usa o relógio direto no domínio
noClasses().that().resideInAPackage("..dominio..")
    .should().callMethod(LocalDate.class, "now");
```

A última protege os testes: quem quer a hora recebe um `Clock`.

## Em um sistema antigo

Ligue a regra e apareçam duzentas quebras. Não dá para consertar tudo hoje. O `FreezingArchRule.freeze(regra)` guarda as atuais em um arquivo e **só reclama das novas**. Quando alguém conserta uma antiga, ela sai da lista e não pode voltar.

## ArchUnit ou módulos?

| | Módulos do Maven | ArchUnit |
| --- | --- | --- |
| Quando avisa | Não compila | O teste falha |
| Regras | Quem enxerga quem | Quase qualquer coisa: nomes, anotações, chamadas |
| Custo para começar | Reorganizar o projeto | Um arquivo de teste |

Os dois combinam. Em um projeto novo e pequeno, o ArchUnit sozinho resolve.

- [ ] As regras cabem em uma tela
- [ ] Cada uma tem o seu `because`
- [ ] A equipe concordou com elas antes

> [!nao] Imports não usados não contam
>
> Ele lê o `.class`. Se a classe foi importada e não usada, ela não aparece no compilado, e não há dependência de verdade.

> [!atencao] Regra para tudo
>
> “Toda classe deve terminar em...” vezes trinta vira burocracia, e a equipe passa a brigar com o teste. Proteja o que **dói** quando quebra.
