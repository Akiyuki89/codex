> [!definicao]
>
> Uma **chave vazada** é uma credencial de programa que alguém de fora pode ter lido: em um repositório, uma imagem, um registro, um print. A partir daí, considere que **já foi usada**. Robôs leem repositórios públicos em minutos.

> [!analogia] O cartão esquecido no caixa eletrônico
>
> Você volta correndo, e o cartão está lá. Que alívio! Mas esteve dez minutos sozinho. Primeiro, **bloqueie**. Depois veja o extrato. E pergunte uma coisa que quase ninguém pergunta: alguém usou o cartão para **pedir outro**?

```animacao
cartao-no-caixa
```

## A ordem

**Os primeiros quinze minutos**

```fluxo
Desativar a chave, sem apagar
Cortar as sessões que nasceram dela
Ver no diário o que ela fez, em TODAS as regiões
Desfazer: usuários, chaves, papéis e máquinas criados
Criar a credencial nova, já no formato certo
Só então limpar o repositório e apagar a chave
```

Por que desativar antes de apagar: se um sistema importante parar, você religa por um minuto enquanto troca. E o nome da chave continua visível para a investigação.

Se a dúvida for “e se eu derrubar o portal?”, a conta é: portal fora por dez minutos, contra um estranho com a mesma chave por mais dez.

## A parte esquecida: as sessões

Com uma chave fixa, dá para pedir **credenciais temporárias**, que vivem por conta própria. Desativar a chave não as cancela na hora. Um modelo:

```py sessoes.py
class Conta:
    def __init__(self):
        self.chave_ativa, self.negar_antes, self.sessoes = True, None, {}

    def pedir_sessao(self, nome, agora, horas):
        if self.chave_ativa:
            self.sessoes[nome] = (agora, agora + horas)

    def usa(self, nome, agora):
        nasceu, vence = self.sessoes[nome]
        if self.negar_antes is not None and nasceu < self.negar_antes:
            return "recusada: nasceu antes do corte"
        return "ACEITA" if agora < vence else "vencida"

c = Conta()
c.pedir_sessao("do invasor", agora=1, horas=12)
print("hora 2, chave ativa        :", c.usa("do invasor", 2))
c.chave_ativa = False
print("hora 3, chave desativada   :", c.usa("do invasor", 3))
c.negar_antes = 3
print("hora 3, com o corte por data:", c.usa("do invasor", 3))
```

O resultado:

```text saída
hora 2, chave ativa        : ACEITA
hora 3, chave desativada   : ACEITA
hora 3, com o corte por data: recusada: nasceu antes do corte
```

O “corte por data” existe na AWS: uma política que **nega tudo** para sessões emitidas antes de um horário (`aws:TokenIssueTime`). Para papéis, o console tem um botão que a cria. Para um usuário, uma negação total anexada a ele alcança também as sessões que ele gerou.

## O provedor pode agir antes

A AWS procura chaves suas em repositórios públicos. Ao achar, avisa e anexa ao usuário uma política de **quarentena** (`AWSCompromisedKeyQuarantine…`). Ela barra algumas ações, e não todas. O GitHub também avisa vários provedores.

O e-mail costuma ir para o endereço da conta principal. Quem lê esse endereço?

## O que procurar no diário

Pela identificação da chave, desde a data do vazamento:

- [ ] identidades criadas, e chaves para usuários **existentes**;
- [ ] políticas e papéis alterados, sobretudo “quem pode assumir”;
- [ ] máquinas, funções e tarefas agendadas, em todas as regiões;
- [ ] segredos lidos. **Cada um** precisa ser trocado também;
- [ ] cópias de disco e de banco compartilhadas com outra conta;
- [ ] dados lidos;
- [ ] registro desligado.

O quarto item faz o trabalho crescer. Uma chave que lia o cofre vazou o cofre.

## O repositório

Retirar o arquivo em um novo commit não adianta: o histórico guarda. Reescrever o histórico ajuda pouco, porque cópias e buscadores já viram. Por isso a limpeza vem no **fim**. O que resolve é a chave não valer mais.

Troque também o que estava ao lado. Quem vazou um `.env` vazou todas as linhas dele.

## Para não repetir

| Quem usava a chave | Use |
| --- | --- |
| a esteira | [identidade por OIDC](/conceitos/trocar-chaves-fixas-por-oidc), sem chave |
| um servidor na nuvem | papel da máquina |
| uma pessoa, no terminal | entrada pelo navegador, com credencial de minutos (`aws login`, ou o acesso único) |
| um sistema de fora, sem opção | chave com permissão mínima, restrita por endereço, com troca marcada |

- [ ] [Busca de segredos](/conceitos/gitleaks) antes do commit e na esteira.
- [ ] Bloqueio de envio com segredo no servidor do Git.
- [ ] Trava na organização: ninguém cria chave fixa.
- [ ] Chave-isca, sem permissão nenhuma, com alerta.

## Ensaie

Escolha uma chave de homologação, avise a equipe e cronometre: quanto tempo até desativar? E até listar o que ela fez? Na primeira vez, o demorado é **descobrir quem tem acesso** para desativar. Melhor saber disso em uma terça tranquila.

Depois do ensaio, tente a [missão da chave que vazou](/conceitos/missao-a-chave-de-nuvem-que-vazou), com o diário completo.

> [!nao] Um modelo de sessão
>
> O programa imita a regra de datas, e não fala com a nuvem. Os nomes de políticas vêm da documentação da AWS.

> [!atencao] Deixe o comando pronto
>
> Escreva no plano o comando exato para desativar uma chave, com espaço em branco só para o nome. Às três da manhã, ninguém quer ler manual.

## Fontes

- [AWS: revogar credenciais temporárias](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_temp_control-access_disable-perms.html)
- [AWS: política de quarentena](https://docs.aws.amazon.com/aws-managed-policy/latest/reference/AWSCompromisedKeyQuarantineV3.html)
- [AWS: `aws login`](https://docs.aws.amazon.com/cli/latest/userguide/cli-configure-sign-in.html)
