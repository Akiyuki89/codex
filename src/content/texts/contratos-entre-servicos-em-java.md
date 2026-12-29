> [!definicao]
>
> Um **contrato** entre serviços é a descrição, testada, do que um **espera** do outro. Quando ele é escrito por **quem usa**, chama-se *consumer-driven contract*: contrato guiado pelo consumidor.

> [!analogia] A mangueira e o hidrante
>
> O bombeiro da cidade vizinha vem ajudar e descobre, com o prédio em chamas, que a rosca da mangueira **não serve** no hidrante daqui. As duas peças são ótimas. Cada uma foi testada, sozinha. Faltou alguém experimentar as **duas juntas**, em um dia calmo. Hoje a rosca é padrão, e quem fabrica hidrante confere a medida antes de vender.

```animacao
mangueira-e-hidrante-java
```

## Por que os outros testes não pegam

- O **teste do consumidor** usa um dublê escrito por ele. Se ele imaginou errado, o dublê erra junto
- O **teste do fornecedor** confere o que ele acha importante. Não sabe quem usa o quê
- O **teste com tudo ligado** pega, mas é lento, quebra por mil motivos e chega tarde

## Quem usa escreve

O serviço de pedidos precisa do preço de um item. Com o **Pact**, o teste dele diz o que espera, e grava isso em um arquivo:

```java src/Consumidor.java
import static au.com.dius.pact.consumer.ConsumerPactRunnerKt.runConsumerTest;

import au.com.dius.pact.consumer.*;
import au.com.dius.pact.consumer.dsl.PactDslJsonBody;
import au.com.dius.pact.consumer.model.MockProviderConfig;
import java.net.URI;
import java.net.http.*;

class Consumidor {
    static int preco(String base, String item) throws Exception {          // o código de verdade
        var r = HttpClient.newHttpClient().send(HttpRequest.newBuilder(URI.create(base + "/itens/" + item)).build(), HttpResponse.BodyHandlers.ofString());
        return Integer.parseInt(r.body().replaceAll(".*\"centavos\"\\s*:\\s*(\\d+).*", "$1"));
    }

    public static void main(String[] args) {
        var contrato = ConsumerPactBuilder.consumer("pedidos").hasPactWith("cardapio")
            .given("existe o item bolo")
            .uponReceiving("o preço do bolo")
            .path("/itens/bolo").method("GET")
            .willRespondWith().status(200)
            .body(new PactDslJsonBody().integerType("centavos", 1250))     // um inteiro; o valor é só exemplo
            .toPact();

        var r = runConsumerTest(contrato, MockProviderConfig.createDefault(), (dubleDoCardapio, contexto) -> {
            System.out.println("o consumidor entendeu: " + preco(dubleDoCardapio.getUrl(), "bolo"));
            return null;
        });
        System.out.println(r instanceof PactVerificationResult.Ok ? "contrato gravado" : r.toString());
    }
}
```

```text saída
o consumidor entendeu: 1250
contrato gravado
pedidos-cardapio.json
```

`integerType` é o ponto chave. O contrato não diz “o bolo custa 1250”. Diz “há um campo `centavos`, e ele é um número inteiro”. O preço pode mudar todo dia.

## Quem serve confere

O arquivo vai para o fornecedor, que o roda **contra o serviço de verdade**, no próprio build. Simulamos três versões do cardápio:

```text saída
hoje           -> cumpre
com campo novo -> cumpre
mudou o nome   -> QUEBRA: Actual map is missing the following keys: centavos
```

- Mudou o **valor**: tudo bem
- **Acrescentou** um campo: tudo bem, ninguém o usa
- **Trocou o nome**: o build do cardápio fica vermelho, antes de publicar, e diz **quem** ia quebrar

O último é uma informação que a equipe do cardápio não tinha como saber sozinha.

## O caminho do arquivo

Ele precisa ir de um repositório ao outro. Dá para começar com uma pasta compartilhada no Git. Com muitos serviços, o **Pact Broker** guarda os contratos, sabe qual versão está em cada ambiente e responde à pergunta: *posso publicar esta agora?*

## Mudar sem quebrar

1. **Acrescente** o campo novo, e mantenha o antigo
2. Os consumidores mudam, cada um no seu tempo
3. Nenhum contrato cita mais o antigo? **Tire**

E, do lado de quem usa: leia **só** o que precisa e ignore o resto. O Jackson já faz isso no Spring Boot. Quem recusa campo desconhecido quebra a cada novidade.

## Outras formas de contrato

| Forma | Quem escreve | Bom para |
| --- | --- | --- |
| Pact | Quem usa | Serviços da mesma empresa |
| OpenAPI, com verificação de mudanças | Quem serve | API pública, com clientes desconhecidos |
| Esquema (Avro, Protobuf) com registro | Os dois | Filas e gRPC |

Para **eventos**, o contrato importa ainda mais: quem publica nem sabe quem está ouvindo.

- [ ] O contrato só cita os campos que uso
- [ ] Ele fala de tipos, e não de valores
- [ ] O fornecedor o roda em todo build
- [ ] Tirar um campo tem um passo a passo

> [!nao] Não é teste de regra
>
> O contrato confere a **forma** da conversa. Se o desconto está certo é assunto dos testes do cardápio.

> [!atencao] Contrato sem conversa
>
> Uma equipe manda o arquivo, e a outra descobre pelo build quebrado. Combine antes. A ferramenta registra o acordo, e não o faz por vocês.
