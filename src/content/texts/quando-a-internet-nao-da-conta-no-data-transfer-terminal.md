> [!definicao]
>
> Há um volume de dados em que a internet deixa de ser o melhor caminho. **AWS Data Transfer Terminal** é uma sala, num prédio, onde você chega **com os seus discos**, liga na rede da AWS a 100 Gbps, copia e vai embora.

> [!analogia] O caminhão de melancia
>
> Mandar duas mil melancias pelo motoboy, de quatro em quatro, leva meses. Um caminhão leva tudo numa manhã, mesmo parando em semáforo. O motoboy é ótimo para a entrega de todo dia. Só que a conta muda quando a carga é grande e **única**, e quando o galpão fica na mesma cidade.

```animacao
caminhao-de-melancia-aws
```

## A conta que decide

```py tempo.py
def dias(tb, mbps, uso=0.7):
    return tb * 8_000_000 / (mbps * uso) / 86_400

links = [100, 500, 1_000, 10_000]
print("volume " + "".join(f"{m:>9} Mbps" for m in links))
for tb in (1, 10, 50, 200, 1000):
    print(f"{tb:>4} TB" + "".join(f"{dias(tb, m):>10.1f} d  " for m in links).replace(".", ","))
```

```bash
python3 tempo.py
```

```text saída
volume       100 Mbps      500 Mbps     1000 Mbps    10000 Mbps
   1 TB       1,3 d         0,3 d         0,1 d         0,0 d  
  10 TB      13,2 d         2,6 d         1,3 d         0,1 d  
  50 TB      66,1 d        13,2 d         6,6 d         0,7 d  
 200 TB     264,6 d        52,9 d        26,5 d         2,6 d  
1000 TB    1322,8 d       264,6 d       132,3 d        13,2 d  
```

A conta usa 70% do link, porque o resto da empresa também precisa dele. Leia a tabela com três perguntas:

1. O link é **seu** por esse tempo todo? De madrugada e no fim de semana talvez seja.
2. Dá para contratar mais banda por um mês? Operadoras fazem isso.
3. Precisa ir tudo? Costuma haver muita cópia repetida e arquivo temporário. Apagar metade é o transporte mais barato que existe.

## O que existe hoje

A AWS mandava uma caixa de discos pelo correio, o **Snowball**. Clientes novos não podem pedir desde 7 de novembro de 2025, e a família inteira (Snowmobile, Snowcone, Snowball) saiu de cena para quem está começando. Ficaram estes caminhos:

| Caminho | Bom para | Prazo |
| --- | --- | --- |
| [DataSync](/conceitos/copiar-arquivos-em-grande-volume-com-datasync) pela internet | Até dezenas de TB | Começa hoje |
| Mais banda por um mês | Dezenas a centenas de TB | Semanas para instalar |
| [Direct Connect](/conceitos/aws-direct-connect) | Volume alto que **continua** | Semanas a meses |
| Data Transfer Terminal | Volume alto, uma vez, perto de uma das cidades | Dias, com reserva |
| Parceiro com data center ligado à AWS | Quem já tem os discos em São Paulo | Conforme o contrato |

## Onde ficam as salas

Em janeiro de 2027: Los Angeles, Santa Clara, Seattle, Phoenix e Piscataway, perto de Nova York, nos Estados Unidos; Munique, Paris e Slough, perto de Londres, na Europa; Tóquio; e Sydney. **Nenhuma no Brasil** nem na América Latina.

Ir de São Paulo a Phoenix com uma mala de discos envolve alfândega, seguro e passagem. Para uma empresa brasileira, só faz sentido se os dados **já estão** num desses lugares: uma filmagem em Los Angeles, um laboratório em Munique.

O guia do serviço diz ainda que ele atende, por enquanto, só clientes do plano **Enterprise Support**, o mais caro. Os demais precisam pedir acesso ao suporte antes de planejar qualquer viagem.

## Quanto custa

US$ 300 por hora por porta, na América do Norte e na Europa, para mandar dados a regiões do mesmo continente. Para outro continente, como São Paulo, US$ 500 por hora. Na Ásia e na Austrália, mais. Não há cobrança por GB.

O que decide a hora é a velocidade do **seu** equipamento:

```py sala.py
def horas(tb, gbps_real): return tb * 8000 / gbps_real / 3600
for nome, gbps in [("um disco comum, 2 Gbps", 2), ("um bom NVMe, 20 Gbps", 20), ("vários em paralelo, 80 Gbps", 80)]:
    h = horas(100, gbps)
    numeros = f"{h:>6.1f} h   US$ {h * 500:>9,.0f}".replace(",", "x").replace(".", ",").replace("x", ".")
    print(f"100 TB com {nome:<29} {numeros}")
```

```bash
python3 sala.py
```

```text saída
100 TB com um disco comum, 2 Gbps         111,1 h   US$    55.556
100 TB com um bom NVMe, 20 Gbps            11,1 h   US$     5.556
100 TB com vários em paralelo, 80 Gbps      2,8 h   US$     1.389
```

A porta é de 100 Gbps. Um disco comum não chega perto disso, e você paga para olhar uma barra de progresso.

```ramos
Tenho 80 TB em São Paulo. O que faço?
Link de 1 Gbps, e três semanas de prazo -> DataSync, com limite de banda no horário comercial
Link de 100 Mbps -> Contrate banda por um mês, ou leve os discos a um data center com ligação à AWS
Os dados mudam todo dia -> Cópia inicial agora, e sincronização das mudanças
Metade é repetida -> Limpe antes. Viraram 40 TB
```

> [!nao] Comprimir ajuda?
>
> Texto, registros e bancos encolhem muito. Foto, vídeo e backup já comprimido, quase nada. Teste com 10 GB antes de contar com isso.

> [!atencao] O cofre no banco de trás
>
> Discos em trânsito são roubados e esquecidos. **Cifre tudo** antes de sair, leve a chave por outro caminho, mantenha o original até conferir a cópia e registre quem carregou o quê.
