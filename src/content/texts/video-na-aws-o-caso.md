> [!definicao]
>
> **Vídeo sob demanda** é gravar uma vez e deixar cada pessoa assistir quando quiser. Há três trabalhos: **receber** um arquivo enorme, **converter** em versões para cada internet e **entregar** em pedaços, só para quem pode ver.

> [!analogia] O caminhão de melancias
>
> A melancia chega inteira, pesada, do sítio. Ninguém come na porta do caminhão. Na cozinha ela vira **fatias**, em pratos de três tamanhos. O garçom leva **uma fatia por vez**: quem come devagar recebe devagar, e quem vai embora na segunda fatia não desperdiçou a melancia inteira.

```animacao
melancia-em-fatias-aws
```

## O caso

A Jandira vende um curso de conservas. São aulas de 30 minutos, gravadas no celular:

- 100 aulas novas por mês, com arquivos de 2 a 20 GB;
- 2 mil alunos, cada um com cinco horas de aula por mês;
- aluno em ônibus, com internet que some no túnel;
- só quem comprou assiste, e o endereço copiado no grupo não funciona.

## Por que não servir o arquivo direto

Um MP4 de 8 GB no S3, com um endereço para baixar, tem três problemas. O celular em 4G trava, porque o arquivo só existe em alta qualidade. Quem assiste dois minutos pode baixar muito mais que isso. E o endereço, copiado, serve para qualquer um.

A solução comum se chama **HLS**. O vídeo vira pedaços de 6 segundos, em várias qualidades, e um **índice** que diz onde cada um está. O tocador lê o índice e escolhe, **a cada pedaço**, a qualidade que a internet daquele instante aguenta.

```arvore
v/aula-7/
├── aula.m3u8 # índice geral: lista as quatro qualidades
├── aula-1080.m3u8 # índice da qualidade alta
├── aula-1080_00001.ts # 6 segundos em alta
├── aula-360.m3u8 # índice da qualidade baixa
└── aula-360_00001.ts # os mesmos 6 segundos, leves
```

## O desenho

**Da câmera ao celular do aluno**

```fluxo
Enviar | o navegador manda pedaços direto ao S3
Avisar | o S3 conta ao EventBridge que o arquivo chegou
Converter | o Step Functions pede ao MediaConvert e espera
Guardar | os pedaços prontos vão para outro bucket, fechado
Liberar | a API confere a compra e dá cookies assinados
Assistir | o CloudFront entrega só a quem tem os cookies
```

## As decisões

| Decisão | Escolha | No lugar de |
|---|---|---|
| Receber | endereço assinado, direto ao S3 | passar 20 GB pela API |
| Converter | MediaConvert, paga por minuto | FFmpeg em contêiner, mais barato e mais trabalhoso |
| Esperar a conversão | Step Functions com `.sync` | uma função perguntando a cada minuto |
| Proteger | cookies assinados do CloudFront | endereço assinado em cada pedaço |
| Original | vai para o frio em 30 dias | apagar: um dia haverá um formato novo |

O contêiner com FFmpeg vale quando o volume é grande e constante. A [fila de trabalhos pesados](/conceitos/workers-na-aws-o-caso), próximo projeto, mostra a estrutura que ele usaria.

## A conta

Trinta minutos em quatro qualidades são 120 minutos de conversão. Uma hora assistida em 720p consome perto de 0,9 GB, supondo uma média de 2 Mbit por segundo.

```text 100 aulas novas e 2 mil alunos, por mês
converter, 1080p e 720p        6.000 minutos  US$    180,00
converter, 480p e 360p         6.000 minutos  US$     90,00
guardar                             2.000 GB  US$     81,00
entregar 10 mil horas               9.000 GB  US$    990,00
CloudFront, pedidos HTTPS  6.000.000 pedidos  US$     13,20
-----------------------------------------------------------
Total do mês                                  US$  1.354,20
```

A entrega passa de dois terços do total, e cresce com cada aluno. A conversão acontece uma vez por aula. Ordem de economia:

1. **Baixe o teto de bits** da qualidade mais vista. Aula com pessoa falando fica boa com bem menos que um jogo de futebol.
2. **Limite a 720p no celular**. A tela não mostra a diferença.
3. Veja os [planos de preço fixo do CloudFront](/conceitos/origem-privada-cabecalhos-e-planos-do-cloudfront). Confira antes se o plano escolhido aceita os recursos do projeto.

Os preços são de São Paulo, em janeiro de 2027. O modo de conversão usado aqui pertence à faixa profissional do MediaConvert.

## O que foi testado

- O **envio** rodou de verdade contra um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack) do S3, com queda de rede e retomada.
- Os **cookies** foram assinados e conferidos com a chave pública.
- O **fluxo** montou o pedido de conversão no emulador do Step Functions.
- A **conversão** e a **entrega** pelo CloudFront não foram executadas: seguem a documentação. O Terraform planeja 23 recursos.

A seguir, [o envio](/conceitos/video-na-aws-envio-de-arquivos-grandes).

> [!atencao] Comece pelo mais barato
>
> Para dez vídeos públicos, uma plataforma de vídeos pronta resolve sem custo. Este projeto faz sentido quando o acesso precisa ser **seu**: curso pago, treinamento interno, acervo de clientes.
