> [!definicao]
>
> O **AWX** é um **painel web** para o Ansible, de código aberto. Ele guarda inventários, credenciais e receitas, define **quem pode rodar o quê** e registra tudo. O produto pago da Red Hat, o **Ansible Automation Platform**, traz a versão com suporte dele, chamada **automation controller**.

> [!analogia] O totem da lanchonete
>
> O cliente não entra na cozinha. No **totem**, escolhe “combo 2”, responde “com ou sem cebola?” e aperta. A cozinha faz, com as facas e o fogão **dela**. O cliente não vê a receita, não toca na faca, e o pedido fica registrado com número e hora.

```animacao
totem-da-lanchonete-ansible
```

## Quando um painel faz falta

| Situação | Sem painel |
| --- | --- |
| O suporte precisa reiniciar um serviço às 3h | Acorda você, ou ganha a chave SSH de tudo |
| “Quem mudou isso?” | Procurar no histórico de cinco computadores |
| Rodar toda segunda às 6h | O cron de alguém que pode sair da empresa |

Para um time pequeno, em que todos usam Git, um [pipeline](/conceitos/pipeline-do-ansible) resolve os três casos com menos coisa para manter.

## As peças

```ramos
job template (o botão)
projeto -> de que repositório Git vem a receita
inventário -> em quais servidores
credencial -> com que chave
execution environment -> em qual contêiner roda
survey -> o que perguntar antes
```

| Peça | O que é |
| --- | --- |
| **Organização** | A divisória maior: times que não se veem |
| **Projeto** | Um repositório Git, atualizado antes de cada execução |
| **Inventário** | A lista de servidores, digitada ou [dinâmica](/conceitos/inventario-dinamico) |
| **Credencial** | Chave SSH, senha do Vault, conta da nuvem. Fica cifrada |
| **Job template** | A receita pronta para rodar, com tudo escolhido |
| **Survey** | Um formulário curto, que vira variáveis |
| **Workflow** | Vários job templates em sequência, com caminho para o caso de falha |
| **Schedule** | Quando rodar sozinho |

## Um fluxo com volta

**Workflow: publicar a loja**

```fluxo
Backup do banco
Publicar na homologação
Aprovação: uma pessoa clica
Publicar em produção
Se falhar: rodar o template de volta e avisar no chat
```

Cada passo é um job template que já existe sozinho. No desenho do workflow, a seta **verde** é seguida quando dá certo, a **vermelha**, quando falha, e a **azul**, sempre.

## Quem pode o quê

As permissões são por **papel** (*RBAC*), dado a uma pessoa ou a um time, em cada objeto:

- **Execute** — aperta o botão. É o do suporte.
- **Use** — pode usar uma credencial num template, sem ver o conteúdo.
- **Admin** — muda e apaga.
- **Read** ou **Auditor** — só olha.

O ganho está aí: o suporte reinicia o serviço em produção **sem ter** a chave da produção.

## O painel também cabe no Git

Configurar no mouse funciona até o dia em que o servidor do AWX se perde. A collection **`awx.awx`** descreve o painel como qualquer outra coisa:

```yaml
- name: O botão de publicar existe
  awx.awx.job_template:
    name: Publicar a loja
    organization: Cantina
    project: infra
    playbook: publicar.yml
    inventory: producao
    credentials: [chave-de-producao, cofre-de-producao]
    survey_enabled: true
    survey_spec: "{{ lookup('ansible.builtin.file', 'pesquisa.json') | from_json }}"
    state: present
```

Ela não vem no pacote `ansible`. Instale com `ansible-galaxy collection install awx.awx`, na mesma versão do seu AWX.

## Muitos lugares ao mesmo tempo

As receitas rodam em contêineres, os [execution environments](/conceitos/execution-environments). Quando os servidores estão em redes diferentes, a **automation mesh** (malha) espalha **nós de execução** perto deles. O painel manda o trabalho, o nó daquela rede executa, e um **nó de passagem** (*hop*) atravessa o firewall. **Grupos de instâncias** dizem que trabalho vai para onde.

## Antes de escolher o AWX

A instalação é feita num [Kubernetes](/tecnologias/kubernetes), com o **AWX Operator**. E há um aviso importante: a última versão publicada é a **24.6.1, de julho de 2024**. O projeto continua recebendo código, mas parou de lançar versões durante uma grande reorganização. Confira o repositório antes de decidir.

| Caminho | Para quem |
| --- | --- |
| [Pipeline](/conceitos/pipeline-do-ansible) no GitHub ou GitLab | Times que vivem no Git |
| AWX | Estudo, e quem aceita uma versão parada |
| Ansible Automation Platform | Quem precisa de suporte e correções de segurança |
| Semaphore UI | Um painel menor, de outro projeto, também aberto |

> [!nao] Um erro comum
>
> Dar **Admin** a todos “por enquanto”. Quem é admin de um template pode trocar o playbook dele e usar a credencial de produção para o que quiser. Comece por Execute.

> [!atencao] O nome antigo
>
> Muito texto na internet fala em **Ansible Tower**. É o nome anterior do automation controller. Os conceitos são os mesmos, e os endereços da API também se parecem: os exemplos antigos costumam servir com pouca mudança.
