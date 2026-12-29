> [!definicao]
>
> Em **serverless**, você entrega só o código de uma **função**. A nuvem o liga quando chega um evento, cobra o tempo de execução e o desliga depois. **Partida a frio** (*cold start*) é a demora da primeira chamada, quando ele precisa ser ligado.

> [!analogia] A lavanderia de moedas
>
> Ter uma máquina de lavar em casa custa caro, ocupa espaço e fica parada seis dias por semana. Na lavanderia, põe-se a **moeda**, usa-se e vai-se embora. Para quem lava uma vez por semana, é perfeito. Para um hotel, que lava o dia inteiro, sai uma fortuna. E há um detalhe: a **primeira** pessoa do dia precisa esperar a água esquentar.

```animacao
lavanderia-de-moedas-java
```

## Uma função

Na AWS, basta uma classe com um método. Sem servidor, sem `main`:

```java
public class Miniatura implements RequestHandler<S3Event, String> {
    private final S3Client s3 = S3Client.create();          // uma vez, e reaproveitado

    @Override
    public String handleRequest(S3Event evento, Context contexto) {
        for (var foto : evento.getRecords()) reduzir(foto);
        return "ok";
    }
}
```

A foto de um prato chega ao depósito de arquivos, a função acorda, faz a miniatura e some. Se chegarem cem ao mesmo tempo, cem cópias acordam.

O que está **fora** do método roda uma vez, na partida, e serve às chamadas seguintes. O que está dentro roda sempre. Abrir o cliente a cada chamada é o desperdício mais comum.

## A água fria

A nuvem precisa buscar o código, ligar a JVM, carregar as classes e preparar os objetos. Só então atende. Simulando em um computador, com um programa que imita as duas partes:

```java Fria.java
static final long INICIO = System.nanoTime();
static final Map<String, Integer> PRECOS = preparar();        // na partida

static Map<String, Integer> preparar() {
    try { Thread.sleep(800); } catch (InterruptedException e) { }   // conexões, configurações
    return Map.of("bolo", 1250);
}

int atender(String item) { return PRECOS.getOrDefault(item, 0); }

void main() {
    for (int i = 1; i <= 3; i++) {
        long t = i == 1 ? INICIO : System.nanoTime();
        atender("bolo");
        IO.println("chamada " + i + ": " + (System.nanoTime() - t) / 1_000_000 + " ms");
    }
}
```

Rodando com `java Fria.java`:

```text saída
chamada 1: 801 ms
chamada 2: 0 ms
chamada 3: 0 ms
```

Só a primeira paga. Mas “a primeira” acontece de novo cada vez que a nuvem acorda **mais uma** cópia, e isso ocorre justamente no pico.

## O que ajuda

| Remédio | Quanto ajuda | Preço |
| --- | --- | --- |
| Menos dependências; sem Spring | Muito | Você escreve um pouco mais |
| Mais memória na função | Bastante: ela traz mais CPU junto | Centavos; às vezes sai mais barato, porque acaba antes |
| Restaurar uma foto já pronta (SnapStart, na AWS) | Muito | Cuidado com o que foi fotografado |
| [Imagem nativa](/conceitos/imagem-nativa-com-graalvm) | Muito | Compilação e reflexão |
| Manter algumas cópias acordadas | Resolve | Paga-se por elas paradas |

Na foto pronta, tudo o que existia na partida volta **igual** em todas as cópias: conexões mortas, o mesmo número “aleatório”, a data de ontem. Crie essas coisas depois de restaurar.

## O banco

Mil cópias acordadas, cada uma com a sua conexão, são mil conexões. O banco cai. Use um intermediário que as reparta (RDS Proxy, PgBouncer), pool de tamanho **1** por função, e um limite de cópias simultâneas.

## Serve ou não?

- **Sim**: movimento raro ou muito irregular; tarefas disparadas por arquivo, fila ou horário; cola entre serviços
- **Não**: movimento constante (sai mais caro que um servidor), trabalho longo, conexão que fica aberta, resposta que precisa ser rápida **sempre**

E existe o meio: plataformas que rodam a sua **imagem** comum e a desligam sem uso, como o Cloud Run. O Spring Boot vai como está.

- [ ] Medi a partida a frio, e sei quem a sente
- [ ] Clientes e configurações ficam fora do método
- [ ] Há um limite de cópias e de conexões
- [ ] Repetir a mesma chamada não faz mal

> [!nao] A regra fica igual
>
> Ponha o caso de uso em uma classe comum e deixe a função só traduzir o evento. É um [adaptador de entrada](/conceitos/adaptadores-de-entrada-em-java) como outro. Trocar de nuvem muda uma classe.

> [!atencao] Aquecer com um alarme
>
> Uma chamada a cada cinco minutos mantém **uma** cópia acordada. No pico, a segunda, a terceira e a décima nascem frias do mesmo jeito.
