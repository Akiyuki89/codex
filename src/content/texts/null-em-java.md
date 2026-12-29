> [!definicao]
>
> `null` é a palavra que diz “**esta variável não aponta para objeto nenhum**”. Se você manda esse nada fazer alguma coisa, o Java para com um **NullPointerException**, o erro mais famoso da linguagem.

> [!analogia] O controle sem televisão
>
> Você está com o **controle remoto** na mão e aperta “aumentar volume”. Só que a televisão foi para o conserto. O controle existe, o botão existe, e do outro lado **não há nada**. O problema não está no botão. Está em apertar **sem olhar** se há TV na parede.

```animacao
controle-sem-televisao-java
```

## Causando o erro

```java Cliente.java
void main() {
    String cliente = null;
    IO.println(cliente);
    IO.println(cliente.toUpperCase());
}
```

Rodando com `java Cliente.java`:

```text saída
null
Exception in thread "main" java.lang.NullPointerException: Cannot invoke "String.toUpperCase()" because "cliente" is null
	at Cliente.main(Cliente.java:4)
```

Aqui compilei com `javac -g`, que guarda os nomes das variáveis. É o que a IDE já faz. Sem isso, apareceria `<local1>` no lugar de `cliente`.

A primeira linha funcionou: **mostrar** um null escreve `null`. O tombo veio na segunda, ao **pedir algo** a ele.

A mensagem é ótima. Em português: “não dá para chamar `toUpperCase()`, porque `cliente` é null”. Ela conta **o que** você tentou e **quem** estava vazio.

## De onde vem o null

| Origem | Exemplo |
| --- | --- |
| Você escreveu | `String cliente = null;` |
| Ninguém preencheu | Atributo de uma classe começa em null |
| Procurou e não achou | Buscar no cadastro alguém que não existe |
| Array novo de objetos | `new String[3]` tem três nulls |

O terceiro é o campeão. A busca devolve null para dizer “não tem”, e quem chamou esquece de conferir.

## Conferir antes

```java Confere.java
void main() {
    String cliente = null;

    if (cliente == null) {
        IO.println("Pedido sem nome");
    } else {
        IO.println("Pedido de " + cliente.toUpperCase());
    }
}
```

Rodando com `java Confere.java`:

```text saída
Pedido sem nome
```

`if` quer dizer **se**. “Se cliente é nada, faça isto; senão, faça aquilo.” Ele tem um artigo próprio no próximo módulo.

## Melhor ainda: um valor reserva

```java Reserva.java
void main() {
    String cliente = null;
    var nome = Objects.requireNonNullElse(cliente, "Balcão");
    IO.println("Pedido de " + nome);
}
```

Rodando com `java Reserva.java`:

```text saída
Pedido de Balcão
```

O nome é comprido, e a ideia é simples: “use o cliente; se for null, use **Balcão**”.

## Fazer o null não nascer

**Do melhor para o pior**

```fluxo
Dê um valor já na criação
Use texto vazio ou lista vazia
Recuse null logo na entrada
Confira antes de usar
```

Quanto mais cedo você barra, menos lugares precisam conferir. Mais adiante, `Optional` e ferramentas como o JSpecify ajudam nisso.

- [ ] Sei o que null significa
- [ ] Leio na mensagem **quem** estava vazio
- [ ] Prefiro um valor de partida a um null

> [!nao] Esconder o erro
>
> Envolver tudo em um “se der erro, ignora” faz o programa seguir com dados pela metade. O tombo só muda de lugar, e fica mais difícil de achar.

> [!atencao] null e vazio são diferentes
>
> `""` é um texto de zero letras: existe, e aceita `toUpperCase()`. `null` é a **ausência** de texto. Uma ficha em branco não é o mesmo que ficha nenhuma.
