> [!definicao]
>
> Você pode criar um **tipo de exceção seu**, estendendo `RuntimeException`. Ele dá **nome** a um problema do seu sistema e pode carregar **dados**, além da mensagem.

> [!analogia] As plaquinhas do parque
>
> No parque há uma plaquinha só, “**FECHADO**”, para tudo. Fechou por chuva? Manutenção? Acabou o dia? O visitante não sabe se espera dez minutos ou vai embora. Com três plaquinhas, cada um **sabe o que fazer** sem perguntar. E a de manutenção ainda diz: “volta às 15h”.

```animacao
plaquinhas-do-parque-java
```

## Um nome para o problema

```java Estoque.java
class EstoqueInsuficienteException extends RuntimeException {
    private final String produto;
    private final int disponivel;

    EstoqueInsuficienteException(String produto, int pedido, int disponivel) {
        super("Pediram " + pedido + " de " + produto + ", e há " + disponivel);
        this.produto = produto;
        this.disponivel = disponivel;
    }

    String produto() { return produto; }
    int disponivel() { return disponivel; }
}

class Estoque {
    private final Map<String, Integer> itens = new HashMap<>(Map.of("coxinha", 3));

    void retirar(String produto, int quantos) {
        int ha = itens.getOrDefault(produto, 0);
        if (quantos > ha) throw new EstoqueInsuficienteException(produto, quantos, ha);
        itens.put(produto, ha - quantos);
    }
}

void main() {
    var estoque = new Estoque();
    try {
        estoque.retirar("coxinha", 5);
    } catch (EstoqueInsuficienteException e) {
        IO.println("Só temos " + e.disponivel() + " " + e.produto() + "(s). Quer levar?");
    }
}
```

Rodando com `java Estoque.java`:

```text saída
Só temos 3 coxinha(s). Quer levar?
```

Veja o ganho: quem tratou não precisou **decifrar o texto** da mensagem para saber que há 3. O número veio como número.

## As partes

- `extends RuntimeException`: não checada, como a maioria hoje
- `super(...)`: entrega a mensagem à classe mãe
- Atributos `final`, com os dados
- Nome terminado em `Exception`, por costume

Se ela nascer de outra, aceite a causa também: `super(mensagem, causa)`.

## Quando vale a pena

**Antes de criar**

```fluxo
Alguém vai tratar este caso de modo próprio? Crie
Precisa levar dados? Crie
É só um valor inválido? IllegalArgumentException
É para ter um nome bonito? Não crie
```

## Uma família pequena

Com três ou quatro, uma mãe comum ajuda quem quer pegar todas:

```java
abstract class CantinaException extends RuntimeException { ... }

class EstoqueInsuficienteException extends CantinaException { ... }
class CantinaFechadaException extends CantinaException { ... }
```

Um dia, em uma API, um único tratador transforma cada uma na resposta certa: sem estoque, 409; fechada, 503. Isso está no módulo do Spring.

| Nome bom | Nome ruim |
| --- | --- |
| `EstoqueInsuficienteException` | `EstoqueException` |
| `CantinaFechadaException` | `ErroGeralException` |
| `CpfJaCadastradoException` | `CodigoErro37Exception` |

- [ ] O nome diz o que houve, sem abrir a classe
- [ ] Os dados vão em atributos
- [ ] Não repito uma que o Java já tem

> [!nao] Uma para cada mensagem
>
> Trinta classes que ninguém trata de jeito diferente são trinta arquivos à toa. Comece com as do Java.

> [!atencao] Dado sensível de carona
>
> O que vai na mensagem costuma acabar no registro do sistema. `SenhaErradaException("a senha 1234...")` publica a senha. Diga o problema, e nunca o segredo.
