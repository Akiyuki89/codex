> [!definicao]
>
> **Apagamento de tipos**, em inglês *type erasure*, é o que o compilador faz depois de conferir os genéricos: ele **apaga** o que estava entre `<` e `>`. O programa que roda só conhece `List`.

> [!analogia] O molde de papel da costureira
>
> A costureira prende o molde no tecido, risca, corta na medida certa. Depois **tira o papel** e joga fora. O vestido ficou perfeito **por causa** do molde, e nele não há nenhum pedaço de papel. Se você perguntar ao vestido “qual era o seu molde?”, ele não sabe responder.

```animacao
molde-de-papel-java
```

## Ver o papel sumir

```java Sumiu.java
void main() {
    List<String> nomes = new ArrayList<>();
    List<Integer> idades = new ArrayList<>();
    IO.println(nomes.getClass());
    IO.println(nomes.getClass() == idades.getClass());
}
```

Rodando com `java Sumiu.java`:

```text saída
class java.util.ArrayList
true
```

São **a mesma classe**. A diferença entre as duas só existiu na hora de compilar.

## O que não dá para fazer

| Você quer | Por que não |
| --- | --- |
| `new T()` | Rodando, ninguém sabe o que era T |
| `new T[10]` | Idem |
| `x instanceof List<String>`, com x sendo `Object` | Só dá para saber que é uma lista |
| Dois métodos: `f(List<String>)` e `f(List<Integer>)` | Apagados, ficam **iguais** |

O último, ao vivo:

```java Iguais.java
void mostrar(List<String> nomes) { }

void mostrar(List<Integer> idades) { }

void main() { }
```

Rodando com `java Iguais.java`:

```text saída
Iguais.java:3: error: name clash: mostrar(List<Integer>) and mostrar(List<String>) have the same erasure
void mostrar(List<Integer> idades) { }
     ^
1 error
error: compilation failed
```

“*same erasure*”: depois de apagar, sobra a mesma assinatura. Dê nomes diferentes.

## Quando o tipo faz falta

Entregue a **classe** junto. É por isso que certas bibliotecas pedem algo como `Produto.class`:

```java Fabrica.java
record Vazia() { }

<T> T criar(Class<T> tipo) throws Exception {
    return tipo.getDeclaredConstructor().newInstance();
}

void main() throws Exception {
    StringBuilder texto = criar(StringBuilder.class);
    texto.append("feito na hora");
    IO.println(texto);
}
```

Rodando com `java Fabrica.java`:

```text saída
feito na hora
```

Quando for ler JSON, você verá `mapper.readValue(texto, Produto.class)`. É a mesma ideia: “me diga a classe, porque o papel já foi embora”.

## Por que fizeram assim

Em 2004, havia milhões de programas usando `List` sem etiqueta. Se a nova lista fosse outro tipo, nada antigo conversaria com o novo. Apagar permitiu que **os dois convivessem**. O preço são as quatro linhas da tabela.

Há um projeto antigo e longo no Java, o **Valhalla**, que pretende mexer nesse assunto, começando por permitir objetos mais leves. Até lá, é assim.

- [ ] Não estranho o erro *same erasure*
- [ ] Sei por que pedem `Algo.class`
- [ ] Levo a sério o aviso *unchecked*

> [!nao] Converter na marra
>
> `(List<String>) coisa` compila com aviso, e **não confere nada** ao rodar: não há como. O erro virá depois, ao tirar o primeiro.

> [!atencao] Nem tudo é apagado
>
> O que está escrito em atributos, métodos e classes continua registrado no arquivo compilado. É assim que o Jackson descobre que um atributo é `List<Produto>`. O que some é o tipo de cada **objeto**.
