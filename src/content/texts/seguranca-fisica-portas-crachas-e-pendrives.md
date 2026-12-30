> [!definicao]
>
> **Segurança física** é proteger o lugar onde os computadores e as pessoas estão: portas, crachás, câmeras, gavetas, tomadas e cabos. **Carona** (*tailgating*) é entrar logo atrás de alguém que abriu a porta com o próprio crachá.

> [!analogia] O zoológico e a porta dupla do viveiro
>
> Para entrar onde os pássaros voam soltos, você passa por uma porta, espera que ela feche e só então abre a segunda. Ninguém acha que você quer soltar os pássaros. A porta dupla existe porque uma só, algum dia, fica aberta.

```animacao
porta-dupla-do-viveiro
```

## Por que o lugar importa

Com a máquina nas mãos, muita proteção deixa de valer. Um disco sem cifra pode ser lido em outro computador. Uma tomada de rede no corredor coloca qualquer notebook do lado de dentro. Um cabo puxado derruba o portal sem nenhum programa.

Por isso o lugar também tem camadas:

| Camada | Na escola | Proteção |
| --- | --- | --- |
| **Rua** | portão | identificação, câmera, luz |
| **Área comum** | pátio, recepção | visitante com crachá de outra cor e acompanhado |
| **Escritório** | secretaria | porta com trava, mesa limpa, tela que bloqueia |
| **Sala técnica** | servidores | lista curta de pessoas, registro, sem placa na porta |
| **Equipamento** | o servidor | gabinete trancado, disco cifrado |

Cada camada só precisa atrasar e avisar. As outras fazem o resto.

## A gentileza na porta

Beto segura a porta para um rapaz com duas caixas. É educado. Se o rapaz trabalha ali, ótimo. Se não, Beto acabou de emprestar o próprio crachá.

Não peça que as pessoas sejam grosseiras, porque não vão ser. Dê a elas um jeito gentil:

- uma frase pronta: *“Deixa que eu seguro a caixa enquanto você passa o crachá.”*
- um caminho para quem esqueceu: recepção, crachá do dia, dois minutos;
- a regra vale para a diretora também, e ela dá o exemplo.

E as portas ajudam: mola que fecha sozinha, aviso quando ficam abertas e, na sala técnica, a porta dupla do viveiro.

## O que o registro dos crachás conta

Toda porta eletrônica guarda quem passou e quando. Quase ninguém lê. Este é um dia de novembro:

```text portas.csv
hora,porta,cracha,resultado
07:02,portao,beto,ok
07:31,portao,eva,ok
07:40,sala-tecnica,eva,ok
09:15,secretaria,lia,ok
12:10,sala-tecnica,eva,ok
12:12,portao-campus-2,eva,ok
14:20,secretaria,lia,ok
19:47,sala-tecnica,visitante-07,negado
19:47,sala-tecnica,visitante-07,negado
19:48,sala-tecnica,visitante-07,negado
19:52,sala-tecnica,leo,ok
19:53,sala-tecnica,,porta aberta por mais de 60 s
```

Leo está de férias. O segundo campus fica a vinte minutos de carro. Um programa curto faz três perguntas:

```py porteiro.py
import csv
from collections import Counter

FERIAS = {"leo"}
MINUTOS_ENTRE_CAMPI = 20

def minutos(h):
    a, b = h.split(":")
    return int(a) * 60 + int(b)

linhas = list(csv.DictReader(open("portas.csv")))
ultimo = {}
for l in linhas:
    quem, local = l["cracha"], "campus 2" if "campus-2" in l["porta"] else "campus 1"
    if l["resultado"] == "ok":
        if quem in FERIAS:
            print(f"{l['hora']}  crachá de {quem} usado durante as férias ({l['porta']})")
        if quem in ultimo:
            antes, onde = ultimo[quem]
            if onde != local and minutos(l["hora"]) - antes < MINUTOS_ENTRE_CAMPI:
                print(f"{l['hora']}  {quem} em dois campi com {minutos(l['hora']) - antes} min de diferença")
        ultimo[quem] = (minutos(l["hora"]), local)
    elif "aberta" in l["resultado"]:
        print(f"{l['hora']}  {l['porta']}: {l['resultado']}")

for (quem, porta), n in Counter((l["cracha"], l["porta"]) for l in linhas if l["resultado"] == "negado").items():
    if n >= 3:
        print(f"       {quem} insistiu {n} vezes em {porta}")
```

O resultado:

```text saída
12:12  eva em dois campi com 2 min de diferença
19:52  crachá de leo usado durante as férias (sala-tecnica)
19:53  sala-tecnica: porta aberta por mais de 60 s
       visitante-07 insistiu 3 vezes em sala-tecnica
```

Leia a noite em ordem: um visitante tenta três vezes, minutos depois o crachá de quem está de férias abre a porta, e ela fica aberta. Cada linha, sozinha, tem desculpa. Juntas, pedem uma visita agora.

O caso do meio-dia pode ser só o relógio errado do segundo campus. Ou dois crachás iguais, assunto do [próximo artigo](/conceitos/rfid-e-nfc).

## Pendrive no estacionamento

Alguém acha um pendrive com a etiqueta *Notas finais*. A curiosidade é humana, e é com ela que contam.

O risco não é só o arquivo. Um aparelho com cara de pendrive pode se apresentar ao computador como **teclado** e digitar sozinho. Antivírus que olha arquivos não vê isso.

- **Para as pessoas:** achou, entregue à TI, sem conectar. Sem bronca e com um obrigado.
- **Para as máquinas:** bloqueie o que não é esperado.

No Linux, o **USBGuard** trabalha com lista de permitidos. O comando `usbguard generate-policy` cria a lista a partir do que já está ligado, e o resto fica bloqueado. A documentação da Red Hat mostra a regra que aceita só armazenamento e recusa o que também se diz teclado:

```text rules.conf
allow with-interface equals { 08:*:* }
reject with-interface all-of { 08:*:* 03:00:* }
reject with-interface all-of { 08:*:* 03:01:* }
```

O número `08` é a classe *armazenamento* e o `03` é a classe *teclado e mouse*. No Windows, a mesma ideia está nas políticas de instalação de dispositivos.

## Lista para uma volta pela escola

- [ ] A porta da sala técnica fecha sozinha e tranca.
- [ ] A lista de quem entra nela cabe em uma mão e foi revista este ano.
- [ ] Crachá de quem saiu foi desligado **no mesmo dia**.
- [ ] Tomadas de rede de áreas públicas estão desativadas.
- [ ] Notebooks têm disco cifrado, e telas bloqueiam em poucos minutos.
- [ ] Papel com dado pessoal vai para o triturador, não para o cesto.
- [ ] Água, calor e fumaça na sala dos servidores têm sensor. Eles derrubam mais servidor que espião.

> [!nao] Teste de porta também precisa de autorização
>
> Avaliar a entrada de um prédio só com contrato, escopo, datas e uma carta assinada no bolso, com telefone de quem autorizou. Sem isso, é invasão, mesmo com boa intenção.

> [!atencao] Leia o registro uma vez por mês
>
> Quinze minutos bastam. Procure três coisas: crachá de quem não estava, insistência e porta aberta.

## Fontes

- [Red Hat: usar o USBGuard](https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/7/html/security_guide/sec-using-usbguard)
- [CIS Controls v8.1](https://www.cisecurity.org/controls)
