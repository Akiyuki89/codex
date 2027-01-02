> [!definicao]
>
> A visita é um aluguel de sala por hora. Você reserva, chega com o equipamento, liga na fibra, copia, confere e sai. O que acontece lá dentro depende do que foi preparado **fora** dela.

> [!analogia] O elevador de serviço
>
> O prédio libera o elevador de serviço para a mudança das nove às onze. Quem chega com as caixas fechadas e etiquetadas termina às dez. Quem ainda está embrulhando copos perde o horário, e outra mudança já espera na portaria. O zelador abre a porta, e não carrega nada.

```animacao
elevador-de-servico-aws
```

## Da reserva à saída

**A visita inteira**

```fluxo
Cadastrar quem vai, no console | nome igual ao do documento
Escolher sala, data e horas | mínimo de uma hora
Receber a confirmação com o endereço | ele não é divulgado antes
Chegar com documento com foto e a confirmação
Ligar o equipamento na fibra | endereço automático, por DHCP
Copiar para o S3, EFS ou outro serviço
Conferir, e levar os discos embora
```

Reserva-se em horas cheias, com no mínimo 24 horas e no máximo seis meses de antecedência, e até 48 horas de sala. Pelo guia, o serviço é para quem tem Enterprise Support; sem ele, fale antes com o suporte.

O endereço exato só vem na confirmação, e o prédio pode não ter placa da AWS, por segurança. Ninguém entra sem estar na lista.

## A mala

| Item | Detalhe |
| --- | --- |
| Servidor ou estação | Com placa de rede de 100 Gbps |
| Transceptor | `100GBASE-LR4`, no formato QSFP, para fibra monomodo. É o item mais esquecido |
| Discos | NVMe, vários, para somar velocidade |
| Monitor, teclado, mouse, cabos de força | No padrão de tomada do país |
| Credenciais | Temporárias, com permissão só para aquele bucket |
| Programa de cópia | Instalado, configurado e testado |
| Lista de impressões digitais | Calculada em casa |

São ao menos duas portas por sala. Duas máquinas preparadas dobram a velocidade e salvam a viagem se uma não ligar.

## O gargalo muda de lugar

Com 100 Gbps, a rede deixa de ser o limite. Passam a ser o disco, o processador e o **número de envios ao mesmo tempo**. Uma conexão sozinha não passa de poucos gigabits. O cliente de linha de comando precisa de ajuste:

```ini config
[default]
region = sa-east-1
s3 =
  preferred_transfer_client = crt
  target_bandwidth = 90Gb/s
  multipart_chunksize = 64MB
```

O modo `crt` abre centenas de conexões sozinho, para chegar à banda pedida. Com **arquivos pequenos**, nada disso salva: um milhão de arquivos de 20 KB são um milhão de pedidos. Junte-os antes, em pacotes de alguns GB:

```bash
mkdir -p fotos && for i in $(seq 1 300); do head -c 2000 /dev/urandom > fotos/$i.jpg; done
tar -cf lote-001.tar fotos && sha256sum lote-001.tar > lote-001.sha256
echo "arquivos: $(ls fotos | wc -l), pacotes: 1"
tar -tf lote-001.tar | grep -c jpg
sha256sum -c lote-001.sha256
```

```text saída
arquivos: 300, pacotes: 1
300
lote-001.tar: OK
```

Guarde também a **lista** do que há em cada pacote. Sem ela, achar uma foto daqui a um ano é abrir todos.

## O ensaio em casa

```py ensaio.py
volume_tb, hora_usd = 60, 500
for nome, gbps in [("leitura dos discos", 48), ("processador, com cifra", 62), ("rede da sala", 100)]:
    print(f"{nome:<24} {gbps:>4} Gbps")
real = min(48, 62, 100)
copia = volume_tb * 8000 / real / 3600
for etapa, h in [("montar e ligar", 0.75), ("copiar", copia), ("conferir", 0.5)]:
    print(f"{etapa:<16} {h:>5.2f} h".replace(".", ","))
total = 0.75 + copia + 0.5
reserva = int(total * 1.3) + 1
print(f"reserve {reserva} horas: US$ {reserva * hora_usd}")
```

```bash
python3 ensaio.py
```

```text saída
leitura dos discos         48 Gbps
processador, com cifra     62 Gbps
rede da sala              100 Gbps
montar e ligar    0,75 h
copiar            2,78 h
conferir          0,50 h
reserve 6 horas: US$ 3000
```

Meça a leitura dos **seus** discos com `fio` antes de trocar os números. A folga de 30% é para o que der errado, e algo dá.

## Conferir antes de sair

Com o envio em partes, o S3 pode guardar a soma de verificação de cada objeto (`--checksum-algorithm SHA256` ou `CRC64NVME`). Compare a contagem de objetos, o total de bytes e uma amostra das somas com a lista feita em casa. Só então guarde os discos. E **não apague** os originais até o sistema novo ler tudo por algumas semanas.

```ramos
Algo travou na sala?
A porta não acende -> Transceptor errado ou fibra invertida. Troque pela reserva
Acende e não há endereço -> Ligue DHCP na placa, e tire o endereço fixo
Está rápido no começo e cai -> O disco esquentou, ou o cache dele encheu
AccessDenied -> Credencial vencida. As temporárias duram de uma a doze horas: renove
Não vai dar tempo -> Priorize. O que faltar vai pela internet, com o DataSync
```

## Quanto custa

US$ 300 ou US$ 500 por hora por porta, conforme o continente de destino, sem cobrança por GB (janeiro de 2027). A hora reservada conta inteira. O S3 cobra os pedidos de envio e o que fica guardado.

> [!nao] Há vizinhos mais baratos
>
> Um data center comercial com Direct Connect de um parceiro oferece a mesma velocidade por dia ou por semana. Em São Paulo, é a opção que existe. Peça uma cotação com o volume e a data.

> [!atencao] Uma credencial numa sala emprestada
>
> Use um papel que só grava naquele bucket, com prazo de horas. Cifre os discos. E confira a mala na saída: equipamento esquecido num prédio sem endereço público dá trabalho para voltar.
