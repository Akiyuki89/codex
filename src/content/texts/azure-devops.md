> [!definicao]
>
> O **Azure DevOps** é um conjunto de ferramentas para planejar, guardar código, automatizar e testar. Apesar do nome, ele é **separado** do Azure e publica em qualquer lugar.

> [!analogia] Oficina completa
>
> Quadro de tarefas na parede, armário de peças, bancada automática e controle de qualidade, no mesmo galpão. Você pode usar **só a bancada**.

| Serviço | Para | No GitHub seria |
| --- | --- | --- |
| **Boards** | Tarefas e *sprints* | Issues e Projects |
| **Repos** | Repositórios Git | Repositórios |
| **Pipelines** | Automação | [Actions](/conceitos/github-actions-no-azure) |
| **Artifacts** | Pacotes npm, NuGet, Maven, Python | Packages |
| **Test Plans** | Testes manuais organizados | — |

## Organização

```arvore
dev.azure.com/loja/ # organização
├── loja-online/ # projeto
│   ├── repos
│   ├── pipelines
│   └── boards
└── plataforma/
```

Poucos **projetos** com vários repositórios funcionam melhor que um projeto por repositório: tarefas e permissões ficam juntas.

## Pela linha de comando

```bash
az extension add --name azure-devops
az devops configure --defaults organization=https://dev.azure.com/loja project=loja-online
az pipelines run --name loja-ci --branch main
az repos pr create --title "Corrige o frete" --source-branch frete --target-branch main
```

## Azure DevOps ou GitHub?

```ramos
Onde vocês estão hoje?
Começando agora -> GitHub
Tudo no Azure DevOps, e funciona -> Fique
Só o Boards agrada -> Boards com o código no GitHub
```

Os dois são da Microsoft. As novidades de IA e segurança chegam primeiro ao GitHub, mas não há data para o fim do Azure DevOps. Migrar só para seguir a moda raramente se paga.

> [!atencao] Tokens pessoais eternos
>
> O *personal access token* de alguém que saiu da empresa ainda roda o deploy. Prefira **identidades** (service principal ou gerenciada) e limite a validade dos tokens na organização.
