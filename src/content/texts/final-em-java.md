> [!definicao]
>
> **`final`** significa “**definitivo**”. O que ele trava depende de onde está: uma variável não recebe outro valor, um método não é trocado pelas filhas, e uma classe não tem filhas.

> [!analogia] A caneta permanente
>
> Com lápis, você escreve e apaga. Com caneta permanente, escreveu, ficou. No **potinho**, você escreve “açúcar” com ela: o **rótulo** não muda mais. Mas o açúcar dentro… alguém ainda pode comer uma colher. A caneta trava o rótulo, e não o conteúdo.

```animacao
caneta-permanente-java
```

## Os quatro lugares

| Onde | O que trava |
| --- | --- |
| Variável ou parâmetro | Receber outro valor |
| Atributo | O mesmo, e **obriga** a preencher no construtor |
| Método | A filha não pode sobrescrever |
| Classe | Ninguém pode herdar |

## No atributo, uma garantia

```java Esqueceu.java
class Pedido {
    private final String cliente;
    private final int total;

    Pedido(String cliente) {
        this.cliente = cliente;
    }
}

void main() { }
```

Rodando com `java Esqueceu.java`:

```text saída
Esqueceu.java:7: error: variable total might not have been initialized
    }
    ^
1 error
error: compilation failed
```

Esqueci o `total`, e o Java **não deixou passar**. Sem o `final`, ele nasceria zero, em silêncio. É o melhor motivo para pôr `final` em todo atributo que não precisa mudar.

## No método e na classe

```java Trava.java
class Conta {
    final int calcularImposto(int valor) { return valor / 10; }
}

class ContaEsperta extends Conta {
    @Override int calcularImposto(int valor) { return 0; }
}

final class Cpf { }

class CpfFalso extends Cpf { }

void main() { }
```

Rodando com `java Trava.java`:

```text saída
Trava.java:11: error: cannot inherit from final Trava.Cpf
class CpfFalso extends Cpf { }
                       ^
Trava.java:6: error: calcularImposto(int) in Trava.ContaEsperta cannot override calcularImposto(int) in Trava.Conta
    @Override int calcularImposto(int valor) { return 0; }
                  ^
  overridden method is final
2 errors
error: compilation failed
```

O imposto é regra, e nenhuma filha inventa a sua. E `Cpf` não aceita versões “quase iguais”. A `String` também é `final`: imagine se alguém pudesse criar uma String que mente sobre o próprio conteúdo.

## Onde ele não chega

```java Dentro.java
void main() {
    final int[] notas = {8, 5};
    notas[0] = 10;
    IO.println(notas[0]);
}
```

Rodando com `java Dentro.java`:

```text saída
10
```

A variável não pode apontar para **outro** array. Mas o de sempre continua mexível, como o açúcar no pote.

## Quase final

Em lambdas, você vai ver a mensagem “*must be final or effectively final*”. Uma variável **efetivamente final** é a que nunca mudou, mesmo sem a palavra. Quem conta é o que o código faz.

## Três palavras parecidas

- `final`: não se troca
- `finally`: o trecho que roda sempre, depois de um erro ou não. Vem no módulo de erros
- `finalize`: um método antigo, **abandonado**. Não use

**Um hábito bom**

```fluxo
Atributo: final, até precisar mudar
Constante: static final
Variável local: se quiser; o time decide
Classe: final quando não foi feita para ter filhas
```

- [ ] Meus atributos são `final` por padrão
- [ ] Sei que o conteúdo continua mudando
- [ ] Não confundo `final` com `finally`

> [!nao] Achar que deixa o programa mais rápido
>
> O compilador da JVM já descobre sozinho. Use pela clareza e pela garantia.

> [!atencao] Tirar o final para compilar
>
> A mensagem diz que você está mudando algo que alguém decidiu que não mudaria. Descubra o motivo antes de apagar a palavra.
