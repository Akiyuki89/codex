> [!definicao]
>
> Um **contrato** diz como dois programas conversam: qual pedido e qual resposta. O **teste de contrato** confere esse combinado nos **dois lados**, separadamente, sem precisar ligar os dois juntos.

> [!analogia] O molde da chave
>
> O marceneiro faz a porta, e o chaveiro faz a chave. Trabalham em bairros diferentes. Em vez de um viajar para testar no outro, os dois ficam com **uma cópia do mesmo molde**. O marceneiro confere a fechadura com o molde, e o chaveiro, a chave. Se cada um encaixa no molde, um encaixa no outro. No dia em que o marceneiro muda a fechadura, o molde não entra, e ele descobre **antes** de instalar.

```animacao
molde-da-chave-java
```

## O buraco que ele tapa

O aplicativo da cantina pede o cardápio ao servidor. O aplicativo tem testes com um servidor falso: passam. O servidor tem os seus testes: passam. Um dia o servidor troca `preco` por `valor`. Os testes **dos dois** continuam verdes, e o aplicativo quebra na mão do cliente.

Faltava alguém conferir se o falso ainda se parece com o verdadeiro.

## A ideia, sem ferramenta

O contrato é um arquivo com um exemplo de resposta. Aqui, um arquivo simples para os dois lados:

```json src/test/resources/contrato-produto.json
{ "nome": "bolo", "preco": 650 }
```

```java src/test/java/cantina/ContratoTest.java
package cantina;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Set;
import java.util.TreeSet;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

class ContratoTest {

    // o que cada lado tem no seu código
    record ProdutoNoAplicativo(String nome, int preco) { }
    record ProdutoNoServidor(String nome, int valor, boolean temGluten) { }

    final JsonMapper json = JsonMapper.builder().build();
    final JsonNode contrato = json.readTree(getClass().getResourceAsStream("/contrato-produto.json"));

    @Test
    void aplicativoEntendeOContrato() {
        var lido = json.treeToValue(contrato, ProdutoNoAplicativo.class);

        assertThat(lido).isEqualTo(new ProdutoNoAplicativo("bolo", 650));
    }

    @Test
    void servidorEntregaTudoDoContrato() {
        JsonNode resposta = json.valueToTree(new ProdutoNoServidor("bolo", 650, true));

        Set<String> combinado = new TreeSet<>(contrato.propertyNames());
        assertThat(resposta.propertyNames()).containsAll(combinado);
    }
}
```

O servidor já fez a troca de nome:

```text saída
Running cantina.ContratoTest
Tests run: 2, Failures: 1, Errors: 0, Skipped: 0 <<< FAILURE -- in cantina.ContratoTest
cantina.ContratoTest.servidorEntregaTudoDoContrato <<< FAILURE
java.lang.AssertionError: 
Expecting LinkedKeySet:
  ["nome", "valor", "temGluten"]
to contain:
  ["nome", "preco"]
but could not find the following element(s):
  ["preco"]
	at cantina.ContratoTest.servidorEntregaTudoDoContrato(ContratoTest.java:32)
Tests run: 2, Failures: 1, Errors: 0, Skipped: 0
BUILD FAILURE
```

O lado do aplicativo passa. O lado do servidor falha **no projeto do servidor**, antes de publicar, dizendo que falta `preco`. Repare que `temGluten`, um campo a mais, não incomodou ninguém.

Juntei os dois lados em uma classe só para caber aqui. Na vida real, cada teste mora no seu projeto.

## O que quebra e o que não quebra

| Mudança no servidor | Quebra quem usa? |
| --- | --- |
| Campo novo na resposta | Não, se quem lê ignora o que não conhece |
| Tirar ou renomear um campo usado | **Sim** |
| Trocar número por texto | **Sim** |
| Novo campo **obrigatório** no pedido | **Sim** |
| Novo campo opcional no pedido | Não |

## As ferramentas

| Ferramenta | Como funciona |
| --- | --- |
| **Pact** | Quem **usa** escreve o teste, e dele sai o contrato. Um servidor (*broker*) guarda e mostra quem é compatível com quem. Funciona entre linguagens diferentes |
| **Spring Cloud Contract** | O contrato mora com quem **oferece**. Gera os testes do servidor e um WireMock pronto para quem usa |
| **OpenAPI** | A descrição da API vira a referência, e ferramentas comparam a versão nova com a antiga |

A primeira ideia se chama *contrato guiado pelo consumidor*. A vantagem é saber o que é **realmente usado**. Se ninguém lê um campo, dá para tirá-lo sem medo.

## Vale para você?

- **Sim**: equipes diferentes, publicação em dias diferentes, vários clientes da mesma API
- **Não**: a mesma equipe publica os dois lados juntos. Um teste de ponta a ponta resolve com menos peças

- [ ] O contrato está guardado em um lugar que os dois leem
- [ ] O build de quem oferece falha se quebrar alguém
- [ ] O contrato só tem o que é usado

> [!nao] Forma, não regra
>
> O contrato diz que `preco` existe e é número. Se 650 é o preço certo do bolo, quem confere é o teste do servidor.

> [!atencao] Contrato com tudo
>
> Copiar a resposta inteira para o contrato faz o servidor não poder mudar nem o que ninguém usa. Coloque só os campos que o seu código lê.
