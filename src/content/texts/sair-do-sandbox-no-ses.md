> [!definicao]
>
> O **sandbox** (caixa de areia) é o modo de ensaio do SES. Toda conta começa nele, em cada região. Você usa tudo, mas só envia para quem confirmou antes. Existe para que um golpista não abra uma conta e dispare um milhão de e-mails na mesma tarde.

> [!analogia] O carro da autoescola
>
> No primeiro mês, a neta da Jandira dirige o **carro da autoescola**: freio do instrutor, rua combinada, velocidade baixa. O carro é de verdade. Para sair sozinha, ela mostra que sabe as regras e recebe a **carteira**. E mesmo com carteira, a estrada continua tendo limite de velocidade.

```animacao
carro-da-autoescola-aws
```

## O que muda

- **Destinatário**: no sandbox, só endereços e domínios confirmados, mais o simulador. Depois, qualquer pessoa.
- **Quantidade**: no sandbox, 200 mensagens a cada 24 horas. Depois, uma cota que cresce com o uso.
- **Velocidade**: no sandbox, uma por segundo.
- **Remetente**: precisa estar confirmado **sempre**, nos dois modos.

A sua situação está a um comando de distância:

```bash cota.sh
aws ses get-send-quota
```

```text saída
{
    "Max24HourSend": 200.0,
    "MaxSendRate": 1.0,
    "SentLast24Hours": 3.0
}
```

A resposta é de um emulador, depois de três envios, com os mesmos números do sandbox de verdade. Na AWS, `aws sesv2 get-account` diz também se a liberação saiu, no campo `ProductionAccessEnabled`.

## O erro que todo mundo encontra

No sandbox, a mensagem é a mesma do remetente não confirmado: `Email address is not verified`. Só que o endereço citado é o do **cliente**.

```ramos
De quem é o endereço citado no erro?
Do remetente -> confirme o domínio, e confira se está na região certa
Do cliente -> a conta está no sandbox; peça a liberação
```

## Antes de pedir

Uma pessoa vai avaliar o pedido. Arrume a casa primeiro:

- **Domínio confirmado com DKIM.** A AWS avisa que confirmar um domínio antes acelera a análise.
- **Site no ar**, com contato e política de privacidade.
- **Devoluções tratadas**, com destino para o aviso.
- **Saída visível**: no e-mail de propaganda, o link para não receber mais.

## O pedido

No console: **Account dashboard**, depois **View Get set up page** e **Request production access**. Pelo terminal é isto, que mostramos sem executar, porque depende de uma conta de verdade:

```bash
aws sesv2 put-account-details \
  --production-access-enabled \
  --mail-type TRANSACTIONAL \
  --website-url https://quitandadajandira.com.br \
  --additional-contact-email-addresses jandira@quitandadajandira.com.br \
  --contact-language EN
```

- **TRANSACTIONAL** é o e-mail que responde a uma ação da pessoa: pedido, senha, nota.
- **MARKETING** é o que você decidiu mandar: oferta, novidade. Se faz os dois, escolha o que é maioria.

A primeira resposta vem em até **96 horas**. Enquanto o pedido está em análise, não dá para editar. Se perguntarem mais, responda com fatos da sua loja, em inglês:

- Quem são os destinatários e **como** entraram na lista.
- Quantos e-mails por dia, e em que horário.
- O que acontece quando um endereço não existe ou alguém reclama.
- Como a pessoa pede para sair.

"Queremos enviar e-mails aos clientes" é o pedido que volta. "Enviamos um recibo por compra a quem digitou o próprio e-mail no fechamento, cerca de 300 por dia" responde tudo em uma frase.

## Depois da liberação, a cota

A cota conta **destinatários**: uma mensagem para dez pessoas gasta dez. E há o limite por segundo. Mandar mil e-mails em um laço estoura na hora, com `Maximum sending rate exceeded`. Ande no passo:

```py passo.py
import time

class Passo:
    """Deixa passar no máximo `por_segundo`, em intervalos iguais."""
    def __init__(self, por_segundo):
        self.intervalo = 1 / por_segundo
        self.proximo = time.monotonic()

    def espera(self):
        agora = time.monotonic()
        if self.proximo > agora:
            time.sleep(self.proximo - agora)
        self.proximo = max(agora, self.proximo) + self.intervalo

passo = Passo(por_segundo=14)
inicio = time.monotonic()
for cliente in range(43):
    passo.espera()
    # aqui entra o ses.send_email(...)
gasto = time.monotonic() - inicio
print(f"43 envios em {gasto:.1f} s, perto de {42 / gasto:.0f} por segundo")
```

O resultado:

```text saída
43 envios em 3.0 s, perto de 14 por segundo
```

Isso vale para **um** processo. Com várias [Lambdas](/conceitos/aws-lambda) ao mesmo tempo, cada uma teria o seu relógio, e a soma estouraria. Nesse caso, ponha os envios em uma [fila](/conceitos/consumir-fila-sqs-com-lambda) e limite quantas cópias leem dela.

Leia o valor na própria conta em vez de escrever 14 no código:

```py
cota = boto3.client("ses").get_send_quota()
passo = Passo(por_segundo=cota["MaxSendRate"] * 0.8)
```

Os 20% de folga ficam para a senha nova, que não pode esperar a propaganda terminar.

## Comece devagar

Um domínio que nunca enviou nada e solta 50 mil mensagens no primeiro dia parece golpe para os provedores. Aumente aos poucos, começando pelos clientes que compraram há menos tempo.

> [!nao] Um sandbox de propósito
>
> Com desenvolvimento e produção em contas diferentes, deixe a de desenvolvimento **no sandbox** de propósito. Um teste que pegou a lista real não consegue sair de lá.

> [!atencao] A liberação é por região
>
> Liberou em São Paulo e um colega pôs `us-east-1` na configuração? Lá a conta ainda está no sandbox, os domínios não existem e a cota é 200. O mesmo vale para a lista de bloqueados e para os modelos. Escreva a região no código e não confie no padrão da máquina.
