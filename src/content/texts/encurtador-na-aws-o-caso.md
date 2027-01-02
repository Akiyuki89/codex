> [!definicao]
>
> Um **encurtador** troca um endereço comprido por um curto, como `q.quitanda.example/natal`. Quem clica é mandado para o comprido. É um projeto pequeno que mostra, inteiro, como construir algo **lido muito mais do que escrito**.

> [!analogia] O achados e perdidos da rodoviária
>
> No balcão, cada mala ganha uma **etiqueta curta**. Quem chega com a etiqueta é atendido em segundos. As etiquetas mais pedidas do feriado ficam em um quadro na entrada, e a maioria das pessoas nem chega ao balcão. No fim do dia, alguém **conta os canhotos** para saber quantos vieram. Contar na hora, com a fila parada, seria pior.

```animacao
etiqueta-e-quadro-aws
```

## O caso

A Jandira imprime um QR code em cada cesta:

- mil links novos por dia;
- 30 milhões de cliques por mês, com picos quando uma foto viraliza;
- a pessoa está no mercado, em 4G: meio segundo de espera já se nota;
- ela quer saber quantos cliques cada cartaz deu, e em que hora.

## O desenho

**Um clique**

```fluxo
CloudFront | o ponto de presença mais perto da pessoa
Campanha? | uma função na borda responde na hora
No cache? | o último minuto de respostas fica guardado ali
Lambda | só aqui o pedido viaja até São Paulo
DynamoDB | uma leitura pela chave
```

A contagem corre por fora: o CloudFront anota os acessos em arquivos, e uma função os soma depois.

## As decisões

| Pergunta | Escolha | Por quê |
|---|---|---|
| Responder 301 ou 302? | **302** | o 301 é guardado pelo navegador sem prazo: não dá para corrigir o destino, nem contar |
| Por quanto tempo no cache? | 60 segundos | o link viral custa uma leitura por minuto em cada lugar; bloquear leva um minuto |
| Código em sequência ou sorteado? | sorteado | com `aaa1`, `aaa2`, alguém lê todos os links da empresa |
| Contar na hora? | não | o clique esperaria pela gravação, e o cache não seria visto |

## Criar o código

```py criar.py
LETRAS = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"  # sem 0 O 1 l I o: alguém vai ditar por telefone
tabela = boto3.resource("dynamodb").Table(os.environ["LINKS"])
NOSSO = "q.quitanda.example"

def criar(destino, dono, apelido=None, dias=None):
    destino = conferir(destino)
    if apelido and not re.fullmatch(r"[a-z0-9-]{3,40}", apelido):
        raise ValueError("apelido: de 3 a 40 letras, números ou hífen")
    for _ in range(5):
        codigo = apelido or "".join(secrets.choice(LETRAS) for _ in range(7))
        item = {"codigo": codigo, "destino": destino, "dono": dono, "criado": int(time.time())}
        if dias:
            item["vence"] = int(time.time()) + dias * 86400
        try:
            tabela.put_item(Item=item, ConditionExpression="attribute_not_exists(codigo)")
            return codigo
        except tabela.meta.client.exceptions.ConditionalCheckFailedException:
            if apelido:
                raise ValueError("apelido já usado")
    raise RuntimeError("cinco códigos repetidos seguidos: aumente o tamanho")
```

O `put_item` com condição resolve a corrida: dois pedidos sorteiam o mesmo código, e só um entra. Conferir antes com uma leitura deixaria um intervalo entre olhar e gravar.

## Não virar ferramenta de golpe

```py criar.py, o destino
def conferir(destino):
    u = urlsplit(destino.strip())
    if u.scheme != "https" or not u.hostname or u.username:
        raise ValueError("só endereços https, sem usuário e senha")
    if u.hostname == NOSSO:
        raise ValueError("apontar para nós mesmos faz um círculo")
    if len(destino) > 2000 or any(ord(c) < 32 for c in destino):
        raise ValueError("endereço com caractere inválido ou longo demais")
    return u.geturl()
```

```text saída
código sorteado:  7 letras, todas permitidas: sim
apelido natal:    natal
natal, de novo:   apelido já usado
http://sem-s.example              → só endereços https, sem usuário e senha
javascript:alert                  → só endereços https, sem usuário e senha
https://q.quitanda.example/natal  → apontar para nós mesmos faz um círculo
https://banco@outro.example       → só endereços https, sem usuário e senha

códigos possíveis: 1.727.094.849.536
chance de repetir, com 10 milhões já criados: 1 em 172.709
```

Golpistas adoram encurtadores conhecidos, porque escondem o destino. Um endereço com `banco@outro.example` parece do banco e leva a outro lugar. As defesas do projeto:

- só cria link quem está **identificado**, e o dono fica gravado;
- uma lista de domínios permitidos, quando o uso é interno;
- um limite de links por pessoa e por dia;
- um campo `bloqueado`, que derruba um link em até um minuto.

## A conta

```text 30 milhões de cliques por mês
CloudFront, pedidos HTTPS                  30.000.000 pedidos  US$     66,00
respostas de 500 bytes                                  15 GB  US$      1,65
CloudFront Functions, além das incluídas  28.000.000 chamadas  US$      2,80
CloudFront KeyValueStore, leituras        30.000.000 leituras  US$      0,90
1 em cada 10 chega à Lambda                3.000.000 chamadas  US$      0,60
Lambda, tempo (ARM)                               30.000 GB-s  US$      0,40
DynamoDB, leituras                         1.500.000 leituras  US$      0,28
entrega dos logs, estimativa                             6 GB  US$      5,40
----------------------------------------------------------------------------
Total do mês                                                   US$     78,03
```

Supõe que nove em cada dez cliques param na borda, um número que só a sua conta mostra. Os preços são de janeiro de 2027. O pedido HTTPS é quase a conta inteira: um [plano de preço fixo do CloudFront](/conceitos/origem-privada-cabecalhos-e-planos-do-cloudfront) pode sair por menos.

## O que foi testado

Criar, recusar, redirecionar, bloquear e somar rodaram em um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack). A função da borda rodou no Node, com uma loja de chaves de mentira. O Terraform planeja 30 recursos. O CloudFront em si não foi executado.

A seguir, [redirecionar](/conceitos/encurtador-na-aws-redirecionar-em-milissegundos).

> [!atencao] O domínio é para sempre
>
> O QR code está impresso em dez mil caixas. Se o domínio curto vencer e outra pessoa comprar, todos os cartazes passam a apontar para ela. Ligue a renovação automática e use um **subdomínio** do que você já tem.
