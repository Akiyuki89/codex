> [!definicao]
>
> **Comunidade** é o conjunto de grupos, encontros e canais em que pessoas da área trocam o que sabem. **Inglês técnico** é uma fatia pequena do idioma, com vocabulário repetido, suficiente para ler um alerta e escrever um relatório.

> [!analogia] O campinho do bairro
>
> Na primeira vez você fica na grade, olhando. Na terceira, alguém pede para buscar a bola. Na quinta falta um, e chamam pelo seu nome. Ninguém perguntou se você joga bem. Você só estava sempre lá.

```animacao
campinho-do-bairro
```

## Inglês: por onde começa quem não sabe

Alertas de falha, manuais e quase toda ferramenta saem primeiro em inglês. A boa notícia: o texto técnico é repetitivo. Peguei um aviso de segurança de exemplo e contei:

```text aviso.txt
A vulnerability in the login page allows a remote attacker to bypass authentication.
The attacker could send a crafted request to the server. A successful request could allow
the attacker to read files on the server. The vendor has released an update that fixes
this vulnerability. There is no workaround. Users should update to the fixed release.
The vulnerability affects all versions before release 4.2. The server must be restarted
after the update. An attacker must have network access to the server.
```

```py conta.py
import re
from collections import Counter

palavras = re.findall(r"[a-z]+", open("aviso.txt").read().lower())
n = Counter(palavras)
print(f"{len(palavras)} palavras no texto, {len(n)} diferentes")
top = [p for p, q in n.most_common(20)]
print(f"as 20 mais comuns cobrem {sum(n[p] for p in top) / len(palavras):.0%} do texto")
print("repetidas e úteis:", ", ".join(p for p, q in n.most_common() if q > 1 and len(p) > 4))
```

O resultado:

```text saída
81 palavras no texto, 49 diferentes
as 20 mais comuns cobrem 64% do texto
repetidas e úteis: attacker, server, vulnerability, update, could, request, release
```

Meia dúzia de palavras se repete o tempo todo. Faça uma lista própria e dobre-a por mês. Quatro tiras rápidas:

| Em inglês | Quer dizer | Cuidado |
| --- | --- | --- |
| *could allow* | poderia permitir | possibilidade, não fato |
| *workaround* | contorno enquanto não há correção | não é conserto |
| *exploited in the wild* | já usado em ataques reais | corra |
| *actually* | na verdade | não é “atualmente” |

Um caminho de seis meses, vinte minutos por dia:

1. **ler** um aviso curto, com dicionário, e resumir em português;
2. **ouvir** palestras com legenda em inglês;
3. **escrever** o README dos seus projetos nas duas línguas;
4. **falar** consigo, em voz alta, explicando o projeto. É estranho e funciona.

Tradutor automático ajuda. Leia o original primeiro e use a tradução para conferir. E não cole nele nada confidencial do trabalho.

## Onde estão as pessoas

**Eventos.** O Brasil tem uma cena antiga e ativa. Estes nomes aparecem todo ano. Datas mudam, então confira no site de cada um:

| Evento | Jeito | Para quem está começando |
| --- | --- | --- |
| **BSides** (várias cidades) | feito pela comunidade, ingresso barato ou gratuito | o melhor primeiro evento |
| **H2HC**, em São Paulo | técnico e profundo | vá pela conversa de corredor |
| **Nullbyte**, na Bahia | técnico, tamanho humano | ótimo para conhecer gente |
| **Mind The Sec** | corporativo, com expositores | bom para ver o mercado |
| **GTS**, do NIC.br | operação de redes e segurança, transmitido pela internet | assista de casa |

**Grupos.** Hackerspaces (o Garoa, em São Paulo, é um dos mais antigos), encontros locais da OWASP, times universitários de CTF, grupos de mulheres e de pessoas negras em segurança, canais por região. Procure o da sua cidade antes do mais famoso.

**Leitura.** As cartilhas do CERT.br são em português, gratuitas e bem escritas. Servem para estudar e para mandar à família.

## O primeiro evento, para quem é tímido

- [ ] Escolha **duas** palestras. O resto do dia é para respirar.
- [ ] Leve uma pergunta pronta: *“como você começou?”*. Todo mundo gosta de responder.
- [ ] Sente ao lado de alguém que também está sem companhia.
- [ ] Ofereça-se como **voluntário** na próxima edição. Você entra de graça, conhece quem organiza e tem uma função, o que resolve o problema de não saber onde pôr as mãos.
- [ ] No dia seguinte, mande uma mensagem curta a uma pessoa: *“gostei do que você disse sobre X, tentei em casa e deu nisto”*.

Precisa de acessibilidade, creche ou preço social? Escreva à organização. Muitos eventos têm e anunciam mal.

## Segurança em evento de segurança

A fama de rede perigosa é maior que o risco, e o cuidado é pouco: aparelho atualizado, internet do próprio celular, Bluetooth desligado se não usar, nada de pendrive de brinde. Não fotografe crachá nem tela de ninguém sem pedir.

E cuidado com pessoas também. Evento sério tem código de conduta e alguém para receber queixa. Se não tiver, prefira outro.

## A palestra de quinze minutos

Você não precisa ser especialista. Precisa ter resolvido uma coisa há pouco tempo, quando ainda lembra onde doía. Formato que funciona:

1. o problema, em uma frase;
2. o que tentei e não deu;
3. o que deu;
4. o que eu faria diferente.

Isso é o seu [portfólio](/conceitos/portfolio-laboratorio-relatorios-e-ctfs), em voz alta. Encontros pequenos vivem procurando quem fale.

## Pedir ajuda bem

| Assim é difícil | Assim respondem |
| --- | --- |
| “alguém me ajuda com SIEM?” | “meu Wazuh não recebe do agente. Já vi porta e certificado. O log diz X. Onde olho?” |
| “me indica para uma vaga?” | “vi a vaga Y. Fiz este projeto parecido. Faz sentido eu tentar?” |

Mostre o que tentou, agradeça e volte para contar o fim. Quase ninguém volta, e quem volta é lembrado.

> [!nao] Curadoria, não ranking
>
> A lista de eventos é um ponto de partida, sem patrocínio. Se o da sua cidade não está aqui, ele provavelmente é o melhor para você.

> [!atencao] Um por trimestre
>
> Um evento, presencial ou não, a cada três meses. Quatro no ano já fazem você reconhecer rostos.

## Fontes

- [CERT.br: Cartilha de Segurança para Internet](https://cartilha.cert.br/)
- [H2HC](https://www.h2hc.com.br/)
- [GTS, do NIC.br](https://gts.nic.br/)
