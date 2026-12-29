> [!definicao]
>
> Para textos, `==` pergunta “são **o mesmo objeto**?”, e `equals` pergunta “têm **as mesmas letras**?”. Quase sempre você quer a segunda.

> [!analogia] Dois livros iguais
>
> Você e a sua prima têm o mesmo livro: mesmo título, mesma história, mesma capa. São **iguais**? São. É o **mesmo livro**? Não: o seu tem uma mancha de chocolate na página 12. O `equals` lê os dois e diz “**mesma história**”. O `==` só olha se é **um livro só**, em cima de uma mesa só.

```animacao
dois-livros-iguais-java
```

## A armadilha

```java Armadilha.java
void main() {
    String guardada = "suco";
    String digitada = new String("suco");

    IO.println(guardada == digitada);
    IO.println(guardada.equals(digitada));
}
```

Rodando com `java Armadilha.java`:

```text saída
false
true
```

Usei `new` para imitar o que acontece com um texto que **chega de fora**: do teclado, de um arquivo, da internet. As letras são iguais, os objetos são dois.

O pior é que, em testes pequenos, `==` às vezes dá `true`, por causa da [gaveta de textos](/conceitos/string-nao-muda-em-java). Funciona na sua máquina, falha com o cliente.

## Sem ligar para maiúsculas

```java Maiusculas.java
void main() {
    String resposta = " SIM ";

    IO.println(resposta.equals("sim"));
    IO.println(resposta.equalsIgnoreCase("sim"));
    IO.println(resposta.strip().equalsIgnoreCase("sim"));
}
```

Rodando com `java Maiusculas.java`:

```text saída
false
false
true
```

A segunda ainda deu falso por causa dos **espaços**. Limpe, depois compare.

## Não tropeçar em null

```java
cliente.equals("Bia")    // se cliente for null, o programa cai
"Bia".equals(cliente)    // se cliente for null, responde false
```

Parece falar de trás para a frente, e é um truque muito usado: `"Bia"` com certeza existe. Se os dois podem ser null, use `Objects.equals(a, b)`.

## Quem vem primeiro

`compareTo` responde com um número:

```java Ordem.java
void main() {
    IO.println("abacaxi".compareTo("banana"));
    IO.println("banana".compareTo("abacaxi"));
    IO.println("uva".compareTo("uva"));
    IO.println("Uva".compareTo("abacaxi"));
}
```

Rodando com `java Ordem.java`:

```text saída
-1
1
0
-12
```

| Resposta | Quer dizer |
| --- | --- |
| Negativo | O primeiro vem **antes** |
| Zero | Iguais |
| Positivo | O primeiro vem **depois** |

O último resultado surpreende: “Uva” veio antes de “abacaxi”! O Java compara pelo **número** de cada letra, e as maiúsculas têm números menores. Para uma lista de nomes, use `compareToIgnoreCase`. E, para acentos no lugar certo, existe o `Collator`:

```java Acentos.java
import java.text.Collator;

void main() {
    var ordem = Collator.getInstance(Locale.of("pt", "BR"));
    IO.println("água".compareTo("bolo") > 0);
    IO.println(ordem.compare("água", "bolo") > 0);
}
```

Rodando com `java Acentos.java`:

```text saída
true
false
```

O jeito simples acha que “água” vem **depois** de “bolo”, por causa do acento. O `Collator` conhece português.

**Qual comparação usar**

```fluxo
É número, boolean ou null? ==
É texto? equals
Tanto faz a maiúscula? equalsIgnoreCase
É para ordenar? compareTo ou Collator
```

- [ ] Uso `equals` em todo texto
- [ ] Limpo com `strip()` antes de comparar o que foi digitado
- [ ] Ponho o texto conhecido na frente

> [!nao] Confiar porque funcionou uma vez
>
> `==` entre textos é um erro que dorme. A maioria dos editores sublinha. Leve o aviso a sério.

> [!atencao] Isso vale para todo objeto
>
> `Integer`, `BigDecimal`, `LocalDate`: compare com `equals` ou `compareTo`. O `==` fica para primitivos e para perguntar se algo é null.
