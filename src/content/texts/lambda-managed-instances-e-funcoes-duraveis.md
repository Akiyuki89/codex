> [!definicao]
>
> A [Lambda](/conceitos/gatilhos-da-lambda) comum tem dois limites conhecidos: fica cara com uso constante, e não vive mais de 30 minutos. Dois modos novos tratam disso. **Managed Instances** roda a função em máquinas EC2 da sua conta, sem você cuidar delas. **Funções duráveis** são as que salvam o progresso, dormem de graça e continuam depois.

> [!analogia] O jogo salvo
>
> Um jogo comprido não se termina em uma tarde. A cada fase, ele **salva**. Você desliga o aparelho, volta na outra semana e continua da fase 7. Não paga luz enquanto está desligado. E, ao religar, o jogo passa rápido pelo que já foi feito, sem pedir para você vencer de novo o chefe da fase 2.

```animacao
jogo-salvo-aws
```

## Funções duráveis

O pedido de um fornecedor novo precisa da aprovação da Jandira. Ela pode responder em dez minutos ou na quinta-feira. Com a Lambda comum, não há como esperar. Com uma função durável:

```js compra.mjs
import { withDurableExecution } from "@aws/durable-execution-sdk-js";

export const handler = withDurableExecution(async (pedido, ctx) => {
  const reserva = await ctx.step(async () => reservarVerba(pedido));
  await ctx.step(async () => avisarJandira(pedido));

  await ctx.wait({ days: 2 });                     // ninguém paga por esses dois dias

  const resposta = await ctx.step(async () => lerResposta(pedido.id));
  if (resposta !== "sim") {
    await ctx.step(async () => devolverVerba(reserva));
    return "recusado";
  }
  return ctx.step(async () => emitirCompra(pedido));
});
```

As funções `reservarVerba` e companhia são suas. Este trecho é para rodar na AWS. Há também uma espera por **resposta de fora** (*callback*), que continua assim que alguém aprova, sem esperar os dois dias.

## Salvar e repetir

O mecanismo tem nome: *checkpoint* e *replay*. Cabe em poucas linhas de Python. Esta é uma versão de brinquedo, sem o SDK, para ver a ideia:

```py duravel.py
salvos = {}                                     # na AWS, guardado pela Lambda

class Dormir(Exception): pass

class Contexto:
    def __init__(self): self.n = 0
    def passo(self, nome, fazer):
        self.n += 1
        if self.n in salvos:
            print(f"   {nome}: já estava pronto, pulei")
            return salvos[self.n]
        salvos[self.n] = fazer()
        print(f"   {nome}: FIZ AGORA")
        return salvos[self.n]
    def esperar(self, tempo):
        self.n += 1
        if self.n not in salvos:
            salvos[self.n] = "acordou"
            raise Dormir(tempo)

def compra(ctx):
    verba = ctx.passo("reservar verba", lambda: 300)
    ctx.passo("avisar a Jandira", lambda: "mensagem enviada")
    ctx.esperar("2 dias")
    return ctx.passo("emitir a compra", lambda: f"compra de R$ {verba}")

while True:
    print("a função começou, da primeira linha")
    try:
        print("resultado:", compra(Contexto()))
        break
    except Dormir as d:
        print(f"   salvei tudo e fui dormir por {d}. Custo: zero\n")
```

O resultado:

```text saída
a função começou, da primeira linha
   reservar verba: FIZ AGORA
   avisar a Jandira: FIZ AGORA
   salvei tudo e fui dormir por 2 dias. Custo: zero

a função começou, da primeira linha
   reservar verba: já estava pronto, pulei
   avisar a Jandira: já estava pronto, pulei
   emitir a compra: FIZ AGORA
resultado: compra de R$ 300
```

A função rodou **duas vezes desde o começo**. Na segunda, os passos prontos devolveram o valor guardado. A mensagem à Jandira saiu uma vez só.

Disso vem a regra principal. O código entre os passos roda de novo a cada retomada, e precisa dar **sempre o mesmo resultado**:

| Dentro de um passo | Solto no código |
| --- | --- |
| Hora atual, número sorteado | Muda na retomada, e a função se perde |
| Chamar outra API, gravar no banco | Aconteceria de novo |
| | Contas sobre valores já salvos, `if`, laços: pode |

## Números das duráveis

