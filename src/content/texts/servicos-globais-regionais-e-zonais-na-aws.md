> [!definicao]
>
> Todo recurso da AWS mora em um de três tamanhos de lugar: **uma zona**, **uma região** ou **o mundo**. Saber qual é responde duas perguntas: onde ele aparece e o que o derruba.

> [!analogia] A tomada, a rua e a cidade
>
> Uma **lâmpada** apaga se a tomada dela falhar. A **iluminação da rua** tem vários postes: queima um, a rua continua clara. Já o **nome da rua** vale na cidade inteira, não depende de poste nenhum, e fica escrito em um cartório.

```animacao
tomada-rua-e-cidade-aws
```

## Quem é quem

| Escopo | Serviços | Se uma zona cair |
|---|---|---|
| **Zonal** | EC2, EBS, sub-rede, RDS de uma zona, NAT Gateway comum | cai junto |
| **Regional** | S3, DynamoDB, SQS, SNS, Lambda, EFS, ALB, VPC | continua |
| **Global** | IAM, Route 53, CloudFront, Organizations, WAF da borda | continua |

## Três que confundem

**O S3.** O nome do bucket é único no mundo, e a lista do console mostra buckets de todas as regiões. Parece global. Mas cada bucket tem uma região, e os arquivos não saem dela.

**A VPC e a sub-rede.** A [rede](/conceitos/o-que-e-uma-vpc) ocupa a região inteira; cada sub-rede fica em **uma** zona. Por isso três zonas exigem três sub-redes.

**O NAT Gateway.** O modelo comum mora em uma zona. Se as máquinas das três saem para a internet por ele, a zona dele derruba a saída de todas. Há também o **NAT regional**, que se espalha sozinho.

Um bucket conta onde mora:

```bash
aws s3api get-bucket-location --bucket quitanda-notas --query LocationConstraint --output text
```

```text saída
sa-east-1
```

## Global tem um endereço

O IAM responde em todas as regiões, mas a **administração** dele (criar, mudar) acontece na Virgínia. O mesmo vale para CloudFront e Route 53. Em uma queda da Virgínia, quem já tem papel continua entrando; quem precisa **criar** um papel novo pode ter de esperar.

Daí vem uma regra de quem projeta para desastre: o plano de emergência **não pode depender de criar nada**. Ele só usa o que já existe. O nome disso é [estabilidade estática](/conceitos/estabilidade-estatica-na-aws), e a diferença entre usar e administrar está em [plano de controle e plano de dados](/conceitos/plano-de-controle-e-plano-de-dados-na-aws).

## Perguntar antes de desenhar

Para cada caixa do seu desenho, escreva **Z**, **R** ou **G** ao lado. Todo Z precisa de um irmão em outra zona, ou de uma frase explicando por que pode cair. Esse exercício de dez minutos acha a maior parte dos pontos frágeis.

> [!atencao] "É regional, então não cai"
>
> Regional aguenta perder **uma zona**. Se o serviço tiver um defeito na região inteira, ele cai, com as três zonas de pé. Aconteceu com o [S3 em 2017](/conceitos/a-queda-do-s3-em-2017) e com o [Kinesis em 2020](/conceitos/a-queda-do-kinesis-em-2020).
