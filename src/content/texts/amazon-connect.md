> [!definicao]
>
> O **Amazon Connect** é uma central de atendimento alugada: telefone, chat, e-mail e WhatsApp caem no mesmo lugar, com menu, filas, gravação e relatório. O atendente usa o navegador e um fone. A AWS passou a chamar este serviço de **Amazon Connect Customer**; "Amazon Connect" virou o nome da família.

> [!analogia] A recepção do hospital
>
> Na **recepção**, alguém pergunta o que você tem, acha a sua **ficha** e manda para a **sala de espera** certa. O médico chama quando desocupa, já com a ficha na mão. Se você foi mandado para a sala errada, ou conta tudo de novo a cada porta, o problema não é o médico. É a recepção.

```animacao
recepcao-do-hospital-aws
```

## As peças

- **Instância**: a sua central. É aqui que se escolhe como as pessoas entram, e essa escolha **não muda depois**.
- **Número**: o telefone que o cliente disca.
- **Fluxo**: o desenho do que acontece na ligação. É a antiga URA, o menu "disque 1".
- **Fila**: a sala de espera de cada assunto.
- **Perfil de roteamento**: quais filas cada atendente pega, e em que ordem.
- **Painel do atendente**: a tela no navegador, onde se atende e se vê o cliente.

**Uma ligação para a quitanda**

```fluxo
Cliente | disca o número
Fluxo | dá bom-dia e pergunta ao sistema quem está ligando
Lambda | acha o pedido pelo telefone
Fluxo | "seu pedido chega até as 11h; quer falar com alguém?"
Fila Entregas | espera, com o lugar na fila
Atendente | já vê o nome e o pedido na tela
```

A melhor ligação é a que acaba no quarto passo.

## A função que reconhece o cliente

O fluxo chama uma [Lambda](/conceitos/aws-lambda) e espera. A resposta são pares de nome e valor, que o fluxo usa para falar e para decidir:

```py quem_liga.py
import boto3

tabela = boto3.resource("dynamodb").Table("quitanda-pedidos")

def handler(evento, _):
    contato = evento["Details"]["ContactData"]
    telefone = contato["CustomerEndpoint"]["Address"]
    try:
        item = tabela.get_item(Key={"telefone": telefone}).get("Item")
    except Exception as erro:
        print("falhou:", type(erro).__name__, contato["ContactId"])
        return {"situacao": "erro"}
    if not item:
        return {"situacao": "desconhecido"}
    return {"situacao": "achou", "nome": item["nome"],
            "pedido": str(item["pedido"]), "previsao": item["previsao"]}
```

```py ensaio.py
import boto3
from quem_liga import handler, tabela

tabela.put_item(Item={"telefone": "+5511999990001", "nome": "Ana", "pedido": 1042, "previsao": "11h"})

def liga(numero):
    return handler({"Name": "ContactFlowEvent", "Details": {
        "ContactData": {"Channel": "VOICE", "ContactId": "ensaio",
                        "CustomerEndpoint": {"Address": numero, "Type": "TELEPHONE_NUMBER"}},
        "Parameters": {}}}, None)

print(liga("+5511999990001"))
print(liga("+5511999990009"))
```

```text saída
{'situacao': 'achou', 'nome': 'Ana', 'pedido': '1042', 'previsao': '11h'}
{'situacao': 'desconhecido'}
```

A função rodou aqui, com a tabela em um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack) e um evento copiado da documentação. O Connect em si não foi executado.

Três regras dessa conversa:

- **8 segundos** no máximo por chamada. Passou, o fluxo segue pelo ramo **Error**. Desenhe esse ramo: "não achei agora, vou chamar alguém".
- Silêncio parece ligação caída. Toque uma frase antes de consultar: "um instante, estou vendo o seu pedido".
- Com a resposta em texto puro, cada valor é uma palavra, e não uma lista. Por isso o `str(...)`.

## O telefone não prova quem é

O número que aparece pode ser falsificado. Use-o para dar **bom-dia com o nome**, e nada além. Para endereço, pagamento ou troca de dados, peça algo que só o cliente saiba ou mande um código.

## O robô antes da pessoa

O Connect tem agentes de IA, e fala com o Amazon Lex para entender frases soltas. Vale para o que se repete: horário, situação do pedido, segunda via. Três cuidados:

- Diga que é um robô.
- Aceite "quero falar com uma pessoa" na **primeira** vez.
- Passe ao atendente o resumo do que já foi dito.

## Gravar e ouvir

A gravação vai para um bucket do [S3](/conceitos/amazon-s3) seu. A análise de conversas transcreve, aponta o clima da ligação e pode **apagar dados sensíveis** do texto e do áudio. Avise que a ligação é gravada, e dê prazo para apagar.

## E no Brasil?

É aqui que o projeto costuma parar. Em janeiro de 2027:

- A central **não está em São Paulo**. Escolha Virgínia ou Oregon: são as regiões de onde se liga para números do Brasil.
- **Número brasileiro** exige CNPJ e o nome da empresa igual ao do registro. O pedido é por chamado, com contrato com a operadora local.
- A voz atravessa o continente. Teste uma ligação de verdade antes de decidir.
- Os dados ficam fora do país. Inclua isso na conversa sobre [LGPD](/conceitos/lgpd).

O chat e o WhatsApp não dependem de número de telefone fixo. Para muita loja, é por eles que vale começar.

## Os limites de saída

Uma instância nova vem com **10 ligações ao mesmo tempo**, 10 números e 100 filas. Dá para aumentar, com pedido. Peça **antes** da Black Friday: a décima primeira pessoa ouve sinal de ocupado.

## O que se paga

Não há mensalidade nem licença por atendente. Cobra-se o **minuto** de uso do serviço, mais o minuto da telefonia, mais o número por dia, e as mensagens do chat. Isso muda a conta de quem tem muita gente parada esperando. Consulte a página de preços do Amazon Connect para a sua região.

> [!nao] Comece pelo papel
>
> Antes de abrir o console, ouça vinte ligações e anote o motivo de cada uma. Em geral, três motivos somam mais da metade. Resolva esses três no fluxo e mande o resto direto para uma pessoa. Menu com nove opções só ensina o cliente a apertar qualquer uma.

> [!atencao] Fluxo publicado vale na hora
>
> Ao publicar, a próxima ligação já usa o desenho novo. Um ramo sem saída **desliga na cara** do cliente. Ligue todos os ramos de erro, teste em um número separado e guarde a versão anterior para voltar.
