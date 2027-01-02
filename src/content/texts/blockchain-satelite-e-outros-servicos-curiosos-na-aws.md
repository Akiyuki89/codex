> [!definicao]
>
> A AWS tem mais de duzentos serviços. Poucas dezenas sustentam quase todos os sistemas. O resto atende casos muito específicos, e alguns **são encerrados**. Este artigo mostra os mais curiosos e ensina a conferir se um deles ainda estará lá no ano que vem.

> [!analogia] O corredor do fundo do atacado
>
> No atacado, o arroz e o óleo ficam na entrada. No **corredor do fundo** há a máquina de algodão-doce e a fantasia de abacaxi. Às vezes é exatamente o que você precisa. Mas antes de montar um negócio em volta da máquina, pergunte se a loja **vai continuar vendendo a peça de reposição**.

```animacao
corredor-do-fundo-aws
```

## Blockchain, pela ideia

Um **blockchain** é um caderno em que cada página leva um resumo da anterior. Se alguém muda uma linha antiga, os resumos deixam de bater dali em diante. O resumo se chama **hash**: um código curto que muda por inteiro se uma letra mudar.

```py caderno.py
import hashlib, json

def resumo(pagina):
    return hashlib.sha256(json.dumps(pagina, sort_keys=True).encode()).hexdigest()[:12]

caderno, anterior = [], "inicio"
for texto in ("lote 12 colhido", "lote 12 no caminhão, 4 graus", "lote 12 entregue"):
    pagina = {"texto": texto, "anterior": anterior}
    caderno.append(pagina)
    anterior = resumo(pagina)
final = anterior

def confere():
    esperado = "inicio"
    for i, pagina in enumerate(caderno, 1):
        if pagina["anterior"] != esperado:
            return f"a página {i} não bate com a {i - 1}"
        esperado = resumo(pagina)
    return "caderno íntegro" if esperado == final else "a última página mudou"

print(confere())
caderno[1]["texto"] = "lote 12 no caminhão, 9 graus"      # alguém muda o passado
print(confere())
```

O resultado:

```text saída
caderno íntegro
a página 3 não bate com a 2
```

Isso já detecta fraude, em vinte linhas, sem moeda e sem rede. O que o blockchain **acrescenta** é não ter dono: várias empresas que não confiam umas nas outras guardam cópias e combinam qual página entra. Se um só dono manda em tudo, essa parte não ajuda.

## O que a AWS tinha, e o que restou

| Serviço | Situação em janeiro de 2027 |
|---|---|
| **Managed Blockchain** (Hyperledger Fabric, Ethereum, Bitcoin) | anunciado o fim: 29 de setembro de 2027 |
| **QLDB**, um banco com histórico que não se altera | encerrado em 31 de julho de 2025 |

```ramos
O que você quer provar?
Que ninguém alterou um arquivo -> S3 com Object Lock
Que ninguém alterou uma linha do banco -> tabela de auditoria com hash encadeado, e o último hash guardado fora
Que várias empresas concordam, sem chefe -> blockchain de verdade, em rede pública ou operado por vocês
Que o evento aconteceu naquela hora -> registro assinado, com cópia em outra conta
```

O [Object Lock](/conceitos/object-lock-arquivos-que-ninguem-apaga-no-s3) impede apagar um arquivo antes do prazo, até para o dono da conta. Para a maior parte dos pedidos de "põe na blockchain", ele responde.

## Satélite por minuto

O **AWS Ground Station** aluga **antenas**. Um satélite de observação dá uma volta na Terra em uns 90 minutos e só conversa com uma antena enquanto passa por cima dela: dez minutos, se tanto. Construir antenas pelo mundo custa milhões. Com o serviço, você reserva a passagem.

**Uma passagem de satélite**

```fluxo
Cadastrar o satélite | com licença de uso da frequência
Reservar o contato | dia, hora e antena
A antena acompanha o satélite | alguns minutos
O dado chega à sua rede na AWS | ou direto no S3
Processar | virar imagem da plantação
```

Há uma antena em **Punta Arenas, no Chile**, ligada à região de **São Paulo**. O preço dela, na lista pública:

```py passagem.py
minutos = 8
print(f"uma passagem, banda estreita: US$ {minutos * 15:.0f}")
print(f"uma passagem, banda larga:    US$ {minutos * 25:.0f}")
print(f"duas por dia, um mês:         US$ {minutos * 25 * 60:.0f}")
```

```text US$ 15 e US$ 25 por minuto, janeiro de 2027
uma passagem, banda estreita: US$ 120
uma passagem, banda larga:    US$ 200
duas por dia, um mês:         US$ 12000
```

Você não precisa de um satélite para ter imagens: há acervos públicos, como o Sentinel-2, abertos no S3. Ver a seca na plantação de um fornecedor sai quase de graça.

## Outros do corredor do fundo

| Serviço | Para quê |
|---|---|
| **Deadline Cloud** | fazendas de computadores que desenham filmes de animação |
| **HealthOmics** | analisar genomas |
| **HealthImaging** | guardar exames de imagem no formato dos hospitais |
| **Clean Rooms** | duas empresas cruzam dados sem mostrar um ao outro |
| **IoT TwinMaker** | uma cópia virtual de uma fábrica, com sensores |

## O cemitério

Estes aparecem em cursos e em provas antigas. Nenhum aceita uso hoje:

| Serviço | Era | Fim |
|---|---|---|
| Snowmobile | um caminhão que buscava dados | março de 2024 |
| DeepLens | câmera com IA para estudar | janeiro de 2024 |
| Private 5G | rede de celular particular | maio de 2025 |
| RoboMaker | simular robôs | setembro de 2025 |
| SimSpace Weaver | simular cidades inteiras | março de 2026 |
| Panorama | IA em câmeras de segurança | maio de 2026 |
| Mechanical Turk | tarefas pequenas feitas por pessoas | setembro de 2026 |

Não há erro em ter usado um deles. O erro é **não ter saída**.

## Como saber se um serviço tem futuro

**Cinco minutos antes de adotar**

```fluxo
Abrir a página "AWS Lifecycle Changes" | na documentação, em AWS General Reference
Procurar o nome nas três listas | Maintenance, Sunset e Full Shutdown
Olhar as novidades do serviço | nada em dois anos é um sinal
Ver em quantas regiões ele existe | poucas, há muito tempo, é outro sinal
Escrever como sair | antes de entrar
```

As três listas têm significados diferentes:

- **Maintenance**: fechado para clientes novos. Quem usa continua, sem novidades.
- **Sunset**: tem data para acabar, em geral doze meses depois do anúncio.
- **Full Shutdown**: acabou.

As datas deste artigo vêm dessa página. Ela muda a cada trimestre, então confira a sua.

## A regra prática

Quanto mais **raro** o serviço, mais o seu código precisa estar separado dele. Deixe a chamada em um arquivo só, e guarde os dados em um formato que outro programa leia. Com isso, um anúncio de encerramento vira duas semanas de trabalho, e não um ano. O raciocínio completo está em [não ficar preso](/conceitos/sair-da-aws-como-nao-ficar-preso).

> [!atencao] Escolher pelo nome bonito
>
> "Vamos usar blockchain" e "vamos usar quântico" são respostas sem pergunta. Escreva o problema em uma frase, sem citar tecnologia. Se um banco comum resolve a frase, ele ganhou.
