> [!definicao]
>
> A **autorização por escrito** é o documento em que o dono de um sistema permite um teste, com **limites**. É o que diferencia um profissional de um invasor, mesmo quando os dois digitam a mesma coisa.

> [!analogia] A autorização da excursão
>
> A turma vai ao **museu**. Não basta o aluno dizer “minha mãe deixou”. Vai uma folha, com o **lugar**, o **dia**, o **horário** de volta, o **telefone** e a **assinatura** de quem pode assinar. Assinatura do primo não vale. E a folha diz **museu**. Se no caminho alguém propõe uma cachoeira, a resposta é simples: não está na folha.

```animacao
autorizacao-da-excursao-cy
```

## O que a folha precisa ter

| Parte | Pergunta |
| --- | --- |
| **Quem autoriza** | Tem poder para isso? Nome, cargo, contato |
| **Quem testa** | Nomes de todas as pessoas |
| **O que** está dentro | Endereços, aplicações, contas |
| **O que** está fora | Tão importante quanto o de dentro |
| **Como** | O que é permitido e o que é proibido |
| **Quando** | Datas, horários, fuso |
| **Quem chamar** | Telefone que atende **durante** o teste |
| **Dados** | O que fazer com o que aparecer, e quando apagar |
| **Quando parar** | As situações que interrompem tudo |

## Um exemplo preenchido

A escola, o domínio e as pessoas são inventados:

```text autorizacao-portal.md
AUTORIZAÇÃO DE TESTE DE SEGURANÇA

Autorizo Eva Nunes e Leo Dias a testar a segurança dos sistemas
abaixo, nas condições deste documento.

DENTRO    homologacao.portal.example (cópia, com dados inventados)
FORA      portal.example (produção), e-mail, rede de alunos,
          sistema de cobrança, que é de outra empresa
PODE      navegar, usar as contas de teste, revisar configuração
NÃO PODE  derrubar serviço, enganar funcionários, alterar dados reais
QUANDO    12 a 16/01/2027, das 8h às 18h, horário de Brasília
CHAMAR    Rui Lima, (81) 0000-0000, durante todo o período
DADOS     nenhum dado pessoal sai do ambiente; notas do teste são
          cifradas e apagadas 30 dias depois do relatório
PARE SE   aparecer dado real, o serviço ficar lento, houver sinal
          de outro invasor, ou o Rui pedir

Marta Reis, diretora        Eva Nunes        Leo Dias
05/01/2027
```

Leia a linha **FORA** outra vez. O sistema de cobrança é de **outra empresa**. A diretora não pode autorizar o teste de algo que não é dela.

## Quem pode assinar

| Quem disse sim | Vale? |
| --- | --- |
| Diretora ou dona da empresa | Sim |
| Gerente com essa responsabilidade por escrito | Sim |
| Colega de equipe | Não |
| “O pessoal da TI falou que tudo bem” | Não |
| Quem alugou o servidor, para testar a **nuvem** em si | Não |

Provedores de nuvem publicam regras do que os clientes podem testar nos **próprios** recursos. Leia as do seu antes: algumas atividades são proibidas ou pedem aviso.

## Durante o teste

**O dia de trabalho**

```fluxo
Avise que começou
Confira: este endereço está na lista?
Anote hora, origem e o que fez
Achou algo grave? Avise já, não espere o relatório
Saiu do escopo sem querer? Pare e conte
Avise que terminou
```

O segundo passo parece bobo. Um endereço digitado errado leva você ao sistema de **outra pessoa**, e a autorização não cobre distração.

## Quando o pedido muda no meio

“Já que você está aí, dá uma olhada no servidor de e-mail?” Responda com simpatia e com papel: “Claro! Respondo a este e-mail com o acréscimo, e começo assim que a Marta confirmar.” Leva cinco minutos. Protege **os dois**.

- [ ] A folha está assinada por quem pode
- [ ] Eu a tenho comigo durante o teste
- [ ] Os contatos foram **testados** antes
- [ ] Todo mundo entendeu a lista FORA
- [ ] Existe uma cópia guardada com cada lado

E no seu próprio laboratório? Não precisa de carta. Vale escrever o escopo mesmo assim, como exercício, com as [regras do laboratório](/conceitos/regras-do-laboratorio).

> [!nao] Começar “enquanto a assinatura não chega”
>
> Se algo cair nesse intervalo, você estava testando **sem autorização**. A pressa do cliente não o protege. Use o tempo para preparar o ambiente e ler a documentação.

> [!atencao] Modelo é ponto de partida
>
> O exemplo ajuda a pensar, e não substitui um contrato. Em trabalho pago, um advogado deve cuidar de responsabilidade, sigilo e seguro. O papel mais importante é o que descreve o que acontece se der **errado**.
