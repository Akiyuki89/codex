> [!definicao]
>
> Sem versionamento, gravar por cima e apagar são definitivos no S3. Com o **versionamento** ligado no bucket, cada gravação vira uma **versão** com identidade própria. Apagar apenas acrescenta uma marca que esconde o objeto, e o conteúdo continua lá.

> [!analogia] O bloco com papel-carbono
>
> A Jandira anota os pedidos em um bloco de duas vias. Errou, risca e escreve outro: a **segunda via do antigo** continua no bloco. Arrancou a folha de cima? A de baixo ficou. Só some de verdade quando alguém pega o **bloco** e joga no lixo. E bloco cheio ocupa gaveta: de tempos em tempos, os velhos precisam ir embora.

```animacao
papel-carbono-aws
```

## Ligar

```bash
aws s3api put-bucket-versioning --bucket quitanda-arquivos \
  --versioning-configuration Status=Enabled
```

Na primeira vez em um bucket, a AWS recomenda esperar **15 minutos** antes de gravar. Depois de ligado, não se desliga mais: só se **suspende**. As versões que existem ficam, e as novas gravações param de ser guardadas.

## O acidente

```bash acidente.sh
echo "banana 5,90" > precos.csv
aws s3 cp precos.csv s3://quitanda-arquivos/ --quiet

echo "" > precos.csv                                  # alguém salvou o arquivo vazio
aws s3 cp precos.csv s3://quitanda-arquivos/ --quiet

aws s3 rm s3://quitanda-arquivos/precos.csv           # e outro alguém apagou
aws s3 ls s3://quitanda-arquivos/
echo "na listagem comum: $(aws s3 ls s3://quitanda-arquivos/ | wc -l) arquivos"
```

```text saída
delete: s3://quitanda-arquivos/precos.csv
na listagem comum: 0 arquivos
```

Parece perdido. Olhe com outro comando:

```bash
aws s3api list-object-versions --bucket quitanda-arquivos --prefix precos.csv \
  --query '{versoes: Versions[].{tamanho:Size,atual:IsLatest},
            marcas: DeleteMarkers[].{atual:IsLatest}}'
```

```json saída
{
    "versoes": [
        {
            "tamanho": 1,
            "atual": false
        },
        {
            "tamanho": 12,
            "atual": false
        }
    ],
    "marcas": [
        {
            "atual": true
        }
    ]
}
```

Está tudo ali: 12 bytes da versão boa, 1 byte da vazia, e a marca por cima. (Respostas de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

## Desfazer

**Desfazer a exclusão** é apagar a marca, pela identidade dela:

```bash desfaz.sh
MARCA=$(aws s3api list-object-versions --bucket quitanda-arquivos --prefix precos.csv \
  --query 'DeleteMarkers[?IsLatest].VersionId' --output text)
aws s3api delete-object --bucket quitanda-arquivos --key precos.csv \
  --version-id "$MARCA" > /dev/null
```

**Voltar à versão boa** é copiá-la por cima. Ela vira a mais nova, e nada do histórico se perde:

```bash volta.sh
BOA=$(aws s3api list-object-versions --bucket quitanda-arquivos --prefix precos.csv \
  --query 'Versions[?Size==`12`].VersionId' --output text)
aws s3api copy-object --bucket quitanda-arquivos --key precos.csv \
  --copy-source "quitanda-arquivos/precos.csv?versionId=$BOA" --query CopyObjectResult.ETag
aws s3 cp s3://quitanda-arquivos/precos.csv -
```

```text saída
"\"c20e5d09761a172356cc019f898e9c6c\""
banana 5,90
```

No console é mais curto: ligue **Mostrar versões**, marque o *Delete marker* e apague-o.

## Quanto custa

Cada versão ocupa espaço inteiro: o S3 não guarda só a diferença. Uma planilha de 20 MB salva 50 vezes por dia:

```text Um mês de versões que ninguém limpa
S3 Standard, guardar  30 GB  US$      1,22
------------------------------------------
Total do mês                 US$      1,22
```

Uma planilha sozinha não assusta. Em um bucket de 1 TB cujos arquivos são regravados toda semana, são mais **quatro** TB por mês, acumulando. Por isso, versionamento anda sempre com uma regra de [ciclo de vida](/conceitos/classes-de-armazenamento-e-ciclo-de-vida-no-s3):

```json limpeza.json
{
  "Rules": [
    {
      "ID": "versoes-antigas",
      "Status": "Enabled",
      "Filter": {},
      "NoncurrentVersionExpiration": { "NoncurrentDays": 30, "NewerNoncurrentVersions": 3 },
      "Expiration": { "ExpiredObjectDeleteMarker": true }
    }
  ]
}
```

Lê-se assim: apague versões substituídas há mais de 30 dias, **mas** conserve sempre as 3 mais recentes. E remova marcas que não escondem mais nada.

```bash
aws s3api put-bucket-lifecycle-configuration --bucket quitanda-arquivos \
  --lifecycle-configuration file://limpeza.json
```

## Quem ainda pode destruir

Apagar a marca, ou uma versão, usa outra permissão: `s3:DeleteObjectVersion`. É ela que separa o acidente do desastre.

| Permissão | O que consegue |
| --- | --- |
| `s3:DeleteObject` | pôr a marca: dá para desfazer |
| `s3:DeleteObjectVersion` | apagar de vez uma versão |
| `s3:PutLifecycleConfiguration` | mandar o S3 apagar tudo por ele |
| `s3:PutBucketVersioning` | suspender a proteção |

O aplicativo precisa da primeira, no máximo. As outras três ficam com quem administra. Uma política do bucket que **nega** as três a todos, menos a um papel, resolve: veja em [políticas de bucket](/conceitos/politicas-de-bucket-e-bloqueio-de-acesso-publico-no-s3).

## MFA Delete

É uma trava a mais: para apagar uma versão ou mudar o versionamento, o pedido leva também o código do aparelho de MFA. Ela tem condições estranhas. Só a **conta raiz** liga, só pela linha de comando, e não combina com regras de ciclo de vida. Por isso, hoje o caminho mais comum é o [Object Lock](/conceitos/object-lock-arquivos-que-ninguem-apaga-no-s3), que não depende de uma pessoa com o celular na mão.

```ramos
Contra o que você quer se proteger?
Erro de gente ou de programa -> Versionamento, com limpeza em 30 dias
Alguém com senha roubada -> Object Lock, e cópia em outra conta
Região inteira fora do ar -> Replicação para outra região
Regra que exige guardar por anos -> Object Lock em modo de conformidade
```

> [!atencao] "Apaguei o bucket, mas ele não some"
>
> Um bucket só é apagado vazio, e **versões e marcas contam**. O `aws s3 rm --recursive` deixa o bucket com cara de vazio e cheio de versões, todas cobradas. No console, o botão **Esvaziar** apaga tudo, inclusive elas. Leia o nome do bucket duas vezes antes.
