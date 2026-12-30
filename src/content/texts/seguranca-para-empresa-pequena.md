> [!definicao]
>
> Este artigo junta o curso em um plano para quem tem **pouca gente, pouco dinheiro e nenhum setor de tecnologia**: a padaria, o consultório, a escolinha, a loja. Dez ações, na ordem em que mais protegem.

> [!analogia] Fechar a padaria à noite
>
> Ninguém contrata um segurança armado para a padaria. Mas todo mundo apaga o forno, tranca a porta, leva o dinheiro do caixa e deixa o telefone do vizinho. São cinco minutos, sempre na mesma ordem, e evitam quase tudo o que costuma acontecer.

```animacao
fechar-a-padaria
```

## “Mas quem vai me atacar?”

Ninguém escolheu você. Programas testam senhas vazadas em milhões de contas, sem saber de quem são. Os golpes que mais atingem os pequenos são três: **pagamento desviado**, **conta de mensagens ou de rede social tomada** e **arquivos sequestrados**.

## As dez, em ordem

| | Ação | Custo | Tempo |
| --- | --- | --- | --- |
| 1 | segundo fator no **e-mail**, no banco e nas redes | grátis | 1 hora |
| 2 | regra do pagamento (abaixo) | grátis | 10 min |
| 3 | cópia automática que não fica ligada ao computador | baixo | 2 horas |
| 4 | atualização automática em tudo, inclusive no celular | grátis | 1 hora |
| 5 | gerenciador de senhas para a equipe | baixo | 1 tarde |
| 6 | conta própria para cada pessoa; nada de “caixa1” | grátis | 1 tarde |
| 7 | quem sai perde o acesso no mesmo dia | grátis | uma lista |
| 8 | Wi-Fi de clientes separado do da casa | grátis | 30 min |
| 9 | celular com senha e localização remota | grátis | 10 min cada |
| 10 | folha do “deu problema” na parede | grátis | 30 min |

Fez as três primeiras? Já está à frente da maioria. Se o dia só tem uma hora, é a primeira: quem toma o seu **e-mail** redefine a senha de todo o resto.

## A regra do pagamento

:::nota
**Mudou a conta para depósito, ou é urgente e secreto? Ligue para um número que você já tinha.** Vale para fornecedor, para o chefe e para a voz da própria filha.
:::

Uma frase, colada ao lado do computador. A inteligência artificial imita voz e escrita muito bem; ela não atende o telefone antigo do seu fornecedor.

## A cópia

- **O quê**: vendas, clientes, notas fiscais, fotos dos produtos.
- **Onde**: em um serviço de nuvem com **histórico de versões** e, uma vez por semana, em um disco que se **desliga** e guarda em casa.
- **Teste**: no primeiro dia do mês, abra um arquivo da cópia. Cinco minutos.

A pasta sincronizada, sozinha, não é cópia: se o arquivo for estragado aqui, estraga lá também.

## Três números para começar

Responda com sinceridade:

```py nota.py
RESPOSTAS = {
    "Segundo fator no e-mail": True,
    "Segundo fator no banco": True,
    "Todos sabem a regra do pagamento": False,
    "Cópia automática": True,
    "Já abri um arquivo da cópia": False,
    "Atualização automática ligada": True,
    "Senhas diferentes em cada lugar": False,
    "Cada pessoa com a sua conta": False,
    "Quem saiu perdeu o acesso": True,
    "Folha na parede": False,
}
feitas = sum(RESPOSTAS.values())
print(f"{feitas} de {len(RESPOSTAS)}")
print("próxima:", next(q for q, ok in RESPOSTAS.items() if not ok))
```

O resultado:

```text saída
5 de 10
próxima: Todos sabem a regra do pagamento
```

A lista está em ordem. Faça **a próxima**, e só ela, esta semana.

## A folha na parede

```text folha.md
DEU PROBLEMA?   Respire. Avisar logo é o que mais ajuda. Ninguém será punido.
1. Tela estranha pedindo dinheiro?  Tire o cabo da internet. NÃO desligue o computador.
2. Pagou para a conta errada?       Ligue para o banco AGORA e peça a devolução do Pix (MED).
3. Perdeu a conta de mensagens?     Avise os clientes por outro meio. Recupere pelo aplicativo.
4. Ligue: Bete, dona ______________   Técnico ______________   Banco ______________
5. Anote a hora e o que apareceu. Tire foto da tela.
6. Boletim de ocorrência: site da polícia civil do estado.
```

O **MED** é o mecanismo do Banco Central para pedir devolução de Pix em caso de golpe. Quanto antes, maior a chance.

## E a LGPD?

Vale para a padaria também, com regras mais leves. O mínimo:

- pedir só o necessário no cadastro de fidelidade;
- não passar a lista de clientes adiante;
- ter um contato para quem quiser ver ou apagar os dados;
- registro simples do que guarda (a ANPD tem um modelo para pequenos).

## Contratando ajuda

O técnico que cuida de tudo tem **todas** as chaves. Combine: ele usa uma conta própria, a senha principal fica com a dona, em envelope lacrado, e há um papel dizendo o que acontece quando ele sair. Mais em [risco de fornecedores](/conceitos/risco-de-fornecedores).

Desconfie de quem começa vendendo equipamento caro sem perguntar pelas cópias.

## Um mês

- [ ] Semana 1: segundo fator e regra do pagamento
- [ ] Semana 2: cópia e o primeiro teste
- [ ] Semana 3: atualizações, contas próprias e Wi-Fi separado
- [ ] Semana 4: gerenciador de senhas e folha na parede
- [ ] Todo dia 1º: abrir um arquivo da cópia

> [!nao] Um computador para tudo
>
> O mesmo aparelho paga as contas, imprime o pedido do cliente que chega em um pendrive e roda o jogo do sobrinho. Se só puder separar uma coisa, separe o **banco**: use o celular, atualizado, só para isso.

> [!atencao] Dois donos do assunto
>
> Escolha duas pessoas, e não uma. Quando a que sabe estiver de férias, é quando vai acontecer.
