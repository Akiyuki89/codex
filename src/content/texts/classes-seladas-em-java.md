> [!definicao]
>
> Uma classe ou interface **selada**, marcada com `sealed`, declara **quem** pode herdar dela. Fora dessa lista, ninguém.

> [!analogia] A lista de convidados
>
> Festa com lista na porta: Bia, Rui e Ana. Chegou o Zé, simpático, com presente e tudo: **não está na lista**. Com isso, a cozinha sabe **exatamente** quantos bolinhos fazer e quem não come amendoim. Sem lista, ela só poderia chutar.

```animacao
lista-de-convidados-java
```

## Fechar a porta

```java Festa.java
sealed interface Entrega permits Moto, Bicicleta, Retirada { }

record Moto(int km) implements Entrega { }
record Bicicleta(int km) implements Entrega { }
record Retirada() implements Entrega { }

void main() {
    Entrega e = new Moto(4);
    IO.println(e);
}
```

Rodando com `java Festa.java`:

```text saída
Moto[km=4]
```

E o Zé, que tentou entrar:

```java Ze.java
sealed interface Entrega permits Moto { }

record Moto(int km) implements Entrega { }
record Drone(int km) implements Entrega { }

void main() { }
```

Rodando com `java Ze.java`:

```text saída
Ze.java:4: error: class is not allowed to extend sealed class: Entrega (as it is not listed in its 'permits' clause)
record Drone(int km) implements Entrega { }
^
1 error
error: compilation failed
```

Se os convidados estão todos no **mesmo arquivo**, dá para omitir o `permits`: o Java olha em volta.

## Enum com bagagem

Um enum também é uma lista fechada. A diferença é o que cada opção carrega:

| | Enum | Selada com records |
| --- | --- | --- |
| Opções | Fixas | Fixas |
| Quantos objetos de cada | **Um** | Quantos quiser |
| Dados | Os **mesmos** campos para todos | Cada opção tem **os seus** |
| Exemplo | Tamanho P, M, G | Pix tem chave; cartão tem parcelas |

## O que cada convidado declara

Quem herda de uma selada precisa dizer o que faz com a **sua** própria porta:

**Uma das três**

```fluxo
final: não tem filhas (records já são)
sealed: tem, com lista própria
non-sealed: abriu para qualquer um
```

## O prêmio

Com a lista fechada, o Java confere se um `switch` cuidou de **todos**:

```java Premio.java
sealed interface Entrega { }
record Moto(int km) implements Entrega { }
record Bicicleta(int km) implements Entrega { }
record Retirada() implements Entrega { }

int frete(Entrega entrega) {
    return switch (entrega) {
        case Moto m -> 2 * m.km();
        case Bicicleta b -> b.km();
    };
}

void main() { }
```

Rodando com `java Premio.java`:

```text saída
Premio.java:7: error: the switch expression does not cover all possible input values
    return switch (entrega) {
           ^
1 error
error: compilation failed
```

Esqueci a retirada, e ele percebeu. “Não cobre todos os valores possíveis”. O próximo capítulo é só sobre esse `switch`.

## Quando selar

As opções são **suas** e formam um conjunto que você conhece: formas de pagamento, resultado de uma operação, tipos de mensagem. Se a ideia é que outras pessoas criem as delas, como em um plugin, deixe **aberta**.

- [ ] A lista de opções é conhecida e pequena
- [ ] As opções são records
- [ ] Não pus `default` no `switch`

> [!nao] Selar por precaução
>
> Em uma biblioteca, `sealed` proíbe quem usa de criar uma versão de mentira para testar. Sele modelos de dados, e não serviços.

> [!atencao] Convidados no mesmo endereço
>
> As classes permitidas precisam estar no mesmo pacote da selada, ou no mesmo módulo, se o projeto usa módulos. Espalhou, não compila.
