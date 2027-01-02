> [!definicao]
>
> O **AWS End User Messaging** é o serviço da AWS que fala com o telefone das pessoas: SMS, voz, push e WhatsApp. A parte de SMS se chamava Pinpoint SMS, e nos comandos o nome antigo ficou: `pinpoint-sms-voice-v2`. O Pinpoint, de campanhas, foi encerrado em 30 de outubro de 2026.

> [!analogia] O telegrama cobrado por folha
>
> No tempo do **telegrama**, a Jandira pagava por folha. A máquina do correio só tinha as **letras comuns**. Se o recado trazia uma letra rara, era preciso trocar para a **folha de letras especiais**, onde cabia menos da metade. O mesmo recado virava duas folhas, e duas cobranças.

```animacao
telegrama-por-folha-aws
```

## Três portas para o mesmo telefone

- **Notify**: a AWS cuida do número e do texto pronto. Serve para **código de verificação**, e começa em minutos.
- **SMS com número próprio**: o texto é seu. Leva de dias a semanas até o número sair.
- **SNS**: o comando antigo `sns publish --phone-number`. Ainda funciona para um aviso avulso.

```ramos
O que você quer mandar?
Só o código de login -> Notify
Aviso do pedido, com o seu texto -> número próprio
Propaganda -> pense em e-mail ou WhatsApp antes; o SMS custa mais e cansa rápido
```

## No Brasil

A tabela oficial de países diz, para o Brasil:

- **Número curto** (*short code*, de poucos dígitos): **sim**.
- **Número comum** (*long code*): **não**.
- **Nome no lugar do número** (*Sender ID*): **não**.
- **Receber resposta**: sim.

O número curto passa por aprovação e tem custo mensal. Para quem só precisa de código de login, o Notify pula tudo isso: o Brasil está na lista básica.

## O tamanho e o acento

Um SMS carrega **140 bytes**. Com a tabela de letras da telefonia, dá **160** caracteres. Qualquer letra fora dela muda a mensagem **inteira** para outra escrita, e sobram **70**. Passou disso, quebra em pedaços menores ainda, e cada pedaço é cobrado:

```py pedacos.py
TABELA = set("@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !\"#¤%&'()*+,-./0123456789:;<=>?"
             "¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑܧ¿abcdefghijklmnopqrstuvwxyzäöñüà")
DOBRADAS = set("^{}\\[~]|€")

def pedacos(texto):
    fora = sorted(set(texto) - TABELA - DOBRADAS)
    if fora:
        tamanho = len(texto.encode("utf-16-be")) // 2
        um, varios = 70, 67
    else:
        tamanho = sum(2 if c in DOBRADAS else 1 for c in texto)
        um, varios = 160, 153
    total = 1 if tamanho <= um else -(-tamanho // varios)
    return tamanho, total, "".join(fora)

com = ("Quitanda da Jandira: seu pedido 1042 saiu para entrega e chega até as 11h. "
       "Não precisa de troco, o pagamento já está certo.")
sem = com.replace("Não precisa de", "Dispensa").replace("já está", "foi").replace("até as", "antes das")
for texto in (com, sem):
    tamanho, total, fora = pedacos(texto)
    print(f"{tamanho} letras, {total} pedaço(s), fora da tabela: {fora or 'nenhuma'}")
```

O resultado:

```text saída
123 letras, 2 pedaço(s), fora da tabela: áã
116 letras, 1 pedaço(s), fora da tabela: nenhuma
```

Repare: o `é` **está** na tabela. Já `á`, `ã`, `õ`, `ê`, `í`, `ó`, `ú` e o `ç` minúsculo **não estão**. Não escreva errado para economizar. Troque a palavra, como no exemplo, ou aceite o segundo pedaço sabendo o preço dele.

## O aviso avulso, pelo SNS

```bash sms.sh
aws sns publish --phone-number +5511999990000 \
  --message "Quitanda da Jandira: seu pedido 1042 saiu para entrega."
```

```text saída
{
    "MessageId": "650da132-c158-4439-9ccb-ed6667b15692"
}
```

Foi um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack): nenhum telefone tocou. O número vai sempre no formato internacional, com `+55`, DDD e sem espaço.

