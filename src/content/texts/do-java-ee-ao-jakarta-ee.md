> [!definicao]
>
> O **Jakarta EE** é um conjunto de **especificações**, que são combinados escritos: como responder pela web, como gravar no banco, como validar dados. Empresas diferentes fazem programas que **cumprem** esses combinados. Antes, ele se chamava **Java EE**.

> [!analogia] A rua que mudou de nome
>
> A Rua das Palmeiras passou a se chamar Rua Jacarandá. As casas são as **mesmas**, com os mesmos moradores e números. Mas o carteiro novo só conhece o nome novo, e a carta com o nome antigo **volta**. Durante um tempo, metade da cidade usava um e metade usava o outro. Se você achar um convite com “Rua das Palmeiras”, não procure outra rua. Troque o nome e vá.

```animacao
rua-mudou-de-nome-java
```

## A história em quatro datas

| Quando | O que houve |
| --- | --- |
| 1999 | Nasce o **J2EE**, para sistemas de grandes empresas |
| 2006 | Passa a se chamar **Java EE** e fica bem mais simples |
| 2017 | A Oracle entrega o projeto à fundação **Eclipse** |
| 2020 | O **Jakarta EE 9** troca os pacotes de `javax` para `jakarta` |

A marca “Java” é da Oracle, e a fundação não podia continuar usando `javax` em coisas novas. Foi uma mudança de **nome**, com uma consequência chata: todo `import` do mundo precisou mudar.

```java
import javax.persistence.Entity;      // antes
import jakarta.persistence.Entity;    // depois
```

## Como saber de que lado está

Se um exemplo da internet tem `javax.servlet`, `javax.persistence` ou `javax.validation`, ele é **anterior** à troca. A ideia vale, os nomes não.

Cuidado: **nem todo `javax` mudou.** O que faz parte do próprio Java ficou:

| Ficou `javax` | Virou `jakarta` |
| --- | --- |
| `javax.sql.DataSource` | `jakarta.servlet` |
| `javax.crypto` | `jakarta.persistence` |
| `javax.net.ssl` | `jakarta.validation` |
| `javax.swing` | `jakarta.inject` |

## Os dois não se misturam

Para o Java, `javax.persistence.Entity` e `jakarta.persistence.Entity` são etiquetas **diferentes**, mesmo sendo iguais em tudo. Se a sua classe usa a antiga e o Hibernate novo procura a nova, ele diz que a classe “não é uma entidade”. Nenhuma pista a mais.

Por isso a migração é de uma vez, com todas as bibliotecas juntas. Na prática, no Spring:

| Versão | Usa |
| --- | --- |
| Spring Boot 2 | `javax` |
| Spring Boot 3 em diante | `jakarta` |

O trabalho repetitivo é de ferramenta. O **OpenRewrite** troca os imports e atualiza as versões:

```bash
mvn org.openrewrite.maven:rewrite-maven-plugin:run \
  -Drewrite.recipeArtifactCoordinates=org.openrewrite.recipe:rewrite-migrate-java:RELEASE \
  -Drewrite.activeRecipes=org.openrewrite.java.migrate.jakarta.JavaxMigrationToJakarta
```

Rode em um ramo separado, leia as mudanças e passe os testes.

## O que há dentro

| Combinado | Para quê | Quem cumpre |
| --- | --- | --- |
| Servlet | Pedidos da web | Tomcat, Jetty |
| Persistence (JPA) | Banco de dados | Hibernate, EclipseLink |
| Validation | Conferir dados | Hibernate Validator |
| REST | Criar APIs | Jersey, RESTEasy |
| CDI | Ligar as peças | Weld, ArC |

Um servidor que cumpre **todos** se chama servidor de aplicação: WildFly, Payara, Open Liberty, GlassFish.

## Você usa mesmo sem saber

O Spring não é Jakarta EE. Mesmo assim, usa vários desses combinados: o servlet, o JPA, a validação. Aprender `@Entity` e `@NotNull` vale nos dois mundos.

A versão estável em uso é a **11**, de 2025. A **12** pede Java 21 ou mais novo, e frameworks recentes já se preparam para ela.

- [ ] O projeto tem só um dos dois nomes
- [ ] Todas as bibliotecas são da mesma época
- [ ] Olhei a data do tutorial

> [!nao] Combinado e quem cumpre
>
> Trocar o Hibernate pelo EclipseLink é possível **se** você usou só o que está no combinado. Cada recurso exclusivo prende você um pouco. Às vezes vale a pena, mas que seja de propósito.

> [!atencao] Trocar no projeto inteiro com “substituir tudo”
>
> Mudar todo `javax.` para `jakarta.` quebra o `javax.sql` e o `javax.crypto`. Use a ferramenta, que conhece a lista.
