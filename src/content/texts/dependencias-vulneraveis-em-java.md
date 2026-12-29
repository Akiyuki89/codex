> [!definicao]
>
> **Análise de dependências** é comparar, a cada build, as bibliotecas do projeto com uma lista pública de **falhas conhecidas**. A lista de peças do seu programa se chama **SBOM** (*Software Bill of Materials*).

> [!analogia] O recall do carro
>
> A montadora descobre um defeito em um freio. Se ela souber **quais carros** levaram aquela peça, manda uma carta aos donos, e em um mês está resolvido. Se não souber, precisa anunciar na televisão e torcer. O seu programa é um carro montado com cem peças de fornecedores diferentes. Você tem a lista? Porque o recall **vai** chegar.

```animacao
recall-do-carro-java
```

## Quantas peças?

Um projeto com três dependências escritas no `pom.xml`: Spring Web, PostgreSQL e, de propósito, uma versão velha do Log4j.

O plugin do **CycloneDX** escreve a lista:

```bash
mvn org.cyclonedx:cyclonedx-maven-plugin:makeAggregateBom
```

```text saída
escritas no pom: 3
na lista de peças: 42
```

Três viraram dezenas. São as **transitivas**: as dependências das suas dependências.

No Spring Boot, dá para declarar esse plugin sem versão, e a lista vai dentro do `.jar`. O Actuator a mostra em `/actuator/sbom`.

## A consulta

O **OSV** é um banco público de falhas, mantido pelo Google, que responde por uma API simples. Este programa lê a lista e pergunta por todas de uma vez:

```java Conferir.java
import java.net.URI;
import java.net.http.*;
import java.nio.file.*;
import tools.jackson.databind.json.JsonMapper;

void main() throws Exception {
    var json = JsonMapper.shared();
    var pecas = json.readTree(Files.readString(Path.of("target/bom.json"))).path("components")
        .valueStream().map(p -> p.path("purl").asString().replaceAll("\\?.*", "")).distinct().toList();

    var pedido = json.createObjectNode();
    var lista = pedido.putArray("queries");
    pecas.forEach(p -> lista.addObject().putObject("package").put("purl", p));

    var resposta = HttpClient.newHttpClient().send(
        HttpRequest.newBuilder(URI.create("https://api.osv.dev/v1/querybatch"))
            .POST(HttpRequest.BodyPublishers.ofString(pedido.toString())).build(),
        HttpResponse.BodyHandlers.ofString()).body();

    var achados = json.readTree(resposta).path("results");
    int ruins = 0;
    for (int i = 0; i < pecas.size(); i++) {
        int n = achados.path(i).path("vulns").size();
        if (n > 0) { ruins++; IO.println(pecas.get(i).replace("pkg:maven/", "") + ": " + n + " falhas conhecidas"); }
    }
    IO.println(pecas.size() + " peças conferidas, " + ruins + " com problema");
}
```

O resultado:

```text saída
org.apache.logging.log4j/log4j-core@2.14.1: 8 falhas conhecidas
42 peças conferidas, 1 com problema
```

Trinta linhas, e a pergunta de [dezembro de 2021](/conceitos/log4shell) está respondida. Ferramentas prontas fazem isso melhor, com relatório e exceções:

| Ferramenta | Como é |
| --- | --- |
| OSV-Scanner | Rápido, lê o `pom.xml` ou o SBOM |
| OWASP Dependency-Check | Plugin do Maven e do Gradle; a primeira vez é demorada |
| Trivy, Grype | Olham também a imagem do contêiner |
| Dependabot, Renovate | Avisam **e** abrem o pedido de atualização |

Uma ferramenta de segurança também é uma dependência. Em março de 2026, uma versão adulterada do Trivy foi distribuída por algumas horas. Fixe a versão das ações da esteira pelo **hash**.

## Achei quarenta. E agora?

Não entre em pânico, e não ignore. Pergunte, nesta ordem:

1. Há sinal de que **já está sendo usada** em ataques? A lista KEV, da CISA, responde
2. O meu programa **chama** a parte com defeito?
3. A peça vai para produção, ou só para os testes?
4. Existe versão corrigida?

A nota de gravidade sozinha engana. O artigo sobre [CVSS e EPSS](/conceitos/gestao-de-vulnerabilidades-cve-cvss-e-epss) explica como juntar as pistas.

## Consertar

- Se a peça é sua, suba a versão
- Se veio de carona, suba **quem a trouxe**. `mvn dependency:tree` mostra
- Se quem a trouxe ainda não atualizou, force a versão no `dependencyManagement`. No Spring Boot, basta uma propriedade, como `<log4j2.version>`

E o melhor remédio: atualizar **um pouco toda semana**. Subir uma versão é fácil. Subir quarenta de uma vez, com pressa, em uma sexta, é o que quebra.

- [ ] A lista de peças é gerada a cada build e guardada
- [ ] A conferência roda também **sem** mudança no código, todo dia
- [ ] O build só para no que é grave e tem correção
- [ ] Cada exceção tem motivo e data para acabar
- [ ] Bibliotecas sem uso foram retiradas

> [!nao] Todo dia, e não só no commit
>
> Uma peça que ontem era boa pode ter uma falha publicada hoje, sem você mudar uma linha. Agende a conferência.

> [!atencao] Ignorar tudo de uma vez
>
> Um arquivo de exceções com trezentas linhas e sem datas é o mesmo que não ter ferramenta. Se há barulho demais, suba a régua, e não desligue o alarme.
