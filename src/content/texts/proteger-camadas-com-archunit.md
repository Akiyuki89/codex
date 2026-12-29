> [!definicao]
>
> Você já viu o [ArchUnit](/conceitos/archunit), que lê as classes compiladas e confere regras sobre elas. Aqui, usamos as que protegem a **arquitetura limpa**: quem pode citar quem.

> [!analogia] A placa e a lombada
>
> “Devagar, escola.” A placa é clara, e todos concordam com ela. Na pressa, alguém passa a oitenta. Põem uma **lombada**. Ninguém discute com lombada, e ela não depende de bom humor nem de guarda. E repare: puseram na frente da escola, e não de dez em dez metros na cidade inteira. Regra de arquitetura é igual. Poucas, no lugar que importa.

```animacao
placa-e-lombada-java
```

## As regras

```java src/test/java/cantina/ArquiteturaTest.java
package cantina;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.*;
import static com.tngtech.archunit.library.Architectures.layeredArchitecture;

import com.tngtech.archunit.core.importer.ImportOption;
import com.tngtech.archunit.junit.*;
import com.tngtech.archunit.lang.ArchRule;

@AnalyzeClasses(packages = "cantina", importOptions = ImportOption.DoNotIncludeTests.class)
class ArquiteturaTest {

    @ArchTest
    static final ArchRule setas_para_dentro = layeredArchitecture().consideringOnlyDependenciesInLayers()
        .layer("dominio").definedBy("..dominio..")
        .layer("aplicacao").definedBy("..aplicacao..")
        .layer("adaptador").definedBy("..adaptador..")
        .layer("config").definedBy("..config..")
        .whereLayer("adaptador").mayOnlyBeAccessedByLayers("config")
        .whereLayer("aplicacao").mayOnlyBeAccessedByLayers("adaptador", "config");

    @ArchTest
    static final ArchRule dominio_so_com_java = classes().that().resideInAPackage("..dominio..")
        .should().onlyDependOnClassesThat().resideInAnyPackage("java..", "..dominio..")
        .because("as regras da cantina existem sem framework");

    @ArchTest
    static final ArchRule aplicacao_sem_framework = noClasses().that().resideInAPackage("..aplicacao..")
        .should().dependOnClassesThat().resideInAnyPackage("org.springframework..", "jakarta..");

    @ArchTest
    static final ArchRule adaptadores_nao_se_conhecem = com.tngtech.archunit.library.dependencies.SlicesRuleDefinition
        .slices().matching("..adaptador.(*)..").should().notDependOnEachOther();
}
```

| Regra | Impede |
| --- | --- |
| `setas_para_dentro` | O caso de uso chamar o controlador |
| `dominio_so_com_java` | `@Entity`, `@Service`, bibliotecas |
| `aplicacao_sem_framework` | O Spring entrar um passo |
| `adaptadores_nao_se_conhecem` | O controlador pular direto para o banco |

A segunda é escrita ao contrário das outras, e é mais forte: em vez de listar o proibido, lista o **permitido**. Uma biblioteca que nem existe hoje já está barrada.

## O atalho de sexta-feira

Está tudo certo no projeto. Então, alguém com pressa põe um `@Component` no `Item`, que é do domínio:

```text saída
antes:
Tests run: 4, Failures: 0

depois do atalho:
Tests run: 4, Failures: 1
dominio_so_com_java
  regra: classes that reside in a package '..dominio..' should only depend on classes that reside in any package ['java..', '..dominio..']
  porque as regras da cantina existem sem framework
  quem: cantina.dominio.Item
  usou: org.springframework.stereotype.Component
```

(Só arrumamos a mensagem em linhas.) Ela diz **quem** desobedeceu e **por que** a regra existe, com a frase do `because`. Escreva essa frase pensando em quem vai ler, com pressa, daqui a um ano.

## Em um projeto que já existe

Ligar as regras em um sistema antigo dá quatrocentos erros, e todo mundo desliga. **Congele** o que já existe:

```java
@ArchTest
static final ArchRule congelada = FreezingArchRule.freeze(dominio_so_com_java);
```

Na primeira vez, ele anota os quatrocentos em um arquivo, que vai para o Git. Dali em diante, só os **novos** falham. E, quando alguém conserta um antigo, ele sai da lista e não pode voltar.

## Pacote, módulo ou teste?

| Proteção | Força | Custo |
| --- | --- | --- |
| Classe sem `public` | Alta, dentro do pacote | Nenhum |
| ArchUnit | Média: alguém pode apagar a regra | Baixo |
| [Módulos do Gradle](/conceitos/arquitetura-em-modulos-do-gradle-em-java) | Alta: não compila | Médio |

Elas se somam. Para a maioria, as duas primeiras bastam.

- [ ] A regra da dependência é um teste
- [ ] O domínio tem uma lista do que é **permitido**
- [ ] Cada regra tem o seu motivo escrito
- [ ] São menos de dez

> [!nao] Pronta para usar
>
> O ArchUnit traz `onionArchitecture()`, com domínio, aplicação e adaptadores já nomeados. Se os seus pacotes seguem esse desenho, ela economiza linhas.

> [!atencao] Regra que ninguém entende
>
> Uma regra sobre o nome de cada classe, sem motivo, só irrita. Se ela falhar e a equipe não souber defender, apague.
