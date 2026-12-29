> [!definicao]
>
> **Genéricos** são tipos que recebem **outro tipo** entre os sinais `<` e `>`. `List<String>` lê-se “lista **de** String”. O Java usa essa informação para barrar o que não combina.

> [!analogia] O pote com etiqueta
>
> Na cozinha há potes iguais. Sem etiqueta, alguém despeja sal no pote do açúcar, e você só descobre **no café**. Com “AÇÚCAR” escrito na tampa, a pessoa para **antes** de despejar. O pote é o mesmo. O que mudou foi o momento em que o engano aparece.

```animacao
pote-com-etiqueta-java
```

## Sem etiqueta

Era assim até 2004, e ainda compila, com um aviso:

```java SemEtiqueta.java
void main() {
    List nomes = new ArrayList();
    nomes.add("Bia");
    nomes.add(42);

    for (Object coisa : nomes) {
        String nome = (String) coisa;
        IO.println(nome.toUpperCase());
    }
}
```

Rodando com `java SemEtiqueta.java`:

```text saída
SemEtiqueta.java:3: warning: [unchecked] unchecked call to add(E) as a member of the raw type List
    nomes.add("Bia");
             ^
  where E is a type-variable:
    E extends Object declared in interface List
SemEtiqueta.java:4: warning: [unchecked] unchecked call to add(E) as a member of the raw type List
    nomes.add(42);
             ^
  where E is a type-variable:
    E extends Object declared in interface List
2 warnings
BIA
Exception in thread "main" java.lang.ClassCastException: class java.lang.Integer cannot be cast to class java.lang.String (java.lang.Integer and java.lang.String are in module java.base of loader 'bootstrap')
	at SemEtiqueta.main(SemEtiqueta.java:7)
```

A linha errada é a do `add(42)`. Mas o programa só caiu **depois**, em outro lugar, ao tirar. Em um sistema grande, essa distância pode ser de meses.

## Com etiqueta

```java ComEtiqueta.java
void main() {
    List<String> nomes = new ArrayList<>();
    nomes.add("Bia");
    nomes.add(42);
}
```

Rodando com `java ComEtiqueta.java`:

```text saída
ComEtiqueta.java:4: error: no suitable method found for add(int)
    nomes.add(42);
         ^
    method List.add(String) is not applicable
      (argument mismatch; int cannot be converted to String)
    method List.add(int,String) is not applicable
      (actual and formal argument lists differ in length)
1 error
error: compilation failed
```

A queixa aparece **na linha certa** e antes de rodar. E, na hora de tirar, não é preciso converter:

```java Certo.java
void main() {
    List<String> nomes = new ArrayList<>();
    nomes.add("Bia");
    nomes.add("Rui");
    for (String nome : nomes) IO.println(nome.toUpperCase());
}
```

Rodando com `java Certo.java`:

```text saída
BIA
RUI
```

## Ler os sinais

| Escrito | Lê-se |
| --- | --- |
| `List<String>` | Lista de textos |
| `Map<String, Integer>` | Mapa de texto **para** inteiro |
| `List<List<Integer>>` | Lista de listas de inteiros |
| `new ArrayList<>()` | “O mesmo tipo que está do lado esquerdo” |

O `<>` vazio, apelidado de **diamante**, evita escrever `String` duas vezes.

## E os números?

Dentro dos sinais só cabem **objetos**. `List<int>` não compila. Use a versão objeto:

| Primitivo | Entre os sinais |
| --- | --- |
| `int` | `Integer` |
| `double` | `Double` |
| `boolean` | `Boolean` |
| `char` | `Character` |

O Java converte de um para o outro sozinho, então `lista.add(7)` funciona. Só cuidado ao comparar dois `Integer`: use `equals`, e não `==`.

- [ ] Toda lista minha diz do que é
- [ ] Uso `<>` do lado direito
- [ ] Trato o aviso “unchecked” como um problema

> [!nao] List<Object> para aceitar tudo
>
> Compila, e joga fora a etiqueta: você volta a ter que perguntar o tipo na saída. Se há dois tipos parecidos, crie uma interface para os dois.

> [!atencao] O aviso que parece inofensivo
>
> “Note: uses unchecked or unsafe operations” quer dizer: há um pote sem etiqueta aí. Compile com `-Xlint:unchecked` para ver a linha.