| | |
| --- | --- |
| Duração total | Até 1 ano |
| Cada trecho acordado | O limite normal da função |
| Operações por execução | Até 30.000 |
| Dados guardados por execução | Até 100 MB |
| Preço, em São Paulo | US$ 0,0000112 por operação, US$ 0,36 por GB gravado e US$ 0,21 por GB guardado por mês |

Cem mil compras por mês, com cinco operações cada, são 500 mil operações: cerca de US$ 5,60, mais o tempo acordado. Preços da lista oficial de 1º de janeiro de 2027.

O recurso se liga **na criação** da função, e há um SDK para JavaScript, TypeScript, Python, Java, Go, Rust e C#. Publique com [versão e alias](/conceitos/versoes-aliases-e-publicacao-gradual-na-lambda): uma execução que dormiu na versão 3 precisa acordar na 3, e não em um código com outros passos.

E o [Step Functions](/conceitos/desenhar-um-fluxo-de-estados-no-step-functions)? Ele faz o mesmo trabalho com um desenho, fora do código, e chama centenas de serviços direto. Fluxo que outras áreas precisam enxergar fica melhor nele. Lógica que é toda código fica melhor na durável.

## Managed Instances

**Como se monta**

```fluxo
Provedor de capacidade | diz a VPC, os tipos de máquina e o teto de vCPUs
Função | criada apontando para esse provedor
Publicar uma versão | só aí as máquinas ligam, três por padrão
Roteador | distribui as chamadas entre as cópias
Escala | acompanha o uso de processador, e não cada chamada
```

| | Lambda comum | Managed Instances |
| --- | --- | --- |
| Chamadas por cópia | Uma por vez | Várias ao mesmo tempo |
| Cobrança | Por chamada e por duração | Por **máquina ligada**, mais 15% e as chamadas |
| [Cold start](/conceitos/cold-start-da-lambda) | Quando falta cópia | Não a cada chamada. Há folga já ligada |
| Pico | Mil cópias a cada 10 segundos | Aguenta o dobro em 5 minutos. Mais que isso, recusa |
| Sem uso | Zero | Três cópias por padrão. Dá para configurar o mínimo em zero |
| Menor tamanho | 128 MB | 2 GB e 1 vCPU |
| Descontos | Savings Plans, com desconto menor | Os da [EC2](/conceitos/savings-plans-e-instancias-reservadas-na-aws), menos sobre a taxa |
| Duração no assíncrono | 30 minutos | 90 minutos |

O código muda em um ponto sério. Na Lambda comum, uma variável global só vê um pedido por vez. Aqui, vê **dezenas juntos**. Guardar "o cliente atual" em uma variável de fora mistura clientes. É o tipo de defeito que não aparece no teste.

## A conta

Cinquenta chamadas simultâneas o mês inteiro, com 1 GB cada, em ARM:

```text Lambda comum
Lambda, tempo (ARM)  131.400.000 GB-s  US$  1.752,01
----------------------------------------------------
Total do mês                           US$  1.752,01
```

No outro modo, supondo que três `m8g.xlarge` (12 vCPUs e 48 GB) deem conta, porque as chamadas passam quase todo o tempo esperando o banco:

```py maquinas.py
maquina, taxa = 0.28612, 0.042915           # m8g.xlarge em São Paulo, por hora
for nome, hora in [("máquinas", maquina), ("taxa", taxa), ("total", maquina + taxa)]:
    print(f"{nome:<9} US$ {3 * 730 * hora:.2f}".replace(".", ","))
```

O resultado:

```text saída
máquinas  US$ 626,60
taxa      US$ 93,98
total     US$ 720,59
```

Menos da metade, **se** a suposição valer. Meça antes. As chamadas são cobradas igual nos dois. Preços de 1º de janeiro de 2027, sem descontos.

```ramos
Qual modo?
Picos, silêncio e custo baixo -> Lambda comum
Muitas chamadas o dia inteiro, esperando rede -> Managed Instances
Esperar gente, ou passos por dias -> Durável
Um processo sem pausa de duas horas -> Contêiner, no Batch ou no ECS
```

> [!nao] As máquinas estão na sua conta, e não são suas
>
> Elas não aceitam acesso nem encerramento à mão, e ficam escondidas na tela da EC2. Aparecem na fatura. Para desligar, apague o provedor de capacidade.

> [!atencao] Novo quer dizer menos respostas prontas
>
> Os dois modos são recentes, e os limites ainda mudam. Este artigo foi escrito pela documentação de janeiro de 2027, sem conta real. Confira as cotas antes de prometer prazo.
