> [!definicao]
>
> Um **ponto de acesso falso** é uma rede sem fio criada por alguém para que outros se conectem nela. Quando copia o nome de uma rede real, chama-se ***evil twin***, gêmeo malvado. Quando é só um aparelho não autorizado ligado na empresa, é um ***rogue AP***.

> [!analogia] O guarda-sol igual ao da barraca de sempre
>
> Mesma cor, mesmo nome escrito à mão. Você senta, pede e deixa a carteira na mesa. A barraca de verdade está vinte metros adiante. Uma placa com um nome qualquer um pinta.

```animacao
guarda-sol-igual
```

## Por que o celular cai

O aparelho lembra de redes pelo **nome** e pelo tipo de proteção. Se você já entrou na rede aberta `Aeroporto`, ele entrará em outra rede aberta com o mesmo nome, sem perguntar. Entre várias iguais, costuma preferir a de sinal mais forte.

| Rede | O nome basta para imitar? |
| --- | --- |
| aberta | **sim** |
| senha compartilhada | não, a menos que a senha seja conhecida, como no café |
| WPA3 pessoal | não, e ainda resiste a adivinhação fora do ar |
| empresarial, **conferindo** certificado | não |
| empresarial, **sem** conferir | sim, e entrega a credencial |

A última linha é o erro caro. O aparelho pergunta “confia neste certificado?” e a pessoa toca em sim.

## O que ainda dá para fazer com isso

Muito menos do que há dez anos. Quase tudo usa HTTPS, e o [certificado](/conceitos/certificados-tls) denuncia quem está no meio. O que sobra:

- ver **quais** sites a pessoa visita, pelo nome;
- mostrar uma **página de entrada falsa**, pedindo e-mail e senha “para liberar o Wi-Fi”;
- responder o DNS e desviar o que não usa HTTPS;
- alcançar serviços do aparelho abertos na rede local.

A segunda é a mais comum. Nenhuma rede séria pede a senha do seu e-mail.

## Do lado de quem usa

- [ ] Apagar redes antigas da lista, principalmente as abertas.
- [ ] Desligar “conectar automaticamente” em redes públicas.
- [ ] Preferir a internet do celular para banco e trabalho.
- [ ] Marcar a rede como **pública**, para o aparelho não se oferecer.
- [ ] Nunca reaproveitar senha em página de liberação.
- [ ] Apareceu aviso de certificado? Desconecte.

Uma [VPN](/conceitos/vpn) da empresa protege o caminho até ela. VPN gratuita desconhecida só troca quem está no meio.

## Do lado da escola

**Uma identidade por pessoa.** Rede empresarial (802.1X) com certificado no aparelho, via EAP-TLS. Sem senha digitada, não há o que roubar.

**Configuração empurrada.** O perfil instalado já diz qual certificado aceitar. A pessoa não decide nada.

**WPA3 e quadros protegidos** (802.11w). Impedem que alguém desconecte os aparelhos à força para que procurem outra rede.

**Visitas separadas**, com isolamento entre elas.

## Procurar o que não é seu

Os próprios pontos de acesso escutam a vizinhança, e muitos controladores fazem relatório. Compare com o inventário:

```text inventario.csv
bssid,local
02:aa:00:00:01:01,corredor
02:aa:00:00:01:02,biblioteca
```

```text ouvidos.csv
bssid,nome,protecao,sinal,no_cabo
02:aa:00:00:01:01,Escola,WPA3-Enterprise,-48,sim
02:aa:00:00:01:02,Escola,WPA3-Enterprise,-61,sim
02:cc:33:00:00:09,Escola,aberta,-39,nao
02:dd:44:00:00:05,TP-casa,WPA2,-55,sim
02:ee:55:00:00:07,Padaria,WPA2,-82,nao
```

```py ar.py
import csv

nossos = {l["bssid"] for l in csv.DictReader(open("inventario.csv"))}
for r in csv.DictReader(open("ouvidos.csv")):
    if r["bssid"] in nossos:
        continue
    if r["nome"] == "Escola":
        v = "GÊMEO: usa o nosso nome e não é nosso"
    elif r["no_cabo"] == "sim":
        v = "NÃO AUTORIZADO: está ligado na nossa rede"
    else:
        v = "vizinho"
    print(f"{r['nome']:<9}{r['protecao']:<9}{r['sinal']:>4} dBm  {v}")
```

O resultado:

```text saída
Escola   aberta    -39 dBm  GÊMEO: usa o nosso nome e não é nosso
TP-casa  WPA2      -55 dBm  NÃO AUTORIZADO: está ligado na nossa rede
Padaria  WPA2      -82 dBm  vizinho
```

São dois problemas diferentes. O gêmeo está **do lado de fora** tentando atrair gente. O `TP-casa` é um roteador que alguém ligou na tomada de rede da sala para “melhorar o sinal”. Sem má intenção, ele abriu uma porta que o firewall não vê.

## O que fazer com o achado

1. Ache o aparelho pelo sinal, andando.
2. Não autorizado: desligue a porta do switch e converse com quem ligou. Pergunte **por que** precisou. Talvez a biblioteca não tenha sinal.
3. Gêmeo: avise as pessoas, registre horário e local, e acione a polícia se houver indício de golpe.
4. **Não derrube** a rede dos outros. Interferir de propósito é ilegal, mesmo contra um suspeito.

- [ ] Inventário de pontos de acesso com o endereço de cada rádio.
- [ ] Comparação semanal.
- [ ] Portas de rede vagas desligadas.

> [!nao] Só comparação de listas
>
> As redes do exemplo são inventadas. Não testei com rádio, e não mostro como criar uma rede falsa. O 802.1X e os quadros protegidos vêm da documentação.

> [!atencao] Limpe a lista hoje
>
> No celular, veja as redes salvas. A maioria das pessoas encontra hotel, aeroporto e café de anos atrás. Apagar leva dois minutos.

## Fontes

- [ATT&CK T1557.004: evil twin](https://attack.mitre.org/techniques/T1557/004/)
- [Wi-Fi Alliance: segurança e WPA3](https://www.wi-fi.org/discover-wi-fi/security)
- [CERT.br: cartilha de segurança](https://cartilha.cert.br/)
