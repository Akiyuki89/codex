> [!definicao]
>
> No Grafana, cada pessoa tem um **papel** (*role*) geral e pode receber **permissões** a mais em pastas específicas. As **pastas** separam os dashboards por assunto, e os **times** separam as pessoas por equipe.

> [!analogia] As chaves da escola
>
> Todo aluno entra no **pátio**. O professor tem a chave da **própria sala**. O diretor tem o **molho inteiro**. Quando chega um professor novo, ninguém distribui dez chaves: ele entra no grupo “professores de ciências”, e as portas certas se abrem.

```animacao
chaves-da-escola
```

## Os papéis

| Papel | Pode |
| --- | --- |
| **Viewer** | ver dashboards |
| **Editor** | ver, criar e mudar dashboards e alertas |
| **Admin** | tudo da organização: fontes, usuários, times |

Existe ainda o **Grafana Admin**, dono da instalação inteira. É a conta `admin` do primeiro dia.

Comece com **todos como Viewer**. É mais fácil dar acesso depois do que descobrir quem apagou a página do plantão.

## As pastas

Uma pasta por **equipe** costuma funcionar melhor do que uma por tecnologia. “Pedidos”, “Entregas” e “Banco” têm dono. “Kubernetes” é de todo mundo, e portanto de ninguém.

Para criar: **Dashboards**, **New**, **New folder**. Pastas podem ter outras dentro, e a permissão da mãe vale para as filhas.

## Na prática

O time de pedidos terá a própria pasta. A Sol é Viewer na casa toda e deve poder **editar só ali**. Pela tela são três passos. Aqui usamos a API, para poder mostrar o resultado:

```bash
criar() {
  curl -s -u admin:admin -H 'Content-Type: application/json' \
    "localhost:3000/api/$1" -d "$2"
}
criar admin/users '{"login": "sol", "name": "Sol", "password": "troque-esta-senha"}'
criar teams       '{"name": "Pedidos"}'
criar folders     '{"uid": "pedidos", "title": "Pedidos"}'
criar folders     '{"uid": "banco", "title": "Banco"}'
```

Na tela da pasta, em **Folder actions**, **Manage permissions**, a pasta *Pedidos* ficou assim:

```text saída
time Pedidos: Edit
papel Editor: Edit
papel Viewer: View
```

Agora a Sol, que tem o papel geral **Viewer**, tenta salvar nas duas pastas:

```text saída
ver a pasta pedidos:       200
ver a pasta banco:         200
salvar na pasta pedidos:   200
salvar na pasta banco:     403
```

- **200**: permitido.
- **403**: proibido.

Ela vê as duas e só mexe na dela. Na tela, a pasta *Banco* nem mostra o botão de editar.

## Tirar a visão também

Por padrão, todo Viewer vê todas as pastas. Para uma pasta reservada, remova a linha **Viewer** das permissões e deixe só o time. Quem não está nele não vê nem o nome.

## O que a pasta não protege

Esta parte surpreende. A permissão da pasta vale para a **página**, e não para os **dados**. Uma pessoa com acesso ao **Explore**, que por padrão é de Editor para cima, pode consultar **qualquer** métrica da fonte, inclusive as que só aparecem na pasta reservada.

E um Viewer que sabe usar a API também consegue fazer consultas à fonte. No Grafana OSS, toda fonte cadastrada é consultável por quem está na organização.

Se há dados que parte da empresa não pode ver, as saídas são:

- Uma **organização** separada dentro do Grafana, com as próprias fontes.
- Outro Prometheus, ou outro Grafana.
- As permissões por fonte, da versão Enterprise.

## Um desenho que funciona

- [ ] Todos entram como **Viewer**, de preferência pelo login da empresa
- [ ] Cada equipe tem **um time** e **uma pasta** onde é Editor
- [ ] Dois ou três **Admins**, e não um só
- [ ] A conta `admin` guardada no cofre de senhas, sem uso diário
- [ ] Ninguém divide conta

> [!nao] Dar permissão pessoa por pessoa
>
> Funciona com cinco. Com cinquenta, ninguém sabe por que o fulano tem acesso, e quem mudou de equipe continua com o antigo. Use times.

> [!atencao] A pasta geral vira bagunça
>
> O que é salvo sem pasta fica na raiz, *Dashboards*. Tire dela a permissão de **Editor**, e todo mundo passa a escolher um lugar.
