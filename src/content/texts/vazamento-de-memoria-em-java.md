> [!definicao]
>
> Um **vazamento de memória** em Java é um objeto que **ninguém vai usar mais**, mas que ainda pode ser alcançado. O coletor não adivinha a sua intenção. Se há uma seta, ele deixa lá.

> [!analogia] A gaveta das sacolinhas
>
> Toda casa tem uma gaveta de sacolas. “Pode ser útil.” Cada compra põe duas, e ninguém tira nenhuma. Por meses, tudo bem. Um dia a gaveta **não fecha**. Quem limpa a casa não joga fora, porque sacola na gaveta é sacola **guardada**. O erro não foi da última sacola. Foi nunca ter combinado: “no máximo vinte”.

```animacao
gaveta-das-sacolas-java
```

## Ver o piso subir

```java Gaveta.java
final Map<Integer, byte[]> notas = new HashMap<>();

void atender(int pedido) {
    notas.put(pedido, new byte[1000]);   // "pode ser útil"
}

long ocupadoMb() {
    System.gc();
    var r = Runtime.getRuntime();
    return (r.totalMemory() - r.freeMemory()) / 1_000_000;
}

void main() {
    long inicio = ocupadoMb();
    for (int hora = 1; hora <= 4; hora++) {
        for (int p = 0; p < 20_000; p++) atender(hora * 100_000 + p);
        IO.println("hora " + hora + ": +" + (ocupadoMb() - inicio) + " MB depois da limpeza");
    }
}
```

Rodando com `java Gaveta.java`:

```text saída
hora 1: +21 MB depois da limpeza
hora 2: +42 MB depois da limpeza
hora 3: +64 MB depois da limpeza
hora 4: +85 MB depois da limpeza
```

É normal a memória **subir** entre uma limpeza e outra. O sinal do vazamento é o **piso**: o que sobra **depois** de limpar cresce sempre.

**Como a história costuma acabar**

```fluxo
piso sobe por dias -> limpezas cada vez mais frequentes -> tudo fica lento -> OutOfMemoryError
```

## Consertar: dizer quanto cabe

Só a primeira parte muda. Um `LinkedHashMap` pode apagar o mais antigo sozinho:

```java Limite.java
final Map<Integer, byte[]> notas = new LinkedHashMap<>() {
    protected boolean removeEldestEntry(Map.Entry<Integer, byte[]> maisAntiga) {
        return size() > 1000;
    }
};

void main() {
    for (int p = 0; p < 80_000; p++) notas.put(p, new byte[1000]);
    IO.println("passaram 80000, ficaram " + notas.size());
}
```

Rodando com `java Limite.java`:

```text saída
passaram 80000, ficaram 1000
```

## Onde costuma vazar

| Lugar | O que acontece | Conserto |
| --- | --- | --- |
| Mapa ou lista `static` | Só recebe, nunca perde | Limite ou prazo |
| Cache feito à mão | O mesmo | Caffeine, com tamanho e tempo |
| Quem se inscreve em avisos | O avisador segura a tela que já fechou | Cancelar a inscrição ao fechar |
| `ThreadLocal` em equipe de threads | A thread não morre, e o valor fica | `remove()` no `finally`, ou `ScopedValue` |
| Classe interna não `static` | Carrega o objeto de fora junto | Torne `static` |
| Chave com `equals` errado | Cada `put` cria uma linha nova | `record` como chave |

## Achar o seu

1. **Confirme.** Olhe o gráfico da memória **depois** das limpezas, por horas ou dias
2. **Conte.** `jcmd 12345 GC.class_histogram` hoje e amanhã. Qual classe cresceu?
3. **Fotografe.** Um **dump de heap** mostra quem segura quem
4. **Siga a seta** até uma coleção sua
5. **Conserte e olhe o gráfico de novo**

- [ ] Toda coleção que vive muito tem um limite
- [ ] Para cada “inscrever” há um “cancelar”
- [ ] Há um alerta para o piso da memória

> [!nao] Nem tudo é vazamento
>
> Se a memória sobe na segunda de manhã, desce à noite e o piso é o mesmo, o programa só precisa de **mais espaço**. O gráfico de vários dias separa os dois casos.

> [!atencao] Aumentar o heap
>
> Com o dobro de memória, cai na quarta em vez de na segunda. Serve para ganhar um dia enquanto você procura. Se virou a solução, o defeito continua lá.
