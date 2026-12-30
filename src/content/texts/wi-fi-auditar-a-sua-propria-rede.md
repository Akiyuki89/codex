> [!definicao]
>
> **Auditar o Wi-Fi** é conferir quais redes a sua instituição anuncia, como cada uma está protegida, quem pode entrar e o que alcança depois de entrar.

> [!analogia] A volta no quarteirão ouvindo rádio
>
> Com o rádio de pilha na mão, a dona da emissora comunitária anda pelo bairro. Aqui pega bem. Na escola, chia. E, na esquina, há **outra** estação usando o nome dela. Ela não precisou transmitir nada para descobrir. Bastou andar e escutar.

```animacao
radio-no-quarteirao
```

## Primeiro: qual é a sua?

Liste os nomes, os pontos de acesso e seus endereços (BSSID), **antes** de sair. Sem a lista, tudo o que você achar será “uma rede”. Redes de vizinhos aparecem no mesmo exame. **Não são alvo.** Entrar em rede alheia sem autorização pode ser crime.

## O passeio

Em cada sala, colha a lista do que se anuncia. O computador faz isso o tempo todo para mostrar o menu de redes. O resultado de um passeio, inventado:

```py audita.py
import csv

NOSSOS = set(open("nossos.txt").read().split())
NOMES = {"ESCOLA", "ESCOLA-VISITANTE", "ESCOLA-CAMERAS"}
for r in csv.DictReader(open("passeio.csv")):
    nosso_nome, nosso_ap = r["ssid"] in NOMES, r["bssid"] in NOSSOS
    if nosso_nome and not nosso_ap:
        print(f"{r['ssid']:<22}{r['local']:<12}ALERTA: nosso nome, equipamento desconhecido")
        continue
    if not nosso_nome:
        if r["local"] != "patio":
            print(f"{r['ssid']:<22}{r['local']:<12}de quem é? aparece forte dentro do prédio")
        continue
    n = []
    if r["wps"] == "sim":
        n.append("desligar WPS")
    if "WPA3" not in r["seguranca"]:
        n.append("sem WPA3")
    elif "WPA2/" in r["seguranca"]:
        n.append("modo misto: a senha vale o que vale no WPA2")
    if r["pmf"] != "obrigatorio":
        n.append("PMF não é obrigatório")
    print(f"{r['ssid']:<22}{r['local']:<12}{'; '.join(n) or 'ok'}")
```

O resultado:

```text saída
ESCOLA                secretaria  ok
ESCOLA                patio       ok
ESCOLA                biblioteca  ALERTA: nosso nome, equipamento desconhecido
ESCOLA-VISITANTE      patio       modo misto: a senha vale o que vale no WPA2; PMF não é obrigatório
ESCOLA-CAMERAS        deposito    desligar WPS; sem WPA3; PMF não é obrigatório
IMPRESSORA-DIRETA-3F  secretaria  de quem é? aparece forte dentro do prédio
```

- A biblioteca tem uma rede com o nome da escola e um aparelho que ninguém conhece. Pode ser um [ponto falso](/conceitos/pontos-de-acesso-wi-fi-falsos), ou o roteador que a professora trouxe de casa porque o sinal era ruim. Os dois precisam sair da tomada.
- A impressora criou a **própria** rede, com WPS. É uma porta dos fundos para quem estiver na calçada.

Para o exame no Linux, `nmcli device wifi list` mostra nome, endereço e segurança. No celular, há aplicativos que fazem o mesmo.

## A senha compartilhada

Em rede com uma senha para todos, no WPA2, quem grava o começo de uma conexão pode testar palpites **longe dali**, no próprio computador. A defesa é o tamanho:

```py conta.py
from math import log2

ritmo = 1_000_000                                   # palpites por segundo, suposição para comparar
ano = 3600 * 24 * 365
for nome, simbolos, n in [("8 números", 10, 8), ("8 letras e números", 36, 8), ("4 palavras de uma lista de 7776", 7776, 4), ("6 palavras da mesma lista", 7776, 6)]:
    total = simbolos ** n
    t = total / 2 / ritmo
    prazo = f"{t:.0f} segundos" if t < 100 else f"{t / 86400:.0f} dias" if t < ano else f"{t / ano:,.0f} anos".replace(",", ".")
    print(f"{nome:<34}{log2(total):>4.0f} bits   {prazo}")
```

O resultado:

```text saída
8 números                           27 bits   50 segundos
8 letras e números                  41 bits   16 dias
4 palavras de uma lista de 7776     52 bits   58 anos
6 palavras da mesma lista           78 bits   3.505.104.004 anos
```

O ritmo é uma suposição. Troque pelo que quiser: a **distância** entre as linhas é o que ensina. A senha “telefone da escola” está na primeira.

No **modo misto**, WPA2 e WPA3 usam a mesma senha. Um aparelho que ainda conecte por WPA2 mantém o risco antigo. Use o misto como passagem, com data para acabar.

## Depois de entrar

Conecte-se em cada rede com um aparelho de teste e pergunte:

- [ ] Visitante enxerga outro visitante? Não deveria: isolamento de clientes ligado.
- [ ] Visitante abre a página do portal **interno**, da impressora, do roteador?
- [ ] Câmera alcança a internet? Para onde?
- [ ] A rede da secretaria aceita aparelho pessoal?

É a parte que mais rende, e a que quase ninguém testa. Uma senha perfeita na rede de visitantes não ajuda se ela cair na mesma rede do servidor.

## A configuração de referência

| Rede | Entrada | Alcança |
| --- | --- | --- |
| equipe | WPA3-Enterprise, uma conta por pessoa | sistemas internos |
| alunos | conta por pessoa, ou senha por turma | internet e portal |
| visitantes | senha do mês, ou portal | só internet |
| aparelhos | senha longa, WPA2 se não houver jeito | só o gravador |

- [ ] WPS desligado em tudo.
- [ ] *Firmware* em dia, com data anotada.
- [ ] Painel dos pontos de acesso só na rede de gestão.
- [ ] Redes antigas apagadas. Celulares procuram por elas.
- [ ] No Enterprise, aparelhos **conferem o certificado** do servidor. Sem isso, entregam a senha a um ponto falso.

## Repetir

Um passeio por semestre, e outro sempre que alguém disser “o Wi-Fi melhorou sozinho”. Pontos de acesso profissionais vigiam o ar e avisam quando surge um nome igual ao seu.

> [!nao] Um passeio de papel
>
> Os endereços e redes são inventados. Nenhum rádio foi usado, e nenhuma senha foi testada. O artigo não ensina a capturar nem a quebrar conexões.

> [!atencao] A pergunta da portaria
>
> “Alguém trouxe um roteador de casa?” Faça sem tom de bronca, e ofereça resolver o sinal ruim. É uma causa comum de ponto clandestino.

## Fontes

- [Wi-Fi Alliance: segurança](https://www.wi-fi.org/discover-wi-fi/security)
- [EFF: frases-senha com dados](https://www.eff.org/dice)
