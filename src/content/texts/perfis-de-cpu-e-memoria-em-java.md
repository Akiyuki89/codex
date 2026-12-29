> [!definicao]
>
> Um **perfil** (*profile*) é o retrato de onde um programa gasta. O perfilador **fotografa** as pilhas de chamadas muitas vezes por segundo e conta em quais métodos elas estavam. O **gráfico de chamas** (*flame graph*) desenha essa contagem.

> [!analogia] Uma foto a cada dez segundos
>
> A Lia quer saber por que a cozinha atrasa. Seguir cada pessoa com um cronômetro atrapalharia todo mundo. Ela prende uma câmera que tira **uma foto a cada dez segundos**. No fim do dia, olha: em 70 de cada 100, alguém está **procurando a tampa** da panela. Ninguém tinha reclamado disso. Não foi preciso filmar tudo; fotos em quantidade contam a história.

```animacao
foto-da-cozinha-java
```

## Um programa ocupado demais

O caixa calcula pedidos e confere códigos. O processador está no máximo:

```java src/Caixa.java
import java.util.*;

class Caixa {
    static boolean codigoValido(String codigo) { return codigo.matches("[A-Z]{2}-\\d{4}"); }

    static long somar(int[] precos) {
        long total = 0;
        for (int p : precos) total += p;
        return total;
    }

    static int atender(int n) {
        int[] precos = new int[200];
        Arrays.fill(precos, n % 100);
        return codigoValido("BO-" + (1000 + n % 9000)) ? (int) somar(precos) : 0;
    }

    public static void main(String[] args) {
        long fim = System.nanoTime() + Long.parseLong(args[0]) * 1_000_000_000L, total = 0;
        for (int n = 0; System.nanoTime() < fim; n++) total += atender(n);
        System.out.println("fim " + (total > 0));
    }
}
```

O **async-profiler** se liga a um programa que já está rodando, pelo número do processo:

```bash
asprof -d 5 -f perfil.html 4711
```

Juntando as fotos, em quantas cada método **aparece**, fazendo algo ou esperando quem ele chamou:

```text saída
 98.2%  Caixa.main
 91.7%  Caixa.atender
 69.5%  String.matches
 69.5%  Pattern.matches
 69.5%  Caixa.codigoValido
 51.9%  Pattern.compile
 11.5%  Matcher.matches
  6.1%  Pattern.matcher
```

A soma dos preços, que parece “a conta pesada”, nem ganhou linha própria: a JVM a colou dentro de `atender`, e tudo o que resta ali dá uns 20%. O grosso está em `String.matches`, que **monta a expressão de novo** a cada chamada. O remédio é uma linha:

```java
private static final Pattern CODIGO = Pattern.compile("[A-Z]{2}-\\d{4}");      // uma vez só
static boolean codigoValido(String codigo) { return CODIGO.matcher(codigo).matches(); }
```

## Ler o gráfico de chamas

O arquivo `perfil.html` abre no navegador. São barras empilhadas:

```arvore
main (100%)
├── atender (larga)
│   ├── codigoValido (muito larga)
│   │   └── String.matches
│   │       └── Pattern.compile (o platô)
│   └── somar (fininha)
```

- **Largura** é em quantas fotos o método apareceu. É o que importa
- **Altura** é só quantas chamadas há, uma dentro da outra. Torre alta e fina não é problema
- **Da esquerda para a direita** não é o tempo passando. É ordem alfabética
- Procure um **platô**: uma barra larga sem nada em cima. Ali, o trabalho acontece de fato

## Escolha a pergunta

| Sintoma | Pergunta | Opção |
| --- | --- | --- |
| Processador no máximo | Quem o usa? | `-e cpu` |
| Lento, e o processador parado | Quem está **esperando**? | `-e wall` |
| O coletor trabalha demais | Quem cria tantos objetos? | `-e alloc` |
| Muitas threads, pouco resultado | Quem disputa a trava? | `-e lock` |

O engano comum é olhar CPU quando o programa está **esperando** o banco. O perfil vem quase vazio, e parece que está tudo bem.

Neste mesmo programa, a pergunta da memória aponta o mesmo culpado:

```text saída
100.0%  Caixa.main
100.0%  Caixa.atender
 55.5%  Caixa.codigoValido
 48.6%  Pattern.compile
```

## Qual ferramenta

- [Java Flight Recorder](/conceitos/java-flight-recorder): já vem no JDK, pode ficar ligado sempre
- **async-profiler**: gráfico pronto e enxerga também o que está fora do Java. Linux e macOS
- O perfilador da sua IDE: o mais fácil para começar, na sua máquina

Os três fotografam, e pesam pouco. Perfilador que mede **cada** chamada atrasa tudo, e aponta como culpados os métodos pequenos.

- [ ] Escolhi CPU, espera ou memória pelo sintoma
- [ ] Gravei durante a lentidão, e não depois
- [ ] Olhei a largura, e não a altura
- [ ] Medi de novo depois de mudar

> [!nao] Dentro de contêiner
>
> O async-profiler costuma precisar de uma permissão do sistema para ver a CPU. Sem ela, use `-e ctimer`, que não precisa e serve bem.

> [!atencao] Foto de uma vez só
>
> Dez segundos do minuto errado contam a história errada. Repita, e compare um momento bom com um ruim.
