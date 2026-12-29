> [!definicao]
>
> Exceções existem para que o problema **apareça**. Quase todos os enganos com elas têm o mesmo efeito: ele acontece, e **ninguém fica sabendo**.

> [!analogia] Fita na luz do painel
>
> A luz do óleo acende no painel do carro. Incomoda. O motorista cola um pedaço de **fita preta** em cima. Pronto, resolvido! O carro anda mais uma semana, silencioso e escuro, até o motor travar na estrada. A luz não era o problema. Era a **ajuda**.

```animacao
fita-na-luz-java
```

## 1. O catch vazio

```java Fita.java
int preco(String texto) {
    try {
        return Integer.parseInt(texto);
    } catch (Exception e) {
    }
    return 0;
}

void main() {
    IO.println("Total: " + (preco("7") + preco("5,50") + preco(null)));
}
```

Rodando com `java Fita.java`:

```text saída
Total: 7
```

A cantina vendeu a 5,50 e o sistema registrou **zero**. Sem aviso, sem rastro. Se for mesmo para ignorar, capture o tipo exato e escreva o porquê ao lado.

## 2. Perder a causa

```java Causa.java
void ler(boolean comCausa) {
    try {
        Integer.parseInt("5,50");
    } catch (NumberFormatException e) {
        if (comCausa) throw new IllegalStateException("Falha ao ler preço", e);
        throw new IllegalStateException("Falha ao ler preço");
    }
}

void main() {
    for (boolean com : new boolean[] {false, true}) {
        try { ler(com); }
        catch (IllegalStateException e) { IO.println(e.getMessage() + " | causa: " + e.getCause()); }
    }
}
```

Rodando com `java Causa.java`:

```text saída
Falha ao ler preço | causa: null
Falha ao ler preço | causa: java.lang.NumberFormatException: For input string: "5,50"
```

Duas letras, `, e`, são a diferença entre saber e adivinhar.

## 3 a 7

| Engano | Por que é ruim | Faça |
| --- | --- | --- |
| **3.** `catch (Exception e)` no meio do código | Pega até o `NullPointerException` que você precisava ver | O tipo específico |
| **4.** `e.printStackTrace()` | Vai para o console, sem hora nem contexto, e se perde | Um registro de verdade, na borda |
| **5.** Registrar **e** relançar | O mesmo erro aparece várias vezes | Um ou outro |
| **6.** Exceção no lugar de `if` | Lento e difícil de seguir | Pergunte antes |
| **7.** `try` de cinquenta linhas | Não se sabe qual delas falhou | Só o que pode falhar |

O sexto, ao vivo:

```java NoLugarDoIf.java
void main() {
    int[] notas = {8, 5};

    int i = 0;
    try {
        while (true) IO.print(notas[i++] + " ");
    } catch (ArrayIndexOutOfBoundsException e) {
        IO.println("fim (que jeito estranho)");
    }

    for (int nota : notas) IO.print(nota + " ");
    IO.println("fim");
}
```

Rodando com `java NoLugarDoIf.java`:

```text saída
8 5 fim (que jeito estranho)
8 5 fim
```

As duas fazem o mesmo. A segunda diz o que quer.

## Uma exceção à regra

Às vezes capturar **é** a pergunta. Para saber se um texto é número, `parseInt` com `catch` é o caminho normal, porque o Java não oferece um `ehNumero` pronto. Esconda isso em um método pequeno, que devolve `Optional`:

```java Numero.java
OptionalInt numero(String texto) {
    try {
        return OptionalInt.of(Integer.parseInt(texto.strip()));
    } catch (NumberFormatException _) {
        return OptionalInt.empty();
    }
}

void main() {
    IO.println(numero(" 7 ") + " " + numero("sete"));
}
```

Rodando com `java Numero.java`:

```text saída
OptionalInt[7] OptionalInt.empty
```

Tipo exato, intenção clara e quem chama **sabe** que pode não haver número.

## Lista de revisão

- [ ] Nenhum `catch` vazio
- [ ] Toda exceção nova leva a causa
- [ ] `catch (Exception)` só na borda
- [ ] Cada erro registrado uma vez
- [ ] `try` curto
- [ ] Nenhuma mensagem com dado pessoal

> [!nao] Resolver o alarme, e não a causa
>
> O teste falha com `NullPointerException`, alguém põe um `try` em volta, e passa. O null continua lá. Procure **de onde ele veio**.

> [!atencao] Cuidado com o Throwable
>
> `catch (Throwable t)` pega até a falta de memória. O programa segue meio morto, fazendo coisas imprevisíveis. Deixe cair e reinicie.
