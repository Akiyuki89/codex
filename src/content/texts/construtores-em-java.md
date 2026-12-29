> [!definicao]
>
> O **construtor** é um bloco especial que roda **no momento do `new`**. Ele recebe os valores iniciais e entrega o objeto pronto para usar.

> [!analogia] A ficha da matrícula
>
> Para entrar na escola, a secretária pede a ficha: nome, data de nascimento, responsável. Faltou o responsável? **Não matricula**. Assim, nunca existe um aluno “pela metade” andando no corredor, sem que ninguém saiba para quem ligar. É mais fácil barrar **na porta** do que descobrir depois, no meio de uma febre.

```animacao
ficha-de-matricula-java
```

## Sem construtor, nasce pela metade

Com `new Produto()` e atributos preenchidos depois, basta alguém esquecer uma linha para o preço ficar zero e o nome, `null`. O programa segue, e o erro aparece longe dali.

## Exigir na porta

```java Porta.java
class Produto {
    String nome;
    int preco;

    Produto(String nomeInformado, int precoInformado) {
        nome = nomeInformado;
        preco = precoInformado;
    }
}

void main() {
    Produto coxinha = new Produto("Coxinha", 7);
    IO.println(coxinha.nome + " custa " + coxinha.preco);
}
```

Rodando com `java Porta.java`:

```text saída
Coxinha custa 7
```

O construtor parece um método, com duas diferenças: tem **o mesmo nome da classe** e **não tem tipo de retorno**, nem `void`.

Agora, quem tentar pela metade não passa:

```java Metade.java
class Produto {
    String nome;
    int preco;

    Produto(String n, int p) { nome = n; preco = p; }
}

void main() {
    Produto misterioso = new Produto();
}
```

Rodando com `java Metade.java`:

```text saída
Metade.java:9: error: constructor Produto in class Metade.Produto cannot be applied to given types;
    Produto misterioso = new Produto();
                         ^
  required: String,int
  found:    no arguments
  reason: actual and formal argument lists differ in length
1 error
error: compilation failed
```

Traduzindo: “*required*”, precisa de `String,int`. “*found*”, você deu nada.

## Mas antes funcionava sem

Enquanto você não escreve nenhum construtor, o Java oferece um **vazio**, de graça. Escreveu o seu, ele retira o de graça. Faz sentido: se você fez questão de exigir, não vai deixar a porta dos fundos aberta.

## Recusar o impossível

```java Recusa.java
class Produto {
    String nome;
    int preco;

    Produto(String n, int p) {
        if (n == null || n.isBlank()) throw new IllegalArgumentException("Produto sem nome");
        if (p < 0) throw new IllegalArgumentException("Preço negativo: " + p);
        nome = n;
        preco = p;
    }
}

void main() {
    new Produto("Suco", 5);
    IO.println("Suco criado");
    new Produto("Bolo", -6);
}
```

Rodando com `java Recusa.java`:

```text saída
Suco criado
Exception in thread "main" java.lang.IllegalArgumentException: Preço negativo: -6
	at Recusa$Produto.<init>(Recusa.java:7)
	at Recusa.main(Recusa.java:16)
```

`throw` interrompe tudo com um erro, e o objeto **não chega a existir**. O assunto volta no módulo de [erros](/conceitos/ler-uma-mensagem-de-erro-em-java). Por ora, guarde a consequência: se há um `Produto` na mão, ele tem nome e preço que faz sentido. Você nunca mais precisa conferir.

## Mais de uma porta

Vale a sobrecarga. Um construtor pode chamar o outro com `this(...)`:

```java Portas.java
class Pedido {
    String cliente;
    int mesa;

    Pedido(String cliente, int mesa) {
        this.cliente = cliente;
        this.mesa = mesa;
    }

    Pedido(String cliente) {
        this(cliente, 0);
    }
}

void main() {
    IO.println(new Pedido("Bia", 4).mesa);
    IO.println(new Pedido("Rui").mesa);
}
```

Rodando com `java Portas.java`:

```text saída
4
0
```

O segundo diz: “sem mesa? Então é 0, para viagem”, e repassa.

- [ ] O obrigatório está no construtor
- [ ] Valores impossíveis são recusados ali
- [ ] Só um construtor faz o trabalho; os outros repassam

> [!nao] Pôr void no construtor
>
> `void Produto(String n)` compila e vira um **método** comum com nome estranho. O `new Produto("x")` diz que não existe construtor, e você olha para ele sem entender.

> [!atencao] Trabalho demais na porta
>
> Ler arquivo, chamar a internet ou enviar e-mail dentro do construtor torna impossível criar o objeto em um teste. Ele deve só receber e conferir.
