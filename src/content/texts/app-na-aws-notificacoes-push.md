> [!definicao]
>
> Uma **notificação push** acende a tela mesmo com o aplicativo fechado. O seu servidor não fala com o celular: ele fala com o serviço do **Google** (FCM) ou da **Apple** (APNs), e eles entregam. O Amazon SNS fica no meio e deixa você chamar os dois do mesmo jeito.

> [!analogia] O interfone do prédio
>
> O entregador não sobe até o apartamento. Ele toca no **interfone**, e o porteiro avisa: "chegou encomenda". A pessoa desce e busca. Se alguém se mudou, o porteiro diz "não mora mais aqui", e o entregador **risca o nome** da lista. Insistir todo dia só irrita o porteiro.

```animacao
interfone-do-predio-aws
```

## O caminho

**De "nova entrega" à tela**

```fluxo
Aplicativo abre | pede ao sistema uma chave, e manda ao nosso servidor
SNS | guarda a chave em um destino, um por aparelho
Chega uma entrega | o servidor publica para os destinos da pessoa
Google ou Apple | acorda o aparelho
Pessoa toca | o aplicativo abre na entrega e busca os dados
```

## Registrar o aparelho

A chave que o sistema dá ao aplicativo **muda**: depois de reinstalar, restaurar um backup ou, às vezes, sem motivo aparente. Por isso o registro roda **toda vez** que o aplicativo abre:

```py avisos.py
def registrar(pessoa, aparelho, chave, plataforma):
    """Chamada toda vez que o aplicativo abre."""
    guardado = aparelhos.get_item(Key={"pessoa": pessoa, "aparelho": aparelho}).get("Item")
    if guardado:
        try:
            sns.set_endpoint_attributes(EndpointArn=guardado["destino"], Attributes={"Token": chave, "Enabled": "true"})
            return guardado["destino"]
        except sns.exceptions.NotFoundException:
            pass
    destino = sns.create_platform_endpoint(PlatformApplicationArn=plataforma, Token=chave)["EndpointArn"]
    aparelhos.put_item(Item={"pessoa": pessoa, "aparelho": aparelho, "destino": destino})
    return destino
```

O `Enabled: "true"` parece sobra, e não é. Quando uma entrega falha, o SNS **desliga** o destino sozinho. Se a pessoa volta com uma chave nova, é preciso religar. Sem essa linha, o aviso some e ninguém entende por quê.

## Enviar, e limpar a lista

```py avisos.py
def avisar(pessoa, titulo, texto, entrega):
    enviados = 0
    for a in aparelhos.query(KeyConditionExpression="pessoa = :p", ExpressionAttributeValues={":p": pessoa})["Items"]:
        try:
            sns.publish(TargetArn=a["destino"], MessageStructure="json", Message=montar(titulo, texto, entrega))
            enviados += 1
        except sns.exceptions.EndpointDisabledException:  # desinstalou, ou trocou de aparelho
            sns.delete_endpoint(EndpointArn=a["destino"])
            aparelhos.delete_item(Key={"pessoa": pessoa, "aparelho": a["aparelho"]})
    return enviados
```

```text no emulador, com uma moto e um tablet
a chave mudou, o destino continua o mesmo: True
aparelhos avisados: 2
a moto desinstalou; avisados: 1
aparelhos que sobraram: ['tablet']
```

Na segunda chamada, a moto não existia mais. O destino foi apagado, e o tablet continuou recebendo.

## O que vai dentro

```py avisos.py
def montar(titulo, texto, entrega):
    android = {"fcmV1Message": {"message": {"notification": {"title": titulo, "body": texto}, "data": {"entrega": entrega}, "android": {"priority": "high", "ttl": "3600s"}}}}
    iphone = {"aps": {"alert": {"title": titulo, "body": texto}, "sound": "default"}, "entrega": entrega}
    return json.dumps({"default": texto, "GCM": json.dumps(android), "APNS": json.dumps(iphone)})
```

Cada sistema tem o próprio formato. Três cuidados:

- o aviso leva o **número** da entrega, e não o endereço do cliente: ele aparece na tela bloqueada, para quem estiver perto;
- o `ttl` de uma hora: avisar às 20h sobre a entrega das 9h só confunde;
- o tamanho é limitado a uns 4 KB, e por isso os dados vêm depois, pela API.

## Ele não é garantido

A entrega pode atrasar, ou nunca chegar: economia de bateria, aviso desligado, aparelho sem rede. Então:

```ramos
O que houve com o aviso?
O aviso chegou -> o aplicativo abre na tela certa
Não chegou -> ao abrir, a sincronização traz a entrega do mesmo jeito
É urgente e ninguém confirmou em 5 minutos -> tente outro canal: SMS ou ligação
```

Nunca use o aviso como a **única** forma de contar algo importante.

## Aviso para todo mundo

Para "mudou o horário de domingo", publicar em 40 destinos funciona. Em 400 mil, não: use um **tópico** do SNS, com os aparelhos inscritos, e uma publicação só.

Espalhe o envio. Se 400 mil pessoas tocam no aviso no mesmo minuto, o pico derruba a sua própria API.

## Permissão, e quando pedir

No iPhone e nos Androids recentes, a pessoa precisa **permitir** os avisos. Quem pede na primeira tela recebe "não", e não há segunda chance pelo aplicativo. Peça depois da primeira entrega aceita, explicando: "quer ser avisado quando chegar a próxima?".

## O que vigiar

| Sinal | O que costuma ser |
|---|---|
| Falhas de entrega subiram de uma vez | a credencial do Google ou o certificado da Apple venceu |
| Falhas sobem devagar | pessoas desinstalando |
| Ninguém no iPhone recebe, em teste | destino de teste (`APNS_SANDBOX`) misturado com o de produção |

Ligue o registro de entregas do SNS para uma amostra. Sem ele, o serviço diz "publicado", e você não sabe se chegou.

## E o Amazon Pinpoint?

O Pinpoint foi encerrado em outubro de 2026. Textos antigos ainda o recomendam para campanhas. Hoje, a AWS indica o AWS End User Messaging para o envio, e a parte de campanhas fica com outra ferramenta.

## O que foi testado

O registro, a troca de chave e a limpeza rodaram no emulador. Nenhum aviso chegou a um aparelho de verdade: isso exige contas no Google e na Apple.

O próximo projeto sobrevive à queda de uma região inteira: [duas regiões](/conceitos/duas-regioes-na-aws-o-caso).

> [!atencao] Um por um, e não dez
>
> Dez entregas novas em um minuto viram dez vibrações, e a pessoa desliga os avisos para sempre. Junte: espere trinta segundos e mande "10 entregas novas". O silêncio que ela escolhe depois não volta atrás.
