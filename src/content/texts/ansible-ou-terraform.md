> [!definicao]
>
> O [Terraform](/tecnologias/terraform) é uma ferramenta de **provisionamento**: cria redes, máquinas e bancos na nuvem. O Ansible é uma ferramenta de **configuração**: entra na máquina pronta e a deixa funcionando. Um consegue fazer parte do trabalho do outro, mas cada um é melhor no seu.

> [!analogia] A construtora e o chef
>
> A **construtora** levanta o prédio: paredes, água, luz, endereço. O **chef** chega depois: monta a cozinha, afia as facas e escreve o cardápio. Dá para pedir ao chef que erga uma parede. Ele até ergue, mas não tem a **planta** do prédio.

```animacao
construtora-e-chef-ansible
```

## Lado a lado

| | Terraform | Ansible |
| --- | --- | --- |
| Melhor em | Criar e apagar recursos de nuvem | Configurar o que roda dentro deles |
| Você escreve | HCL, a linguagem dele | YAML |
| Como sabe o que já existe | Lê um [arquivo de estado](/conceitos/estado-do-terraform) e consulta a nuvem | Olha o servidor na hora |
| Ordem | Ele calcula pelas dependências | De cima para baixo, como você escreveu |
| Apagar | Sumiu do código, ele propõe destruir | Só apaga se você escrever `state: absent` |
| Ensaio | `terraform plan` | `--check --diff` |

A linha do “apagar” é a que mais pesa. O Terraform tem a **planta** e nota quando uma parede sobra. O Ansible não guarda memória do que fez ontem.

## Servidor que se conserta, servidor que se troca

- **Infraestrutura mutável** (*mutable*): o servidor vive anos, e você o atualiza por dentro. É o terreno natural do Ansible.
- **Infraestrutura imutável** (*immutable*): ninguém mexe no servidor pronto. Para mudar, cria-se uma **imagem** nova, sobem máquinas novas e as velhas são apagadas.

Pense numa panela amassada. No primeiro mundo você a desamassa. No segundo, joga fora e pega outra igualzinha da caixa.

| | Mutável | Imutável |
| --- | --- | --- |
| Mudança | Rápida, no lugar | Exige gerar imagem e trocar |
| Risco | Diferenças que se acumulam | A troca precisa ser bem ensaiada |
| Voltar atrás | Rodar a versão anterior da receita | Subir a imagem anterior |
| Bom para | Bancos, servidores físicos, máquinas antigas | Aplicações sem dados próprios |

O Ansible também serve ao mundo imutável: ele pode **montar a imagem**, chamado pelo Packer, uma ferramenta que grava imagens de máquina.

## Trabalhando juntos

**Do nada à aplicação no ar**

```fluxo
O Terraform cria a rede, as máquinas e etiqueta cada uma
O inventário dinâmico pergunta à nuvem quais máquinas existem
O Ansible entra em cada uma e configura
O Ansible publica a aplicação e testa
```

A emenda entre os dois é a **etiqueta** (*tag*). O Terraform põe `papel=web` na máquina, e o [inventário dinâmico](/conceitos/inventario-dinamico) usa essa etiqueta para montar os grupos.

## Qual escolher

```ramos
O que você quer fazer?
Criar rede, máquina, banco gerenciado -> Terraform
Instalar e configurar dentro da máquina -> Ansible
Coordenar um deploy passo a passo -> Ansible
Só contêineres num cluster pronto -> Helm ou Argo CD
Tudo desde o zero -> Terraform e depois Ansible
```

> [!nao] Um erro comum
>
> Colocar o Ansible para criar dezenas de recursos de nuvem e depois não saber quais apagar. Ele cria muito bem, só que não guarda a lista. A conta do mês é que vai lembrar você.

> [!atencao] Não deixe os dois donos da mesma coisa
>
> Se o Terraform define a regra de firewall da nuvem e um playbook também a altera, cada um desfaz o trabalho do outro. Combine a fronteira: da **máquina para fora**, Terraform; da **máquina para dentro**, Ansible.
