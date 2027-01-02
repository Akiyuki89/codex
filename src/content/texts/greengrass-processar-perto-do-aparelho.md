> [!definicao]
>
> O **AWS IoT Greengrass** é um programa que você instala em um computador pequeno, perto dos aparelhos. Ele executa o seu código ali mesmo, conversa com os sensores pela rede local e sincroniza com a nuvem quando há internet.

> [!analogia] O gerente da filial
>
> A Jandira não telefona para a filial a cada caixa que entra. Lá existe um **gerente**. Se a geladeira pifa, ele chama o técnico na hora, sem pedir licença. À noite, manda um **resumo** de uma página. Quando o telefone fica mudo, ele continua trabalhando e conta tudo no dia seguinte.

```animacao
gerente-da-filial-aws
```

## Três motivos para decidir ali

- **Pressa**: a esteira precisa parar em 20 milésimos de segundo. Ir até a nuvem e voltar pode levar mais que isso.
- **Queda**: a internet do galpão cai, e a câmara continua precisando de um alarme.
- **Volume**: uma câmera gera gigabytes por hora. Mandar tudo custa caro, e quase nada ali interessa.

Se nenhum dos três vale para você, fique com o [IoT Core](/conceitos/aws-iot-core) puro. É uma máquina a menos para cuidar.

## Um dia na filial, simulado

Um termômetro mede a cada segundo. A internet cai das 10h às 12h. Às 11h, alguém esquece a porta aberta por dez minutos. O programa abaixo faz o papel do gerente: **resume** por minuto, **avisa na hora** e **guarda** o que não conseguiu mandar.

```py filial.py
from collections import deque

fila, enviadas, maior_fila, acima, avisos = deque(), 0, 0, 0, []
minuto = []

for s in range(24 * 3600):
    aberta = 11 * 3600 <= s < 11 * 3600 + 600
    grau = 5.0 + (min(s - 11 * 3600, 600) * 0.01 if aberta else 0)
    internet = not (10 * 3600 <= s < 12 * 3600)

    # decisão local: três minutos seguidos acima de 6,5 graus
    acima = acima + 1 if grau > 6.5 else 0
    if acima == 180:
        avisos.append(f"{s // 3600:02}h{s % 3600 // 60:02} sirene no galpão (internet {'no ar' if internet else 'fora'})")

    minuto.append(grau)
    if len(minuto) == 60:                         # um resumo por minuto
        fila.append((s // 60, min(minuto), max(minuto)))
        minuto.clear()
    maior_fila = max(maior_fila, len(fila))
    while internet and fila:
        fila.popleft()
        enviadas += 1

print("medidas feitas:        ", 24 * 3600)
print("mensagens para a nuvem:", enviadas)
print("maior fila guardada:   ", maior_fila)
print("perdidas:              ", 24 * 60 - enviadas)
print(*avisos, sep="\n")
```

O resultado:

```text saída
medidas feitas:         86400
mensagens para a nuvem: 1440
maior fila guardada:    120
perdidas:               0
11h05 sirene no galpão (internet fora)
```

O aviso saiu **sem internet**, quando ainda dava para salvar a fruta. A nuvem recebeu sessenta vezes menos mensagens. E as duas horas de queda chegaram depois, sem buraco.

Isto é uma simulação. No Greengrass, a fila é um componente pronto, o *stream manager*, e a sirene é o seu código falando com um aparelho local.

## As peças

```arvore
filial-curitiba # o computador pequeno (core device)
├── nucleus # o Greengrass em si: baixa, liga e reinicia o resto
├── componente-termometro # o seu código
├── componente-stream-manager # guarda e envia depois
└── componente-log-manager # manda os registros ao CloudWatch
```

Tudo é **componente**: um pedaço de código com uma receita, que diz como ele liga. A receita é um arquivo:

```yaml receita.yaml
RecipeFormatVersion: '2020-01-25'
ComponentName: br.quitanda.termometro
ComponentVersion: '1.0.0'
ComponentDescription: Vigia a câmara fria e toca a sirene
ComponentPublisher: Quitanda da Jandira
ComponentConfiguration:
  DefaultConfiguration:
    limite_c: 6.5
Manifests:
  - Platform:
      os: linux
    Artifacts:
      - URI: s3://quitanda-componentes/termometro/1.0.0/vigia.py
    Lifecycle:
      Run: python3 -u {artifacts:path}/vigia.py {configuration:/limite_c}
```

Da nuvem, você cria uma **implantação** (*deployment*) para um grupo de aparelhos. Cada um baixa a versão nova quando tiver internet. Se o programa novo não ligar, o Greengrass volta ao anterior. Este arquivo segue a documentação e não foi executado aqui.

## Dois tamanhos

| | Nucleus | Nucleus lite |
|---|---|---|
| Memória do próprio Greengrass | pede aparelho com mais de 128 MB livres | menos de 15 MB |
| Precisa de Java | sim | não |
| Sistema | quase todo Linux, e Windows | Linux com systemd |
| Recursos | todos | uma parte |
| Bom para | computador industrial, servidor de loja | roteador, medidor de energia, placa pequena |

O **Greengrass V1** foi encerrado em 7 de outubro de 2026. Se um tutorial fala em "grupos" e "Lambda no core" sem citar componentes, ele é do V1.

## Onde e quanto

A lista oficial de regiões do Greengrass **não tem São Paulo** em janeiro de 2027. Você escolhe outra, como `us-east-1`, e os aparelhos conversam com ela. Como a decisão é local, a distância atrapalha pouco. Mas o IoT Core que eles usam fica na mesma região de fora, e os dados saem do país. Confira se isso é aceitável para o seu caso.

O preço é **por aparelho ativo no mês**: US$ 0,16 na Virgínia. Mais as mensagens do IoT Core. Um aparelho que não se conectou no mês não é cobrado.

```py conta.py
filiais = 120
greengrass = filiais * 0.16
mensagens = filiais * 1440 * 30 / 1e6 * 1.00       # US$ 1,00 por milhão na Virgínia
print(f"Greengrass US$ {greengrass:.2f} + mensagens US$ {mensagens:.2f} = US$ {greengrass + mensagens:.2f} por mês")
```

```text 120 filiais, uma mensagem por minuto
Greengrass US$ 19.20 + mensagens US$ 5.18 = US$ 24.38 por mês
```

## Greengrass ou outra coisa?

```ramos
Onde o código precisa rodar?
Em um aparelho pequeno, com fila e atualização à distância -> Greengrass
Em um servidor comum da empresa, sem sensores -> Systems Manager ou ECS Anywhere
Em um armário inteiro da AWS dentro do prédio -> Outposts
Na nuvem mesmo, e a internet é confiável -> IoT Core com regras
```

## O trabalho que continua seu

O Greengrass atualiza o **seu código**. O sistema operacional do aparelho, o disco que enche e a fonte que queima são problema da quitanda. Em 120 filiais, alguma coisa estará quebrada todo dia. Planeje a troca: um aparelho reserva, e um cadastro que leva minutos.

> [!atencao] O relógio do aparelho
>
> Sem internet, o relógio de uma placa barata atrasa, e depois de faltar luz ele pode voltar para 1970. Com a data errada, o certificado parece vencido, e o aparelho não conecta nunca mais. Use uma placa com bateria de relógio e guarde na mensagem a hora da **medida**, e não a da chegada.
