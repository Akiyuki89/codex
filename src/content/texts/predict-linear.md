> [!definicao]
>
> **`predict_linear`** olha como um valor se comportou em um período, traça uma **reta** e diz onde ele estará daqui a tantos segundos. O uso clássico é o disco: “neste ritmo, enche em menos de seis horas?”.

> [!analogia] O tanque na estrada
>
> Um quarto de tanque é pouco? Se o posto está a 5 km, não. Se está a 300, sim. O que importa não é **quanto resta**, e sim se **chega até lá** no ritmo em que você está gastando.

```animacao
tanque-na-estrada
```

## O problema do limite fixo

A regra mais comum é “avise com menos de 20% livre”. Ela erra dos dois lados:

- Um disco de 4 TB com 19% livre tem espaço para **meses**. O alerta incomoda à toa.
- Um disco com 40% livre e um log descontrolado enche em **duas horas**. O alerta chega tarde.

## A situação da Nina

Espaço livre em cada loja, em GB:

```promql
node_filesystem_avail_bytes / 1e9
```

```text resposta
{instance="loja-1", job="maquinas", mountpoint="/"} => 6.528
{instance="loja-2", job="maquinas", mountpoint="/"} => 62.275
```

E ao longo da tarde, na loja 1:

```text saída
{instance="loja-1",mountpoint="/"}  12.44  12.17  11.06  9.91  8.79  7.63  6.53
```

Desde o meio da tarde, algo escreve muito mais do que o normal.

## Quando acaba?

```promql
predict_linear(node_filesystem_avail_bytes[2h], 6 * 3600) / 1e9
```

```text resposta
{instance="loja-1", job="maquinas", mountpoint="/"} => -0.263
{instance="loja-2", job="maquinas", mountpoint="/"} => 59.471
```

- **`[2h]`**: aprenda o ritmo com as últimas duas horas.
- **`6 * 3600`**: diga o valor daqui a 6 horas, em segundos.

O resultado é quantos GB livres haverá às 2h30 da madrugada. Um valor **negativo** não existe em disco. Ele quer dizer que o espaço acaba **antes** disso.

## Em quantas horas?

A função irmã, **`deriv`**, devolve a inclinação da reta: quantos bytes por segundo. Dividindo o que resta pelo ritmo de queda:

```promql
node_filesystem_avail_bytes / -deriv(node_filesystem_avail_bytes[2h]) / 3600
```

```text resposta
{instance="loja-1", job="maquinas", mountpoint="/"} => 5.767
{instance="loja-2", job="maquinas", mountpoint="/"} => 133.1
```

Na loja 1, é o número de horas até encher. É ótimo em um painel. Na loja 2, a conta também dá um número, mas ele não quer dizer muita coisa. Já veremos por quê.

## O alerta

```yaml
- alert: DiscoVaiEncher
  expr: |
    predict_linear(node_filesystem_avail_bytes[2h], 6 * 3600) < 0
    and
    node_filesystem_avail_bytes / node_filesystem_size_bytes < 0.25
  for: 15m
```

```promql
predict_linear(node_filesystem_avail_bytes[2h], 6 * 3600) < 0
and
node_filesystem_avail_bytes / node_filesystem_size_bytes < 0.25
```

```text resposta
{instance="loja-1", job="maquinas", mountpoint="/"} => -262544644.9
```

As duas condições se protegem. A previsão evita o alerta inútil no disco grande e parado. O limite evita o susto quando alguém copia um arquivo grande para um disco quase vazio.

## O tamanho da janela muda a resposta

A mesma pergunta, com três janelas:

```text saída
janela de 30m: -0.249 GB
janela de 2h: -0.263 GB
janela de 24h: 6.281 GB
```

A de 24 horas mistura a manhã calma com a tarde agitada e tranquiliza demais. A muito curta se assusta com qualquer cópia. Uma regra prática: a janela tem de **um terço do tempo previsto** até ele inteiro.

## Quando a reta não serve

A função só conhece linhas retas. Ela erra quando o valor:

- **Sobe e desce por dia.** O disco da loja 2 cai o dia inteiro e se recupera em uma limpeza às 4h. À noite, a previsão de dois dias diz que vai acabar:

```promql
predict_linear(node_filesystem_avail_bytes{instance="loja-2"}[12h], 7 * 86400) / 1e9
```

```text resposta
{instance="loja-2", job="maquinas", mountpoint="/"} => -16.313
```

Não vai. Faz isso todos os dias.

- **Acelera.** Um crescimento que dobra a cada hora chega muito antes da reta.
- **Anda em degraus**, como um backup que grava tudo de uma vez.

Para valores com ritmo diário existe a `double_exponential_smoothing`, ainda experimental. Na maioria dos casos, comparar com a semana passada resolve.

## Outros usos

- Certificado: não precisa de previsão, a data é conhecida.
- **Memória vazando**: sim, com janela de várias horas.
- **Conexões do banco** perto do máximo: sim.
- **Fila crescendo**: sim, e costuma ser o mais útil de todos.

> [!nao] Usar em contador
>
> `predict_linear` é para gauge. Um contador precisaria passar por `rate` antes, e a previsão de uma taxa raramente é uma reta.

> [!atencao] Disco tem outro limite
>
> O sistema de arquivos também acaba quando se esgotam os **inodes**, mesmo com espaço sobrando. A métrica é `node_filesystem_files_free`, e a mesma função serve.
