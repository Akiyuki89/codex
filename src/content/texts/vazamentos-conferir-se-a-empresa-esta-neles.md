> [!definicao]
>
> **Conferir vazamentos** é verificar se endereços ou senhas da sua organização aparecem em conjuntos de dados roubados de **outros** serviços, ou em registros de programas ladrões de senha.

> [!analogia] A caderneta da padaria que sumiu
>
> A padaria anotava nome, telefone e a palavra combinada para buscar encomenda. A caderneta sumiu. O problema não é o pão. É que metade da rua usa a mesma palavra para o portão, o alarme e o cofre.

```animacao
caderneta-que-sumiu
```

## Dois tipos, duas urgências

| | Vazamento de um site | Registro de *infostealer* |
| --- | --- | --- |
| Origem | banco de dados de terceiros | **computador** de alguém da equipe |
| Contém | e-mail, talvez senha ou resumo | senhas atuais, cookies, endereços |
| Idade | às vezes anos | dias ou semanas |
| Quer dizer | a pessoa usava aquele serviço | há ou houve **malware** ali |
| Prazo | esta semana | **hoje** |

O segundo é o que mais cresce. O programa ladrão leva a senha certa, a sessão aberta e o endereço onde usar. Trocar a senha no computador **ainda infectado** entrega a nova.

## Onde perguntar

O [Have I Been Pwned](https://haveibeenpwned.com/) é o mais conhecido e confiável. Para um domínio inteiro, você prova que é o responsável e recebe a lista de contas afetadas. Em dezembro de 2026, o plano gratuito atende domínios pequenos, com até dez endereços vazados, e os registros de infostealer pedem um plano pago.

Outros caminhos sem custo:

- o gerenciador de senhas e o navegador já avisam sobre senha vazada;
- o Entra ID e o Google Workspace conferem credenciais, conforme o plano;
- **senhas** se verificam pelos [cinco primeiros caracteres do resumo](/conceitos/ataques-a-senhas-e-credential-stuffing), sem enviar a senha.

Desconfie de site que pede a **senha** para “ver se vazou”. E não procure as listas em fóruns: baixar dado roubado de terceiros traz problema legal e, com frequência, malware.

## Da lista à ação

Um resultado inventado, com as três situações que importam:

```text achados.csv
conta,fonte,tipo,data,senha_trocada_em,mfa
beto,loja de jogos,site,2021-06-01,2024-03-10,sim
lia,registro de ladrao,infostealer,2026-12-18,2026-02-01,nao
prof.davi,rede de receitas,site,2026-10-05,2023-01-15,sim
ex.funcionaria,rede social,site,2019-01-01,,nao
```

```text ativas.txt
beto
lia
prof.davi
```

```py decide.py
import csv

ativas = set(open("ativas.txt").read().split())
ORDEM = {"HOJE": 0, "esta semana": 1, "encerrar": 2}
res = []
for l in csv.DictReader(open("achados.csv")):
    if l["conta"] not in ativas:
        res.append(("encerrar", l["conta"], "conta não existe mais; confirmar que está mesmo removida"))
    elif l["tipo"] == "infostealer":
        res.append(("HOJE", l["conta"], "isolar o computador, encerrar sessões, trocar senhas de outro aparelho"))
    elif l["senha_trocada_em"] > l["data"]:
        res.append(("encerrar", l["conta"], "senha trocada depois do vazamento"))
    else:
        res.append(("esta semana", l["conta"], "trocar a senha" + ("" if l["mfa"] == "sim" else " e ligar MFA")))
for prazo, conta, acao in sorted(res, key=lambda r: ORDEM[r[0]]):
    print(f"{prazo:<12} {conta:<15} {acao}")
```

O resultado:

```text saída
HOJE         lia             isolar o computador, encerrar sessões, trocar senhas de outro aparelho
esta semana  prof.davi       trocar a senha
encerrar     beto            senha trocada depois do vazamento
encerrar     ex.funcionaria  conta não existe mais; confirmar que está mesmo removida
```

Quatro linhas, e só duas pedem trabalho. Sem essa triagem, o costume é obrigar **todo mundo** a trocar a senha, o que cansa as pessoas e deixa o computador da Lia infectado.

## Falar com as pessoas

O endereço de alguém em um site de namoro ou de saúde é informação **íntima**. Por isso:

- [ ] só uma ou duas pessoas veem a lista completa;
- [ ] a conversa é individual e não cita o site sem necessidade;
- [ ] nada de “você foi descuidado”. O site é que perdeu;
- [ ] a lista é apagada depois do tratamento.

```text
Oi, Davi. Uma senha ligada ao seu e-mail da escola apareceu em um
vazamento de outro serviço. Não é culpa sua e não vimos uso aqui.
Pode trocar a senha hoje? Se usa a mesma em outro lugar, troque lá
também. Se quiser ajuda com o gerenciador, passo na sua sala.
```

## Fazer importar menos

Vazamentos vão continuar. O que muda é o que eles valem:

- [ ] MFA em todas as contas, de preferência [passkey](/conceitos/mfa-e-passkeys).
- [ ] Senha vazada **recusada** na hora de criar.
- [ ] Gerenciador de senhas para a equipe.
- [ ] E-mail da escola só para coisas da escola.
- [ ] Verificação mensal, com aviso automático de novidade.
- [ ] Ao tratar infostealer, **revogar sessões**. Cookie roubado passa por cima do MFA.

> [!nao] Nenhuma consulta real
>
> As contas são personagens. Planos e limites vêm da página de ajuda do serviço, em dezembro de 2026, e podem mudar.

> [!atencao] Cadastre o domínio hoje
>
> Provar a posse leva dez minutos. A partir daí, o próximo aviso chega até você, e não por uma mãe de aluno que leu na internet.

## Fontes

- [Have I Been Pwned: busca de domínio](https://haveibeenpwned.com/DomainSearch)
- [HIBP: escolher o plano](https://support.haveibeenpwned.com/hc/en-au/articles/8144327776783-What-subscription-size-do-I-need-to-search-my-domain)
