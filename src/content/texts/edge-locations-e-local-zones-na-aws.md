> [!definicao]
>
> Regiões são poucas e grandes. Para ficar **perto de quem usa**, a AWS espalhou pontos menores. Os **edge locations** (pontos de presença) entregam conteúdo copiado. As **Local Zones** são um pedaço de região em outra cidade, com máquinas para alugar.

> [!analogia] O depósito e a geladeira da esquina
>
> O depósito da Jandira fica longe. Ela pôs **geladeiras em mercadinhos** de bairro com o que mais sai. Quem quer suco pega na esquina. Se o suco acabou, o mercadinho busca no depósito e **guarda mais alguns** para o próximo. Pedido de festa continua saindo do depósito.

```animacao
geladeira-da-esquina-aws
```

## Três tamanhos

| | Região | Local Zone | Edge location |
|---|---|---|---|
| O que há | quase todos os serviços | máquina, disco, contêiner, algum banco | cópias de conteúdo e portas de entrada |
| Quantas | dezenas | dezenas | centenas |
| Você cria máquina lá? | sim | sim | não |
| Serve para | o sistema | o pedaço que não pode esperar | imagens, páginas, vídeo, DNS |

## O que passa pela borda

**Alguém em Manaus abre a loja**

```fluxo
DNS | o Route 53 responde do ponto mais próximo
Borda | o CloudFront procura a foto ali mesmo
Tem cópia | devolve em poucos milissegundos
Não tem | busca em São Paulo e guarda para o próximo
```

Mesmo quando a resposta não pode ser guardada, a borda ajuda: a conexão segura se fecha com o ponto próximo, e o resto do caminho vai pela **rede da própria AWS**, e não pela internet comum.

Quatro serviços moram ali: [CloudFront](/conceitos/amazon-cloudfront) (conteúdo), [Route 53](/conceitos/amazon-route-53) (nomes), [WAF e Shield](/conceitos/aws-waf) (proteção) e [Global Accelerator](/conceitos/aws-global-accelerator) (entrada rápida para qualquer protocolo).

## Quando a Local Zone entra

A Local Zone atende quem precisa de resposta em **poucos milissegundos** em uma cidade sem região: jogo ao vivo, edição de vídeo à distância, controle de máquina em fábrica. Ela também ajuda quando uma regra exige o dado naquela cidade.

Ela precisa ser ativada, tem preço próprio e **poucos serviços**. O banco principal costuma continuar na região, então um sistema que consulta o banco a cada clique não ganha quase nada.

```ramos
O que está lento para quem está longe?
Imagens, páginas e vídeos -> CloudFront
A conexão inicial, em jogo ou voz -> Global Accelerator
Cada clique, porque o cálculo está longe -> Local Zone, ou outra região
Tudo, e o sistema responde devagar até ao lado -> Não é distância: conserte o sistema
```

> [!atencao] Esperar que a borda conserte o banco
>
> Pôr CloudFront na frente de uma página que leva 4 segundos para montar entrega os mesmos 4 segundos na primeira visita. A borda resolve **distância** e **repetição**. Consulta lenta se resolve no banco.
