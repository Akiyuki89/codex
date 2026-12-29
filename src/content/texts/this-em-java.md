> [!definicao]
>
> Dentro de um método ou construtor, **`this`** é **o próprio objeto**: “eu”. `this.nome` quer dizer “o **meu** nome”.

> [!analogia] Duas Anas na mesma conversa
>
> A Ana conversa com outra Ana. “A Ana gosta de bolo”. Qual delas? Confusão. Então ela aponta para si: “**eu**, Ana, gosto de bolo”. Quando só há uma Ana na sala, ninguém precisa apontar. O `this` é esse gesto de encostar o dedo no próprio peito.

```animacao
duas-anas-java
```

## O caso de todo dia

No construtor, é comum o parâmetro ter o mesmo nome do atributo:

```java Certo.java
class Produto {
    String nome;

    Produto(String nome) {
        this.nome = nome;
    }
}

void main() {
    IO.println(new Produto("Coxinha").nome);
}
```

Rodando com `java Certo.java`:

```text saída
Coxinha
```

`this.nome = nome` lê-se: “**o meu** nome recebe o nome **que chegou**”.

## Sem o this

```java Errado.java
class Produto {
    String nome;

    Produto(String nome) {
        nome = nome;
    }
}

void main() {
    IO.println(new Produto("Coxinha").nome);
}
```

Rodando com `java Errado.java`:

```text saída
null
```

Compilou, rodou e deu `null`. Dentro do construtor, `nome` sozinho é sempre **o mais próximo**: o parâmetro. A linha guardou o parâmetro nele mesmo, e o atributo ficou vazio.

É um dos erros mais silenciosos do começo. A IDE costuma sublinhar com um aviso como “variável atribuída a si mesma”. Leia os avisos.

## Quando dá para dispensar

| Situação | `this` |
| --- | --- |
| Parâmetro com o mesmo nome | **Obrigatório** |
| Nenhum nome repetido | Opcional |
| Chamar outro construtor | `this(...)` |
| Passar a si mesmo para alguém | `caixa.receber(this)` |

Há quem escreva `this` sempre, por clareza. Escolha um jeito e siga nele.

## Encadear

Um método que devolve `this` deixa chamar outro em seguida, na mesma linha:

```java Encadeia.java
class Lanche {
    String recheio = "";

    Lanche com(String ingrediente) {
        recheio += ingrediente + " ";
        return this;
    }
}

void main() {
    Lanche lanche = new Lanche().com("pão").com("queijo").com("tomate");
    IO.println(lanche.recheio);
}
```

Rodando com `java Encadeia.java`:

```text saída
pão queijo tomate 
```

Cada `com` devolve **o mesmo lanche**, pronto para receber mais um ingrediente. O `StringBuilder` faz assim com o `append`.

## Onde ele não existe

Num método `static` não há `this`, porque ele não pertence a objeto nenhum. O próximo artigo explica.

- [ ] Leio `this.x = x` como “o meu x recebe o que chegou”
- [ ] Desconfio de atributo `null` depois do construtor
- [ ] Leio os avisos da IDE

> [!nao] Trocar os nomes para fugir do this
>
> `Produto(String n, int p)` funciona, mas a IDE mostra esses nomes a quem chama. `nome` e `preco` ajudam; `n` e `p`, não.

> [!atencao] Entregar o this antes da hora
>
> Passar `this` para outro objeto **dentro** do construtor mostra a ele alguém ainda pela metade. Termine de construir primeiro.
