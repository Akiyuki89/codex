> [!definicao]
>
> Um **enum** (de *enumeração*) é um tipo cujos valores possíveis estão **todos escritos** no código. Quem usa só pode escolher um da lista.

> [!analogia] O semáforo
>
> O semáforo tem três luzes: vermelha, amarela e verde. Ninguém chega ao cruzamento e encontra uma **roxa**, sem saber se passa ou para. A lista é curta, todo mundo a conhece, e nada de fora entra. Por isso, funciona.

```animacao
semaforo-java
```

## Com texto, tudo passa

```java
String situacao = "PRONTO";
if (situacao.equals("pronto")) { ... }   // nunca entra
situacao = "abacaxi";                    // compila feliz
```

## Com enum, só a lista

```java Situacoes.java
enum Situacao { ANOTADO, PREPARANDO, PRONTO, ENTREGUE }

void main() {
    Situacao s = Situacao.PREPARANDO;

    if (s == Situacao.PREPARANDO) {
        IO.println("Aguarde só um pouquinho");
    }
    IO.println(s);
}
```

Rodando com `java Situacoes.java`:

```text saída
Aguarde só um pouquinho
PREPARANDO
```

- `enum Situacao { ... }` cria o **tipo** e, de uma vez, os seus quatro valores
- Os nomes vão em maiúsculas, como constantes
- Aqui o `==` está **certo**: existe um único `PRONTO` no programa inteiro

E um valor inventado?

```java Inventado.java
enum Situacao { ANOTADO, PREPARANDO, PRONTO, ENTREGUE }

void main() {
    Situacao s = Situacao.PRONTA;
}
```

Rodando com `java Inventado.java`:

```text saída
Inventado.java:4: error: cannot find symbol
    Situacao s = Situacao.PRONTA;
                         ^
  symbol:   variable PRONTA
  location: class Situacao
1 error
error: compilation failed
```

O erro aparece na sua mesa, e não na tela do cliente.

## Combina com switch

```java Aviso.java
enum Situacao { ANOTADO, PREPARANDO, PRONTO, ENTREGUE }

String aviso(Situacao s) {
    return switch (s) {
        case ANOTADO, PREPARANDO -> "Aguarde";
        case PRONTO -> "Pode retirar!";
        case ENTREGUE -> "Bom apetite";
    };
}

void main() {
    for (Situacao s : Situacao.values()) {
        IO.println(s + ": " + aviso(s));
    }
}
```

Rodando com `java Aviso.java`:

```text saída
ANOTADO: Aguarde
PREPARANDO: Aguarde
PRONTO: Pode retirar!
ENTREGUE: Bom apetite
```

Não há `default`, e não precisa: o Java sabe que são só quatro. Melhor ainda: no dia em que surgir `CANCELADO`, esse `switch` **para de compilar** e avisa que falta decidir.

## Vindo de fora

Texto do teclado ou de um arquivo vira enum com `valueOf`:

```java DeFora.java
enum Situacao { ANOTADO, PREPARANDO, PRONTO, ENTREGUE }

void main() {
    IO.println(Situacao.valueOf("PRONTO"));
    IO.println(Situacao.valueOf("pronto"));
}
```

Rodando com `java DeFora.java`:

```text saída
PRONTO
Exception in thread "main" java.lang.IllegalArgumentException: No enum constant DeFora.Situacao.pronto
	at java.base/java.lang.Enum.valueOf(Enum.java:293)
	at DeFora$Situacao.valueOf(DeFora.java:1)
	at DeFora.main(DeFora.java:5)
```

Ele exige o nome **exato**. Limpe antes, com `strip().toUpperCase()`, e trate o caso de não existir.

| Preciso de | Uso |
| --- | --- |
| Todos os valores | `Situacao.values()` |
| O nome, em texto | `s.name()` |
| De texto para enum | `Situacao.valueOf(...)` |

## Quando usar

Dias da semana, tamanhos, situações, naipes: listas **curtas** que só mudam quando o programa muda. Os produtos da cantina, não: a Lia inventa um toda semana. Isso é dado, e vai no banco.

- [ ] Troquei textos soltos por enum
- [ ] Meu `switch` sobre enum não tem `default`
- [ ] Trato o texto que vem de fora

> [!nao] Usar ordinal
>
> `s.ordinal()` dá a posição na lista. Se você gravar esse número e depois encaixar um valor no meio, todos os antigos trocam de sentido. Grave o **nome**.

> [!atencao] Enum também pode ser null
>
> Um atributo `Situacao s;` sem valor começa em null, e o `switch` cai. Dê uma situação inicial no construtor.
