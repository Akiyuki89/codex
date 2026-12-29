> [!definicao]
>
> **Autoconfiguração** é o Spring Boot criando beans por você, conforme o que encontra no projeto. Não há mágica: são classes de configuração comuns, cada uma com **condições** do tipo “só se”.

> [!analogia] O almoço na casa da avó
>
> A avó vê vocês chegando pela janela. **Se** veio criança, ela põe o banquinho. **Se** está frio, faz sopa. **Se** é domingo, tem sobremesa. Ninguém pediu nada, e está tudo certo. Agora, **se você trouxe a comida pronta**, ela não cozinha: “ah, então já tem”. Ela é cheia de vontades, mas a sua vem primeiro. E, se você perguntar “por que tem sopa?”, ela explica.

```animacao
almoco-da-avo-java
```

## As condições

Uma autoconfiguração, simplificada, é assim:

```java
@AutoConfiguration
@ConditionalOnClass(DataSource.class)            // há banco no projeto?
class ConfiguracaoDoBanco {

    @Bean
    @ConditionalOnMissingBean                    // você já criou um?
    DataSource dataSource(PropriedadesDoBanco p) { ... }
}
```

| Condição | Pergunta |
| --- | --- |
| `@ConditionalOnClass` | Esta biblioteca está no projeto? |
| `@ConditionalOnMissingBean` | A pessoa ainda **não** criou o dela? |
| `@ConditionalOnProperty` | Esta opção está ligada? |
| `@ConditionalOnWebApplication` | É um programa web? |

A segunda é a mais importante. É ela que faz a **sua** escolha ganhar.

## Ver a avó mudar de ideia

O Boot cria um conversor de JSON sozinho. Vamos perguntar qual, antes e depois de fazer o nosso:

```java src/main/java/cantina/Bolo.java
package cantina;

import org.springframework.web.bind.annotation.*;

@RestController
class Bolo {
    record Prato(String nome, Integer preco) { }

    @GetMapping("/bolo")
    Prato bolo() { return new Prato("bolo", null); }
}
```

Rodando com `java src/main/java/cantina/Bolo.java`:

```text saída
{"nome":"bolo","preco":null}
```

Não queremos campos vazios na resposta. O caminho mais curto é uma **propriedade**, sem código:

```properties src/main/resources/application.properties
spring.jackson.default-property-inclusion=non_null
```

O resultado:

```text saída
{"nome":"bolo"}
```

O bean ainda é o que o Boot criou. Nós só ajustamos um botão.

## Perguntar por quê

Abra com `--debug`, e ele imprime um relatório com **todas** as decisões:

```bash
java -jar cantina.jar --debug
```

```text saída
   DispatcherServletAutoConfiguration matched:
      - @ConditionalOnClass found required class 'org.springframework.web.servlet.DispatcherServlet' (OnClassCondition)
      - found 'session' scope (OnWebApplicationCondition)
   TomcatServletWebServerAutoConfiguration matched:
      - @ConditionalOnClass found required classes 'jakarta.servlet.ServletRequest', 'org.apache.catalina.startup.Tomcat
      - found 'session' scope (OnWebApplicationCondition)
```

E a lista das que ficaram de fora, com o motivo:

```text saída
   GsonHttpMessageConvertersConfiguration:
      Did not match:
         - @ConditionalOnClass did not find required class 'com.google.gson.Gson' (OnClassCondition)
```

`did not find required class` quer dizer: a biblioteca não está no projeto, então não há o que configurar. Quando algo “não funciona e ninguém sabe por quê”, este relatório costuma ter a resposta.

## As três formas de mudar

Tente nesta ordem:

1. **Uma propriedade.** Resolve a maioria. O editor completa os nomes
2. **Um bean seu.** Aí a versão do Boot some, e você cuida de **tudo** daquela peça
3. **Desligar.** `@SpringBootApplication(exclude = ...)`

Pular para a segunda é um engano comum. Ao criar o seu próprio conversor de JSON do zero, você perde os ajustes que o Boot fazia, e as datas passam a sair de outro jeito.

## A etiqueta de cima

`@SpringBootApplication` é três em uma:

- `@SpringBootConfiguration`: aqui há configuração
- `@EnableAutoConfiguration`: ligue a avó
- `@ComponentScan`: procure as minhas classes **a partir desta pasta**

- [ ] Procurei uma propriedade antes de criar um bean
- [ ] Li o relatório pelo menos uma vez
- [ ] Sei por que cada starter está no projeto

> [!nao] Tirar uma biblioteca muda o programa
>
> Como as decisões dependem do que está no projeto, acrescentar ou remover uma dependência pode ligar ou desligar partes inteiras. Leia o log de abertura depois de mexer no `pom.xml`.

> [!atencao] “É mágica, não mexe”
>
> Quem não entende copia soluções até uma funcionar, e deixa todas no projeto. São só condições. Você já sabe ler as quatro principais.
