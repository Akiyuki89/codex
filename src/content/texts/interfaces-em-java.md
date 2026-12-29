> [!definicao]
>
> Uma **interface** é um **contrato**: uma lista de métodos que uma classe promete ter. A classe assina com `implements`. Quem usa só precisa conhecer o contrato.

> [!analogia] A tomada da parede
>
> A tomada tem um formato combinado. Liquidificador, carregador e abajur são **completamente** diferentes, e todos cabem, porque respeitam o plugue. A parede não sabe o que você ligou. E o fabricante do abajur nunca visitou a sua casa. O **combinado** é o que faz tudo funcionar.

```animacao
tomada-da-parede-java
```

## Escrever e assinar

```java Pagamento.java
interface Pagamento {
    String cobrar(int valor);
}

class Pix implements Pagamento {
    @Override
    public String cobrar(int valor) { return "QR Code de R$ " + valor; }
}

class Dinheiro implements Pagamento {
    @Override
    public String cobrar(int valor) { return "Receber R$ " + valor + " em notas"; }
}

void fechar(int total, Pagamento forma) {
    IO.println(forma.cobrar(total));
}

void main() {
    fechar(21, new Pix());
    fechar(12, new Dinheiro());
}
```

Rodando com `java Pagamento.java`:

```text saída
QR Code de R$ 21
Receber R$ 12 em notas
```

- A interface não tem corpo: só “existe um `cobrar` que recebe um valor e devolve um texto”
- Nas classes, o método precisa ser `public`: contrato é público
- `fechar` aceita **qualquer** `Pagamento`, até os que ainda não foram inventados

Esqueceu um método? O Java avisa ao compilar, como na classe abstrata.

## Várias de uma vez

Mãe, só uma. Contratos, quantos quiser:

```java
class Cartao implements Pagamento, Estornavel, Parcelavel { ... }
```

O cartão cumpre três papéis. Cada parte do programa enxerga só o que lhe interessa: a tela de devolução recebe um `Estornavel` e nem sabe que ele parcela.

## Programar para a interface

Você vai ouvir esse conselho sempre. Ele significa: escreva o tipo **mais geral** que resolva.

```java
List<String> nomes = new ArrayList<>();
```

`List` é uma interface; `ArrayList`, uma das classes que a cumprem. Trocar por outra muda **uma palavra** nessa linha, e nada mais.

## O ganho nos testes

Você quer testar `fechar` sem gerar um Pix de verdade. Basta uma classe que assina o contrato e finge:

```java Fingido.java
interface Pagamento {
    String cobrar(int valor);
}

class PagamentoDeMentira implements Pagamento {
    int cobrado;

    @Override
    public String cobrar(int valor) {
        cobrado = valor;
        return "ok";
    }
}

void main() {
    var mentira = new PagamentoDeMentira();
    mentira.cobrar(21);
    IO.println("Cobrou o valor certo? " + (mentira.cobrado == 21));
}
```

Rodando com `java Fingido.java`:

```text saída
Cobrou o valor certo? true
```

Essa troca de peças é o coração da **arquitetura limpa**: a regra da cantina conhece a tomada, e nunca o liquidificador.

| Bom nome | Por quê |
| --- | --- |
| `Pagamento`, `Repositorio` | Diz o papel |
| `Comparable`, `Closeable` | “É capaz de” |
| `IPagamento` | Costume de outra linguagem; evite em Java |

- [ ] A interface tem poucos métodos
- [ ] Meus parâmetros usam o tipo da interface
- [ ] Sei dizer dois jeitos de cumprir o contrato

> [!nao] Uma interface para cada classe, por hábito
>
> `Produto` e `IProduto`, com um único dono para sempre, só dobram os arquivos. Crie quando houver troca de verdade, contando os testes.

> [!atencao] Contrato gordo
>
> Com quinze métodos, quem precisa de dois é obrigado a inventar os outros treze. Quebre em contratos pequenos.
