> [!definicao]
>
> Organizar **por camada** é ter um pacote para cada tipo de classe: `controller`, `service`, `repository`. **Por funcionalidade** é ter um pacote para cada assunto: `pedidos`, `estoque`, `clientes`.

> [!analogia] O cabide com a roupa do dia
>
> No guarda-roupa do Rui, camisas com camisas, calças com calças. Lindo. Para se vestir, ele abre cinco gavetas. A Eva pendura a roupa **inteira** de cada dia em um cabide: segunda, terça, quarta. Mudou a festa de sexta? Mexe em **um** cabide. As duas arrumações são organizadas. Uma responde “onde ficam as camisas?”. A outra, “o que eu visto hoje?”. Qual pergunta você faz mais?

```animacao
cabide-do-dia-java
```

## As duas, lado a lado

```arvore
por-camada/
  controller/
    PedidoController.java
    EstoqueController.java
    ClienteController.java
  service/
    PedidoService.java
    EstoqueService.java
    ClienteService.java
  repository/
    PedidoRepository.java
    EstoqueRepository.java
    ClienteRepository.java
```

```arvore
por-funcionalidade/
  pedidos/
    PedidoController.java
    PedidoService.java
    PedidoRepository.java
  estoque/
    EstoqueController.java
    EstoqueService.java
    EstoqueRepository.java
```

A primeira grita “sou um projeto Spring”. A segunda grita “sou uma **cantina**”. Para quem chega, a segunda ensina mais.

## O que muda no dia a dia

| | Por camada | Por funcionalidade |
| --- | --- | --- |
| Mudar uma regra de pedidos | Três pastas | Uma |
| Apagar uma função inteira | Caçar em todas | Apagar a pasta |
| Classes `public` | Quase todas | Poucas |
| Duas equipes | Esbarram nas mesmas pastas | Cada uma na sua |
| Com dez classes | Muito clara | Tanto faz |
| Com trezentas | Pastas de cem arquivos | Continua legível |

A linha do `public` importa muito. Em Java, uma classe sem `public` só é vista **no próprio pacote**. Por camada, o controlador está em um pacote e o serviço em outro, e tudo **precisa** ser público. Aí, qualquer um chama qualquer coisa.

## O compilador guardando a porta

```java src/main/java/cantina/estoque/Estoque.java
package cantina.estoque;

public class Estoque {
    private final Prateleira prateleira = new Prateleira();
    public boolean baixar(String item) { return prateleira.tirar(item); }
}
```

```java src/main/java/cantina/estoque/Prateleira.java
package cantina.estoque;

class Prateleira {                              // sem public: assunto interno
    private int bolos = 1;
    boolean tirar(String item) { return bolos-- > 0; }
}
```

```java src/main/java/cantina/pedidos/Pedidos.java
package cantina.pedidos;

import cantina.estoque.Estoque;

public class Pedidos {
    public static void main(String[] args) {
        var estoque = new Estoque();
        System.out.println(estoque.baixar("bolo") + ", " + estoque.baixar("bolo"));
    }
}
```

```text saída
true, false
pegar um atalho -> e/Atalho.java:3: error: Prateleira is not public in cantina.estoque; cannot be accessed from outside package
```

`Pedidos` só alcança o estoque pela porta da frente. Nenhuma ferramenta extra foi necessária.

## E com arquitetura limpa?

Junte as duas ideias: **assunto por fora, camada por dentro**.

```arvore
cantina/
  pedidos/
    dominio/
    aplicacao/
    adaptador/
  estoque/
    dominio/
    aplicacao/
    adaptador/
  relatorios/
    VendasDoDia.java
```

`relatorios` só lê e não tem camadas, porque não precisa. Um assunto pequeno pode ser uma pasta com três arquivos.

Há um preço: dentro de `pedidos`, as subpastas são **pacotes diferentes** para o Java, e algumas classes voltam a precisar de `public`. Aí entra o [ArchUnit](/conceitos/proteger-camadas-com-archunit).

## Quando dois assuntos se precisam

`pedidos` precisa saber se há bolo. Ele chama a classe pública de `estoque`, e nunca a tabela dela. Se os dois se chamam **um ao outro**, há um ciclo: ou são um assunto só, ou falta um evento no meio.

- [ ] Lendo só as pastas, entendo o que o sistema faz
- [ ] Mudar uma função mexe em uma pasta
- [ ] A classe nasce sem `public`, e só ganha se precisar
- [ ] Não há pasta `util` com assuntos misturados

> [!nao] Trocar é barato
>
> A IDE move classes e corrige os `import`. Mude um assunto por vez, em um commit que só move, para o histórico continuar legível.

> [!atencao] Fatiar cedo demais
>
> No primeiro mês, você ainda não sabe quais são os assuntos. Comece com poucos pacotes, e divida quando a fronteira aparecer sozinha.
