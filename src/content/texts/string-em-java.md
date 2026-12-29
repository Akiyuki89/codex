> [!definicao]
>
> `String` é o tipo que guarda **texto**: um nome, uma frase, um endereço. É um objeto, e por isso tem **métodos**, ações que você chama com um ponto.

> [!analogia] O colar de letras
>
> Imagine um colar em que cada **miçanga** tem uma letra: C, O, X, I, N, H, A. As miçangas estão em fila, e cada uma tem um **número**. Com o colar na mão, dá para contar quantas são, olhar a terceira, procurar a letra X, copiar um pedaço. Só há uma pegadinha: a contagem começa em **zero**.

```animacao
colar-de-letras-java
```

## Perguntar coisas ao texto

```java Perguntar.java
void main() {
    String item = "Coxinha";

    IO.println(item.length());
    IO.println(item.charAt(0));
    IO.println(item.contains("xi"));
    IO.println(item.startsWith("Co"));
    IO.println(item.indexOf("x"));
    IO.println(item.isEmpty());
}
```

Rodando com `java Perguntar.java`:

```text saída
7
C
true
true
2
false
```

| Método | Pergunta |
| --- | --- |
| `length()` | Quantas letras? |
| `charAt(0)` | Qual está na posição 0? |
| `contains("xi")` | Tem este pedaço? |
| `indexOf("x")` | Em que posição está? Se não houver, responde `-1` |
| `isEmpty()` | Está vazio? |

As posições de “Coxinha”:

| C | o | x | i | n | h | a |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 1 | 2 | 3 | 4 | 5 | 6 |

São **7** letras, e a última está na posição **6**. Pedir `charAt(7)` derruba o programa.

## Obter um texto novo

```java Transformar.java
void main() {
    String digitado = "  coxinha de Frango ";

    IO.println(digitado.strip());
    IO.println(digitado.strip().toUpperCase());
    IO.println(digitado.strip().replace("Frango", "queijo"));
    IO.println("Coxinha".substring(0, 3));
    IO.println("Coxinha".substring(3));
    IO.println("-".repeat(20));
}
```

Rodando com `java Transformar.java`:

```text saída
coxinha de Frango
COXINHA DE FRANGO
coxinha de queijo
Cox
inha
--------------------
```

**`strip()`** é o primeiro socorro com tudo que alguém digita: tira os espaços das pontas.

**`substring(0, 3)`** vai da posição 0 até **antes** da 3. Pense em cortes entre as miçangas. A conta fica fácil: 3 menos 0 dá 3 letras.

Dá para **encadear**: `strip().toUpperCase()` limpa e, no resultado, põe em maiúsculas.

## Partir e juntar

```java Partir.java
void main() {
    String linha = "coxinha;suco;brigadeiro";
    String[] itens = linha.split(";");

    IO.println(itens.length);
    IO.println(itens[1]);
    IO.println(String.join(" + ", itens));
}
```

Rodando com `java Partir.java`:

```text saída
3
suco
coxinha + suco + brigadeiro
```

`split` devolve um **array**: a fileira de pedaços. `join` faz o caminho de volta, com a cola que você escolher.

## Letras especiais

| Quero | Escreva |
| --- | --- |
| Pular linha | `\n` |
| Tabulação | `\t` |
| Aspas dentro do texto | `\"` |
| Uma barra | `\\` |

A barra avisa: “a próxima letra é especial”.

## Sua vez

De `"Bia Souza"`, mostre só o primeiro nome. Você vai precisar de duas peças: achar a posição do espaço e cortar até ela.

```java PrimeiroNome.java
void main() {
    String nome = "Bia Souza";
    IO.println(nome.substring(0, nome.indexOf(" ")));
}
```

E se a pessoa só tiver um nome? `indexOf` responde `-1`, e o corte dá erro. Pensar nesses casos é metade do trabalho.

- [ ] Sei que a primeira posição é zero
- [ ] Uso `strip()` no que a pessoa digita
- [ ] Sei partir com `split` e juntar com `join`

> [!nao] Esquecer de guardar
>
> `nome.toUpperCase();` sozinho na linha não faz nada visível. O texto novo foi criado e ninguém pegou. Escreva `nome = nome.toUpperCase();`.

> [!atencao] split entende um idioma próprio
>
> Ele usa **expressões regulares**, em que o ponto significa “qualquer letra”. Para partir por ponto, escreva `split("\\.")`. Vírgula, ponto e vírgula e espaço não dão trabalho.
