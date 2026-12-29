> [!definicao]
>
> Um **record** é um tipo de classe para **carregar valores**. Você lista o que ele tem, e o Java escreve o resto: construtor, leitura, `equals`, `hashCode` e `toString`.

> [!analogia] O cartão-postal
>
> O cartão-postal já vem impresso, com lugar para **foto, texto e endereço**. Preencheu, mandou, acabou: ninguém reescreve no caminho. Se dois cartões têm a mesma foto e o mesmo texto, para você são **iguais**, tanto faz qual chegou primeiro. O record é um cartão-postal.

```animacao
cartao-postal-java
```

## De trinta linhas para uma

Lembra da `Moeda`, com `equals` e `hashCode` escritos à mão? Inteira:

```java Moedas.java
record Moeda(int centavos, String pais) { }

void main() {
    var a = new Moeda(50, "Brasil");
    var b = new Moeda(50, "Brasil");

    IO.println(a);
    IO.println(a.centavos());
    IO.println(a.equals(b));

    var cofre = new HashSet<Moeda>();
    cofre.add(a);
    IO.println(cofre.contains(b));
}
```

Rodando com `java Moedas.java`:

```text saída
Moeda[centavos=50, pais=Brasil]
50
true
true
```

O que veio de graça:

| Você escreveu | O Java criou |
| --- | --- |
| `int centavos` | Um atributo `private final` |
| | O método `centavos()` para ler |
| A lista toda | O construtor, na mesma ordem |
| | `equals`, `hashCode` e `toString` por valor |

Lê-se `a.centavos()`, sem `get`.

## Não muda

```java Muda.java
record Produto(String nome, int preco) { }

void main() {
    var coxinha = new Produto("Coxinha", 7);
    coxinha.preco = 8;
}
```

Rodando com `java Muda.java`:

```text saída
Muda.java:5: error: cannot assign a value to final variable preco
    coxinha.preco = 8;
           ^
1 error
error: compilation failed
```

Para um preço novo, **outro** record. Um método com nome bom ajuda:

```java Novo.java
record Produto(String nome, int preco) {
    Produto comPreco(int novo) { return new Produto(nome, novo); }

    boolean barato() { return preco <= 5; }
}

void main() {
    var antes = new Produto("Coxinha", 7);
    var depois = antes.comPreco(5);
    IO.println(antes + " " + antes.barato());
    IO.println(depois + " " + depois.barato());
}
```

Rodando com `java Novo.java`:

```text saída
Produto[nome=Coxinha, preco=7] false
Produto[nome=Coxinha, preco=5] true
```

Sim, record pode ter **métodos**. O que não pode é ter outros atributos além dos da lista, nem herdar de uma classe. Assinar interfaces, pode.

## Devolver duas coisas

Um método só devolve um valor. Um record pequeno resolve, criado ali mesmo:

```java Dois.java
record Resumo(int menor, int maior) { }

Resumo resumir(int... notas) {
    int menor = notas[0], maior = notas[0];
    for (int n : notas) {
        menor = Math.min(menor, n);
        maior = Math.max(maior, n);
    }
    return new Resumo(menor, maior);
}

void main() {
    IO.println(resumir(8, 5, 9));
}
```

Rodando com `java Dois.java`:

```text saída
Resumo[menor=5, maior=9]
```

## Record ou classe?

**Pergunte**

```fluxo
Ele É os valores que carrega? Record
Precisa mudar com o tempo? Classe
Tem identidade própria, como um cliente? Classe
Só leva dados de um lugar a outro? Record
```

Endereço, dinheiro, coordenada, resposta de uma API: **record**. Conta bancária, pedido em andamento: **classe**.

- [ ] Usei record para o que só carrega valores
- [ ] Leio com `nome()`, sem `get`
- [ ] “Mudar” devolve outro

> [!nao] Record com doze campos
>
> `new Ficha("Bia", "", null, 3, true, true, ...)` ninguém lê. Agrupe em records menores: `Endereco`, `Contato`.

> [!atencao] A lista dentro dele muda
>
> O record protege a **variável**. Se um campo é uma lista comum, alguém pode mexer nela. O próximo artigo mostra a cópia no construtor.
