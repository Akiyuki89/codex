> [!definicao]
>
> Uma **saga** é uma sequência de transações locais, uma em cada serviço, em que cada passo tem uma **compensação**: a ação que desfaz o seu efeito se um passo seguinte falhar.

> [!analogia] A viagem com três reservas
>
> Você reserva o voo. Reserva o hotel. Na hora do carro, não há nenhum. Não existe um botão “voltar no tempo”. Você **liga e cancela** o hotel, e depois o voo, talvez pagando uma taxa. O cancelamento não apaga a reserva: é **outra** ação. E quem é esperto deixa para o fim aquilo que não aceita cancelamento.

```animacao
viagem-com-tres-reservas-java
```

## Por que não uma transação

`@Transactional` cobre **um** banco. Com o pagamento em um serviço e o estoque em outro, não há `rollback` que alcance os dois. Existe um protocolo para isso, o *two-phase commit*, que trava todos até o último responder. Pela internet, com serviços que caem, quase ninguém o usa.

## Passo e volta

```java Saga.java
record Passo(String nome, Runnable fazer, Runnable desfazer) { }

boolean executar(List<Passo> passos) {
    var feitos = new ArrayDeque<Passo>();
    for (var p : passos) {
        try {
            p.fazer().run();
            IO.println("fez:      " + p.nome());
            feitos.push(p);
        } catch (RuntimeException e) {
            IO.println("falhou:   " + p.nome() + " (" + e.getMessage() + ")");
            while (!feitos.isEmpty()) {
                var volta = feitos.pop();                 // do último para o primeiro
                volta.desfazer().run();
                IO.println("desfez:   " + volta.nome());
            }
            return false;
        }
    }
    return true;
}

void main() {
    var estoque = new HashMap<>(Map.of("bolo", 1));
    var conta = new HashMap<>(Map.of("Bia", 5_000));

    Runnable semEntregador = () -> { throw new IllegalStateException("ninguém disponível"); };
    boolean certo = executar(List.of(
        new Passo("separar o bolo", () -> estoque.merge("bolo", -1, Integer::sum), () -> estoque.merge("bolo", 1, Integer::sum)),
        new Passo("cobrar 12,50",   () -> conta.merge("Bia", -1_250, Integer::sum), () -> conta.merge("Bia", 1_250, Integer::sum)),
        new Passo("marcar entrega", semEntregador, () -> { }),
        new Passo("avisar a Bia",   () -> { }, () -> { })));

    IO.println("terminou? " + certo + ", estoque " + estoque + ", conta " + conta);
}
```

Rodando com `java Saga.java`:

```text saída
fez:      separar o bolo
fez:      cobrar 12,50
falhou:   marcar entrega (ninguém disponível)
desfez:   cobrar 12,50
desfez:   separar o bolo
terminou? false, estoque {bolo=1}, conta {Bia=5000}
```

A ordem importa duas vezes: a volta é **de trás para a frente**, e avisar a Bia ficou por **último**. Um aviso não se desfaz.

## E se cair no meio?

Esse exemplo mora na memória. Se o programa morrer entre cobrar e marcar, a Bia pagou, e ninguém sabe. Por isso, uma saga de verdade **anota cada passo no banco**:

| saga | passo | situação |
| --- | --- | --- |
| 41 | separar | feito |
| 41 | cobrar | feito |
| 41 | entregar | **tentando** |

Ao voltar, o programa lê as inacabadas e continua. Como não sabe se o último pedido chegou a ser feito, repete. E o outro lado precisa aceitar a repetição sem cobrar duas vezes: é a [idempotência](/conceitos/idempotencia-no-spring).

## Quem manda?

| | Orquestração | Coreografia |
| --- | --- | --- |
| Como é | Um maestro chama cada um | Cada um ouve o anterior e reage |
| Ver o caminho todo | Em um arquivo | Espalhado |
| Acrescentar um passo | Mexe no maestro | Mexe em quem ouve |
| Boa para | Quatro passos ou mais | Dois ou três |

Começar com orquestração costuma ser mais fácil de entender e de consertar às duas da manhã. O artigo [Sagas](/conceitos/sagas) aprofunda as duas.

## Desfazer nem sempre é o contrário

- Cobrou? **Estorne**: aparecem as duas linhas no extrato
- Mandou e-mail? Mande outro, pedindo desculpas
- Já assou o bolo? Ofereça a quem está no balcão

É uma decisão da Lia, e não do código. Pergunte a ela, para cada passo: “e se o seguinte der errado?”.

E a própria compensação pode falhar. Tente de novo, com espera. Depois de algumas vezes, chame **uma pessoa**.

## Enquanto isso

No meio da saga, o mundo vê estados estranhos: pago e sem entrega. Dê nome a eles: “**em confirmação**”. A tela mostra isso, e ninguém liga reclamando.

## Dá para evitar?

Antes de escrever uma, pergunte se os dois passos precisam mesmo estar em serviços separados. Se separar o bolo e cobrar morassem no [mesmo programa](/conceitos/spring-modulith), seria um `@Transactional`.

Se há muitas sagas longas, ferramentas como **Temporal** ou **Camunda** guardam os passos e retomam por você.

- [ ] Cada passo tem a sua volta, combinada com o negócio
- [ ] O que não se desfaz vem por último
- [ ] O andamento está gravado
- [ ] Repetir qualquer passo não faz mal

> [!nao] Reservar em vez de fazer
>
> Um passo “separar por 15 minutos”, que vence sozinho, dispensa a volta. É o que os sites de ingresso fazem.

> [!atencao] Sem limite de tempo
>
> Uma saga que espera uma resposta que nunca vem fica aberta para sempre. Todo passo tem um prazo, e vencer o prazo conta como falha.
