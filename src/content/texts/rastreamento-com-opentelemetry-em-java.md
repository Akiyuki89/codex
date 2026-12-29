> [!definicao]
>
> **Rastro** (*trace*) é a viagem completa de uma requisição pelos serviços. **Trecho** (*span*) é cada etapa dela, com começo e fim. O **OpenTelemetry** é o padrão aberto que cria e transporta esses dados, sem prender você a um fabricante.

> [!analogia] Os carimbos do passaporte
>
> Uma viajante volta exausta: “a viagem levou três dias”. Onde se perdeu tanto tempo? O **passaporte** conta: saiu de um país às oito, entrou no outro às nove e só saiu dali **dois dias** depois. Cada fronteira carimbou a sua parte, sem combinar com as outras. Só foi possível juntar porque a pessoa levou **o mesmo passaporte** do começo ao fim.

```animacao
carimbos-do-passaporte-java
```

## Dois serviços

O de pedidos chama o de estoque, que consulta o banco. O projeto só ganhou um starter:

```xml
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-opentelemetry</artifactId>
</dependency>
```

```yaml
management:
  tracing.sampling.probability: 1.0
  opentelemetry.tracing.export.otlp.endpoint: http://localhost:4318/v1/traces
```

O código não tem nada de rastreamento:

```java
@PostMapping("/pedidos/{id}/fechar")
String fechar(@PathVariable int id) {
    log.info("fechando o pedido {}", id);
    return estoque.get().uri("/baixar/{id}", id).retrieve().body(String.class);
}
```

Fechamos o pedido 7 e pedimos o rastro ao **Jaeger**, o programa que os guarda e desenha:

```text saída
http post /pedidos/{id}/fechar                 pedidos   311 ms
  http get                                     pedidos   308 ms
    http get /baixar/{id}                      estoque   306 ms
      connection                               estoque   303 ms
      SELECT                                   estoque   302 ms
      result-set                               estoque     0 ms
```

As três últimas linhas são do banco, e vêm de uma segunda biblioteca, a `datasource-micrometer-spring-boot`. Quem está mais à direita foi chamado por quem está acima. O pedido demorou, e quase todo o tempo é da **consulta** no banco do estoque. Sem o rastro, a equipe de pedidos passaria a tarde olhando o próprio código.

## Como o número atravessa

O `RestClient` acrescenta um cabeçalho em cada chamada:

```text
traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01
```

É a versão, o número do rastro, o do trecho e a marca de “estou sendo guardado”. O serviço que recebe continua a mesma viagem. É um padrão da web, então o de lá pode ser em Go ou Python.

Isso só funciona com o construtor que o Spring **entrega** (`RestClient.Builder`). Com `RestClient.create()`, o cabeçalho não vai, e o rastro se parte em dois.

## O mesmo número no log

```text saída
pedidos [6c71d41a…] fechando o pedido 7
estoque [6c71d41a…] baixando o estoque do pedido 7
```

Dois serviços, dois arquivos, **um** número (aqui, só o começo dele). Do log se vai ao rastro, e do rastro ao log.

## Sem tocar no projeto

Há outro caminho: um **agente**, que se liga na hora de abrir o programa e reconhece dezenas de bibliotecas:

```bash
java -javaagent:opentelemetry-javaagent.jar -jar cantina.jar
```

| | Starter do Spring | Agente |
| --- | --- | --- |
| Precisa mexer no projeto | Sim, uma dependência | Não |
| Programas antigos, sem Spring | Não | Sim |
| Tempo para abrir | Quase igual | Aumenta |

Escolha **um**. Com os dois, tudo aparece dobrado.

## Quanto guardar

Guardar cada viagem de um serviço movimentado custa caro. A configuração `probability: 0.1`, que é o padrão do Spring Boot, guarda uma em cada dez. O nosso exemplo usou `1.0` para não depender da sorte.

- [ ] Um pedido atravessa todos os serviços com o mesmo número
- [ ] As linhas de log mostram esse número
- [ ] As filas também passam o contexto adiante
- [ ] Os trechos não levam senha nem dado pessoal

> [!nao] Trechos seus
>
> Uma conta demorada no meio do código também merece um. Anote o método com `@Observed(name = "calcular-frete")` e ligue `management.observations.annotations.enabled`.

> [!atencao] Um trecho por método
>
> Rastro com quatrocentos trechos ninguém lê. Marque o que sai do processo (rede, banco, fila) e o que é demorado. O resto é assunto do [perfil de CPU](/conceitos/perfis-de-cpu-e-memoria-em-java).
