> [!definicao]
>
> No **Fargate Spot**, a AWS vende barato a capacidade que sobra e pode pedi-la de volta. Antes, manda um aviso chamado **SIGTERM** e espera até dois minutos. Um trabalhador preparado usa esse tempo para anotar onde parou.

> [!analogia] O livro com marcador emprestado
>
> Você lê na biblioteca, em uma mesa que pode ser pedida a qualquer momento. O leitor comum perde a página e recomeça. O preparado põe o **marcador** a cada capítulo. Pediram a mesa? Ele fecha o livro no capítulo 5 e o devolve no balcão. O próximo leitor abre no marcador.

```animacao
marcador-no-capitulo-aws
```

## O laço principal

```py trabalhador.py
parar = threading.Event()

class Interrompido(Exception):
    pass

def main():
    signal.signal(signal.SIGTERM, lambda *_: parar.set())
    while not parar.is_set():
        for m in fila.receive_messages(WaitTimeSeconds=int(os.environ.get("ESPERA", 20)), MaxNumberOfMessages=1, VisibilityTimeout=120):
            try:
                with segurar(m):
                    fazer(json.loads(m.body))
                m.delete()
            except Interrompido:
                m.change_visibility(VisibilityTimeout=0)  # já pode ser de outro, sem esperar os 2 minutos
            except Exception as erro:  # não apaga: a mensagem volta sozinha e, na quarta vez, vai para a fila de erros
                print(json.dumps({"nivel": "erro", "trabalho": m.body, "motivo": repr(erro)}), flush=True)
```

O sinal apenas levanta uma bandeira. Interromper no meio de uma gravação seria pior que terminar a parte.

São três finais, e cada um trata a mensagem de um jeito:

| Final | A mensagem |
|---|---|
| Deu certo | é apagada |
| Pediram a máquina | volta **agora**, com prazo zero |
| Deu erro | fica; volta sozinha, e na quarta vez vai para a fila de erros |

## O prazo da mensagem

Ao pegar uma mensagem, o SQS a esconde dos outros por um tempo, o [*visibility timeout*](/conceitos/visibility-timeout-no-sqs). Passou do tempo sem apagar, ela reaparece, e outro trabalhador faz o mesmo relatório em paralelo.

Um prazo de uma hora evita isso, mas se a máquina morre de repente, o relatório fica uma hora parado. A saída é um prazo curto, **renovado** enquanto há trabalho:

```py trabalhador.py, segurar o prazo
class segurar:
    """Enquanto o trabalho dura, renova o prazo da mensagem a cada 40 segundos."""
    def __init__(self, mensagem):
        self.m, self.fim = mensagem, threading.Event()

    def __enter__(self):
        threading.Thread(target=self.renovar, daemon=True).start()

    def renovar(self):
        while not self.fim.wait(40):
            self.m.change_visibility(VisibilityTimeout=120)

    def __exit__(self, *_):
        self.fim.set()
```

Morreu sem aviso? Ninguém renova, e em dois minutos outro pega. O SQS tem um teto: uma mensagem fica no máximo **12 horas** com o mesmo trabalhador.

## O trabalho em partes

```py trabalhador.py, fazer
def fazer(trabalho):
    chave = {"trabalho": trabalho["id"]}
    ficha = fichas.get_item(Key=chave, ConsistentRead=True).get("Item", {})
    if ficha.get("estado") == "pronto":
        return  # mensagem repetida
    for parte in range(int(ficha.get("feitas", 0)), PARTES):
        if parar.is_set():
            raise Interrompido
        montar(trabalho, parte)
        fichas.update_item(Key=chave, UpdateExpression="SET feitas = :n, estado = :e", ExpressionAttributeValues={":n": parte + 1, ":e": "fazendo"})
    fichas.update_item(Key=chave, UpdateExpression="SET estado = :e", ExpressionAttributeValues={":e": "pronto"})
```

A parte é anotada **depois** de pronta. Se a máquina cair entre as duas linhas, aquela parte será refeita. Por isso cada uma grava sempre no mesmo endereço do S3: a segunda vez escreve por cima, igual.

O tamanho da parte tem regra: precisa caber, com folga, nos dois minutos do aviso. Aqui são poucos segundos.

## O teste

O primeiro trabalhador recebe o SIGTERM na quinta parte. Um segundo é ligado. Depois, a mesma mensagem chega de novo.

```text saída
tarefa 1: montou a parte 1 … montou a parte 5, e saiu em menos de 1 segundo (código 0)
ficha:    5 partes feitas, estado fazendo
tarefa 2: montou a parte 6 … montou a parte 12
ficha:    12 partes feitas, estado pronto
mesma mensagem outra vez: nada refeito
sobrou na fila: 0
```

Nenhuma parte foi perdida nem refeita. A repetição encontrou a ficha "pronto" e não fez nada.

## A tarefa

```hcl infra/main.tf
container_definitions = jsonencode([{
  name        = "trabalhador"
  image       = var.imagem
  essential   = true
  command     = ["python", "trabalhador.py"] # em lista: o sinal chega ao Python, e não a um shell
  stopTimeout = 110                          # o Spot avisa 2 minutos antes; 120 é o máximo
  # … ambiente e registros
}])

resource "aws_ecs_service" "trabalhador" {
  name            = "relatorios"
  cluster         = aws_ecs_cluster.trabalhos.id
  task_definition = aws_ecs_task_definition.trabalhador.arn
  desired_count   = 0

  # de cada 5 tarefas, 4 no Spot; a quinta garante que o serviço anda quando o Spot acaba
  capacity_provider_strategy {
    capacity_provider = "FARGATE_SPOT"
    weight            = 4
  }
  capacity_provider_strategy {
    capacity_provider = "FARGATE"
    weight            = 1
  }

  network_configuration {
    subnets         = var.sub_redes
    security_groups = [var.grupo]
  }

  lifecycle { ignore_changes = [desired_count] }
  depends_on = [aws_ecs_cluster_capacity_providers.trabalhos]
}
```

Três linhas fazem tudo funcionar, e faltar uma delas não dá erro nenhum:

- **`command` em lista**. Escrito como texto corrido, quem recebe o sinal é o shell, que não o repassa. O Python é morto no fim do prazo sem saber de nada.
- **`stopTimeout` de 110**. O padrão é 30 segundos. O máximo no Fargate é 120.
- **Uma em cada cinco no Fargate comum**. Quando o Spot acaba, as tarefas dele ficam esperando. As comuns mantêm a fila andando.

Ao receber o aviso, o trabalhador pode estar parado na espera longa da fila, de até 20 segundos. Cabe no prazo, e é mais um motivo para não deixar o `stopTimeout` curto.

## Quando não usar Spot

- Trabalho que não pode ser dividido e leva uma hora: cada interrupção joga tudo fora.
- Trabalho com efeito externo no meio, como cobrar um cartão, sem uma chave contra repetição.
- Prazo apertado: a falta de Spot costuma atingir muita gente ao mesmo tempo.

A seguir, [quantos trabalhadores ligar](/conceitos/workers-na-aws-escalar-pelo-tamanho-da-fila).

> [!atencao] "Nunca fomos interrompidos"
>
> O Spot pode passar meses quieto. O código de interrupção, nunca usado, quebra sem ninguém notar. Ensaie toda semana: `aws ecs stop-task` manda o mesmo sinal. Se o relatório chega inteiro depois disso, o Spot não assusta.
