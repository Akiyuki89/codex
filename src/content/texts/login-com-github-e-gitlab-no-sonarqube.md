> [!definicao]
>
> No **login delegado**, o SonarQube manda a pessoa para o GitHub, o GitLab ou o Bitbucket, que confere a senha e devolve: "é ela mesma". O SonarQube nunca vê a senha. Funciona também na edição gratuita.

> [!analogia] A pulseira do festival
>
> Na entrada do festival, **um** balcão confere o documento e dá uma pulseira. Cada palco só olha a pulseira. O rapaz do palco não sabe o número da sua identidade, e nem quer. Mas, se o balcão der pulseira a **qualquer um** da rua, todos os palcos ficam lotados de estranhos.

```animacao
pulseira-do-festival-sonar
```

## O caminho de um login

**Entrar com o GitHub**

```fluxo
Você clica em "Log in with GitHub"
O SonarQube manda o navegador para o GitHub
O GitHub confere a senha e a segunda etapa
Ele devolve você ao endereço combinado, com um código
O SonarQube troca o código pelo seu nome e seus times
Conta criada, se for a primeira vez
```

O "endereço combinado" é o **callback**. Se ele estiver errado, o login para no quarto passo.

## No GitHub

| Onde | O que preencher |
| --- | --- |
| GitHub, Developer settings, GitHub Apps | Crie um app para o SonarQube |
| Callback URL | O endereço do servidor, como `https://sonar.exemplo.com` |
| Permissões | E-mail do usuário e membros da organização, só leitura |
| SonarQube, Administration, Authentication, GitHub | App ID, Client ID, Client Secret, chave privada |
| Organizations | **Só a sua** |

## No GitLab

| Onde | O que preencher |
| --- | --- |
| GitLab, Applications | Crie uma aplicação |
| Redirect URI | `https://sonar.exemplo.com/oauth2/callback/gitlab` |
| Escopo | `read_user`, e `api` se for sincronizar grupos |
| SonarQube, Administration, Authentication, GitLab | URL, Application ID, Secret |

Os dois cadastros pedem contas reais nesses serviços. Este artigo segue a documentação, e o login em si não foi executado aqui.

## Grupos

Com a sincronização ligada, o time do GitHub vira grupo no SonarQube, desde que o grupo **já exista lá com o mesmo nome**. Há um efeito que surpreende: a cada login, a lista do GitHub **substitui** a local. Um grupo dado à mão desaparece.

Na gratuita, a conta é criada no primeiro login. Criar e remover contas **antes** disso, automaticamente, é recurso das edições pagas.

```ramos
Não entra
Volta para localhost -> Falta a Server base URL
"redirect_uri mismatch" -> O callback cadastrado é diferente do usado, às vezes só na barra final
"You're not authorized" -> A pessoa não está na organização permitida
Entrou, e não vê projeto nenhum -> Conta nova, sem grupo: falta permissão
```

> [!sim] Deixar a lista de organizações vazia
>
> Nesse caso, **qualquer** conta do GitHub no mundo pode entrar no seu servidor. Preencha a organização antes de ligar o botão.

> [!nao] Guarde um admin local
>
> Se o GitHub sair do ar, ou alguém apagar o app, ninguém entra. A conta `admin`, com senha no cofre do time, continua funcionando.

> [!atencao] Um balcão confere, os palcos confiam
>
> A senha fica com o GitHub. Ao SonarQube basta a pulseira, e cabe a você dizer **quem** pode recebê-la.
