> [!definicao]
>
> `volatile` avisa que uma variável é lida e escrita por **mais de uma thread**, e que cada leitura deve ver a **última** escrita. Sem isso, o Java pode usar um valor antigo.

> [!analogia] O aviso no mural e a cópia no bolso
>
> De manhã, a Ana lê no mural “cantina **aberta**” e anota em um papel. O dia todo, para não subir a escada, ela consulta o **papel no bolso**. À tarde, trocam o mural para “fechada”. O papel continua dizendo “aberta”. O `volatile` é a regra: “esta informação não se copia. Olhe sempre no mural”.

```animacao
papel-no-bolso-java
```

## A thread que não para

```java Aviso.java
boolean parar = false;

void main() throws InterruptedException {
    var trabalho = Thread.ofPlatform().daemon().start(() -> {
        long voltas = 0;
        while (!parar) voltas++;
        IO.println("parei");
    });

    Thread.sleep(500);
    parar = true;
    IO.println("main: mandei parar");

    trabalho.join(2000);
    IO.println("ainda trabalhando? " + trabalho.isAlive());
}
```

Rodando com `java Aviso.java`:

```text saída
main: mandei parar
ainda trabalhando? true
```

Dois segundos depois do aviso, ela continua girando. O Java percebeu que o laço nunca muda `parar` e, para ganhar velocidade, leu a variável **uma vez** e guardou no bolso.

Agora com uma palavra a mais:

```java Certo.java
volatile boolean parar = false;

void main() throws InterruptedException {
    var trabalho = Thread.ofPlatform().daemon().start(() -> {
        long voltas = 0;
        while (!parar) voltas++;
        IO.println("parei");
    });

    Thread.sleep(500);
    parar = true;
    IO.println("main: mandei parar");

    trabalho.join(2000);
    IO.println("ainda trabalhando? " + trabalho.isAlive());
}
```

Rodando com `java Certo.java`:

```text saída
main: mandei parar
parei
ainda trabalhando? false
```

## O que é o modelo de memória

É o conjunto de regras que diz **quando** uma thread enxerga o que a outra fez. Sem um combinado entre elas, o Java não promete **nada**: nem que a mudança apareça, nem a ordem em que aparece.

O combinado se chama *happens-before*, “acontece antes”. Os que você mais usa:

| Isto | Acontece antes disto |
| --- | --- |
| Sair de um `synchronized` | Entrar em outro com a **mesma** chave |
| Escrever em `volatile` | Ler esse `volatile` depois |
| Chamar `start()` | O que a thread nova faz |
| Tudo o que a thread fez | Quem voltou do `join()` nela |
| Guardar em coleção concorrente | Quem pega de lá |

Por isso, nos exemplos anteriores, ler o resultado **depois do `join`** era seguro sem mais nada.

## O que volatile não faz

`volatile int pontos` com `pontos++` **continua errado**. Todos veem o valor mais novo, só que ler, somar e gravar ainda são três passos, e outro pode entrar no meio.

| Precisa de | Use |
| --- | --- |
| Um aviso: uma escreve, as outras leem | `volatile` |
| Um contador | `AtomicInteger` ou `LongAdder` |
| Vários dados que mudam juntos | `synchronized` ou uma trava |
| Trocar uma configuração inteira | `volatile` apontando para um **record** novo |

O último é um truque útil. Em vez de mudar os campos um a um, monte um record novo e troque a referência. Quem lê pega o velho inteiro ou o novo inteiro.

- [ ] Todo campo dividido é `final`, `volatile`, atômico ou está sob trava
- [ ] Não há conta em cima de `volatile`

> [!nao] Campos final
>
> O que o construtor guarda em campos `final` é visto por todas as threads, pronto, sem mais cuidados. É mais uma vantagem dos objetos imutáveis.

> [!atencao] Pôr um println e ver funcionar
>
> Um `IO.println` dentro do laço costuma “consertar” o defeito, porque por dentro ele usa uma trava. Você tira a linha, e o problema volta. Não foi conserto, foi sorte.
