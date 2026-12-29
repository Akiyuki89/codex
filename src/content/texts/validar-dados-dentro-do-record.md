> [!definicao]
>
> O **construtor compacto** é um bloco dentro do record, sem parênteses, que roda **antes** de os valores serem guardados. Serve para **recusar** e para **arrumar** o que chegou.

> [!analogia] O carimbo do veterinário
>
> O filhote só sai da clínica com o carimbo “**saudável**”. O veterinário examina, corta as unhas, dá banho e, se algo está errado, não carimba. Quem adota não precisa **examinar de novo** em casa. O carimbo já diz tudo.

```animacao
carimbo-do-veterinario-java
```

## O bloco sem parênteses

```java Dinheiro.java
record Produto(String nome, int preco) {
    Produto {
        if (nome == null || nome.isBlank()) throw new IllegalArgumentException("Falta o nome");
        if (preco <= 0) throw new IllegalArgumentException("Preço inválido: " + preco);
        nome = nome.strip();
    }
}

void main() {
    IO.println(new Produto("  Coxinha ", 7));
    IO.println(new Produto("Bolo", 0));
}
```

Rodando com `java Dinheiro.java`:

```text saída
Produto[nome=Coxinha, preco=7]
Exception in thread "main" java.lang.IllegalArgumentException: Preço inválido: 0
	at Dinheiro$Produto.<init>(Dinheiro.java:4)
	at Dinheiro.main(Dinheiro.java:11)
```

- `Produto { ... }`: sem `( )`. Os nomes `nome` e `preco` já estão à mão
- `nome = nome.strip();` arruma o **parâmetro**. No fim do bloco, o Java guarda os dois sozinho
- Não se escreve `this.nome = nome`. Aliás, nem compila

A coxinha entrou com espaços e saiu limpa. O bolo de graça não entrou.

## Uma lista precisa de cópia

```java Combo.java
record Combo(String nome, List<String> itens) {
    Combo {
        itens = List.copyOf(itens);
    }
}

void main() {
    var minha = new ArrayList<>(List.of("coxinha", "suco"));
    var combo = new Combo("Da tarde", minha);
    minha.clear();
    IO.println(combo);
}
```

Rodando com `java Combo.java`:

```text saída
Combo[nome=Da tarde, itens=[coxinha, suco]]
```

Esvaziei a **minha** lista, e o combo continuou inteiro. Sem a cópia, ele ficaria vazio junto.

## Para que esse capricho

Pense em um CPF andando pelo sistema como `String`. Cada método que o recebe se pergunta: já foi conferido? Então confere de novo, ou esquece. Agora:

```java Cpf.java
record Cpf(String numeros) {
    Cpf {
        numeros = numeros.replaceAll("\\D", "");
        if (numeros.length() != 11) throw new IllegalArgumentException("CPF precisa de 11 números");
    }

    @Override public String toString() { return "***." + numeros.substring(3, 6) + ".***-**"; }
}

void enviarNota(Cpf cpf) {
    IO.println("Nota para " + cpf);
}

void main() {
    enviarNota(new Cpf("529.982.247-25"));
}
```

Rodando com `java Cpf.java`:

```text saída
Nota para ***.982.***-**
```

`enviarNota` **não aceita** um texto qualquer. Se há um `Cpf`, ele já passou pela porta. E o `toString` mascarado evita que ele apareça inteiro nos registros. (Aqui conferi só o tamanho; a conta completa está na [prática do CPF](/conceitos/pratica-validar-cpf-em-java).)

Esse tipo pequeno, que vale pelo conteúdo e nunca é inválido, tem nome: **objeto de valor**. Ele volta no módulo de domínio.

| No construtor do record | Fora dele |
| --- | --- |
| Vazio, negativo, tamanho | “Esse CPF já tem cadastro?” |
| Tirar espaços, padronizar | Consultar banco ou internet |

- [ ] Recuso o impossível na criação
- [ ] Copio as listas
- [ ] A mensagem diz o que veio de errado

> [!nao] Consertar demais
>
> Preço negativo virar zero em silêncio esconde o erro de quem chamou. Arrume espaço e maiúscula. O resto, **recuse**.

> [!atencao] Dado pessoal na mensagem de erro
>
> `"CPF inválido: " + numeros` grava o CPF nos registros. Diga o problema sem repetir o valor.
