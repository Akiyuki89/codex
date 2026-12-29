> [!definicao]
>
> Uma **classe** descreve um tipo de coisa: que informações ela tem e o que sabe fazer. Um **objeto** é **uma** coisa desse tipo, criada com `new` e com valores próprios.

> [!analogia] A forma de biscoito
>
> A forma de estrela é **uma só**. Com ela, a avó faz trinta biscoitos. Um leva granulado, outro açúcar, outro queima um pouquinho. Todos têm o formato de estrela, e cada um é **o seu** biscoito: morder um não estraga os outros. E ninguém come **a forma**. A classe é a forma. O objeto é o biscoito.

```animacao
forma-de-biscoito-java
```

## O problema que ela resolve

A cantina quer guardar nome e preço de três produtos. Só com variáveis:

```java
String nome1 = "Coxinha";  int preco1 = 7;
String nome2 = "Suco";     int preco2 = 5;
String nome3 = "Bolo";     int preco3 = 6;
```

Nada diz que `nome1` e `preco1` andam **juntos**, a não ser o número no fim. Com cinquenta produtos, vira um pesadelo.

## Fazer o molde

```java Molde.java
class Produto {
    String nome;
    int preco;
}

void main() {
    Produto coxinha = new Produto();
    coxinha.nome = "Coxinha";
    coxinha.preco = 7;

    Produto suco = new Produto();
    suco.nome = "Suco";
    suco.preco = 5;

    coxinha.preco = 8;

    IO.println(coxinha.nome + ": " + coxinha.preco);
    IO.println(suco.nome + ": " + suco.preco);
}
```

Rodando com `java Molde.java`:

```text saída
Coxinha: 8
Suco: 5
```

Linha por linha:

- `class Produto { ... }`: “existe um tipo de coisa chamado Produto, que tem nome e preço”. Ainda não há nenhum
- `new Produto()`: **faz um**
- `coxinha.nome`: “o nome **da** coxinha”. O ponto lê-se “de”
- Mudar o preço da coxinha não mexeu no suco. São objetos separados

| Palavra | Significa |
| --- | --- |
| **Classe** | O molde |
| **Objeto**, ou **instância** | Um feito com o molde |
| **Instanciar** | Criar um objeto, com `new` |

## Você já usava objetos

`String`, `BigDecimal` e `Scanner` são classes, escritas por outras pessoas. `"Bia"` é um objeto da classe String. A novidade é que agora você cria os **seus** tipos.

## Por que programar assim

Um programa de verdade fala de **coisas**: aluno, pedido, conta, produto. Com classes, o código usa as mesmas palavras. E cada coisa carrega o que lhe pertence, em vez de espalhar por dez variáveis soltas.

**Como descobrir as classes**

```fluxo
Conte a história: “o cliente faz um pedido com produtos”
Sublinhe as coisas: cliente, pedido, produto
Cada uma tem dados próprios? É uma classe
É só um número ou um texto? É um atributo
```

## Sua vez

Crie a classe `Livro` com título e número de páginas. Faça dois livros e mostre qual tem mais páginas. Se conseguir, você já entendeu o mais importante do módulo.

- [ ] Sei dizer a diferença entre a forma e o biscoito
- [ ] Uso `new` para cada coisa nova
- [ ] Nome de classe começa com maiúscula, no singular

> [!nao] Achar que a classe guarda os valores
>
> Perguntar “qual é o preço de `Produto`?” não faz sentido. Preço, só o de um objeto. O molde não é de nenhum sabor.

> [!atencao] Copiar a variável não faz outro objeto
>
> `Produto outro = coxinha;` são dois nomes para o **mesmo** biscoito. Só `new` cria um novo.
