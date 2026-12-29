> [!definicao]
>
> Um **bloco de texto** é uma `String` escrita em várias linhas, entre **três aspas**. As quebras de linha e as aspas de dentro ficam como você digitou.

> [!analogia] O cartaz colado inteiro
>
> Para pôr um aviso no mural, dá para recortar **linha por linha** e colar cada tirinha com fita, torcendo para ficar alinhado. Ou colar o **cartaz inteiro** de uma vez. Antes dos blocos, o Java só deixava usar tirinhas.

```animacao
cartaz-inteiro-java
```

## Antes e depois

```java Cardapio.java
void main() {
    String tirinhas = "CANTINA DA LIA\n" +
                      "Coxinha ... 7\n" +
                      "Suco ...... 5\n";

    String cartaz = """
            CANTINA DA LIA
            Coxinha ... 7
            Suco ...... 5
            """;

    IO.print(cartaz);
    IO.println(tirinhas.equals(cartaz));
}
```

Rodando com `java Cardapio.java`:

```text saída
CANTINA DA LIA
Coxinha ... 7
Suco ...... 5
true
```

É o mesmo texto. No segundo, você **enxerga** o cartaz.

## Regras

| Regra | Por quê |
| --- | --- |
| Depois das três aspas, pule de linha | Escrever ali dá erro de compilação |
| O recuo da esquerda some | Conta a partir da linha mais à esquerda |
| As três aspas finais contam | Elas também marcam a esquerda |

A terceira surpreende. Empurre as aspas finais para a esquerda, e o texto ganha espaços:

```java Recuo.java
void main() {
    String a = """
            oi
            """;
    String b = """
            oi
        """;
    IO.print("[" + a.stripTrailing() + "]\n");
    IO.print("[" + b.stripTrailing() + "]\n");
}
```

Rodando com `java Recuo.java`:

```text saída
[oi]
[    oi]
```

## Preencher lacunas

```java Recibo.java
void main() {
    String recibo = """
            Cliente: %s
            Itens:   %d
            Obrigada pela "preferência"!
            """.formatted("Bia", 3);
    IO.print(recibo);
}
```

Rodando com `java Recibo.java`:

```text saída
Cliente: Bia
Itens:   3
Obrigada pela "preferência"!
```

`%s` recebe um texto, `%d` um inteiro, na ordem. O próximo artigo mostra os outros. Repare que as aspas de “preferência” não precisaram de barra.

## Onde se usa de verdade

```java
String busca = """
        SELECT nome, preco
          FROM produto
         WHERE ativo = true
         ORDER BY nome
        """;
```

Consultas ao banco, exemplos de JSON, trechos de HTML, mensagens longas. Tudo que tem **desenho próprio** fica legível.

## Juntar linhas sem quebrar

Uma `\` no fim da linha diz: “continue na mesma”:

```java Longa.java
void main() {
    IO.println("""
            Uma frase comprida, \
            quebrada só para \
            caber na tela.""");
}
```

Rodando com `java Longa.java`:

```text saída
Uma frase comprida, quebrada só para caber na tela.
```

- [ ] Pulo de linha depois das três aspas
- [ ] Entendo o papel das aspas finais
- [ ] Uso `formatted` no lugar de emendar

> [!nao] Preencher SQL com formatted
>
> Colocar o que a pessoa digitou dentro de uma consulta abre a porta para a **injeção de SQL**. Para isso existem os parâmetros, no módulo de banco de dados.

> [!atencao] Só a partir do Java 15
>
> Em projetos no 8 ou no 11, você vai encontrar as tirinhas com `\n` e `+`. Agora sabe ler as duas.
