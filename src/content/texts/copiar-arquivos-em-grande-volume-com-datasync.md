> [!definicao]
>
> **AWS DataSync** copia pastas inteiras entre a sua empresa e a AWS, ou entre serviços da AWS. Ele cuida do que derruba um script caseiro: paralelismo, retomada, permissões, conferência.

> [!analogia] A transportadora com conferente
>
> Dá para levar a mudança do depósito no porta-malas, em trinta viagens. A transportadora chega com dez ajudantes e um **conferente** com prancheta na saída e outro na chegada. Caixa amassada volta e vem de novo. E quando se contrata a segunda viagem, ela não leva tudo outra vez: só o que entrou no depósito desde a primeira.

```animacao
transportadora-com-conferente-aws
```

## As peças

**Do servidor de fotos ao S3**

```fluxo
Servidor de arquivos da loja | NFS ou SMB
Agente | uma máquina virtual na rede da loja, que lê os arquivos
Internet, VPN ou Direct Connect | cifrado e comprimido
Serviço DataSync
Bucket quitanda-fotos
```

- **Local** (*location*): um endereço de origem ou de destino.
- **Tarefa**: um par de locais, mais as opções.
- **Execução**: cada vez que a tarefa roda.

Entre dois serviços da AWS não há agente. Nem para algumas origens em outras nuvens, no modo avançado.

## Dois modos

| | Básico | Avançado (*Enhanced*) |
| --- | --- | --- |
| Como trabalha | Lista tudo, depois copia, depois confere | As três coisas ao mesmo tempo |
| Quantidade | Até 50 milhões de itens por tarefa | Sem limite prático de itens |
| Conferência | Pode conferir o destino inteiro | Só o que foi copiado |
| Serve para | Todos os tipos de local | S3, e um número crescente de outros |
| Trocar depois | Não. Cria-se outra tarefa | Idem |

## Criar uma tarefa

Entre dois buckets, que não pede agente:

```bash
ORIGEM=$(aws datasync create-location-s3 --s3-bucket-arn arn:aws:s3:::quitanda-fotos-antigo \
  --s3-config BucketAccessRoleArn=$PAPEL --query LocationArn --output text)
DESTINO=$(aws datasync create-location-s3 --s3-bucket-arn arn:aws:s3:::quitanda-fotos \
  --s3-config BucketAccessRoleArn=$PAPEL --query LocationArn --output text)

TAREFA=$(aws datasync create-task --name fotos \
  --source-location-arn $ORIGEM --destination-location-arn $DESTINO \
  --options VerifyMode=ONLY_FILES_TRANSFERRED,TransferMode=CHANGED,PreserveDeletedFiles=PRESERVE \
  --query TaskArn --output text)

aws datasync describe-task --task-arn $TAREFA --query '{Nome:Name,Estado:Status,Opcoes:Options}'
```

```json
{
    "Nome": "fotos",
    "Estado": "AVAILABLE",
    "Opcoes": {
        "VerifyMode": "ONLY_FILES_TRANSFERRED",
        "PreserveDeletedFiles": "PRESERVE",
        "TransferMode": "CHANGED"
    }
}
```

O comando rodou num [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), que não copia arquivos. As opções que importam:

| Opção | Escolha segura |
| --- | --- |
| `TransferMode` | `CHANGED`: só o que mudou |
| `PreserveDeletedFiles` | `PRESERVE`: apagar na origem **não** apaga no destino |
| `VerifyMode` | Conferir ao menos o transferido |
| `BytesPerSecond` | Um limite, para a loja não ficar sem internet |

`PreserveDeletedFiles=REMOVE` com origem e destino trocados apaga tudo que você queria salvar. Crie a tarefa com `PRESERVE`, sempre, e mude só se tiver motivo.

## O que é conferir

Tamanho igual não garante conteúdo igual. A conferência compara impressões digitais:

```bash
mkdir -p origem destino
printf 'manga 4,90' > origem/a.txt; printf 'banana 3,20' > origem/b.txt
cp origem/* destino/; printf 'banana 3,90' > destino/b.txt   # mesmo tamanho, outro conteúdo

(cd origem && sha256sum *) > lista.txt
(cd destino && sha256sum -c ../lista.txt 2>/dev/null)
```

```text saída
a.txt: OK
b.txt: FAILED
```

Um `ls -l` nos dois lados mostraria os mesmos tamanhos.

## Quanto custa

A página de preços dá como exemplo, para Ohio, US$ 0,0125 por GB no básico e US$ 0,015 por GB mais US$ 0,55 por execução no avançado (janeiro de 2027). O de São Paulo sai na mesma página. Com os preços do exemplo:

```bash
python3 -c '
gb = 5000
print(f"5 TB, básico:   US$ {gb*0.0125:.2f}")
print(f"5 TB, avançado: US$ {gb*0.015+0.55:.2f}")' | tr . ,
```

```text saída
5 TB, básico:   US$ 62,50
5 TB, avançado: US$ 75,55
```

Somam-se os pedidos ao S3, um por arquivo. Com **milhões de arquivos minúsculos**, esses pedidos custam mais que a cópia. Junte-os em pacotes, se puder.

```ramos
Que ferramenta usar?
Algumas dezenas de GB, uma vez -> aws s3 sync, ou rclone
Terabytes, permissões de arquivo, repetir todo dia -> DataSync
Entre buckets, daqui para a frente -> Replicação do S3
Bilhões de objetos já no S3 -> S3 Batch Operations
Disco de servidor inteiro, com sistema -> MGN
O link levaria meses -> Data Transfer Terminal
```

> [!nao] Onde pôr o agente
>
> Perto dos **arquivos**, e não perto da AWS. O protocolo de arquivos sofre com distância. O trecho longo deve ser o do DataSync, que foi feito para ele.

> [!atencao] Arquivo aberto
>
> Um arquivo que muda durante a cópia falha na conferência e vai para o relatório. Copie primeiro com tudo no ar, repita até sobrar pouco, e faça a última passada com a escrita parada.
