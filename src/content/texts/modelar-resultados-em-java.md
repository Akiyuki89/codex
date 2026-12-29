> [!definicao]
>
> **Modelar um resultado** é criar um tipo que descreve **todos os desfechos** possíveis de uma ação, cada um com os seus dados. Usa-se uma interface selada com records.

> [!analogia] O resultado do exame
>
> O laboratório não devolve só “sim” ou “não”. Vem um papel: “**normal**”, ou “**alterado**, valor 210, procure o médico”, ou “**amostra insuficiente**, volte na terça”. Três papéis diferentes, cada um com o que é preciso para o próximo passo. Se viesse apenas um “não”, você ficaria sem saber se está doente ou se faltou sangue no tubinho.

```animacao
resultado-do-exame-java
```

## Respostas pobres

A Bia quer pagar com o saldo da carteirinha. O que o método devolve?

- `boolean`: deu `false`. Por quê? Faltou dinheiro? A carteirinha está bloqueada?
- `int` com truques: `-1` é sem saldo, `-2` é bloqueada. Quem lembra?
- `null`: alguém esquece de conferir

## Um papel para cada caso

```java Exame.java
sealed interface Compra { }
record Aprovada(int saldoRestante) implements Compra { }
record SemSaldo(int faltam) implements Compra { }
record Bloqueada(String motivo) implements Compra { }

record Carteirinha(int saldo, boolean perdida) {
    Compra pagar(int valor) {
        if (perdida) return new Bloqueada("avisada como perdida");
        if (valor > saldo) return new SemSaldo(valor - saldo);
        return new Aprovada(saldo - valor);
    }
}

String avisar(Compra compra) {
    return switch (compra) {
        case Aprovada(var resto) -> "Pago! Restam " + resto;
        case SemSaldo(var faltam) -> "Faltam " + faltam + " reais";
        case Bloqueada(var motivo) -> "Bloqueada: " + motivo;
    };
}

void main() {
    IO.println(avisar(new Carteirinha(20, false).pagar(12)));
    IO.println(avisar(new Carteirinha(5, false).pagar(12)));
    IO.println(avisar(new Carteirinha(50, true).pagar(12)));
}
```

Rodando com `java Exame.java`:

```text saída
Pago! Restam 8
Faltam 7 reais
Bloqueada: avisada como perdida
```

Leia só a primeira linha do método: `Compra pagar(int valor)`. Quem for usar abre `Compra` e vê **as três** possibilidades, escritas. Não depende de documentação nem de memória.

E, se surgir `LimiteDoDia`, todo `switch` que trata a compra para de compilar até alguém decidir o que dizer.

## O que não dá para representar

O ganho mais fino é este. Com uma classe só, cheia de campos:

```java
class Compra { boolean ok; Integer resto; Integer faltam; String motivo; }
```

Pode existir uma compra `ok`, com `faltam = 7` e um motivo de bloqueio. O que ela é? Ninguém sabe. Com os records, essa combinação **não tem como ser escrita**. O desenho impede o absurdo.

## Resultado ou exceção?

| Situação | Use |
| --- | --- |
| Faz parte do dia a dia: sem saldo, CPF repetido | **Resultado** |
| Não devia acontecer: disco cheio, defeito no código | **Exceção** |
| Só “achou ou não achou” | `Optional`, do módulo funcional |

A pergunta que separa: **a Lia tem uma frase pronta para isso?** “Faltam 7 reais” ela diz todo dia. “O banco de dados caiu”, não.

- [ ] Cada desfecho tem nome da vida real
- [ ] Cada um leva só o que o próximo passo precisa
- [ ] Quem chama usa `switch` sem `default`

> [!nao] Um Resultado genérico para tudo
>
> `Resultado(boolean ok, String mensagem)` volta à estaca zero: a mensagem vira o único jeito de distinguir. Nomeie os casos.

> [!atencao] Ignorar a resposta
>
> `carteirinha.pagar(12);` sozinho na linha compila, e ninguém fica sabendo que faltou saldo. A exceção grita; o resultado precisa ser lido.
