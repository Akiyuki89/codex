> [!definicao]
>
> **`throw`** lança uma exceção **agora**. Use quando o método percebe que **não tem como continuar direito**. **`throws`**, com S, fica na assinatura e só avisa.

> [!analogia] O juiz que apita
>
> O juiz vê a falta e **apita na hora**. O jogo para ali, com todos nos seus lugares, e fica fácil entender o que houve. Se ele esperasse o fim do jogo para dizer “no minuto 12 teve uma falta”, o placar já estaria errado, e ninguém mais lembraria do lance.

```animacao
juiz-que-apita-java
```

## Falhar cedo

Sem conferir:

```java Tarde.java
class Mesa {
    private final Integer lugares;
    Mesa(Integer lugares) { this.lugares = lugares; }
    boolean cabe(int pessoas) { return pessoas <= lugares; }
}

void main() {
    var mesa = new Mesa(null);
    IO.println("mesa criada, tudo ótimo");
    mesa.cabe(4);
}
```

Rodando com `java Tarde.java`:

```text saída
mesa criada, tudo ótimo
Exception in thread "main" java.lang.NullPointerException: Cannot invoke "java.lang.Integer.intValue()" because "this.lugares" is null
	at Tarde$Mesa.cabe(Tarde.java:4)
	at Tarde.main(Tarde.java:10)
```

O erro **aconteceu** na criação e só **apareceu** no uso. Em um sistema real, entre os dois pode haver um dia inteiro. Com o apito:

```java Cedo.java
class Mesa {
    private final int lugares;

    Mesa(Integer lugares) {
        Objects.requireNonNull(lugares, "Informe quantos lugares a mesa tem");
        if (lugares < 1) throw new IllegalArgumentException("Mesa precisa de 1 lugar ou mais, veio " + lugares);
        this.lugares = lugares;
    }
}

void main() {
    new Mesa(0);
}
```

Rodando com `java Cedo.java`:

```text saída
Exception in thread "main" java.lang.IllegalArgumentException: Mesa precisa de 1 lugar ou mais, veio 0
	at Cedo$Mesa.<init>(Cedo.java:6)
	at Cedo.main(Cedo.java:12)
```

## Qual lançar

| Situação | Exceção |
| --- | --- |
| O valor recebido é inválido | `IllegalArgumentException` |
| O valor até serve, mas **não agora** | `IllegalStateException` |
| Veio null | `NullPointerException`, por `requireNonNull` |
| Ainda não escrevi este método | `UnsupportedOperationException` |

“Não agora” é fechar um pedido que já foi fechado. O pedido existe, a chamada é válida, a **hora** é que é errada.

Um `throw` encerra o método, como um `return`. Depois dele, nada roda. Por isso, as conferências no começo dispensam o `else`.

## Repassar

Às vezes você captura só para **acrescentar informação** e lança de novo:

```java Repassa.java
void importar(String linha, int numero) {
    try {
        int preco = Integer.parseInt(linha.split(";")[1]);
        IO.println("ok: " + preco);
    } catch (NumberFormatException e) {
        throw new IllegalArgumentException("Linha " + numero + " do arquivo: preço inválido", e);
    }
}

void main() {
    importar("suco;5", 1);
    importar("bolo;seis", 2);
}
```

Rodando com `java Repassa.java`:

```text saída
ok: 5
Exception in thread "main" java.lang.IllegalArgumentException: Linha 2 do arquivo: preço inválido
	at Repassa.importar(Repassa.java:6)
	at Repassa.main(Repassa.java:12)
Caused by: java.lang.NumberFormatException: For input string: "seis"
	at Repassa.importar(Repassa.java:3)
	at Repassa.main(Repassa.java:12)
	at jdk.compiler/com.sun.tools.javac.launcher.SourceLauncher.execute(SourceLauncher.java:256)
	at jdk.compiler/com.sun.tools.javac.launcher.SourceLauncher.run(SourceLauncher.java:138)
	at jdk.compiler/com.sun.tools.javac.launcher.SourceLauncher.main(SourceLauncher.java:76)
```

“Não consegui ler ‘seis’” não ajudaria quem tem um arquivo de 800 linhas. “**Linha 2**” ajuda. E o `e` no final guardou a original.

- [ ] Confiro as entradas no começo
- [ ] Sei escolher entre *Argument* e *State*
- [ ] Todo relançamento leva a causa

> [!nao] Registrar e relançar
>
> `log(e); throw e;` em cinco andares põe o mesmo erro **cinco vezes** no registro, e quem investiga acha que foram cinco. Ou trata, ou passa adiante.

> [!atencao] Usar exceção como if
>
> Lançar para sair de um laço ou para dizer “não achei” é caro e confunde. Para isso há `break`, `return` e `Optional`.
