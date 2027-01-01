> [!definicao]
>
> Um **usuário** é uma pessoa, ou um programa, com conta no servidor. Um **grupo** é um conjunto deles. As permissões se dão ao **grupo**: entrou no time, ganhou o acesso; saiu, perdeu.

> [!analogia] O crachá e a porta
>
> O prédio não tem uma lista de nomes em cada porta. A porta diz "**manutenção**", e quem tem o crachá da manutenção entra. Pedro mudou de setor? Troca-se **um crachá**. Com nome em cada porta, seriam quarenta portas para lembrar, e sempre sobra uma.

```animacao
cracha-e-porta-sonar
```

## Os grupos que já vêm

| Grupo | Para quê |
| --- | --- |
| `sonar-users` | Todo mundo que tem conta. Não dá para sair dele |
| `sonar-administrators` | Quem manda no servidor |
| Anyone | Não é um grupo de verdade: é quem **nem entrou** |

Cuidado com o último. Dar permissão a *Anyone* é dar para a rede inteira.

## Crie um time

```bash
curl -s -u "$SONAR_TOKEN:" -X POST "$SONAR/api/user_groups/create" -d name=time-vendas
curl -s -u "$SONAR_TOKEN:" -X POST "$SONAR/api/users/create" \
  -d login=ana -d name="Ana Lima" --data-urlencode "password=$SENHA_PROVISORIA"
curl -s -u "$SONAR_TOKEN:" -X POST "$SONAR/api/user_groups/add_user" \
  -d name=time-vendas -d login=ana
```

```text os grupos de Ana
sonar-users
time-vendas
```

Ela entrou em `sonar-users` sem que ninguém pedisse.

## Quando alguém sai

```bash
curl -s -u "$SONAR_TOKEN:" -X POST "$SONAR/api/users/deactivate" -d login=ana
```

**Desativar** tira o acesso e os tokens, e guarda o nome no histórico: os comentários antigos continuam assinados. Faça no mesmo dia.

```ramos
Em que grupo colocar?
Programa neste sistema -> No grupo do time dele
Revisa problemas de segurança de todos -> Um grupo para esse papel
Precisa criar quality gates -> Um grupo pequeno, com essa permissão
É o CI -> Um usuário só dele, em grupo nenhum de pessoas
```

> [!nao] Conta dividida
>
> "Todo mundo usa o login do time" parece prático. No dia em que alguém marcar um problema grave como falso positivo, o histórico vai dizer "time". E trocar a senha derruba todos.

> [!atencao] Troca-se o crachá
>
> Permissão na porta, com o nome do setor. Pessoa muda de crachá, e as portas continuam iguais.
