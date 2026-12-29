> [!definicao]
>
> Um método **`default`** é um método **com corpo** dentro da interface. Quem assina o contrato já o recebe pronto e pode trocá-lo. Um método **`static`** na interface é chamado pelo nome dela, sem objeto.

> [!analogia] O regulamento novo do prédio
>
> O prédio cria uma regra: todo apartamento precisa ter tapete na porta. Se fosse “**comprem até amanhã**”, metade dos moradores estaria irregular. Então o síndico faz diferente: “quem não tiver, recebe **um padrão**, cinza”. Ninguém fica irregular. E quem quiser um colorido, põe o seu.

```animacao
regulamento-do-predio-java
```

## O problema que ele resolve

Mil classes no mundo assinam a sua interface. Você acrescenta um método. As mil param de compilar, no mesmo dia.

Foi o que aconteceria com `List`, no Java 8, quando quiseram dar a ela o `forEach`. Em vez de quebrar os programas de todos, criaram o `default`.

## Na prática

```java Tapete.java
interface Pagamento {
    int valor();

    default String recibo() {
        return "Pago: R$ " + valor();
    }
}

class Dinheiro implements Pagamento {
    public int valor() { return 12; }
}

class Pix implements Pagamento {
    public int valor() { return 21; }

    @Override
    public String recibo() { return "Pix de R$ " + valor() + " confirmado"; }
}

void main() {
    IO.println(new Dinheiro().recibo());
    IO.println(new Pix().recibo());
}
```

Rodando com `java Tapete.java`:

```text saída
Pago: R$ 12
Pix de R$ 21 confirmado
```

`Dinheiro` ficou com o tapete cinza. `Pix` pôs o seu. E veja: o `default` pode chamar `valor()`, que ainda é uma lacuna.

## static: uma função de apoio

```java Apoio.java
interface Pagamento {
    int valor();

    static Pagamento de(int valor) {
        return () -> valor;
    }
}

void main() {
    IO.println(Pagamento.de(30).valor());
}
```

Rodando com `java Apoio.java`:

```text saída
30
```

O `() -> valor` é um atalho para criar um objeto de uma interface com um método só. Chama-se **lambda** e tem módulo próprio. O que importa aqui é a chamada: `Pagamento.de(30)`. É igual ao `List.of(...)`, que também é static em uma interface.

| Tipo de método | Tem corpo? | Quem chama |
| --- | --- | --- |
| Comum | Não | O objeto |
| `default` | Sim | O objeto |
| `static` | Sim | A própria interface |
| `private` | Sim | Só os `default` e `static` dela |

## Duas interfaces, dois tapetes

E se uma classe assina dois contratos, cada um com o seu `default` de mesmo nome?

```java Conflito.java
interface A { default String oi() { return "oi de A"; } }

interface B { default String oi() { return "oi de B"; } }

class Ambos implements A, B {
    @Override
    public String oi() { return A.super.oi() + " e " + B.super.oi(); }
}

void main() {
    IO.println(new Ambos().oi());
}
```

Rodando com `java Conflito.java`:

```text saída
oi de A e oi de B
```

O Java **não escolhe** por você: sem esse `oi()`, a classe não compila. `A.super.oi()` é o jeito de dizer “quero o de A”.

- [ ] Uso `default` quando há um padrão que serve à maioria
- [ ] O `default` se apoia nos outros métodos do contrato
- [ ] Não uso a interface para guardar dados

> [!nao] Transformar a interface em classe
>
> Interface não tem atributos de objeto. Se os `default` começam a pedir dados para guardar, você quer uma classe abstrata.

> [!atencao] Um padrão que lança erro
>
> `default void estornar() { throw ... }` faz a classe parecer completa e cair no dia do primeiro estorno. Prefira outra interface, `Estornavel`.
