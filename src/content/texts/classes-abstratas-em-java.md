> [!definicao]
>
> Uma **classe abstrata** tem partes prontas e partes **em branco**. Ela não pode ser criada com `new`: serve só para ser completada pelas filhas.

> [!analogia] O caderno de colorir
>
> O desenho do palhaço já vem com o **contorno**. O que falta é a **cor**, e o caderno deixa o espaço em branco de propósito. Ninguém pendura na parede a página sem pintar. Cada criança pinta do seu jeito, e todos os palhaços têm o mesmo nariz redondo. A classe abstrata é a página do caderno.

```animacao
caderno-de-colorir-java
```

## O que falta e o que está pronto

Em toda venda da cantina, a Lia soma, aplica **algum** desconto e mostra. O desconto varia. O resto, nunca.

```java Venda.java
abstract class Venda {
    private final int bruto;

    Venda(int bruto) { this.bruto = bruto; }

    abstract int desconto(int valor);

    String fechar() {
        int menos = desconto(bruto);
        return bruto + " - " + menos + " = " + (bruto - menos);
    }
}

class VendaComum extends Venda {
    VendaComum(int bruto) { super(bruto); }

    @Override int desconto(int valor) { return 0; }
}

class VendaProfessor extends Venda {
    VendaProfessor(int bruto) { super(bruto); }

    @Override int desconto(int valor) { return valor / 10; }
}

void main() {
    IO.println("Aluno:     " + new VendaComum(50).fechar());
    IO.println("Professor: " + new VendaProfessor(50).fechar());
}
```

Rodando com `java Venda.java`:

```text saída
Aluno:     50 - 0 = 50
Professor: 50 - 5 = 45
```

- `abstract int desconto(int valor);` termina em **ponto e vírgula**, sem chaves. É a lacuna
- `fechar()` já está pronto e **usa** a lacuna, mesmo sem saber como será preenchida

## O Java cobra as duas regras

```java Cobra.java
abstract class Venda {
    abstract int desconto(int valor);
}

class VendaNatal extends Venda { }

void main() {
    Venda v = new Venda();
}
```

Rodando com `java Cobra.java`:

```text saída
Cobra.java:5: error: Cobra.VendaNatal is not abstract and does not override abstract method desconto(int) in Cobra.Venda
class VendaNatal extends Venda { }
^
Cobra.java:8: error: Cobra.Venda is abstract; cannot be instantiated
    Venda v = new Venda();
              ^
2 errors
error: compilation failed
```

Primeira queixa: `VendaNatal` deixou a lacuna em branco. Segunda: ninguém cria uma `Venda` pura. “Não sei qual desconto dar”, diria ela.

É a diferença para uma classe comum com `desconto()` devolvendo 0. Ali, quem esquecesse de trocar não receberia aviso nenhum.

| | Classe comum | Classe abstrata |
| --- | --- | --- |
| `new` | Sim | **Não** |
| Métodos prontos | Sim | Sim |
| Métodos em branco | Não | Sim |
| Atributos e construtor | Sim | Sim |

O construtor existe, mesmo sem `new`: as filhas o chamam com `super(...)`.

## Uma forma com nome

“Passos fixos na mãe, um pedaço na filha” é tão comum que ganhou nome: **Template Method**, ou método modelo. Quer impedir que alguém troque a ordem dos passos? Marque o método da mãe com `final`.

**Quando ela serve**

```fluxo
Há dois ou mais tipos parecidos
O roteiro é igual em todos
Um ou dois passos mudam
Os passos comuns ficam na mãe
```

- [ ] Só o que varia é abstrato
- [ ] As filhas não repetem código entre si
- [ ] A frase “é um” continua valendo

> [!nao] Abstrata com tudo em branco
>
> Se não há nada pronto nem atributos, você queria uma **interface**. É mais leve, e uma classe pode ter várias.

> [!atencao] Chamar a lacuna no construtor da mãe
>
> A mãe roda **antes** da filha. O método da filha seria executado com os atributos dela ainda zerados.
