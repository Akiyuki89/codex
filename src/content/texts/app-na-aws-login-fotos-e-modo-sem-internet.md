> [!definicao]
>
> O modo **sem internet** tem três perguntas difíceis. A mudança chegou ou a resposta se perdeu? Alguém mexeu no mesmo item enquanto isso? O que mudou desde a última vez que olhei? Este artigo responde às três com código.

> [!analogia] O diário da obra em duas vias
>
> Cada anotação do mestre de obras tem um **número**. Ele manda ao escritório as folhas novas. Se o malote se perde na volta, manda de novo, e o escritório reconhece o número repetido. Se o engenheiro já mudou aquela parede, o escritório devolve a folha com um bilhete: "isso mudou, veja antes".

```animacao
diario-em-duas-vias-aws
```

## O login

O Cognito oferece uma **tela pronta**, aberta no navegador do sistema, e não dentro do aplicativo. A senha nunca passa pelo seu código:

```hcl main.tf
resource "aws_cognito_user_pool_client" "celular" {
  user_pool_id                         = aws_cognito_user_pool.entregadores.id
  name                                 = "celular"
  generate_secret                      = false # um segredo dentro do aplicativo não é segredo
  allowed_oauth_flows_user_pool_client = true
  allowed_oauth_flows                  = ["code"]
  allowed_oauth_scopes                 = ["openid", "email"]
  supported_identity_providers         = ["COGNITO"]
  callback_urls                        = ["https://entregas.quitanda.example/entrou"]
  access_token_validity                = 1
  refresh_token_validity               = 30
  token_validity_units {
    access_token  = "hours"
    refresh_token = "days"
  }
  refresh_token_rotation {
    feature                    = "ENABLED"
    retry_grace_period_seconds = 30
  }
}
```

- `generate_secret = false`: um segredo dentro do aplicativo pode ser extraído por qualquer pessoa. No lugar dele, o aplicativo usa **PKCE**, uma senha descartável criada a cada login;
- o token de acesso dura uma hora; o de renovação, 30 dias, e **troca** a cada uso. Um token roubado e já usado deixa de valer;
- guarde os tokens no cofre do sistema (Keychain no iPhone, Keystore no Android), e nunca em um arquivo comum.

Sem internet, o token pode vencer, e tudo bem: a fila continua aceitando anotações. A renovação acontece antes do próximo envio.

## A fila no aparelho

```js fila.js, o toque no botão
  async marcar(entrega, campos) {
    const e = await this.estado();
    const atual = e.itens[entrega];
    e.fila.push({ id: crypto.randomUUID(), entrega, campos });
    e.itens[entrega] = { ...atual, ...campos, esperando: true };
    await this.guardar(e);
    this.sincronizar().catch(() => {}); // sem rede, tudo bem: fica na fila
  }
```

A ordem importa: **primeiro** grava no aparelho, **depois** tenta a rede. Se o aplicativo morrer no meio, a anotação está salva. O número é sorteado aqui, e acompanha a mudança em todas as tentativas.

## Aplicar no servidor

```py sincronizar.py
def aplicar(pessoa, m):
    """Uma mudança: número próprio, entrega, versão que o celular tinha visto e os campos novos."""
    pk = f"P#{pessoa}"
    for tentativa in range(8):
        conta = tabela.get_item(Key={"pk": pk, "sk": "CONTADOR"}, ConsistentRead=True).get("Item", {"n": 0})
        atual = tabela.get_item(Key={"pk": pk, "sk": f"E#{m['entrega']}"}, ConsistentRead=True).get("Item")
        if not atual:
            return {"id": m["id"], "situacao": "nao_existe"}
        if m["id"] in atual.get("feitas", []):
            return {"id": m["id"], "situacao": "ja_estava"}
        if atual["versao"] != m["versao"]:
            return {"id": m["id"], "situacao": "conflito", "atual": atual}
        n = conta["n"] + 1
        novo = {**atual, **{c: m["campos"][c] for c in ("status", "foto", "recado") if c in m["campos"]},
                "versao": atual["versao"] + 1, "ordem": n, "feitas": [*atual.get("feitas", []), m["id"]][-20:]}
        try:
            # o contador e a entrega mudam juntos, ou nenhum dos dois
            cliente.transact_write_items(TransactItems=[
                {"Update": {"TableName": tabela.name, "Key": {"pk": pk, "sk": "CONTADOR"}, "UpdateExpression": "SET n = :n",
                            "ConditionExpression": "attribute_not_exists(n) OR n = :antes", "ExpressionAttributeValues": {":n": n, ":antes": conta["n"]}}},
                {"Put": {"TableName": tabela.name, "Item": novo, "ConditionExpression": "versao = :v", "ExpressionAttributeValues": {":v": atual["versao"]}}},
            ])
            return {"id": m["id"], "situacao": "feita", "versao": novo["versao"]}
        except cliente.exceptions.TransactionCanceledException:
            time.sleep(random.random() * 0.05 * 2**tentativa)
    return {"id": m["id"], "situacao": "tente_de_novo"}
```

Três perguntas, na ordem:

