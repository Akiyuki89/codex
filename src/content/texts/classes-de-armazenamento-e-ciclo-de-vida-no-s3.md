> [!definicao]
>
> Todo objeto do [S3](/conceitos/amazon-s3) tem uma **classe de armazenamento**, que define o preço de guardar, o preço de ler e o tempo até o primeiro byte. Uma **regra de ciclo de vida** (*lifecycle*) muda a classe conforme o arquivo envelhece, e pode apagá-lo no fim.

> [!analogia] Os enfeites de Natal
>
> Em dezembro, a caixa de enfeites fica na **sala**. Em janeiro vai para o **armário do corredor**, e em março sobe para o **sótão**. Ninguém a deixa no meio da sala em julho, e ninguém joga fora. Buscar no sótão pede escada e paciência, e tudo bem: é uma vez por ano.

```animacao
enfeites-de-natal-aws
```

## As classes

| Classe | Nome na API | Primeiro byte | Mínimo cobrado | Para quê |
| --- | --- | --- | --- | --- |
| Standard | `STANDARD` | milésimos | nenhum | uso diário |
| Intelligent-Tiering | `INTELLIGENT_TIERING` | milésimos | nenhum | uso que ninguém prevê |
| Standard-IA | `STANDARD_IA` | milésimos | 30 dias | uma vez por mês, ou menos |
| One Zone-IA | `ONEZONE_IA` | milésimos | 30 dias | dá para refazer |
| Glacier Instant Retrieval | `GLACIER_IR` | milésimos | 90 dias | uma vez por trimestre |
| Glacier Flexible Retrieval | `GLACIER` | minutos a 12 horas | 90 dias | uma ou duas vezes por ano |
| Glacier Deep Archive | `DEEP_ARCHIVE` | até 12 ou 48 horas | 180 dias | guardar por lei |

Todas guardam em pelo menos três zonas, menos a One Zone. Existe ainda a [Express One Zone](/conceitos/s3-express-one-zone), que vai no sentido contrário: mais cara e mais rápida.

Três cobranças que não aparecem na tabela:

- **Ler** das classes frias custa por GB, além do pedido.
- **Mover** de classe custa por objeto.
- **Apagar cedo** cobra os dias que faltavam para o mínimo.

Os valores de cada uma estão na página de preços do S3. Veja sempre a linha de São Paulo.

## A regra

As notas fiscais da quitanda: consultadas no primeiro mês, raramente no primeiro ano, e guardadas por cinco anos por obrigação.

```json regras.json
{
  "Rules": [
    {
      "ID": "notas-envelhecem",
      "Status": "Enabled",
      "Filter": { "Prefix": "notas/" },
      "Transitions": [
        { "Days": 30,  "StorageClass": "GLACIER_IR" },
        { "Days": 365, "StorageClass": "DEEP_ARCHIVE" }
      ],
      "Expiration": { "Days": 1826 }
    },
    {
      "ID": "limpeza-de-envios-pela-metade",
      "Status": "Enabled",
      "Filter": {},
      "AbortIncompleteMultipartUpload": { "DaysAfterInitiation": 7 }
    }
  ]
}
```

```bash
aws s3api put-bucket-lifecycle-configuration --bucket quitanda-arquivos \
  --lifecycle-configuration file://regras.json

aws s3api get-bucket-lifecycle-configuration --bucket quitanda-arquivos \
  --query 'Rules[].[ID,Status]' --output text
```

```text saída
notas-envelhecem	Enabled
limpeza-de-envios-pela-metade	Enabled
```

(Resposta de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).) A segunda regra serve para **todo** bucket: apaga pedaços de [envios que não terminaram](/conceitos/upload-em-partes-no-s3), cobrados e invisíveis na listagem comum.

O comando **troca a configuração inteira**. Para acrescentar uma regra, mande as antigas junto.

Como cada nota vai viver:

**Uma nota de 2 de janeiro de 2027**

```fluxo
Dia 0 | STANDARD: o cliente pede segunda via
Dia 30 | GLACIER_IR: guardar custa menos, e ainda abre na hora
Dia 365 | DEEP_ARCHIVE: só com pedido, e horas de espera
Dia 1826 | apagada
```

