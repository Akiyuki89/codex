> [!definicao]
>
> Um **dump de heap** é um arquivo com **todos os objetos** da memória e as setas entre eles. O nome costuma terminar em `.hprof`. Com ele, você investiga longe do servidor.

> [!analogia] Despejar o armário na cama
>
> O armário não fecha. Olhar pela fresta não ajuda. Você tira **tudo** e põe em cima da cama. Surpresa: não são os casacos. São quarenta caixas de sapato **vazias**. E por que estão lá? Porque alguém escreveu na porta: “guardar caixas”. Jogar as caixas fora resolve por um mês. **Apagar o bilhete** resolve de vez.

```animacao
armario-na-cama-java
```

## Primeiro, a contagem

Muitas vezes nem precisa da cópia. O **histograma** conta quantos objetos há de cada classe:

```java Lotado.java
record Pedido(int numero, byte[] nota) { }

final List<Pedido> historico = new ArrayList<>();

void main() throws InterruptedException {
    for (int i = 0; i < 20_000; i++) historico.add(new Pedido(i, new byte[1000]));
    Thread.sleep(5000);
}
```

Rodando com `java Lotado.java`:

```text saída
 num     #instances         #bytes  class name (module)
-------------------------------------------------------
   1:         28763       20709800  [B
   2:         20000         480000  Lotado$Pedido
```

O primeiro é quase sempre `[B`, que é `byte[]`. É o miolo de textos e arquivos, e não diz muito. Desça até a primeira classe **sua**: vinte mil `Pedido`. Era para ter tantos assim?

Repita uma hora depois. A classe que só cresce é a suspeita.

## Depois, a cópia

```bash
jcmd 12345 GC.heap_dump /dumps/armario.hprof
```

```text saída
armario.hprof: 25 MB
```

O arquivo tem mais ou menos o tamanho do heap em uso. E, enquanto grava, o programa **fica parado**: em um heap de vários gigabytes, são muitos segundos. Se houver mais de um servidor, tire um da fila antes.

## Abrir

O programa mais usado é o **Eclipse Memory Analyzer**, conhecido como **MAT**, gratuito. Ao abrir o arquivo, peça o relatório *Leak Suspects*. Ele costuma acertar de primeira.

Duas medidas aparecem o tempo todo:

| Nome | Mede |
| --- | --- |
| *Shallow heap* | Só o objeto: o bilhete na porta |
| *Retained heap* | O que seria liberado se ele sumisse: o bilhete **e as quarenta caixas** |

Ordene pelo **segundo**. No nosso programa, a lista `historico` em si é pequena, mas segura uns 20 MB.

## As duas telas que resolvem

1. **Dominator Tree**: quem segura mais memória, do maior para o menor
2. **Path to GC Roots**: a partir de um objeto, o caminho de setas até a raiz. É a resposta para “**por que** isto ainda está vivo?”

```arvore
main          # a raiz: uma thread viva
└── Lotado
    └── historico   # a lista que segura todos
        └── Pedido
            └── nota   # byte[1000]
```

Leia de baixo para cima e pare na primeira coisa que você **reconhece** do seu código. Ali mora o conserto.

## Cuidado com o arquivo

O dump tem **tudo** o que estava na memória: nomes, documentos, senhas recém-digitadas, chaves de acesso. Trate como uma cópia do banco de dados. Guarde em lugar restrito, não mande por chat, e apague quando terminar.

- [ ] Contei antes de copiar
- [ ] Há espaço em disco para o arquivo
- [ ] Achei quem **segura**
- [ ] Apaguei a cópia no fim

> [!nao] Comparar duas fotos
>
> Com um dump de manhã e outro à tarde, o MAT mostra o que **cresceu**. É bem mais claro do que olhar um só.

> [!atencao] Culpar o byte[]
>
> Ele está no topo de todo programa Java, inclusive dos saudáveis. Quem abre o dump, vê `byte[]` em primeiro e fecha, não descobriu nada.
