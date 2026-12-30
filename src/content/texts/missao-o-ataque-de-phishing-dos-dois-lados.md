> [!definicao]
>
> Nesta **missão** você recebe quatro registros de uma manhã e responde a uma pergunta: *de quem é a conta usada por outra pessoa, e o que ela já fez?* O texto da mensagem falsa não aparece aqui, porque não faz falta para defender.

> [!analogia] O bilhete falso que passou pela classe
>
> Doze alunos receberam o papel. Dois abriram. Uma aluna respondeu e contou onde fica a chave do armário. A professora não faz sermão para os doze. Vai primeiro ao armário, depois à aluna, e só então quer saber por onde o papel entrou.

```animacao
bilhete-falso-na-classe
```

## O que cada lado precisa

Olhar o golpe como uma corrente ajuda mais do que decorar “sinais de phishing”. Cada elo é uma chance de parar:

| Quem ataca precisa que | Quem defende pode |
| --- | --- |
| a mensagem chegue | recusar remetente falso (DMARC) |
| alguém clique | avisar em mensagens de fora, bloquear endereço recém-criado |
| a pessoa digite a senha | usar passkey, que não funciona em site falso |
| a senha funcione | exigir segundo fator resistente a phishing |
| ninguém perceba | avisar em entrada estranha e em regra nova de e-mail |
| haja tempo | ter um botão “denunciar” e alguém do outro lado |

## 9h20: Lia aperta o botão

Lia denunciou a mensagem. Bom começo: uma denúncia vale por todas as outras. Este é o cabeçalho, sem o texto:

```text recebido.eml
Return-Path: <aviso@portal-escola-login.example>
Authentication-Results: mx.escola.example; spf=pass smtp.mailfrom=portal-escola-login.example; dkim=none; dmarc=fail header.from=escola.example
From: "Secretaria" <secretaria@escola.example>
Reply-To: retorno@portal-escola-login.example
To: lia@escola.example
Date: Tue, 12 Jan 2027 08:58:10 -0300
Subject: [assunto removido]
Message-ID: <7731@portal-escola-login.example>

[texto removido]
```

```py cabecalho.py
import email
from email.utils import parseaddr

m = email.message_from_file(open("recebido.eml"))

def dominio(campo):
    return parseaddr(m[campo])[1].split("@")[-1]

print("diz ser de:     ", dominio("From"))
print("saiu de:        ", dominio("Return-Path"))
print("resposta vai a: ", dominio("Reply-To"))
for parte in m["Authentication-Results"].split(";")[1:]:
    print("  ", parte.split()[0])
```

O resultado:

```text saída
diz ser de:      escola.example
saiu de:         portal-escola-login.example
resposta vai a:  portal-escola-login.example
   spf=pass
   dkim=none
   dmarc=fail
```

O SPF passou, e isso engana. Ele conferiu o domínio de **quem entregou**, que é do golpista mesmo. O DMARC compara com o nome que a pessoa **vê**, e falhou. A mensagem só entrou porque a política da escola ainda era *observar* (`p=none`).

## Pergunta 1: quem recebeu e quem clicou?

```text correio.csv
hora,para,remetente
08:58,ana.p@escola.example,portal-escola-login.example
08:58,beto@escola.example,portal-escola-login.example
08:58,lia@escola.example,portal-escola-login.example
08:58,davi@escola.example,portal-escola-login.example
08:59,duda@escola.example,portal-escola-login.example
09:02,marta@escola.example,fornecedor-papel.example
```

```text navegacao.csv
hora,pessoa,metodo,site,bytes_enviados
09:03,davi,GET,portal-escola-login.example,412
09:04,davi,GET,papelaria.example,388
09:06,beto,GET,portal-escola-login.example,409
09:07,beto,POST,portal-escola-login.example,655
09:10,duda,GET,portal.escola.example,501
```

(São doze destinatários. Mostro uma parte para caber.)

```bash
grep portal-escola-login navegacao.csv
```

```text saída
09:03,davi,GET,portal-escola-login.example,412
09:06,beto,GET,portal-escola-login.example,409
09:07,beto,POST,portal-escola-login.example,655
```

`GET` é abrir a página. `POST` é **enviar** alguma coisa. Davi abriu e fechou. Beto abriu e, um minuto depois, mandou 655 bytes: um formulário. Não é prova absoluta, mas é a ele que se liga primeiro.

## Pergunta 2: a senha já foi usada?

```text entradas.json
{"hora":"07:55","conta":"beto","ip":"10.20.1.14","pais":"BR","fator":"aplicativo","resultado":"ok"}
{"hora":"09:09","conta":"beto","ip":"203.0.113.77","pais":"NL","fator":"codigo-sms","resultado":"ok"}
{"hora":"09:12","conta":"davi","ip":"10.20.1.31","pais":"BR","fator":"aplicativo","resultado":"ok"}
{"hora":"09:25","conta":"lia","ip":"203.0.113.77","pais":"NL","fator":"","resultado":"senha errada"}
```

