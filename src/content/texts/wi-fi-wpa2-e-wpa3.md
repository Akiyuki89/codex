> [!definicao]
>
> O **Wi-Fi** leva a rede pelo ar, e o ar não tem parede. O **WPA2** e o **WPA3** são os padrões que decidem quem entra e que cifram a conversa. O WPA3 é o atual. O WPA2 ainda é muito usado e continua aceitável, se bem configurado.

> [!analogia] A conversa na praça
>
> Duas pessoas combinam segredos em uma **praça cheia**. Todos ouvem, então elas falam em código. No jeito antigo, quem grava o cumprimento inicial leva a gravação para casa e testa códigos **a noite inteira**, sem ninguém ver. No jeito novo, a gravação não serve para nada. Para testar um palpite, é preciso ir até elas e perguntar, **um por vez**. No terceiro palpite errado, elas já desconfiaram.

```animacao
conversa-na-praca-cy
```

## Os padrões, do pior ao melhor

| Padrão | Situação |
| --- | --- |
| Aberta | Sem cifra. Qualquer um por perto lê o que não estiver em HTTPS |
| WEP, WPA e TKIP | Quebrados. Troque o equipamento se ele só oferece isso |
| WPA2 pessoal, com AES | Aceitável, com senha longa e atualizações em dia |
| WPA3 pessoal | O recomendado para casa e pequenas empresas |
| WPA2 ou WPA3 **empresarial** | O recomendado para organizações: uma conta por pessoa |

A Wi-Fi Alliance [exige WPA3](https://www.wi-fi.org/discover-wi-fi/security) para certificar aparelhos novos.

## O que muda no WPA3

| | WPA2 pessoal | WPA3 pessoal |
| --- | --- | --- |
| Adivinhar a senha | Dá para testar palpites longe da rede, sem deixar sinal | Cada palpite exige falar com o roteador |
| Senha descoberta depois | Conversas gravadas antes podem ser abertas | As antigas continuam fechadas |
| Avisos de desconexão falsos | Aceitos, se a proteção estiver desligada | Proteção obrigatória (PMF) |

## Modelo mental das falhas

- **Rede gêmea.** O nome da rede é só um texto. Qualquer aparelho pode anunciar “escola”. O celular liga na mais forte, e o tráfego passa por quem a criou.
- **Desconexão forçada.** Sem a proteção de quadros de gerência, um aviso falso de “desconecte” é aceito. A rede “cai” toda hora, e as pessoas procuram outra.
- **WPS com PIN.** O atalho para conectar com um número tem [um erro de projeto conhecido desde 2011](https://www.cisa.gov/news-events/alerts/2012/01/06/wi-fi-protected-setup-wps-vulnerable-brute-force-attack), que reduz muito as combinações. A orientação é desligar.
- **Falhas de projeto.** [KRACK](https://www.krackattacks.com/) em 2017, [Dragonblood](https://wpa3.mathyvanhoef.com/) em 2019 e [FragAttacks](https://www.fragattacks.com/) em 2021. Nos três casos, a resposta foi **atualizar** roteadores e aparelhos.

## Como detectar

O computador mostra quem anuncia cada rede. O **BSSID** é o MAC de cada antena:

```bash
nmcli -f SSID,BSSID,CHAN,SIGNAL,SECURITY device wifi list
```

Compare com a lista das suas antenas. Desconfie do **seu nome de rede** com um BSSID desconhecido, ou com segurança diferente. Outros sinais:

- Muitos aparelhos caindo ao mesmo tempo, sem motivo no log do equipamento.
- O sistema pedindo para aceitar um **certificado novo** na rede da empresa.
- Um ponto de acesso que ninguém comprou, ligado em uma tomada da sala.

Pontos de acesso profissionais fazem essa vigilância sozinhos e avisam.

## Uma configuração de referência

Em um ponto de acesso Linux, com o `hostapd`, uma rede só WPA3 fica assim:

```ini hostapd.conf
interface=wlan0
driver=nl80211
ssid=escola
hw_mode=g
channel=6

wpa=2
rsn_pairwise=CCMP
wpa_key_mgmt=SAE
sae_password=troque-por-uma-frase-longa
sae_pwe=2
ieee80211w=2
ap_isolate=1
```

| Linha | Para que serve |
| --- | --- |
| `wpa_key_mgmt=SAE` | O aperto de mão do WPA3 |
| `sae_pwe=2` | Aceita também o cálculo novo da chave, criado depois do Dragonblood |
| `ieee80211w=2` | Proteção dos avisos da rede, obrigatória |
| `ap_isolate=1` | Um aparelho não fala direto com outro: bom para visitantes |

Conferimos a leitura do arquivo no `hostapd`, mas o laboratório não tem antena: a rede não foi ao ar. No roteador de casa, procure as mesmas ideias no painel: “WPA3” ou “WPA2/WPA3”, “PMF” e “isolamento de clientes”.

- [ ] Senha longa: quatro ou cinco palavras ao acaso
- [ ] WPS desligado, e senha do painel trocada
- [ ] Atualização do roteador e dos aparelhos
- [ ] Rede de visitantes separada, também para TV, câmera e lâmpada
- [ ] Na empresa, 802.1X com **conferência do certificado** do servidor

> [!nao] Esconder o nome da rede e filtrar por MAC
>
> O nome aparece quando alguém conecta, e o MAC viaja sem cifra. As duas medidas dão trabalho para você e quase nenhum para quem está atacando.

> [!atencao] O modo misto é uma ponte, e não o destino
>
> O modo “WPA2/WPA3” aceita os dois para não deixar aparelhos antigos de fora. A parte WPA2 continua com as fraquezas dela. Use enquanto troca os aparelhos, e depois feche em WPA3.
