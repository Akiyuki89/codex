> [!definicao]
>
> **Desserializar** é transformar bytes de volta em objetos. É **inseguro** quando os bytes vêm de fora e **eles** dizem quais classes devem ser criadas.

> [!analogia] A caixa surpresa com mola
>
> Chega uma caixa sem remetente. Você abre para ver se é o livro que esperava. Antes de você **olhar** o que há dentro, a mola já saltou no seu nariz. Dizer depois “isto não é um livro” não adianta. Conferir o conteúdo exigia abrir, e o estrago estava em abrir. Com a serialização do Java é assim: a conferência do tipo vem tarde demais.

```animacao
caixa-com-mola-java
```

## Tarde demais

```java
var entrada = new ObjectInputStream(rede);
Pedido p = (Pedido) entrada.readObject();
```

Parece seguro: se não for um `Pedido`, dá erro. Mas o `readObject` já **criou** o objeto e rodou o código que a classe executa ao nascer. A conversão para `Pedido` só vem depois.

Quem envia os bytes pode pedir **qualquer** classe que esteja no seu projeto, inclusive nas bibliotecas. Encadeando classes comuns, cada uma inofensiva, já se conseguiu executar comandos em servidores do mundo todo. Você não precisa ter escrito nada errado: basta aceitar os bytes.

## O caminho seguro

```java src/main/java/cantina/Seguro.java
package cantina;

import tools.jackson.databind.json.JsonMapper;

record Pedido(int mesa, String prato) { }

class Seguro {
    public static void main(String[] args) {
        var json = JsonMapper.builder().build();
        System.out.println(json.readValue("""
            {"mesa": 4, "prato": "sopa"}""", Pedido.class));
        System.out.println(json.readValue("""
            {"mesa": 4, "prato": "sopa", "classe": "outra.Coisa"}""", Pedido.class));
    }
}
```

Rodando com `java src/main/java/cantina/Seguro.java`:

```text saída
Pedido[mesa=4, prato=sopa]
Pedido[mesa=4, prato=sopa]
```

Quem decide a classe é o **seu** código: `Pedido.class`. O texto só preenche campos. A sugestão de outra classe foi ignorada.

Dá para estragar isso. Se você ligar o *default typing* do Jackson, o JSON passa a dizer a classe, e o problema volta inteiro. Precisa de vários tipos? Liste-os com `@JsonTypeInfo` e `@JsonSubTypes`, usando **nomes** seus, e não nomes de classes.

## Quando não há escolha

Sistemas antigos ainda trocam objetos serializados. Aí, ponha um **filtro**, que é consultado antes de cada classe ser criada:

```java Filtro.java
import java.io.*;
import java.util.*;

record Pedido(int mesa, String prato) implements Serializable { }

byte[] empacotar(Object o) throws IOException {
    var b = new ByteArrayOutputStream();
    try (var s = new ObjectOutputStream(b)) { s.writeObject(o); }
    return b.toByteArray();
}

void abrir(String nome, byte[] caixa, ObjectInputFilter filtro) throws Exception {
    try (var e = new ObjectInputStream(new ByteArrayInputStream(caixa))) {
        e.setObjectInputFilter(filtro);
        IO.println(nome + ": " + e.readObject());
    } catch (InvalidClassException e) {
        IO.println(nome + ": recusado antes de abrir (" + e.getMessage() + ")");
    }
}

void main() throws Exception {
    var filtro = ObjectInputFilter.allowFilter(
        c -> c == Pedido.class || c == String.class, ObjectInputFilter.Status.REJECTED);

    abrir("um pedido", empacotar(new Pedido(4, "sopa")), filtro);
    abrir("outra coisa", empacotar(new ArrayList<>(List.of("oi"))), filtro);
}
```

O resultado:

```text saída
um pedido: Pedido[mesa=4, prato=sopa]
outra coisa: recusado antes de abrir (filter status: REJECTED)
```

É uma lista do que **pode**. Uma lista do que é proibido estaria sempre desatualizada. Para o programa inteiro, use a opção `-Djdk.serialFilter`.

## Onde ela se esconde

- Sessões guardadas no Redis com a serialização do Java
- Mensagens de filas com `trusted packages` igual a `*`
- Caches e tarefas agendadas gravados no banco
- RMI e JMX abertos para a rede
- Um cookie que começa com `rO0AB`, o começo desses bytes em Base64

Esse último é também um bom sinal para procurar nos **logs**: dado serializado chegando de fora, onde não devia haver nenhum.

- [ ] Nenhum `ObjectInputStream` lê algo que veio de fora
- [ ] O Jackson não usa *default typing*
- [ ] Os pacotes confiáveis das filas estão escritos um a um
- [ ] Onde é inevitável, há um filtro com a lista do que pode
- [ ] As bibliotecas estão em dia

> [!nao] Outros formatos
>
> YAML e XML têm o mesmo risco, se o leitor puder criar classes. No SnakeYAML atual, o padrão já é seguro. No XML, desligue também as entidades externas.

> [!atencao] Cifrar os bytes e confiar
>
> Cifrar não prova quem escreveu. Se os seus próprios dados vão até o navegador e voltam, **assine** com HMAC e confira a assinatura antes de abrir.