```text acoes.json
{"hora":"08:10","conta":"beto","acao":"enviar","alvo":"cardapio da semana"}
{"hora":"09:11","conta":"beto","acao":"criar-regra","alvo":"se contiver 'senha' ou 'banco', mover para RSS e marcar como lida"}
{"hora":"09:13","conta":"beto","acao":"autorizar-aplicativo","alvo":"PDF Facil Leitor"}
{"hora":"09:15","conta":"beto","acao":"buscar","alvo":"nota fiscal pagamento"}
```

```bash
jq -r 'select(.pais != "BR") | [.hora,.conta,.ip,.fator,.resultado] | @tsv' entradas.json
echo ---
jq -r 'select(.conta == "beto" and .hora >= "09:09") | [.hora,.acao,.alvo] | @tsv' acoes.json
```

```text saída
09:09	beto	203.0.113.77	codigo-sms	ok
09:25	lia	203.0.113.77		senha errada
---
09:11	criar-regra	se contiver 'senha' ou 'banco', mover para RSS e marcar como lida
09:13	autorizar-aplicativo	PDF Facil Leitor
09:15	buscar	nota fiscal pagamento
```

Dois minutos. Beto enviou o formulário às 9h07 e a conta foi aberta de outro país às 9h09, **com segundo fator**. O código do SMS também foi digitado na página falsa e repassado na hora. É por isso que código não basta contra phishing.

E veja o que a pessoa fez lá dentro:

1. uma **regra** que esconde avisos sobre senha e banco, para o Beto não perceber;
2. a autorização de um **aplicativo**, que continua com acesso mesmo se a senha mudar;
3. uma busca por **pagamentos**. O próximo passo provável é um boleto trocado.

A Lia aparece na lista também: tentaram a conta dela e a senha estava errada.

## Pergunta 3: o que fazer, e em que ordem?

Tente responder antes de ler. A ordem importa mais que a lista.

| Ordem | Ação | Por quê agora |
| --- | --- | --- |
| 1 | **encerrar todas as sessões** do Beto e bloquear a entrada | a pessoa está lá dentro |
| 2 | trocar a senha e o segundo fator | sem isso ela volta |
| 3 | tirar o acesso do aplicativo e a regra escondida | são as duas portas dos fundos |
| 4 | avisar financeiro e fornecedores, por telefone | o golpe do boleto vem a seguir |
| 5 | apagar a mensagem das outras caixas e bloquear o domínio | alguém ainda vai clicar |
| 6 | ligar para o Davi e para a Lia | conferir, agradecer |
| 7 | ver o que foi lido na caixa | se há dado pessoal, avaliar o [aviso à ANPD](/conceitos/comunicar-a-anpd) |

Erro comum: trocar a senha e ir embora. O aplicativo autorizado às 9h13 continuaria lendo tudo.

E o Beto? Ele precisa ouvir, na primeira frase, *“obrigado por contar”*. Quem leva bronca não liga na próxima vez.

## A corrente, de novo

Volte à primeira tabela com os horários na mão:

- DMARC em `p=reject`: a mensagem das 8h58 **não entrava**;
- passkey no lugar de senha e SMS: o formulário das 9h07 **não teria o que levar**, porque a chave só responde ao endereço verdadeiro;
- aviso de país incomum: a entrada das 9h09 tocaria **antes** da regra das 9h11;
- aplicativos só com aprovação da TI: a porta das 9h13 **não abriria**.

Nenhuma delas depende de o Beto ser mais esperto.

- [ ] Um botão de denunciar, e resposta em minutos.
- [ ] DMARC avançando até `reject`, com calma, conferindo os relatórios.
- [ ] Passkey para direção, secretaria e financeiro primeiro.
- [ ] Alerta para regra de caixa que move ou encaminha mensagens.
- [ ] Mudança de conta bancária só com ligação para número conhecido.

> [!nao] Dados inventados, análise real
>
> Pessoas, domínios e endereços são de exemplo. Os comandos rodaram sobre esses arquivos. Para treinar a investigação com caixas de verdade, o TryHackMe tem salas de análise de phishing.

> [!atencao] Guarde a pergunta certa
>
> Não é “quem caiu?”. É “quem precisa de ajuda nos próximos dez minutos?”

## Fontes

- [CISA: autenticação resistente a phishing](https://www.cisa.gov/sites/default/files/publications/fact-sheet-implementing-phishing-resistant-mfa-508c.pdf)
- [DMARC.org](https://dmarc.org/)
