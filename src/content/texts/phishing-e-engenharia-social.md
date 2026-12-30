> [!definicao]
>
> **Engenharia social** é levar uma pessoa a fazer algo que ajuda o golpista: clicar, pagar, contar um código. **Phishing** é a forma mais comum, por mensagem que finge ser de alguém conhecido.

> [!analogia] A fantasia de entregador
>
> Boné, caixa na mão e pressa. O porteiro já viu aquilo cem vezes e abre sem pensar. Ele não é bobo. Está fazendo o que faz todo dia, e a fantasia foi escolhida para caber exatamente na rotina dele.

```animacao
fantasia-de-entregador
```

## Os nomes

| Nome | Chega por |
| --- | --- |
| *Phishing* | e-mail, para muita gente |
| *Spear phishing* | e-mail, feito para **uma** pessoa |
| *Smishing* | SMS ou aplicativo de mensagem |
| *Vishing* | ligação |
| *Quishing* | QR code, em papel ou imagem |

No [ATT&CK](/conceitos/mitre-attack) a família é a técnica **T1566**, dentro de “acesso inicial”.

## Por que funciona

O golpe não vence um raciocínio. Ele evita que o raciocínio aconteça. As alavancas são poucas:

| Alavanca | O que ela faz | O antídoto |
| --- | --- | --- |
| **Urgência** | corta o tempo de pensar | regra escrita: nada urgente por mensagem |
| **Autoridade** | “se foi a direção que pediu…” | confirmar por outro canal é bem-visto, com todos |
| **Medo** | conta bloqueada, multa, processo | abrir o site oficial por conta própria |
| **Prêmio** | algo bom demais, por tempo curto | desconfiar do que você não pediu |
| **Segredo** | isola a pessoa de quem ajudaria | segredo é o sinal mais forte de todos |

Quando duas aparecem juntas, pare. Não precisa ter certeza de que é golpe. Basta sair daquela mensagem e chegar ao assunto por outro caminho.

## Sinais que envelheceram

**Português ruim** já foi pista. Com texto gerado por computador, mensagens falsas saem impecáveis. **O cadeado** do navegador também não prova nada: ele diz que a conversa é cifrada, não que o dono do site é honesto.

O que ainda vale: o pedido é estranho? O endereço é o certo? Você esperava por isso?

## Ler um endereço

O nome que manda é o que fica **logo antes da primeira barra**, lido da direita para a esquerda. O resto é enfeite.

```py dono.py
from urllib.parse import urlsplit

NOSSOS = {"escola.example"}

for url in [
    "https://portal.escola.example/entrar",
    "https://escola.example.acesso-seguro.example/entrar",
    "https://escola-portal.example/entrar",
    "https://escola.example@outro-lugar.example/entrar",
]:
    host = urlsplit(url).hostname
    dono = ".".join(host.split(".")[-2:])
    print(f"{'nosso ' if dono in NOSSOS else 'ALHEIO'}  dono: {dono:<24} {url}")
```

O resultado:

```text saída
nosso   dono: escola.example           https://portal.escola.example/entrar
ALHEIO  dono: acesso-seguro.example    https://escola.example.acesso-seguro.example/entrar
ALHEIO  dono: escola-portal.example    https://escola-portal.example/entrar
ALHEIO  dono: outro-lugar.example      https://escola.example@outro-lugar.example/entrar
```

A palavra “escola” aparece nos quatro. Só o primeiro é da escola. No celular o endereço quase some, e por isso o hábito mais seguro é outro: **não entrar por link**. Digite o endereço ou use o favorito.

O programa acima olha só as duas últimas partes. Em endereços `.com.br` seriam três, e programas sérios usam a *Public Suffix List* para acertar.

## Barreiras que funcionam depois do clique

Alguém vai clicar. Planeje para isso:

1. **Passkey ou chave física.** Elas só respondem ao endereço verdadeiro. Em um site falso, não há o que digitar. É o que se chama de [MFA resistente a phishing](/conceitos/passkeys-por-dentro).
2. **[SPF, DKIM e DMARC](/conceitos/spf-dkim-e-dmarc)**, para que ninguém envie com o seu domínio exato.
3. **Gerenciador de senhas.** Se ele não oferece a senha, o endereço está errado.
4. **Dupla aprovação** em pagamento e em troca de dado bancário.
5. **Privilégio pequeno.** A conta que caiu alcança pouco.

## O que revela no registro

- entrada de lugar ou aparelho inédito, minutos após uma mensagem;
- **regra nova** de encaminhamento na caixa de e-mail;
- domínio criado há poucos dias recebendo visitas de vários computadores;
- a mesma mensagem para muita gente, com remetente inédito.

## “Cliquei. E agora?”

- [ ] Avise já, sem apagar a mensagem.
- [ ] Digitou a senha? Troque pelo site verdadeiro, em outro aparelho.
- [ ] Encerre as outras sessões abertas.
- [ ] Informou cartão ou pagou? Ligue para o banco pelo número do cartão.
- [ ] Abriu um arquivo? Desligue da rede e não desligue o aparelho.

O time responde com “obrigado por avisar”. Quem leva bronca uma vez, esconde a próxima. E a próxima é a que importa.

> [!nao] Sem modelos prontos
>
> De propósito, não há aqui exemplos de mensagens falsas para copiar. Para praticar o reconhecimento, use as salas de phishing do TryHackMe ou o teste do Google.

> [!atencao] Uma frase para a família
>
> “Se tiver pressa e segredo, desliga e me liga.” Cabe em um bilhete na geladeira e cobre a maior parte dos golpes deste módulo.

## Fontes

- [CERT.br: cartilha, phishing e outros golpes](https://cartilha.cert.br/)
- [CISA: reconhecer e denunciar phishing](https://www.cisa.gov/secure-our-world/recognize-and-report-phishing)
- [ATT&CK T1566](https://attack.mitre.org/techniques/T1566/)
