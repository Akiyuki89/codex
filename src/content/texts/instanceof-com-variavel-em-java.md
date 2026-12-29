> [!definicao]
>
> **`instanceof`** pergunta: “este objeto **é um** tal?”. Com um nome no final, `x instanceof Pix p`, ele responde e, se for sim, já deixa o objeto pronto em `p`.

> [!analogia] Que fruta é essa?
>
> De olhos vendados, você recebe algo na mão. “É uma **laranja**?” Se for, você já sabe que pode **descascar em gomos**. Antigamente, era preciso perguntar, tirar a venda, olhar de novo e só então dizer “laranja”. Agora, no instante em que a resposta é sim, ela **já é** a laranja na sua mão.

```animacao
que-fruta-e-java
```

## Quando se perde o tipo

Às vezes, a variável é mais geral que o objeto:

```java Caixa.java
void mostrar(Object coisa) {
    if (coisa instanceof String texto) {
        IO.println("texto de " + texto.length() + " letras");
    } else if (coisa instanceof Integer numero) {
        IO.println("número, e o dobro é " + numero * 2);
    } else {
        IO.println("não sei o que é: " + coisa);
    }
}

void main() {
    mostrar("coxinha");
    mostrar(21);
    mostrar(true);
}
```

Rodando com `java Caixa.java`:

```text saída
texto de 7 letras
número, e o dobro é 42
não sei o que é: true
```

`Object` aceita qualquer coisa, e por isso não oferece `length()`. Depois da pergunta, `texto` é uma `String` de verdade.

## Como era antes

Você vai encontrar assim, em código antigo:

```java
if (coisa instanceof String) {
    String texto = (String) coisa;   // repetir o que já se sabia
    ...
}
```

O `(String)` é uma conversão na marra. Se alguém copiar o bloco e esquecer de trocar um dos lados:

```java Marra.java
void main() {
    Object coisa = 21;
    String texto = (String) coisa;
}
```

Rodando com `java Marra.java`:

```text saída
Exception in thread "main" java.lang.ClassCastException: class java.lang.Integer cannot be cast to class java.lang.String (java.lang.Integer and java.lang.String are in module java.base of loader 'bootstrap')
	at Marra.main(Marra.java:3)
```

`ClassCastException`: “não consigo tratar um Integer como String”. Com a forma nova, esse erro não tem como acontecer.

## Já com uma condição

```java Condicao.java
record Pedido(String cliente, int total) { }

void main() {
    Object coisa = new Pedido("Bia", 120);

    if (coisa instanceof Pedido p && p.total() > 100) {
        IO.println(p.cliente() + " ganhou um brinde");
    }
}
```

Rodando com `java Condicao.java`:

```text saída
Bia ganhou um brinde
```

Depois do `&&`, `p` já existe, porque a primeira parte deu sim.

## Sair logo

O nome continua valendo **depois** do `if`, quando o outro caminho foi embora:

```java
if (!(coisa instanceof Pedido p)) return;
IO.println(p.total());     // aqui é Pedido, com certeza
```

E o `null`? `null instanceof Pedido` é sempre `false`. Não é preciso conferir à parte.

| Situação | Melhor |
| --- | --- |
| Uma pergunta só | `instanceof` |
| Três ou mais tipos | `switch` com padrões |
| Cada tipo **faz** algo diferente, e as classes são suas | [Polimorfismo](/conceitos/polimorfismo-em-java) |

- [ ] Uso a forma com nome
- [ ] Não escrevo conversão à mão sem perguntar antes
- [ ] Pensei em polimorfismo primeiro

> [!nao] Perguntar pelo mais geral antes
>
> `instanceof Object` dá sim para tudo, e os de baixo nunca rodam. Vá do mais específico ao mais geral.

> [!atencao] Uma lista não diz do quê
>
> `coisa instanceof List<String>` não compila a partir de `Object`: com o programa rodando, o Java sabe que é uma lista, e não do que ela é. O motivo está no próximo módulo.