## O código de login, pelo Notify

Dois comandos preparam, e um envia. O emulador não tem esta parte, então o que segue é o da documentação, sem execução:

```bash
aws pinpoint-sms-voice-v2 create-notify-configuration \
  --display-name "Quitanda da Jandira" --use-case CODE_VERIFICATION \
  --enabled-channels SMS --enabled-countries BR

aws pinpoint-sms-voice-v2 describe-notify-templates \
  --filters '[{"Name":"channels","Values":["SMS"]},{"Name":"tier-access","Values":["BASIC"]}]'
```

O segundo lista os textos prontos, com o idioma e os países de cada um. Você escolhe, e não edita.

No programa, a chamada leva o modelo e o código. Para conferir os nomes dos campos sem conta, usamos o *Stubber*, um dublê que vem na biblioteca da AWS: ele valida o pedido e devolve uma resposta que **nós** escrevemos.

```py codigo.py
import hashlib, hmac, secrets
import boto3
from botocore.stub import Stubber

sms = boto3.client("pinpoint-sms-voice-v2")

def mandar_codigo(telefone, config, modelo):
    codigo = f"{secrets.randbelow(1_000_000):06d}"
    r = sms.send_notify_text_message(
        NotifyConfigurationId=config, TemplateId=modelo,
        DestinationPhoneNumber=telefone, TemplateVariables={"code": codigo},
        TimeToLive=300)
    return codigo, r["MessageId"]

def confere(digitado, guardado, segredo):
    conta = hmac.new(segredo, digitado.encode(), hashlib.sha256).digest()
    return hmac.compare_digest(conta, guardado)

with Stubber(sms) as duble:
    duble.add_response("send_notify_text_message", {"MessageId": "ensaio-1"})
    codigo, _ = mandar_codigo("+5511999990000", "nc-exemplo", "modelo-exemplo")
segredo = secrets.token_bytes(32)
guardado = hmac.new(segredo, codigo.encode(), hashlib.sha256).digest()
errado = f"{(int(codigo) + 1) % 1_000_000:06d}"
print("tamanho do código:", len(codigo))
print("certo:", confere(codigo, guardado, segredo), "| errado:", confere(errado, guardado, segredo))
```

O resultado:

```text saída
tamanho do código: 6
certo: True | errado: False
```

Guarde só a conta do código, nunca ele puro. Dê **cinco minutos** de validade, **cinco tentativas** e uso único.

## O golpe que gera a fatura

Um robô preenche o seu formulário de "receber código" milhares de vezes, com números de uma operadora que divide o lucro com ele. Chama-se *SMS pumping*. Você paga cada envio. Proteja-se em camadas:

- **Limite** por telefone, por conta e por IP. Um código a cada minuto, cinco por dia.
- **Países**: só os que você atende. O *protect configuration* bloqueia o resto.
- **Um teste humano** antes do envio, como o [WAF](/conceitos/aws-waf) oferece.
- **Limite de gasto** baixo na conta, com alerta.
- **Resultado**: avise o serviço, com `put-message-feedback`, quando o código foi usado. Muito envio e pouco uso é sinal de robô.

No Notify, o filtro contra essa fraude vem ligado e não desliga.

## Antes de produção

A conta nasce em um **sandbox**: só envia para até **10 números** confirmados e com gasto baixo. A saída é um pedido ao suporte, por região.

O preço depende do país e da operadora, e muda. Consulte a página de preços do AWS End User Messaging e multiplique pelos **pedaços**, não pelas mensagens.

> [!nao] SMS não é o cofre
>
> Quem convence a operadora a passar o seu número para outro chip recebe os seus códigos. Para banco e painel de administração, prefira aplicativo autenticador ou passkey. O SMS serve como segundo fator de quem não teria nenhum.

> [!atencao] Aceito não é entregue
>
> O `MessageId` diz que a AWS recebeu o pedido. Telefone desligado, número errado e bloqueio da operadora só aparecem nos **eventos de entrega**, que você precisa ligar em um *configuration set*. Sem isso, "o cliente não recebeu" vira adivinhação.
