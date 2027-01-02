> [!definicao]
>
> Uma [região](/conceitos/regioes-da-aws) fica em um lugar fixo, e a luz leva tempo para chegar lá. Para quem não pode esperar, a AWS põe pedaços de si mesma mais perto: em **outras cidades** (Local Zones), na **rede da operadora** (Wavelength) ou **no seu prédio** (Outposts).

> [!analogia] A banca dentro da fábrica
>
> Uma fábrica quer frutas frescas no intervalo, e dez minutos não dão para ir ao mercado. A Jandira pode abrir uma banca **na esquina**, outra **dentro da estação** por onde todos passam, ou pôr uma geladeira **no refeitório**. A geladeira é dela, e ela abastece. O espaço, a tomada e a porta trancada são da fábrica.

```animacao
geladeira-no-refeitorio-aws
```

## Primeiro, a física

A luz na fibra anda uns 200 mil quilômetros por segundo. Isso põe um **piso** no tempo de ida e volta, que nenhum contrato baixa:

```py piso.py
from math import radians, sin, cos, asin, sqrt

cidades = {"Campinas": (-22.91, -47.06), "Rio de Janeiro": (-22.91, -43.17), "Porto Alegre": (-30.03, -51.23),
           "Fortaleza": (-3.73, -38.52), "Manaus": (-3.12, -60.02), "Virgínia (us-east-1)": (39.04, -77.49)}
def km(a, b):
    (la, lo), (lb, mo) = [tuple(map(radians, p)) for p in (a, b)]
    return 2 * 6371 * asin(sqrt(sin((lb - la) / 2) ** 2 + cos(la) * cos(lb) * sin((mo - lo) / 2) ** 2))

print("de São Paulo até           linha reta   ida e volta, no mínimo")
for nome, ponto in cidades.items():
    d = km((-23.55, -46.63), ponto)
    print(f"{nome:24} {d:>8.0f} km   {2 * d / 200_000 * 1000:>5.1f} ms")
```

O resultado:

```text saída
de São Paulo até           linha reta   ida e volta, no mínimo
Campinas                       84 km     0.8 ms
Rio de Janeiro                361 km     3.6 ms
Porto Alegre                  853 km     8.5 ms
Fortaleza                    2370 km    23.7 ms
Manaus                       2689 km    26.9 ms
Virgínia (us-east-1)         7664 km    76.6 ms
```

O valor real costuma ser o dobro ou mais, porque o cabo faz curva e há equipamento no meio. Compare com o que você precisa:

| O que é | Atraso que serve |
|---|---|
| Página, aplicativo, API | 100 a 200 ms |
| Jogo de ação | até uns 50 ms |
| Editar vídeo à distância | até uns 20 ms |
| Parar uma máquina na fábrica | menos de 10 ms, e com a internet caída |

Quase todo sistema brasileiro cabe nas duas primeiras linhas com São Paulo. Meça antes de comprar.

## Local Zones: outra cidade

Uma **Local Zone** é um prédio da AWS em uma cidade sem região. Você liga a zona, cria uma sub-rede nela, e as máquinas nascem lá. O resto continua na região mãe.

```bash exemplo para a sua conta
aws ec2 describe-availability-zones --region us-east-1 --all-availability-zones \
  --filters Name=zone-type,Values=local-zone \
  --query 'AvailabilityZones[].[ZoneName, OptInStatus]' --output table
```

Na América do Sul existem três: **Buenos Aires, Santiago e Lima**. As três são ligadas à **Virgínia**, e não a São Paulo. Uma máquina em Buenos Aires que consulta um banco em São Paulo tem redes de duas regiões no meio. No Brasil, a lista oficial de janeiro de 2027 não traz nenhuma.

Há menos tipos de máquina e menos serviços, e o preço é outro. Uma Local Zone é **um** prédio: se ela cai, o seu plano B precisa estar na região.

## Wavelength: dentro da operadora

O **Wavelength** põe máquinas no prédio da operadora de celular. O dado sai da antena e chega à máquina **sem passar pela internet**. Serve para vídeo ao vivo de celular, carro conectado e realidade aumentada.

Ele só ajuda quem usa **aquela** operadora, **naquela** cidade. A lista atual tem Tóquio, Osaka, Manchester, Casablanca e Dacar. Para um projeto no Brasil, hoje não é opção.

## Outposts: no seu prédio

O **Outposts** é um armário de 2 metros com servidores da AWS, instalado por ela e consertado por ela, dentro do seu prédio. Você usa a mesma tela e a mesma API para criar máquinas ali.

```arvore
predio-da-fabrica
├── armario-outposts # da AWS: máquinas, discos, banco RDS
├── energia-e-ar # seus: de 5 a 15 kVA, de 5 a 35 graus
├── porta-trancada # sua
├── rede-local # sua: as máquinas da fábrica falam com o armário
└── link-com-a-regiao # seu: até 175 ms de ida e volta, sempre ligado
```

O último item engana muita gente. O Outposts **não é uma nuvem desconectada**. O controle mora na região: sem o link, o que está ligado segue rodando, e você não cria nem altera nada. A AWS indica outro caminho, como o EKS Anywhere, para navio e mina sem internet.

O que a documentação dizia em janeiro de 2027:

- o contrato da segunda geração é de **um, três ou cinco anos**;
- o Brasil está na lista de países atendidos, e a segunda geração aceita a região de São Paulo;
- a **primeira geração** não recebe pedidos novos desde 31 de dezembro de 2026;
- os **Outposts servers**, menores, de uma ou duas alturas, saíram de venda;
- há uma versão de segunda geração com **um armário só**, anunciada em setembro de 2026.

O preço depende da configuração e sai com um vendedor. Espere valor de projeto, e não de servidor.

## Escolher

```ramos
Por que a região não serve?
Meus usuários acham lento, pelo navegador -> CloudFront e cache; quase nunca é preciso mais
Preciso de poucos milissegundos em uma cidade com Local Zone -> Local Zone
A lei ou o contrato exigem o dado dentro do meu prédio -> Outposts
A máquina precisa parar mesmo sem internet -> Greengrass, ou um computador industrial
Tenho servidores meus e quero uma tela só -> Systems Manager ou ECS Anywhere
```

## E a caixa que vinha pelo correio?

A família **Snow** era um computador robusto que a AWS mandava para levar dados ou trabalhar em campo. A página de ciclo de vida da AWS marca o fim do Snowmobile em março de 2024, do Snowblade em novembro de 2024 e do Snowball Edge em 12 de novembro de 2025. Para levar muitos dados, use o [DataSync](/conceitos/copiar-arquivos-em-grande-volume-com-datasync) pela rede.

> [!nao] O que foi executado
>
> A conta das distâncias rodou em Python. Nenhum armário, zona ou operadora foi testado: o resto vem da documentação.

> [!atencao] Comprar perto para curar lento
>
> A tela demora 3 segundos, e alguém propõe um Outposts. Abra as ferramentas do navegador e olhe onde o tempo vai. Se há 40 chamadas em fila ou uma consulta sem índice, 15 ms a menos em cada viagem não mudam nada. Conserte o caminho antes de encurtar a estrada.
