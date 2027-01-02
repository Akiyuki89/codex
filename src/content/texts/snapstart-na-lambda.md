> [!definicao]
>
> O **SnapStart** ataca a [partida a frio](/conceitos/cold-start-da-lambda). Ao publicar uma versão, a Lambda roda o preparo **uma vez**, fotografa a memória e o disco, e guarda a foto cifrada. Quando precisa de uma cópia, ela retoma da foto. Um preparo de vários segundos cai, nos bons casos, para menos de um.

> [!analogia] A massa congelada
>
> Fazer pizza do zero leva duas horas: sovar, descansar, abrir. O pizzaiolo prepara a massa **de véspera** e congela vinte iguais. Na hora do pedido, tira uma do freezer e põe no forno. Ele só não pode congelar a **senha do cliente** junto: as vinte sairiam com o número 47.

```animacao
massa-congelada-aws
```

## O que muda na linha do tempo

**Sem SnapStart, a cada cópia nova**

```fluxo
Baixar o código | sempre
Ligar a linguagem | sempre
Rodar o preparo | bibliotecas, configuração, conexões
Handler | o cliente esperou tudo isso
```

**Com SnapStart**

```fluxo
Ao publicar | os três primeiros passos, uma vez, e a foto
Na cópia nova | retomar a foto
Gancho de volta | o seu código conserta o que envelheceu
Handler | o cliente esperou só a retomada
```

## Ligar

A foto é de uma **versão publicada**. O rascunho, `$LATEST`, não tem foto:

```py funcao.py
import json

TABELA = {bairro: 4 + n * 1.5 for n, bairro in enumerate(["Centro", "Vila", "Serra"])}

def handler(evento, contexto):
    return {"frete": TABELA[evento["bairro"]]}
```

```bash ligar.sh
F=quitanda-frete
aws lambda update-function-configuration --function-name $F \
  --snap-start ApplyOn=PublishedVersions >/dev/null
aws lambda wait function-updated-v2 --function-name $F

V=$(aws lambda publish-version --function-name $F --query Version --output text)
aws lambda wait published-version-active --function-name $F --qualifier $V
aws lambda get-function-configuration --function-name $F --qualifier $V \
  --query '{versao:Version,foto:SnapStart.OptimizationStatus,estado:State}'
```

```json saída
{
    "versao": "1",
    "foto": "On",
    "estado": "Active"
}
```

`On` quer dizer que a foto existe. A saída é de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), que só **registra** a opção: ele não fotografa nada, e por isso não há medida de ganho aqui. Na AWS, publicar com SnapStart demora mais, e a versão fica em `Pending` até a foto ficar pronta.

Chame sempre pela versão ou por um [alias](/conceitos/versoes-aliases-e-publicacao-gradual-na-lambda). Quem chama o nome puro cai no rascunho e não ganha nada.

## Cuidado 1: o que era único deixa de ser

Copiar um processo pronto é o que o SnapStart faz, em escala. Este programa imita isso no Linux: prepara, e então **se divide em três cópias**.

```py copias.py
import os, uuid

ID_DO_PREPARO = uuid.uuid4().hex[:8]          # sai na foto

def handler():
    id_do_pedido = uuid.uuid4().hex[:8]       # nasce a cada chamada
    print(f"preparo {ID_DO_PREPARO}   pedido {id_do_pedido}", flush=True)

for _ in range(3):
    if os.fork() == 0:                        # cada filho nasce da mesma memória
        handler()
        os._exit(0)
    os.wait()
```

```text Três cópias da mesma memória
preparo d9148946   pedido 7c65e900
preparo d9148946   pedido 3e369f73
preparo d9148946   pedido 7c4b38fd
```

O número do preparo é o **mesmo** nas três. Se ele fosse o nome do arquivo que cada cópia grava, uma apagaria o trabalho da outra. Identificador, semente de sorteio e segredo temporário nascem **dentro** do handler.

## Cuidado 2: conexão fotografada é conexão morta

Uma conexão aberta no preparo aponta para alguém que já desligou. Os clientes da AWS se refazem sozinhos. Banco e cache, não. Há dois ganchos para isso:

```py com_ganchos.py
from snapshot_restore_py import register_before_snapshot, register_after_restore
import banco                                     # o módulo que guarda a conexão

@register_before_snapshot
def antes_da_foto():
    banco.fechar()                               # não fotografe uma ligação aberta

@register_after_restore
def depois_da_foto():
    banco.abrir()                                # nova, em cada cópia
```

A biblioteca `snapshot_restore_py` já vem no ambiente Python da Lambda. O gancho de volta tem **10 segundos** para terminar; passou disso, a chamada falha com `SnapStartTimeoutException`. Este trecho é da documentação e não foi executado aqui.

## Cuidado 3: o que envelhece

Uma foto pode ter dias. Senha lida do cofre no preparo, tabela de preços, "a data de hoje": tudo sai com a cara do dia da publicação. Busque no gancho de volta, ou no handler com um prazo de validade.

## O que ele aceita

| | Situação |
| --- | --- |
| Linguagens | Java 11 ou mais novo, Python 3.12 ou mais novo, .NET 8 ou mais novo |
| Node.js, Ruby e `provided` | não |
| Concorrência provisionada | não combina: escolha um dos dois |
| EFS e S3 Files montados | não |
| `/tmp` acima de 512 MB | não |
| São Paulo | sim |

## Quanto custa

Em **Java**, nada além da execução normal. Em **Python e .NET**, há dois itens a mais, os dois proporcionais à memória da função:

1. **Guardar a foto**, por hora, com mínimo de 3 horas, para **cada versão publicada** que continuar ativa.
2. **Retomar**, a cada cópia nova.

Os valores estão na página de preços da Lambda, na aba da sua região. O primeiro item é o que surpreende: um time que publica dez vezes por dia e nunca apaga versões antigas paga por centenas de fotos. Apague com `delete-function --qualifier`.

## Vale a pena?

```ramos
Quanto dura o Init Duration nos seus registros?
Menos de 300 ms -> Não. Um pacote menor resolve
De 1 a 10 segundos, com gente esperando -> Sim, é o caso dele
Alguns segundos, mas quem chama é uma fila -> Não. Ninguém está esperando
Precisa responder sempre em poucos milésimos -> Concorrência provisionada
Poucas chamadas por dia -> Provavelmente não: a foto também demora a voltar quando é pouco usada
```

> [!atencao] Meça do lado de fora
>
> Nos registros, a partida com foto aparece como `Restore Duration`, e não como `Init Duration`. Quem tinha um alarme no nome antigo acha que a partida a frio sumiu. Compare o tempo que o **cliente** sente, antes e depois.
