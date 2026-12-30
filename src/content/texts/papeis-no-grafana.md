> [!definicao]
>
> Um **papel** (*role*) é o conjunto do que uma pessoa pode fazer no Grafana inteiro. Uma **permissão** é uma exceção mais fina: esta pasta, para este time. As duas juntas respondem “quem pode mexer em quê?”.

> [!analogia] A biblioteca do bairro
>
> O **leitor** abre qualquer livro da estante e não risca. O **autor** escreve e corrige os seus. A **direção** decide quem entra e onde fica cada estante. Ninguém precisa da chave da direção para ler um romance.

```animacao
biblioteca-do-bairro
```

## Os papéis

| Papel | Pode |
| --- | --- |
| **Viewer** | abrir dashboards |
| **Editor** | o mesmo, mais criar e mudar dashboards e alertas |
| **Admin** | o mesmo, mais data sources, times e pessoas da organização |
| **Grafana Admin** | tudo, no **servidor** inteiro, em todas as organizações |

O último é outra coisa: não é um papel da organização, e sim uma marca na conta. Uma ou duas pessoas bastam.

## Quem consegue o quê

Criei uma conta de cada tipo e tentei as mesmas cinco coisas:

```text saída
                           Viewer  Editor  Admin
abrir um dashboard         sim     sim     sim
salvar um dashboard        não     sim     sim
criar um data source       não     não     sim
listar as pessoas          não     não     sim
consultar a fonte direto   sim     sim     sim
```

## A surpresa da última linha

Um **Viewer** consultou a fonte **direto**, com uma pergunta que não está em painel nenhum. Na tela, ele nem vê o Explore. Por trás, o painel dele precisa consultar, e o servidor aceita **qualquer** consulta àquela fonte.

A lição: esconder um dashboard organiza, e **não protege o dado**. Na edição gratuita, quem entra na organização alcança todas as fontes dela. Se um dado não pode ser visto por todos, escolha um caminho:

- um usuário de banco que **não enxerga** aquela tabela;
- outra **organização** do Grafana, com as próprias fontes;
- permissões por data source, na edição **Enterprise** ou no Cloud.

## Pastas e times

Permissão se dá em **pasta**, e os dashboards de dentro herdam. E se dá a um **time**, para não refazer tudo quando alguém muda de área.

A pasta *Dinheiro* perdeu as permissões de fábrica e ficou só com o time Financeiro. A Lia tenta abrir:

```text saída
antes de entrar no time:   não
depois de entrar no time:  sim
Beto, que é Editor:        não
```

O Beto, com papel **maior**, ficou de fora. A permissão da pasta vale mais do que o papel de Editor. Admins sempre entram.

Mas releia a seção anterior: os **números** daquela pasta, o Beto ainda consegue consultar.

## Um desenho que funciona

| Pasta | Vê | Edita |
| --- | --- | --- |
| Visão geral | todos | time de plataforma |
| Uma por time | todos | o próprio time |
| Rascunhos | todos | todos |
| Restrita | um time | um time |

Repare que quase tudo é **visível para todos**. Durante um incidente, esbarrar em “sem permissão” custa caro. Restrinja a **edição** sem medo, e a leitura só com motivo.

## RBAC

Na edição paga, os papéis se abrem em permissões miúdas: “criar alertas, e só na pasta X”. Antes de comprar por causa disso, tente resolver com pastas e times. Na maior parte dos casos, basta.

## Revisar

- [ ] Papel padrão de quem chega: **Viewer**
- [ ] Quantos Admins há? Se passa de cinco, pergunte por quê
- [ ] Contas que não entram há 90 dias, desligadas
- [ ] Papéis vindos do [login único](/conceitos/login-unico-no-grafana), e não dados à mão

> [!nao] Todo mundo Editor
>
> Começa por comodidade e termina com alguém salvando por cima do painel do plantão, sem querer. Dê uma pasta de rascunhos, e o pedido some.

> [!atencao] Teste com a conta do outro
>
> Crie um usuário de teste Viewer e abra o que você montou. Muita permissão errada só aparece assim.
