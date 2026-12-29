> [!definicao]
>
> **Microsserviços** são partes de um sistema que rodam e são publicadas **separadas**, cada uma com o seu banco, conversando pela rede. A pergunta não é se são modernos, e sim se o seu problema é o que eles resolvem.

> [!analogia] Morar sozinho
>
> Na casa dos pais, a geladeira enche sozinha. Você quer liberdade: chegar tarde, pintar a parede. Aí se muda, e descobre a conta de luz, o encanador, o gás que acabou no domingo. Vale a pena? Para muita gente, **sim**. Mas ninguém se muda porque a gaveta de meias está bagunçada. A gaveta vai junto. E dez pessoas morando em dez casas gastam bem mais que dez em uma.

```animacao
morar-sozinho-java
```

## O preço da rede

Dentro de um programa, chamar um método leva nanossegundos e **não falha**. Pela rede, leva milissegundos e falha às vezes. Veja quanto:

```java Rede.java
import com.sun.net.httpserver.HttpServer;
import java.net.*;
import java.net.http.*;

int preco(String item) { return item.length() * 100; }

void main() throws Exception {
    var servidor = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
    servidor.createContext("/preco", x -> { x.sendResponseHeaders(200, 3); x.getResponseBody().write("400".getBytes()); x.close(); });
    servidor.start();
    var cliente = HttpClient.newHttpClient();
    var pedido = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + servidor.getAddress().getPort() + "/preco")).build();

    long soma = 0;
    for (int i = 0; i < 3_000; i++) { soma += preco("bolo"); cliente.send(pedido, HttpResponse.BodyHandlers.ofString()); }   // aquecer

    long t = System.nanoTime();
    for (int i = 0; i < 3_000; i++) soma += preco("bolo");
    long dentro = Math.max(1, (System.nanoTime() - t) / 3_000);
    t = System.nanoTime();
    for (int i = 0; i < 3_000; i++) cliente.send(pedido, HttpResponse.BodyHandlers.ofString());
    long fora = (System.nanoTime() - t) / 3_000;
    servidor.stop(0);

    long vezes = fora / dentro;
    IO.println("pela rede, na mesma máquina: " + (vezes > 1_000 ? "mais de mil vezes mais lento" : vezes + " vezes mais lento"));
}
```

Rodando com `java Rede.java`:

```text saída
pela rede, na mesma máquina: mais de mil vezes mais lento
```

E isso sem sair da máquina. Entre duas, some mais. Uma tela que junta seis serviços, cada um no ar 99,5% do tempo:

```java Disponivel.java
void main() {
    for (int n : new int[] {1, 6, 20})
        IO.println(String.format(Locale.of("pt", "BR"), "em fila: %2d; no ar: %.1f%%", n, Math.pow(0.995, n) * 100));
}
```

Rodando com `java Disponivel.java`:

```text saída
em fila:  1; no ar: 99,5%
em fila:  6; no ar: 97,0%
em fila: 20; no ar: 90,5%
```

## O que se ganha

- **Equipes que não esperam umas pelas outras.** É o motivo principal
- **Partes que crescem sozinhas.** Só a busca precisa de vinte cópias
- **Falha contida.** O relatório cai, e o caixa segue, **se** foi desenhado assim
- **Tecnologias diferentes**, onde faz sentido

## O que se paga

| Era fácil | Ficou |
| --- | --- |
| Uma transação | [Saga](/conceitos/saga-em-java) |
| Um `join` | Duas chamadas e juntar à mão |
| Ler um log | Rastreamento entre serviços |
| Rodar tudo na sua máquina | Contêineres, dublês |
| Mudar uma assinatura | Versões e contratos |
| Uma publicação | Dez, com ordem |

## Perguntas honestas

- [ ] Há **várias equipes** se atrapalhando no mesmo código?
- [ ] Uma parte precisa de recursos muito diferentes do resto?
- [ ] Os módulos já são claros, e quase não mudam de fronteira?
- [ ] Publicar é automático e leva minutos?
- [ ] Conseguimos seguir um pedido por vários serviços?
- [ ] Alguém atende se um deles cair de madrugada?

Cinco pessoas em um sistema que cabe em uma máquina responderão “não” quase sempre. Um [monólito modular](/conceitos/spring-modulith) atende **muito** bem.

As três últimas são **pré-requisitos**. Sem elas, dividir multiplica os problemas que você já tem.

## Sair aos poucos

1. Separe em **módulos** dentro do programa
2. Escolha **um**: com fronteira clara, poucos vizinhos e um motivo real para sair
3. Tire dele o acesso às tabelas dos outros, e dos outros às dele
4. Troque a chamada direta por uma porta, com dois adaptadores: o de dentro e o da rede
5. Publique o serviço, e mande 1% do movimento para ele
6. Aumente. Apague o antigo
7. **Espere uns meses** antes do segundo

O passo 4 é mais um presente da [arquitetura limpa](/conceitos/portas-de-entrada-e-de-saida-em-java): as regras não percebem a mudança.

> [!nao] O contrário existe
>
> Empresas conhecidas já **juntaram** serviços de volta em um só programa, e economizaram dinheiro e sono. Não é derrota. É medir.

> [!atencao] O monólito distribuído
>
> Serviços que compartilham o banco, ou que só funcionam publicados todos juntos, têm os problemas dos dois mundos e as vantagens de nenhum.
