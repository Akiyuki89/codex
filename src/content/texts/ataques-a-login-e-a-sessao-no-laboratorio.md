> [!definicao]
>
> Aqui, o laboratório serve para **reconhecer** quem insiste em entrar, em um log fictício, e para testar as defesas do **seu** portal. Não há ferramenta nem roteiro de ataque: há o rastro, a detecção e o conserto.

> [!analogia] Os cadeados do bicicletário
>
> No bicicletário há duzentos cadeados. Um sujeito fica **uma hora no mesmo**, girando números. Fácil de notar. Outro passa por **todos**, tentando só `1-2-3-4` em cada um. Mais discreto. O terceiro é um **grupo**: cada um chega com uma lista de senhas que as pessoas usaram **em outro lugar**, e testa uma só. Quem vigia só **um cadeado** pega o primeiro.

```animacao
cadeados-do-bicicletario-cy
```

## Três desenhos

| Nome | O que faz | O que aparece no log |
| --- | --- | --- |
| **Força bruta** | Muitas senhas, uma conta | Uma conta com dezenas de erros |
| **Password spraying** | Uma senha comum, muitas contas | Uma origem, muitas contas, um erro em cada |
| **Credential stuffing** | Pares de e-mail e senha vazados de outros sites | Muitas origens, muitas contas, erros demais **no total** |

O MITRE ATT&CK reúne os três na técnica [T1110](https://attack.mitre.org/techniques/T1110/).

## Encontrar no log

Criamos um log fictício, com movimento normal e os três desenhos no meio. O programa olha de três ângulos, em janelas de dez minutos:

```py logins.py (trecho)
            if por_conta[(j, conta)] == 20:
                achados.add((j, "muitas senhas em uma conta", conta))
            if len(por_ip[(j, ip)]) == 15:
                achados.add((j, "uma origem, muitas contas", ip))
    for j, (total, erros, ips) in geral.items():
        if total > 50 and erros / total > 0.6 and len(ips) > 40:
            achados.add((j, "muitas origens, muitas contas", f"{erros} erros de {total}, {len(ips)} endereços"))
```

O resultado:

```text
minuto  10  muitas senhas em uma conta       rui.lima
minuto  30  uma origem, muitas contas        203.0.113.20
minuto  40  muitas origens, muitas contas    142 erros de 194, 81 endereços
minuto  50  muitas origens, muitas contas    103 erros de 152, 81 endereços
```

No terceiro desenho, **nenhuma** conta e **nenhum** endereço chamam atenção sozinhos. Só a proporção geral denuncia. Os números 20, 15 e 60% servem a este log. Meça um mês normal do seu portal antes de escolher os seus.

## O que barra cada um

| Defesa | Força bruta | Spraying | Stuffing |
| --- | --- | --- | --- |
| Limite por conta | Sim | Não | Não |
| Limite por endereço | Sim | Sim | Pouco |
| Recusar senhas vazadas | Ajuda | **Sim** | **Sim** |
| MFA | Sim | Sim | Sim |
| **Passkey no lugar da senha** | **Sim** | **Sim** | **Sim** |

Para recusar senhas vazadas sem enviar a senha a ninguém, há o serviço [Pwned Passwords](https://haveibeenpwned.com/Passwords): o portal manda só os cinco primeiros caracteres do hash.

## Limitar sem trancar o dono

**Modelo mental.** Se cinco erros trancam a conta, qualquer pessoa consegue trancar a conta **de outra**, de propósito, no dia da matrícula.

**Como corrigir.** Em vez de trancar, **atrase** e peça mais uma prova:

**Tentativas demais**

```fluxo
Até 5 erros: normal
6 a 10: espera crescente
Mais de 10: exige segundo fator ou desafio
Aparelho já conhecido: segue livre
Avise a pessoa, uma vez
```

## E a sessão

Depois da porta, existe a pulseira. Dois cuidados que se testam em um minuto:

**Fixação de sessão.** Se o número da sessão é o mesmo **antes e depois** do login, alguém que o conhecia antes entra junto. O certo é o servidor criar outro no momento do login. Teste no seu portal, no [DevTools](/conceitos/ver-requisicoes-no-devtools):

- [ ] Anote o cookie antes de entrar
- [ ] Entre com uma conta de teste
- [ ] O valor **mudou**
- [ ] Saia, devolva o cookie antigo e recarregue: precisa pedir login

**Sessão que não morre.** O último item confere se o “sair” apaga a sessão **no servidor**. Se só apaga o cookie do navegador, uma cópia continua valendo.

## Praticar o outro lado

A [PortSwigger Web Security Academy](https://portswigger.net/web-security/authentication) tem laboratórios de autenticação com alvos próprios. TryHackMe e Hack The Box também. Leia antes as [regras do laboratório](/conceitos/regras-do-laboratorio), e traga de volta uma pergunta: “o **meu** log mostraria isto?”

> [!nao] Mensagem que ajuda demais
>
> “Senha incorreta” confirma que a conta existe. “Usuário não encontrado” confirma o contrário. Use uma resposta só para os dois, com o mesmo tempo. O cadastro e a [recuperação](/conceitos/recuperacao-de-conta-a-porta-dos-fundos) precisam do mesmo cuidado.

> [!atencao] O acerto no meio dos erros
>
> Em uma onda de tentativas, a linha mais importante é a que deu **certo**. Bloquear a origem e ir almoçar deixa essa conta aberta. Procure os acertos da mesma janela, encerre as sessões deles e fale com as pessoas.
