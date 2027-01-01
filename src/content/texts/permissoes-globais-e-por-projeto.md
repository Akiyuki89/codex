> [!definicao]
>
> O SonarQube tem dois níveis de **permissão**. As **globais** valem para o servidor: administrar, criar projetos, mudar regras. As **de projeto** dizem quem vê, analisa e cuida de **um** projeto.

> [!analogia] O síndico e o apartamento
>
> O síndico manda no prédio: elevador, portaria, obra. Isso **não** lhe dá a chave do apartamento 41. O morador manda no 41, e não decide a cor do hall. São dois poderes. Misturar os dois é ter um síndico **dentro da sua cozinha**.

```animacao
sindico-e-apartamento-sonar
```

## As globais

| Permissão | Permite | Quem costuma ter |
| --- | --- | --- |
| Administer System | Tudo no servidor | Duas ou três pessoas |
| Administer Quality Gates | Mudar os portões | Um grupo pequeno |
| Administer Quality Profiles | Mudar as regras | O mesmo grupo |
| Create Projects | Criar projetos | O script, ou quem lidera times |
| Execute Analysis | Analisar **qualquer** projeto | De preferência, ninguém. De fábrica, `sonar-users` tem |

## As de projeto

| Permissão | Permite |
| --- | --- |
| Browse | Ver os resultados |
| See Source Code | Ver o código na tela |
| Execute Analysis | Enviar análises deste projeto |
| Administer Issues | Mudar gravidade, marcar falso positivo, aceitar |
| Administer | Ajustar o projeto, e apagá-lo |

Em projeto **público**, *Browse* e *See Source Code* já são de todos os que têm conta. Em projeto **privado**, só de quem recebeu.

Atenção a um detalhe de fábrica: o modelo padrão entrega todo projeto novo ao grupo **`sonar-users`**, do qual **todo mundo** faz parte. Ou seja, o projeto nasce privado e todos entram do mesmo jeito. Quem muda isso é o [modelo de permissão](/conceitos/modelos-de-permissao-no-sonarqube).

## Na prática

Ana, do grupo `time-vendas`, tenta abrir um projeto privado, do qual o grupo `sonar-users` já foi retirado:

```bash
ver() { curl -s -o /dev/null -w '%{http_code}\n' -u "ana:$SENHA_DA_ANA" \
  "$SONAR/api/components/show?component=vendas-segredo"; }
ver
curl -s -u "$SONAR_TOKEN:" -X POST "$SONAR/api/permissions/add_group" \
  -d groupName=time-vendas -d projectKey=vendas-segredo -d permission=user
ver
```

```text antes e depois
403
200
```

Na API, *Browse* se chama `user`, e *See Source Code*, `codeviewer`.

## O mínimo para cada papel

```ramos
Quem é?
Programa no projeto -> Browse, See Source Code e Administer Issues
Só acompanha os números -> Browse
Lidera o time -> As de cima, e Administer no projeto
O CI -> Só Execute Analysis, com token do projeto
```

> [!sim] Administer Issues é delicada
>
> Quem tem essa permissão pode fazer um problema **sumir** do portão com um clique. O SonarQube registra quem foi. Combine que toda marcação leva um motivo escrito.

> [!atencao] Síndico não tem a chave do 41
>
> Mandar no prédio é uma coisa, e mandar no apartamento é outra. Entregue a chave que a pessoa usa, e não o molho.