O caminho só **desce**. Nenhuma regra traz de volta para o Standard: para isso, copia-se o objeto. E o movimento não é pontual. A regra é avaliada uma vez por dia, e mover milhões de objetos leva mais.

## Buscar no sótão

Um objeto em `GLACIER` ou `DEEP_ARCHIVE` aparece na lista, mas não abre:

```bash
aws s3api get-object --bucket quitanda-arquivos --key notas/2025/881.xml nota.xml
```

```text saída

aws: [ERROR]: An error occurred (InvalidObjectState) when calling the GetObject operation: The operation is not valid for the object's storage class

Additional error details:
StorageClass: DEEP_ARCHIVE
```

Primeiro se pede uma cópia temporária:

```bash
aws s3api restore-object --bucket quitanda-arquivos --key notas/2025/881.xml \
  --restore-request '{"Days": 3, "GlacierJobParameters": {"Tier": "Standard"}}'
```

| Pressa | `GLACIER` | `DEEP_ARCHIVE` |
| --- | --- | --- |
| `Expedited` | 1 a 5 minutos | não há |
| `Standard` | 3 a 5 horas | até 12 horas |
| `Bulk` | 5 a 12 horas, sem custo por GB | até 48 horas |

Acompanhe com `head-object`: o campo `Restore` passa de `ongoing-request="true"` para `"false"`, com a data em que a cópia some. Ou receba um [evento](/conceitos/replicacao-e-eventos-do-s3) quando ficar pronta.

## Arquivo pequeno engana

Standard-IA, One Zone-IA e Glacier Instant cobram cada objeto como se tivesse ao menos **128 KB**. As duas classes de arquivo profundo somam 40 KB de controle a cada um. Com miniaturas de 20 KB:

```py pequenos.py
objetos, real = 1_000_000, 20                # um milhão de miniaturas de 20 KB
gb = lambda kb: f"{objetos * kb / 1_000_000:,.0f} GB".replace(",", ".")
print("Standard cobra       ", gb(real))
print("Standard-IA cobra    ", gb(max(real, 128)))
print("Deep Archive cobra   ", gb(real + 40))
```

O resultado:

```text saída
Standard cobra        20 GB
Standard-IA cobra     128 GB
Deep Archive cobra    60 GB
```

O Standard-IA tem preço menor por GB e cobra por **seis vezes mais GB**. Por isso, as regras novas já **não movem** objetos com menos de 128 KB, a não ser que você peça com um filtro de tamanho. Junte arquivinhos antigos em um `.zip` ou `.tar` por mês antes de arquivar.

## Intelligent-Tiering

Aqui o S3 observa **cada objeto** e o muda de faixa sozinho: 30 dias sem acesso, faixa mais barata; 90 dias, mais barata ainda. Alguém leu, ele volta. Não há cobrança por leitura nem mínimo de dias. Há uma pequena taxa mensal por objeto vigiado, e os menores que 128 KB não são vigiados nem movidos.

```ramos
Qual classe?
Lido toda semana -> Standard
Não sei, ou varia de objeto para objeto -> Intelligent-Tiering
Sei que esfria depois de um prazo certo -> Regra de ciclo de vida
Guardo por lei, e espero um dia se precisar -> Deep Archive
São milhões de arquivos minúsculos -> Standard, ou junte antes
```

Para usar já no envio: `aws s3 cp relatorio.pdf s3://… --storage-class INTELLIGENT_TIERING`.

## Antes de ligar

O [Storage Lens](/conceitos/inventario-storage-lens-e-operacoes-em-lote-no-s3) mostra quanto há em cada classe. Comece a regra por um prefixo de teste e faça a conta do primeiro mês: mover **dez milhões** de objetos de uma vez cobra dez milhões de transições, antes da primeira economia.

Num bucket com [versões](/conceitos/versionamento-e-protecao-contra-exclusao-no-s3), a regra acima só cuida da versão atual. As antigas pedem `NoncurrentVersionTransitions` e `NoncurrentVersionExpiration`.

> [!atencao] O backup que demora meio dia
>
> Guardar a única cópia de segurança no Deep Archive é barato até o dia do desastre. Aí são 12 horas **antes** de começar a restaurar. Pergunte primeiro em quanto tempo você precisa voltar, e deixe o backup mais recente em uma classe que abre na hora.
