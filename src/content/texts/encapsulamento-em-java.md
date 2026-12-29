> [!definicao]
>
> **Encapsular** é guardar os dados do objeto **dentro** dele e deixar que o resto do programa só use as **ações** que ele oferece. Em Java, faz-se com `private`.

> [!analogia] O caixa do banco
>
> O dinheiro fica atrás do vidro. Você não estica o braço e pega: **pede** ao caixa, que confere o saldo, registra e entrega. Se cada cliente pudesse mexer na gaveta, no fim do dia a conta não fecharia, e **ninguém saberia quem foi**. O vidro não é desconfiança de você. É o que garante a conta certa.

```animacao
caixa-do-banco-java
```

## Sem vidro

```java
conta.saldo = conta.saldo - 500;   // de qualquer lugar do programa
```

Nada impede um saldo negativo. E, quando aparecer um, são quarenta lugares para investigar.

## Com vidro

```java Banco.java
class Conta {
    private int saldo;

    void depositar(int valor) {
        if (valor <= 0) throw new IllegalArgumentException("Valor inválido");
        saldo += valor;
    }

    boolean sacar(int valor) {
        if (valor <= 0 || valor > saldo) return false;
        saldo -= valor;
        return true;
    }

    int saldo() {
        return saldo;
    }
}

void main() {
    Conta daBia = new Conta();
    daBia.depositar(100);
    IO.println("Sacou 500? " + daBia.sacar(500));
    IO.println("Sacou 30? " + daBia.sacar(30));
    IO.println("Saldo: " + daBia.saldo());
}
```

Rodando com `java Banco.java`:

```text saída
Sacou 500? false
Sacou 30? true
Saldo: 70
```

A regra “não fica negativo” está em **um** lugar, e não há como contorná-la. De outra classe, mexer direto nem compila:

```java Conta.java
class Conta {
    private int saldo;
}
```

```java Ladrao.java
void main() {
    new Conta().saldo = 1000000;
}
```

Rodando com `java Ladrao.java`:

```text saída
Ladrao.java:2: error: saldo has private access in Conta
    new Conta().saldo = 1000000;
               ^
1 error
error: compilation failed
```

## Os quatro níveis

| Palavra | Quem enxerga |
| --- | --- |
| `private` | Só a própria classe |
| *(nada)* | A classe e o **mesmo pacote** |
| `protected` | O pacote e as **classes filhas** |
| `public` | Todo mundo |

Regra simples: **atributos `private`**; métodos, o mais fechado que resolver. Abrir depois é fácil. Fechar o que outros já usam quebra o código deles.

## Getter e setter não são encapsulamento

A IDE gera, para cada atributo, um `getSaldo()` e um `setSaldo(...)`. Muita gente para aí. Mas veja:

```java
conta.setSaldo(-500);
```

É o mesmo que não ter vidro, com mais letras. Pergunte o que a pessoa **quer fazer**: depositar, sacar, encerrar. Esses são os métodos.

- **Ler** um valor: ofereça, se alguém precisar. `getSaldo()` ou só `saldo()`
- **Mudar**: por uma ação com nome e regra

Algumas ferramentas, como as de banco de dados, pedem `get` e `set`. Tudo bem usar ali. Só não ache que o trabalho acabou.

**O outro código precisa...**

```fluxo
Ler o saldo? Método que devolve
Mudar o saldo? Qual é a ação? Depositar, sacar
Saber como é guardado? Não precisa saber
```

O último ganho é esse: hoje o saldo é `int`. Amanhã, `BigDecimal`. Só a classe `Conta` muda.

- [ ] Todo atributo meu é `private`
- [ ] Meus métodos têm nome de ação
- [ ] A regra está dentro do objeto que ela protege

> [!nao] Entregar a lista de dentro
>
> `List<Item> itens() { return itens; }` abre uma janela nos fundos: quem recebe pode apagar itens sem passar pelo caixa. Devolva `List.copyOf(itens)`.

> [!atencao] private não é cofre de segredo
>
> Ele organiza o código. Não protege senha: quem tem o programa na mão consegue ler o que está escrito nele.
