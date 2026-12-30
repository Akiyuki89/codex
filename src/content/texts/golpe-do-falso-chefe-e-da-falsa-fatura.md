> [!definicao]
>
> No **golpe do falso chefe**, alguém se passa por uma pessoa de comando e pede um pagamento. No da **falsa fatura**, se passa por um fornecedor e avisa que a conta mudou. Em inglês, os dois são chamados de **BEC** (*Business Email Compromise*).

> [!analogia] O recado de que mudou a conta do aluguel
>
> Todo mês você deposita para seu Antônio. Um dia chega um recado, com o nome dele, dizendo que agora é outra conta. Tudo combina: o valor, o dia, o jeito. Só que seu Antônio está no quintal, e não sabe de recado nenhum.

```animacao
conta-do-aluguel
```

## O tamanho

Em 2025, o centro de denúncias do FBI recebeu cerca de 24.700 queixas desse tipo, somando perto de **US$ 3 bilhões**. Poucos golpes rendem tanto por vítima. E são só os casos denunciados ali.

## Duas portas de entrada

| Como | O que se vê | O que barra |
| --- | --- | --- |
| **Imitar** o endereço | domínio parecido, ou nome certo com e-mail errado | aviso de “externo”, DMARC, atenção |
| **Invadir** a caixa de verdade | mensagem do endereço **real**, na conversa **real** | só o processo |

A segunda é a perigosa. Quem entrou na caixa do fornecedor lê durante semanas, aprende os nomes e espera a fatura certa. A mensagem que chega **é** do endereço dele. Nenhum treino de “olhe o remetente” resolve.

## A regra que resolve

> Mudança de dado bancário só vale depois de uma ligação **nossa**, para o número que **já estava** no cadastro.

Três detalhes a sustentam:

- a ligação é **sua**, nunca a que você recebe;
- o número vem do contrato ou do cadastro, nunca da mensagem;
- vale para **todo mundo**, inclusive a direção. Marta assinou, e disse isso na frente de todos.

## Pôr a regra no sistema

Regra que depende de memória falha na sexta à tarde. Aqui o programa de pagamentos compara cada fatura com o cadastro:

```text cadastro.csv
fornecedor,conta,conferida_por,conferida_em
Papelaria Sol,0001-11111,lia,2026-02-10
Gráfica Lua,0002-22222,beto,2026-03-04
```

```text faturas.csv
numero,fornecedor,conta,valor,pedido_por,aprovado_por
301,Papelaria Sol,0001-11111,850,lia,marta
302,Gráfica Lua,0009-98765,12400,beto,marta
303,Papelaria Sol,0001-11111,7200,lia,lia
304,Oficina Nova,0005-55555,3100,beto,marta
```

```py trava.py
import csv

cadastro = {l["fornecedor"]: l["conta"] for l in csv.DictReader(open("cadastro.csv"))}
LIMITE = 5000

for f in csv.DictReader(open("faturas.csv")):
    motivos = []
    if f["fornecedor"] not in cadastro:
        motivos.append("fornecedor sem cadastro conferido")
    elif f["conta"] != cadastro[f["fornecedor"]]:
        motivos.append("conta diferente do cadastro: LIGAR para o número antigo")
    if int(f["valor"]) > LIMITE and f["pedido_por"] == f["aprovado_por"]:
        motivos.append("acima do limite e aprovada por quem pediu")
    print(f["numero"], "RETIDA: " + "; ".join(motivos) if motivos else "liberada")
```

O resultado:

```text saída
301 liberada
302 RETIDA: conta diferente do cadastro: LIGAR para o número antigo
303 RETIDA: acima do limite e aprovada por quem pediu
304 RETIDA: fornecedor sem cadastro conferido
```

A 302 é o golpe clássico. Repare que a direção **aprovou**. A pessoa que aprova também recebeu a mensagem convincente. O que pegou foi a comparação.

## Sinais no pedido

- conta nova, em nome de outra empresa ou de pessoa física;
- “não consigo falar agora, resolva por aqui”;
- pedido de sigilo, perto do fim do expediente ou de feriado;
- quebra do caminho normal: sem ordem de compra, direto a quem paga.

## Sinais nos registros

- regra na caixa que move ou apaga mensagens com “fatura” ou “pagamento”;
- entrada de outro país na conta de quem cuida do dinheiro;
- autorização dada a um aplicativo desconhecido;
- domínio parecido com o seu, registrado há pouco.

## Se o dinheiro saiu

1. **Banco, agora.** Peça o bloqueio e a devolução por fraude. No Pix existe o [MED](/conceitos/golpes-brasileiros-pix-whatsapp-e-falsa-central).
2. Guarde a mensagem original com cabeçalhos. Não apague a caixa.
3. Trate como [conta de e-mail invadida](/conceitos/conta-de-e-mail-invadida) até provar o contrário.
4. Avise o fornecedor por telefone. Talvez outros clientes dele estejam pagando.
5. Boletim de ocorrência, com os comprovantes.

- [ ] Regra da ligação escrita e assinada pela direção.
- [ ] Duas pessoas diferentes em valores altos.
- [ ] MFA resistente a phishing no financeiro e na diretoria.
- [ ] Encaminhamento automático para fora desligado.
- [ ] Telefone do banco para fraude, impresso.

> [!nao] Dados de exemplo
>
> Empresas, contas e valores são inventados. O número do FBI cobre denúncias feitas aos Estados Unidos, e não o Brasil inteiro.

> [!atencao] Teste a sua própria regra
>
> Pergunte a quem paga: “se eu mandar mensagem agora pedindo para mudar uma conta, o que você faz?” A resposta certa é “te ligo”. Agradeça quando ligarem.

## Fontes

- [FBI IC3: relatório anual de 2025](https://www.ic3.gov/AnnualReport/Reports/2025_IC3Report.pdf)
- [ATT&CK T1534 e T1566](https://attack.mitre.org/techniques/T1566/)
