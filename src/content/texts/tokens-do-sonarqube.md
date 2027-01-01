> [!definicao]
>
> Um **token** é uma sequência longa que um programa usa no lugar de usuário e senha. Você pode criar vários, dar prazo a cada um e **cancelar um** sem mexer nos outros.

> [!analogia] A chave do manobrista
>
> Alguns carros vêm com uma **segunda chave**: liga o motor e fecha a porta, mas não abre o porta-malas nem o porta-luvas. É essa que se entrega ao manobrista. Dar a **chave principal** funciona igual, até o dia em que você lembra do que estava no porta-malas.

```animacao
chave-do-manobrista-sonar
```

## Os três tipos

| Tipo | Começa com | Pode | Use em |
| --- | --- | --- | --- |
| Project analysis | `sqp_` | Analisar **um** projeto | CI daquele projeto |
| Global analysis | `sqa_` | Analisar qualquer projeto | Raramente |
| User | `squ_` | Tudo o que a pessoa pode | Scripts seus, com a API |

O começo diz o tipo, e ajuda uma ferramenta de segredos a reconhecê-lo se ele vazar.

## Crie, use e confira o limite

```bash
TOKEN_DO_CI=$(curl -s -u "$SONAR_TOKEN:" -X POST "$SONAR/api/user_tokens/generate" \
  -d name="ci da oficina" -d type=PROJECT_ANALYSIS_TOKEN \
  -d projectKey=oficina -d expirationDate=2027-06-30 | jq -r .token)
echo "${TOKEN_DO_CI:0:4}…"
curl -s -o /dev/null -w '%{http_code}\n' -u "$TOKEN_DO_CI:" -X POST \
  "$SONAR/api/projects/delete" -d project=oficina
```

```text começo do token, e a tentativa de apagar o projeto com ele
sqp_…
404
```

O `404` é uma recusa discreta: para esse token, a porta de apagar nem existe. Ele analisa. **Não** apaga, mesmo tendo sido criado por uma pessoa administradora.

## Prazo

O servidor avisa por e-mail sete dias antes de vencer. O administrador pode impor um prazo máximo para todos, em Administration, Security.

```ramos
De quem é o token do CI?
De uma pessoa do time -> Quando ela sair, a análise para. Evite
De um usuário criado para o CI -> Melhor
Do projeto, com prazo anotado no calendário -> O melhor
```

## Onde guardar

| Lugar | Serve? |
| --- | --- |
| Segredos do GitHub, GitLab ou Jenkins | Sim |
| Variável de ambiente no seu computador | Sim |
| `sonar-project.properties` | **Nunca**: ele vai para o Git |
| Mensagem no grupo do time | Nunca |

> [!nao] Vazou? Cancele primeiro
>
> Em **My Account**, **Security**, botão **Revoke**. Leva cinco segundos, e só quebra quem usava aquele. Depois investigue com calma.

> [!atencao] A chave que não abre o porta-malas
>
> Para o CI, o token do projeto: liga o motor e mais nada. A chave principal fica com você.
