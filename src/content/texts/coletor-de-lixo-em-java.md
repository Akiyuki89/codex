> [!definicao]
>
> O **coletor de lixo** (*garbage collector*, ou **GC**) é a parte da JVM que encontra objetos que **ninguém mais consegue alcançar** e devolve o espaço deles.

> [!analogia] Os balões da festa
>
> A festa tem duzentos balões. Quais ainda têm dono? Você não pergunta aos balões. Vai até **cada criança** e segue o barbante: este tem dono, este também. Um balão pode estar amarrado em outro, que está na mão da Bia: vale. No fim, tudo o que não tem barbante chegando de uma criança **pode ir embora**. Dois balões amarrados só um no outro, soltos no teto, também vão.

```animacao
baloes-da-festa-java
```

## Quem está vivo

As crianças da história se chamam **raízes**. São os lugares de onde o programa pode partir:

- Variáveis locais dos métodos em andamento
- Campos `static`
- Threads vivas

```java
var bolo = new Bolo();   // alcançável
bolo = null;             // ninguém mais aponta: vira lixo
```

Você não precisa escrever `= null` por aí. Quando o método termina, as variáveis dele somem. É o mesmo efeito.

## Jovens e velhos

Observando programas de verdade, notou-se algo: **quase todo objeto morre logo**. O texto do log, o total parcial, a lista temporária. Já quem sobrevive um pouco costuma ficar muito tempo.

**A vida de um objeto**

```fluxo
nasce na área jovem -> sobrevive a algumas limpezas -> é promovido à área velha
```

Então a limpeza passa sempre na área **jovem**, que é pequena e quase toda lixo. É rápida, porque só os poucos vivos dão trabalho. Na **velha**, ela passa raramente.

## Ver a limpeza

```java Festa.java
void main() {
    var recentes = new ArrayList<byte[]>();
    long soma = 0;
    for (int i = 0; i < 2_000_000; i++) {
        var pedido = new byte[200];
        soma += pedido.length;
        if (i % 100 == 0) recentes.add(pedido);
        if (recentes.size() > 2000) recentes.clear();
    }
    IO.println("criei " + soma / 1_000_000 + " MB em um espaço de 64 MB");
}
```

Rodando com `java Festa.java`:

```text saída
GC(0) Pause Young (Normal) (G1 Evacuation Pause) 35M->7M(64M) 18.218ms
GC(1) Pause Young (Normal) (G1 Evacuation Pause) 31M->9M(64M) 8.520ms
GC(2) Pause Young (Normal) (G1 Evacuation Pause) 37M->9M(64M) 1.918ms
criei 400 MB em um espaço de 64 MB
```

Leia uma linha assim:

| Pedaço | Quer dizer |
| --- | --- |
| `Pause Young` | O programa **parou** para limpar a área jovem |
| `35M->7M(64M)`, por exemplo | Havia 35 MB ocupados, sobraram 7, de 64 possíveis |
| `7.400ms` | Quanto durou a parada |

O programa pediu muito mais memória do que tinha, e nunca faltou.

## As paradas

Para seguir os barbantes sem se confundir, o coletor às vezes pede que **todo mundo pare**. Em inglês, *stop the world*. Os coletores modernos fazem quase tudo com o programa andando, e as paradas ficam em poucos milésimos de segundo. Para uma loja virtual, ninguém nota.

## O que ajuda

1. Declare a variável no menor escopo que der. Ela solta o barbante cedo
2. Não guarde “para o caso de precisar”
3. Não tenha medo de criar objetos pequenos. Eles são baratos
4. Feche arquivos e conexões com `try`. O coletor cuida de **memória**, e não de portas abertas

- [ ] Nada de `System.gc()` no código
- [ ] Nada de `finalize()`, que está para ser removido
- [ ] Coleções `static` têm um limite

> [!nao] Quanto é normal
>
> Um programa saudável gasta uma fração pequena do tempo limpando. Se passar de uns 10%, ou o heap está apertado, ou o programa cria lixo demais. O Flight Recorder mostra qual dos dois.

> [!atencao] Chamar System.gc() para “ajudar”
>
> É um pedido, e pode provocar a limpeza mais **cara** de todas, na pior hora. A JVM sabe melhor do que nós quando vale a pena.