1. **Já fiz esta?** O número está na lista das últimas vinte daquela entrega. Responde "já estava".
2. **Você viu a versão atual?** Se não, devolve o conflito, junto com o que vale agora.
3. **Ninguém passou na frente?** A gravação confere a versão e o contador outra vez, e os dois mudam **juntos**.

O `campos` só aceita três nomes. Um celular adulterado pode mandar `"valor": 0`, e isso é ignorado.

## O que mudou desde a última vez

Datas enganam: o relógio do celular atrasa. Em vez de hora, cada pessoa tem um **contador**, e toda mudança leva o número seguinte. O aparelho guarda o último que viu e pede "depois do 57":

```py sincronizar.py
def sincronizar(pessoa, mudancas, desde):
    respostas = [aplicar(pessoa, m) for m in mudancas[:100]]
    r = tabela.query(IndexName="por_ordem", KeyConditionExpression=Key("pk").eq(f"P#{pessoa}") & Key("ordem").gt(desde), Limit=200)
    itens = r["Items"]
    return {"respostas": respostas, "itens": itens, "desde": int(itens[-1]["ordem"]) if itens else desde, "tem_mais": "LastEvaluatedKey" in r}
```

O contador e o item são gravados na mesma transação. Assim, o 58 nunca aparece depois do 59, e nada é pulado.

## A prova

Uma pessoa, dois aparelhos, e a rede sendo ligada e desligada:

```text o asterisco é o que ainda não foi enviado
1. os dois abrem
  moto  : 101 na loja, 102 na loja, 103 na loja | na fila: 0
  tablet: 101 na loja, 102 na loja, 103 na loja | na fila: 0
2. a moto entra na garagem, sem rede (* = esperando)
  moto  : 101 entregue*, 102 entregue*, 103 na loja | na fila: 3
3. a rede volta, mas a resposta se perdeu
  moto  : 101 entregue*, 102 entregue*, 103 na loja | na fila: 3
4. tenta de novo: nada é feito duas vezes
  moto  : 101 entregue, 102 entregue, 103 na loja | na fila: 0
  tablet: 101 entregue, 102 entregue, 103 na loja | na fila: 0
5. os dois mexem na 103; o tablet chegou antes
  moto  : 101 entregue, 102 entregue, 103 cancelada | na fila: 0
  aviso na moto: {"entrega":"103","queria":{"status":"entregue"},"esta":"cancelada"}
```

Repare no passo 3. O servidor **fez** o trabalho, e a resposta sumiu no caminho. O aparelho não tem como saber, e manda tudo de novo. No passo 4, nada é feito em dobro.

No passo 5, a entrega 103 foi cancelada pelo tablet enquanto a moto dizia "entregue". A moto passa a mostrar "cancelada", e a pessoa recebe um aviso para decidir. Escolher por ela, em silêncio, criaria uma briga com o cliente.

## A foto

```py fotos.py
def pedir_envio(pessoa, entrega):
    """Formulário assinado: o celular manda a foto direto ao S3, com tamanho e tipo presos."""
    chave = f"entrada/{pessoa}/{entrega}/{uuid.uuid4()}.jpg"
    return s3.generate_presigned_post(
        os.environ["FOTOS"], chave,
        Fields={"Content-Type": "image/jpeg"},
        Conditions=[{"Content-Type": "image/jpeg"}, ["content-length-range", 1_000, 5_000_000]],
        ExpiresIn=900,
    )
```

```text o que o formulário permite
vai para: entrada/31/101/…
o que foi assinado:
   {"Content-Type": "image/jpeg"}
   ["content-length-range", 1000, 5000000]
```

O celular pede o formulário e manda a foto **direto ao S3**. Quem tentar mandar um vídeo de 2 GB no lugar é recusado pelo próprio S3, porque o limite está dentro da assinatura.

Depois que a foto chega, uma função:

- abre a imagem de verdade, porque o tipo declarado pode ser mentira;
- gera uma versão menor e **remove a localização** escondida no arquivo;
- move para a pasta definitiva e liga a foto à entrega.

Sem internet, a foto espera no aparelho, em uma fila **separada**. Assim, três megabytes que não sobem não seguram o "entregue", que é pequeno.

## Quando a fila não anda

| Situação | O que fazer |
|---|---|
| Uma mudança é sempre recusada | tire da fila depois do aviso, ou ela trava as outras |
| A pessoa saiu da conta com a fila cheia | avise: "há 3 entregas por enviar" |
| Meses sem abrir | se o "desde" é antigo demais, baixe tudo de novo |
| Trocou de aparelho | o que não foi enviado se perdeu; mostre o asterisco na tela |

## O que foi testado

As cinco situações rodaram em Node e Python, com o DynamoDB no emulador. O login e o envio real da foto não foram executados em um celular.

A seguir, [as notificações](/conceitos/app-na-aws-notificacoes-push).

> [!atencao] Apagar também é uma mudança
>
> Se uma entrega é removida do servidor, o "o que mudou" não tem como mostrar o que não existe mais. Marque como apagada e deixe uns meses. Um aparelho esquecido na gaveta ainda vai perguntar por ela.
