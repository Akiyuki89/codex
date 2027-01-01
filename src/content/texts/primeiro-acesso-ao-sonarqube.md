> [!definicao]
>
> Todo SonarQube novo tem um usuário **admin** com senha **admin**. No primeiro acesso ele pede uma senha nova. Até você trocar, qualquer pessoa que alcance o endereço **é o dono** do servidor.

> [!analogia] O cofre de hotel
>
> O cofre do quarto chega com a senha **0000**, a mesma em todos os quartos, e um aviso na porta. Quem põe o passaporte antes de trocar o código confia em todo mundo que já se hospedou ali. Leva dez segundos. E anote a nova em um lugar que **não seja a porta do cofre**.

```animacao
cofre-de-hotel-sonar
```

## O primeiro minuto

**Do endereço ao servidor fechado**

```fluxo
Abra http://localhost:9000
Entre com admin e admin
Escolha a senha nova: 12 letras ou mais, com número e símbolo
Crie o seu próprio usuário, com poder de administrador
Saia do admin e guarde a senha dele no cofre do time
```

Por que não usar o `admin` todo dia? Porque o registro de mudanças vai dizer "foi o admin", e ninguém saberá **quem** foi.

## Pela API, para automatizar

```bash
curl -u admin:admin -X POST "http://localhost:9000/api/users/change_password" \
  -d login=admin -d previousPassword=admin --data-urlencode "password=$SENHA_NOVA"
```

Depois disso, a senha antiga não vale mais:

```bash
curl -s -u admin:admin "$SONAR/api/authentication/validate"
curl -s -u "$SONAR_TOKEN:" "$SONAR/api/authentication/validate"
```

```text saída
{"valid":false} [200]
{"valid":true} [200]
```

O primeiro foi recusado. O segundo usa um token válido.

## O que já vem fechado

O servidor exige login para **tudo**, por padrão. Uma pessoa sem conta não vê nem a lista de projetos:

```text sem login
401
```

O nome do ajuste é **Force user authentication**, em Administration, Security. Deixe ligado.

## O que vem aberto

Projetos novos nascem **públicos**: qualquer pessoa com conta vê o código deles. Em Administration, Projects, Management, mude o padrão para **privado**. Veja [projetos privados](/conceitos/projetos-privados-no-sonarqube).

## Uma volta pela tela

| Menu | O que há |
| --- | --- |
| Projects | A lista, com o veredito de cada um |
| Issues | Problemas de todos os projetos que você vê |
| Rules | O catálogo de regras |
| Quality Profiles | Quais regras estão ligadas |
| Quality Gates | O que reprova |
| Administration | Usuários, ajustes, tarefas, estado do servidor |

```ramos
Não consigo entrar
Esqueci a minha senha -> Outro administrador define uma nova em Security, Users
Esqueci a do admin, e só ela tem poder -> A documentação tem um comando SQL para voltar à senha de fábrica
"Authentication failed" depois de trocar o login para LDAP -> A conta local do admin continua valendo
A página não abre -> O servidor ainda está subindo, ou a porta está em uso
```

> [!nao] Servidor na internet com admin/admin
>
> Há programas que procuram exatamente isso, o dia todo. Ali dentro está o código da empresa inteira. Troque a senha **antes** de liberar a porta, e não depois.

> [!atencao] Dez segundos no cofre
>
> Senha de fábrica é de todo mundo. Troque, crie a sua conta, e deixe o admin trancado.
