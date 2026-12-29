> [!definicao]
>
> Um objeto é **seguro entre threads** (*thread-safe*) quando funciona certo mesmo usado por várias ao mesmo tempo, **sem que quem usa precise tomar cuidado**.

> [!analogia] Três jeitos de dividir na escola
>
> O **livro impresso** da biblioteca: trinta alunos leem o mesmo, e ninguém o altera. O **caderno**: cada um tem o seu, ninguém escreve no do outro. O **quadro da sala**: todos escrevem nele, então a regra é “quem está com o giz fala”. Livro é objeto imutável. Caderno é variável local. Quadro com giz é objeto protegido. O problema é o quadro **sem** a regra do giz.

```animacao
livro-caderno-quadro-java
```

## A ordem de preferência

```ramos
Como dividir com segurança
O objeto precisa mudar? | não: faça imutável
Só uma thread precisa dele? | sim: deixe em variável local
É um valor só? | sim: use um atômico
É mapa, lista ou fila? | sim: use uma coleção concorrente
São vários dados juntos? | sim: proteja com uma trava
```

Pare na primeira que servir. Quanto mais para baixo, mais cuidado exige.

## Imutável: o livro

```java
record Produto(String nome, int centavos) { }
```

Pode ser lido por mil threads. “Mudar o preço” cria **outro** produto, e o antigo continua valendo para quem estava com ele.

## Local: o caderno

O que nasce dentro do método e não sai dele é visto só por quem o executa. Duas threads no mesmo método têm **duas** variáveis diferentes. Não precisa de proteção.

## Protegido: o quadro com giz

Quando precisa mudar e ser dividido, esconda tudo atrás de uma trava, em uma classe só:

```java Placar.java
import java.util.concurrent.Executors;

class Placar {
    private final Map<String, Integer> pontos = new HashMap<>();
    private int total;

    synchronized void somar(String time, int quantos) {
        pontos.merge(time, quantos, Integer::sum);
        total += quantos;
    }

    synchronized Map<String, Integer> foto() {
        return Map.copyOf(pontos);
    }

    synchronized boolean combina() {
        return total == pontos.values().stream().mapToInt(Integer::intValue).sum();
    }
}

void main() {
    var placar = new Placar();
    try (var equipe = Executors.newVirtualThreadPerTaskExecutor()) {
        for (int i = 0; i < 1000; i++) {
            String time = i % 2 == 0 ? "azul" : "verde";
            equipe.submit(() -> placar.somar(time, 1));
        }
    }
    IO.println(new TreeMap<>(placar.foto()));
    IO.println("total combina: " + placar.combina());
}
```

Rodando com `java Placar.java`:

```text saída
{azul=500, verde=500}
total combina: true
```

Três cuidados nesse código:

1. O mapa é **privado** e nunca sai. Se `foto()` devolvesse `pontos`, quem recebesse mexeria no quadro sem o giz
2. O total e o mapa mudam **juntos**, na mesma trava
3. Todo método que lê também é protegido

## Cuidado com o que você herda

A documentação de cada classe diz se ela é segura. Alguns casos que pegam muita gente:

| Não é segura | Use |
| --- | --- |
| `SimpleDateFormat` | `DateTimeFormatter`, que é imutável |
| `HashMap`, `ArrayList` | Uma concorrente, ou uma cópia que não muda |
| `StringBuilder` | Um local, por método |
| `Random` dividida é segura, mas lenta | `ThreadLocalRandom.current()` |

## Deixar claro

Se quem lê a classe não sabe se pode dividir, vai chutar. Uma linha resolve:

```java
/** Seguro para uso por várias threads. Todos os campos são protegidos por "this". */
class Placar { ... }
```

- [ ] Todo campo é `final`, ou está sob a trava, ou é `volatile` com motivo
- [ ] Nenhum método devolve uma coleção interna que muda
- [ ] A documentação diz se é seguro

> [!nao] Peças seguras, conjunto inseguro
>
> Dois objetos seguros usados em sequência não fazem um passo seguro. Se “tirar do estoque” e “pôr no carrinho” precisam combinar, a proteção é da **operação**, e não de cada peça.

> [!atencao] O construtor que se mostra cedo
>
> Dentro do construtor, registrar `this` em uma lista ou começar uma thread entrega um objeto **pela metade**. Termine de construir primeiro.
