> [!definicao]
>
> O princípio da **substituição de Liskov** diz que, onde se espera um tipo, qualquer **subtipo** dele deve funcionar **sem surpresas**. O nome vem de Barbara Liskov, que o apresentou em 1987.

> [!analogia] O professor substituto
>
> A professora de matemática adoeceu, e a escola mandou um substituto. A turma espera uma **aula de matemática**, às dez, na mesma sala. Se ele der a aula do jeito dele, com outras piadas, tudo certo. Se ele disser “matemática eu não dou” ou exigir que todos tragam um violão, não é um substituto. É outra pessoa com o crachá dela.

```animacao
professor-substituto-java
```

## O crachá certo, a promessa quebrada

```java Quebrado.java
class Conta {
    protected int saldo;
    void depositar(int v) { saldo += v; }
    /** Tira o valor, se houver saldo. Diz se conseguiu. */
    boolean sacar(int v) { if (v > saldo) return false; saldo -= v; return true; }
    int saldo() { return saldo; }
}

class ContaPresa extends Conta {
    @Override boolean sacar(int v) { throw new UnsupportedOperationException("só no fim do ano"); }
}

void pagarLanche(Conta c) {
    IO.println(c.sacar(20) ? "pago, restam " + c.saldo() : "sem saldo");
}

void main() {
    for (Conta c : List.of(new Conta(), new ContaPresa())) {
        c.depositar(50);
        try { pagarLanche(c); }
        catch (RuntimeException e) { IO.println("quebrou: " + e.getMessage()); }
    }
}
```

Rodando com `java Quebrado.java`:

```text saída
pago, restam 30
quebrou: só no fim do ano
```

Compila sem uma queixa. A `ContaPresa` **é uma** `Conta`, no papel. Mas `pagarLanche` contava com uma promessa, a de que `sacar` responde sim ou não, e recebeu uma explosão.

O pior conserto é um `if (c instanceof ContaPresa)` ali dentro. Agora todo lugar que usa `Conta` precisa saber dos filhos difíceis.

## Prometa só o que todos cumprem

```java Consertado.java
interface Conta { void depositar(int v); int saldo(); }
interface ContaComSaque extends Conta { boolean sacar(int v); }

class Corrente implements ContaComSaque {
    private int saldo;
    public void depositar(int v) { saldo += v; }
    public int saldo() { return saldo; }
    public boolean sacar(int v) { if (v > saldo) return false; saldo -= v; return true; }
}

class Presa implements Conta {
    private int saldo;
    public void depositar(int v) { saldo += v; }
    public int saldo() { return saldo; }
}

void pagarLanche(ContaComSaque c) { IO.println(c.sacar(20) ? "pago, restam " + c.saldo() : "sem saldo"); }

void main() {
    var bia = new Corrente();
    bia.depositar(50);
    pagarLanche(bia);
    // pagarLanche(new Presa());   nem compila
}
```

```text saída
pago, restam 30
com a linha comentada -> Consertado.java:5: error: incompatible types: Consertado.Presa cannot be converted to ContaComSaque
```

O erro saiu do meio do almoço e foi para o **compilador**.

## As regras, em português

Um filho pode:

- Aceitar **mais** do que o pai aceitava
- Entregar algo **mais** específico

Um filho não pode:

- Exigir o que o pai não exigia
- Devolver `null` onde o pai prometia um valor
- Lançar um erro que ninguém esperava
- Deixar de fazer, em silêncio, o que o nome diz

## O Java também escorrega

```java Lista.java
void acrescentar(List<String> lista) { lista.add("bolo"); IO.println(lista); }

void main() {
    acrescentar(new ArrayList<>(List.of("suco")));
    try { acrescentar(List.of("suco")); }
    catch (UnsupportedOperationException e) { IO.println("esta lista não aceita: " + e); }
}
```

Rodando com `java Lista.java`:

```text saída
[suco, bolo]
esta lista não aceita: java.lang.UnsupportedOperationException
```

As duas são `List`. A documentação avisa que `add` é uma operação **opcional**, e é por isso que essa surpresa acontece com todo mundo uma vez.

## Um teste para a família toda

Escreva a promessa como um [teste de contrato](/conceitos/testes-de-contrato-em-java): uma classe de testes que recebe **qualquer** implementação. Cada filho novo passa por ela. O que o compilador não confere, o teste confere.

- [ ] Nenhum filho lança `UnsupportedOperationException`
- [ ] Não há `instanceof` para desviar de um filho difícil
- [ ] A promessa está escrita, no Javadoc ou em um teste
- [ ] Na dúvida, usei composição

> [!nao] Quadrado e retângulo
>
> O exemplo clássico: todo quadrado é um retângulo, na matemática. No código, se dá para mudar só a largura, o quadrado quebra a promessa. Se os dois forem `record`, que não mudam, o problema some.

> [!atencao] “É um” no dicionário
>
> “Pinguim é uma ave” convence na conversa. Mas, se `Ave` tem `voar()`, o código não liga para a biologia. A pergunta é: ele **se comporta** como o que foi prometido?
