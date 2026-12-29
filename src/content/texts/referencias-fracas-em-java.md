> [!definicao]
>
> Uma **referência fraca** (*weak reference*) aponta para um objeto **sem contar para o coletor de lixo**. Se só sobrarem referências fracas, o objeto pode ser apagado.

> [!analogia] O telefone do amigo na agenda
>
> Você tem o número do Caio anotado. Isso **não impede** o Caio de se mudar. Um dia você liga, e ninguém atende: ele foi embora, e o papel ficou. Agora, se vocês dividem o aluguel, aí ele não sai assim. A referência comum é o contrato de aluguel. A fraca é o número na agenda. E a fantasma é o recado do porteiro: “o 32 **já se mudou**, pode desligar a luz”.

```animacao
telefone-do-amigo-java
```

## Apontar sem segurar

```java Agenda.java
import java.lang.ref.WeakReference;

class Foto { byte[] pontos = new byte[1000]; }

void main() throws InterruptedException {
    var foto = new Foto();
    var anotada = new WeakReference<>(foto);

    IO.println("com dono, ainda existe? " + (anotada.get() != null));

    foto = null;
    System.gc();
    Thread.sleep(100);

    IO.println("sem dono, ainda existe? " + (anotada.get() != null));
}
```

Rodando com `java Agenda.java`:

```text saída
com dono, ainda existe? true
sem dono, ainda existe? false
```

O `System.gc()` está aí só para a demonstração. Em um programa comum, a foto sumiria **em algum momento**, sem hora marcada.

Por isso, sempre guarde o resultado do `get()` antes de testar:

```java
Foto foto = anotada.get();      // agora eu seguro
if (foto != null) usar(foto);
```

## Os quatro graus

| Referência | Segura? | Uso típico |
| --- | --- | --- |
| Comum | Sim | Todo o código normal |
| `SoftReference` | Até a memória apertar | Quase nenhum hoje |
| `WeakReference` | Não | Anotar algo sobre um objeto que é de outro |
| `PhantomReference` | Não, e nem deixa ver o objeto | Saber que ele **já foi** |

## Uma anotação que some junto

O `WeakHashMap` tem chaves fracas. Quando a chave morre, a linha some:

```java Notas.java
void main() throws InterruptedException {
    var notas = new WeakHashMap<Object, String>();
    var pedido = new Object();
    notas.put(pedido, "sem cebola");
    IO.println("anotações: " + notas.size());

    pedido = null;
    System.gc();
    Thread.sleep(100);
    IO.println("depois que o pedido se foi: " + notas.size());
}
```

Rodando com `java Notas.java`:

```text saída
anotações: 1
depois que o pedido se foi: 0
```

Cuidado: se o **valor** apontar para a chave, ela nunca morre. E não use textos escritos no código como chave, porque o programa os segura.

## Cleaner: o recado do porteiro

O antigo `finalize()` está marcado para remoção. No lugar dele, há o `Cleaner`, usado por quem escreve bibliotecas que falam com recursos de fora da JVM:

```java Porteiro.java
import java.lang.ref.Cleaner;

void main() throws InterruptedException {
    var porteiro = Cleaner.create();
    var morador = new Object();
    porteiro.register(morador, () -> IO.println("já se mudou, desliguei a luz"));

    morador = null;
    System.gc();
    Thread.sleep(200);
}
```

Rodando com `java Porteiro.java`:

```text saída
já se mudou, desliguei a luz
```

A ação registrada **não pode** usar o próprio objeto. Se usasse, estaria segurando, e ele nunca iria embora.

No seu código, isso é a rede embaixo do trapézio. O caminho certo continua sendo o `try` com recursos, que fecha **na hora**.

## E para cache?

Muita gente usa `SoftReference` ou `WeakHashMap` como cache. O resultado é imprevisível: some quando você precisa, e fica quando não precisa. Prefira dizer as regras: no máximo mil itens, por dez minutos. A biblioteca **Caffeine** faz isso.

- [ ] O objeto tem outro dono, e eu só anoto algo sobre ele
- [ ] Trato o `null` do `get()`
- [ ] Não é um cache disfarçado

> [!nao] Onde você já usa sem saber
>
> O `ThreadLocal`, o Spring e muitas telas usam referências fracas por dentro. No código de um sistema comum, é raro precisar criar uma.

> [!atencao] Usar para “curar” um vazamento
>
> Trocar por fraca porque a memória cresce esconde a pergunta certa: **por que** aquilo ainda está na lista? Quase sempre faltou um `remove`.
