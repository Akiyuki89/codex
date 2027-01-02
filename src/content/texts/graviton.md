> [!definicao]
>
> **Graviton** é a família de processadores que a própria AWS projeta. Eles falam a "língua" **ARM** (`arm64`), a mesma dos celulares, enquanto Intel e AMD falam **x86** (`x86_64`). Um programa pronto para uma língua não roda na outra sem ser compilado de novo.

> [!analogia] O fogão de indução
>
> A cozinha da quitanda trocou o fogão a gás por um de indução. Gasta menos e esquenta rápido. Só que as **panelas** precisam ser de ferro: a de alumínio, em cima dele, fica fria. Receita nenhuma mudou. Quem só cozinha não nota. Quem cuida das panelas teve um dia de trabalho.

```animacao
fogao-novo-da-cozinha-aws
```

## Quanto se economiza

Preços por hora de Linux em São Paulo, lista oficial de 1º de janeiro de 2027, com 2 vCPUs e 8 GB:

| Tipo | Processador | US$ por hora |
| --- | --- | --- |
| `m7i.large` | Intel | 0,16065 |
| `m7g.large` | Graviton3 | 0,1301 |
| `m8i.large` | Intel | 0,16868 |
| `m8g.large` | Graviton4 | 0,14306 |
| `m9g.large` | Graviton5 | 0,15594 |

Três máquinas ligadas o mês todo:

```text Três m7i.large
EC2 m7i.large  2.190 horas  US$    351,82
-----------------------------------------
Total do mês                US$    351,82
```

```text Três m7g.large
EC2 m7g.large  2.190 horas  US$    284,92
-----------------------------------------
Total do mês                US$    284,92
```

São 19% a menos, sem contar o desempenho. Nos Graviton cada vCPU é um núcleo inteiro, e nos Intel costuma ser metade de um. A AWS anuncia até 25% a mais de desempenho do Graviton5 sobre o Graviton4. Número de anúncio é ponto de partida: meça com o seu programa.

O desconto vale fora do EC2. [Fargate](/conceitos/containers-sem-servidor-aws-fargate), Lambda, RDS e ElastiCache também têm a versão ARM. No RDS e no ElastiCache a troca é ainda mais tranquila: quem cuida das "panelas" é a AWS.

## O que muda no seu programa

| Você usa | O que fazer |
| --- | --- |
| Python, Node.js, PHP, Ruby | Reinstalar as dependências na máquina ARM |
| Java e .NET | Instalar a versão ARM da plataforma. O pacote é o mesmo |
| Go, Rust, C++ | Compilar para `arm64` |
| Imagem Docker | Gerar a imagem para `linux/arm64` |
| Programa fechado de um fabricante | Perguntar se existe versão ARM. Se não, fique no x86 |

O cuidado maior é com **dependência nativa**: bibliotecas de Python ou Node que trazem um pedaço compilado, como as de imagem e criptografia. As populares já vêm nas duas línguas. Copiar a pasta `node_modules` de um computador x86 para o ARM é que dá errado.

## O erro clássico

```text Ao rodar um programa x86 em ARM, ou o contrário
cannot execute binary file: Exec format error
```

No Docker, a mesma coisa aparece como `exec /usr/local/bin/node: exec format error`. No [ECS](/conceitos/ecs-a-task-sobe-e-morre), a tarefa sobe e morre em segundos.

Para descobrir em que língua está a máquina e o arquivo:

```bash
uname -m
file -L /bin/bash | grep -oE 'x86-64|aarch64' | head -1
```

```text Em um computador Intel ou AMD
x86_64
x86-64
```

Em uma instância Graviton, o primeiro comando responde `aarch64`.

## Que tipos usam ARM

```bash
aws ec2 describe-instance-types \
  --filters Name=processor-info.supported-architecture,Values=arm64 \
            Name=instance-type,Values='*.large' \
  --query 'sort(InstanceTypes[].InstanceType)' --output text | tr '\t' '\n' | grep -E '^(t|m|c|r)[0-9]+g\.' | paste -sd' '
```

```text saída
c6g.large c7g.large c8g.large c9g.large m6g.large m7g.large m8g.large m9g.large r6g.large r7g.large r8g.large r9g.large t4g.large
```

A lista vem do [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), que a copiou da AWS. Nem todo tipo existe em toda região: em janeiro de 2027, São Paulo tem `m9g` e `c9g`, e não tem `r9g`.

## Mudar sem susto

**Uma troca em cinco passos**

```fluxo
Inventário | listar binários e imagens que não são seus
Compilar para os dois | o CI gera amd64 e arm64 da mesma versão
Testar | a suíte inteira em uma máquina ARM
Dividir | uma máquina ARM entre três, atrás do balanceador
Virar | comparar custo por pedido, e trocar as outras
```

O passo "dividir" existe porque um [grupo do Auto Scaling](/conceitos/launch-template-no-auto-scaling) aceita as duas línguas ao mesmo tempo, cada uma com a sua AMI.

```ramos
Vale para o meu caso?
Linguagem interpretada e serviço novo -> Comece direto em ARM
Banco gerenciado -> Sim, é a troca mais barata de fazer
Uma dependência fechada só em x86 -> Fique no x86
Windows -> Fique no x86
```

> [!nao] Seu computador talvez já seja ARM
>
> Os Macs com chip da Apple são ARM. Imagem feita neles sai `arm64`, e por isso falha em servidor x86. É o mesmo problema, no sentido contrário.

> [!atencao] Não troque duas coisas no mesmo dia
>
> Língua do processador e versão da linguagem, juntas, deixam qualquer falha com dois culpados. Uma de cada vez.
