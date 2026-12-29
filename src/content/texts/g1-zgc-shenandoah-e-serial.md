> [!definicao]
>
> A JVM traz **vários coletores de lixo**, e você escolhe um ao abrir o programa. Todos dão o mesmo resultado. O que muda é **quando** param o programa, **por quanto tempo**, e quanto processador gastam.

> [!analogia] Varrer o salão
>
> A cantina precisa ser varrida. Jeito um: **fecha a porta**, uma pessoa varre tudo, reabre. Simples, e quem está na fila espera. Jeito dois: a turma divide o salão em quadrados e varre primeiro os **mais sujos**, em paradinhas curtas. Jeito três: varrem **com as pessoas comendo**, desviando dos pés. Ninguém espera, só que a varrição dá mais trabalho e precisa de mais gente.

```animacao
varrer-o-salao-java
```

## Os cinco

| Coletor | Ligar com | Jeito de limpar | Bom para |
| --- | --- | --- | --- |
| Serial | `-XX:+UseSerialGC` | Para tudo, com uma thread | Programas pequenos, um processador |
| Parallel | `-XX:+UseParallelGC` | Para tudo, com várias | Tarefas da madrugada: importa acabar logo |
| **G1** | já vem ligado | Paradas curtas, por regiões | Quase todo servidor |
| ZGC | `-XX:+UseZGC` | Quase tudo com o programa andando | Resposta rápida sempre, heap grande |
| Shenandoah | `-XX:+UseShenandoahGC` | Parecido com o ZGC | O mesmo. Nem toda distribuição do Java o traz |

## O mesmo trabalho, quatro limpezas

Este programa mantém cerca de 200 MB vivos e cria muito lixo em volta:

```java Salao.java
void main() {
    var mesas = new byte[200_000][];
    for (int i = 0; i < mesas.length; i++) mesas[i] = new byte[1000];
    for (int i = 0; i < 12_000_000; i++) {
        mesas[(i * 31 & 0x7fffffff) % mesas.length] = new byte[1000];
    }
}
```

```text saída
coletor      maior parada
Serial       81.527 ms
Parallel     43.847 ms
G1           12.859 ms
Shenandoah   0.597 ms
Z            0.044 ms
```

O número muda de uma máquina para outra e de uma execução para outra. O que se repete é a **ordem de grandeza**: os que param tudo levam dezenas de milissegundos, e os dois que varrem com gente comendo ficam em frações de milissegundo.

De graça? Não. ZGC e Shenandoah usam mais processador e pedem mais folga de memória, porque o programa continua sujando enquanto eles limpam.

## Como escolher

```ramos
Qual coletor
Alguém reclamou das paradas? | não: fique no padrão
É tarefa em lote, sem ninguém esperando? | sim: experimente o Parallel
As paradas atrapalham mesmo, e isso foi medido? | sim: experimente o ZGC
O programa é minúsculo, com um processador? | sim: Serial
```

Depois de trocar, meça de novo, **com a carga de verdade**.

## Duas coisas que mudaram

- O ZGC antigo não separava jovens e velhos. Desde o Java 24, ele **só** funciona com as duas áreas, que é o jeito melhor
- Até o Java 26, uma máquina com menos de dois processadores ou com pouca memória usava o **Serial** por padrão, sem avisar. Isso pegava muitos contêineres pequenos. No 27, o padrão é o G1 em qualquer lugar

- [ ] Sei qual está em uso, e não apenas imagino
- [ ] Troquei por causa de uma medida
- [ ] Deixei folga de memória para o ZGC

> [!nao] Descobrir o atual
>
> `java -Xlog:gc -version` mostra na primeira linha: `Using G1`. Em um programa que já está rodando, use `jcmd 12345 VM.flags`.

> [!atencao] Copiar trinta parâmetros da internet
>
> Aquela lista foi feita para outro programa, em outro Java, há dez anos. Muitas opções já nem existem, e outras atrapalham o ajuste automático. Comece com **uma**: o tamanho do heap.
