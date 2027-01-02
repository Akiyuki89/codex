> [!definicao]
>
> O [Amazon S3](/conceitos/amazon-s3) guarda arquivos. Você cria um **bucket** (a caixa) e põe **objetos** (os arquivos) dentro. Não há servidor para ligar nem disco para encher: cabe um arquivo ou um bilhão.

> [!analogia] O guarda-volumes da rodoviária
>
> A Jandira deixa caixas em um **guarda-volumes sem fim**. Ela diz o nome do armário e a etiqueta da caixa, e o atendente traz. Não importa em qual prateleira está. E ninguém abre a caixa dela só por passar na frente.

```animacao
guarda-volumes-aws
```

## Criar a caixa

```bash
aws s3 mb s3://quitanda-notas-2027
```

```text saída
make_bucket: quitanda-notas-2027
```

`mb` vem de *make bucket*. O nome precisa ser **único no mundo**: se outra empresa já usa `notas`, você não consegue. Comece com o nome da sua empresa. Só valem letras minúsculas, números e hífen.

## Enviar e listar

```bash enviar.sh
echo "Pedido 812: 2 kg de manga, R$ 18,00" > nota-812.txt
echo "Pedido 813: 1 cesta média, R$ 64,90" > nota-813.txt

aws s3 cp nota-812.txt s3://quitanda-notas-2027/janeiro/nota-812.txt
aws s3 cp nota-813.txt s3://quitanda-notas-2027/janeiro/nota-813.txt
aws s3 ls s3://quitanda-notas-2027/janeiro/ | awk '{print $3, "bytes", $4}'
```

```text saída
upload: ./nota-812.txt to s3://quitanda-notas-2027/janeiro/nota-812.txt
upload: ./nota-813.txt to s3://quitanda-notas-2027/janeiro/nota-813.txt
36 bytes nota-812.txt
37 bytes nota-813.txt
```

`cp` copia, como no Linux. O lado que começa com `s3://` é a nuvem.

## A pasta que não existe

Parece que criamos uma pasta `janeiro`. Não criamos. O S3 guarda um **nome comprido**, `janeiro/nota-812.txt`, e a barra é uma letra como outra qualquer. O console desenha pastas para ajudar os olhos.

```bash
aws s3api list-objects-v2 --bucket quitanda-notas-2027 --query 'Contents[].Key'
```

```json saída
[
    "janeiro/nota-812.txt",
    "janeiro/nota-813.txt"
]
```

Consequência prática: renomear uma "pasta" com 100 mil arquivos é **copiar e apagar 100 mil objetos**. Pense nos nomes antes.

## Baixar e ler

```bash
aws s3 cp s3://quitanda-notas-2027/janeiro/nota-812.txt -
```

```text saída
Pedido 812: 2 kg de manga, R$ 18,00
```

O `-` no fim manda o conteúdo para a tela em vez de um arquivo.

## Ele nasce fechado

Três proteções já vêm ligadas em todo bucket novo:

1. **Bloqueio de acesso público**: nem por engano o mundo vê os arquivos.
2. **Criptografia**: tudo é gravado cifrado, sem custo.
3. **Sem ACL**: quem manda é a [política do bucket](/conceitos/politicas-de-bucket-e-bloqueio-de-acesso-publico-no-s3), e não uma permissão por arquivo.

Para mostrar um arquivo a alguém sem abrir o bucket, use um [link temporário](/conceitos/links-temporarios-presigned-urls-no-s3).

## Quanto custa

```text 10 GB guardados, 20 mil envios e 200 mil leituras no mês
S3 Standard, guardar               10 GB  US$      0,41
S3, envios e listagens     20.000 envios  US$      0,14
S3, leituras            200.000 leituras  US$      0,11
-------------------------------------------------------
Total do mês                              US$      0,66
```

Falta um item que surpreende: **baixar pela internet** custa US$ 0,15 por GB em São Paulo depois da franquia mensal. Guardar é barato; distribuir vídeo direto do S3, não. Para isso existe o [CloudFront](/conceitos/amazon-cloudfront).

## Apagar

```bash
aws s3 rb s3://quitanda-notas-2027 --force
```

```text saída
delete: s3://quitanda-notas-2027/janeiro/nota-812.txt
delete: s3://quitanda-notas-2027/janeiro/nota-813.txt
remove_bucket: quitanda-notas-2027
```

`rb` remove o bucket, e `--force` apaga antes tudo o que há dentro. Sem ele, a AWS recusa apagar uma caixa cheia.

> [!atencao] `--force` não tem lixeira
>
> Não há "desfazer". Em um bucket que importa, ligue o [versionamento](/conceitos/versionamento-e-protecao-contra-exclusao-no-s3) antes de guardar o primeiro arquivo: aí apagar vira uma marca, e dá para voltar.
