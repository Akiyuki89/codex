> [!definicao]
>
> O **Ansible** é um programa de **automação**: você escreve num arquivo como cada servidor deve ficar, e ele entra em todos, confere e ajusta o que estiver diferente. Esse trabalho se chama **gestão de configuração** (*configuration management*).

> [!analogia] O chef e o caderno de receitas
>
> Uma rede de restaurantes tem vinte cozinhas. Se o chef explicar o molho por telefone, sairão vinte molhos. Então ele escreve a receita num **caderno**, visita cada cozinha e a deixa igual ao que está escrito. Cada **servidor** é uma cozinha. O **caderno** é o seu projeto Ansible.

```animacao
chef-e-caderno-ansible
```

## O problema que ele resolve

Imagine três servidores montados à mão, digitando comandos. Num deles, alguém esqueceu um passo. Noutro, alguém mudou uma configuração às pressas, de madrugada. Seis meses depois, ninguém sabe por que eles são diferentes. Esse desvio tem nome: ***configuration drift***.

Com a receita escrita:

- **Todos ficam iguais**, porque seguem o mesmo texto.
- **O passo não se perde**, porque está no arquivo.
- **A mudança tem histórico**, porque o arquivo mora no Git.
- **Montar o próximo servidor** é rodar a receita de novo.

## Como é uma receita

```yaml cozinha.yml
- name: Deixar as cozinhas prontas
  hosts: web
  become: true
  tasks:
    - name: Instalar o nginx
      ansible.builtin.apt:
        name: nginx
        state: present
        update_cache: true
```

Leia em voz alta: “nos servidores do grupo **web**, com poder de administrador, o **nginx** deve estar **presente**”. Você descreveu o resultado, e o Ansible cuida do caminho.

```bash
ansible-playbook cozinha.yml
```

```text
PLAY [Deixar as cozinhas prontas] **********************************************

TASK [Gathering Facts] *********************************************************
ok: [web1]
ok: [web2]

TASK [Instalar o nginx] ********************************************************
changed: [web1]
changed: [web2]

PLAY RECAP *********************************************************************
web1                       : ok=2    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
web2                       : ok=2    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
```

`changed` quer dizer “mudei algo aqui”. O quadro final, o *play recap*, resume a visita a cada servidor.

## Sem agente: ninguém mora na cozinha

Outras ferramentas instalam um **agente**, um programa que fica ligado em cada servidor. O Ansible é ***agentless***, sem agente. Ele usa duas coisas que o servidor Linux costuma já ter:

- o [SSH](/conceitos/ssh), a porta de entrada;
- o **Python**, para executar cada passo.

Ele entra, faz o serviço, apaga os arquivos temporários e sai. Não há agente para atualizar nem mais um programa ouvindo a rede.

## Empurrar ou puxar

| Modelo | Quem começa | Exemplo |
| --- | --- | --- |
| ***Push*** (empurrar) | Você, da sua máquina | Ansible |
| ***Pull*** (puxar) | Cada servidor pergunta de tempos em tempos | Puppet, Chef, com agente |

No push, você vê o resultado na hora e escolhe a ordem das visitas. Em troca, um servidor desligado perde a visita: só será corrigido quando você rodar de novo. O Ansible também traz o `ansible-pull`, que inverte o sentido: o próprio servidor baixa o projeto do Git e aplica em si mesmo.

## O que dá para fazer

| Trabalho | Exemplo |
| --- | --- |
| **Provisionar** | Preparar a máquina recém-criada: usuários, pacotes, fuso horário |
| **Configurar** | Manter o nginx e o firewall do jeito combinado |
| **Publicar** | Colocar a versão nova da aplicação no ar |
| **Orquestrar** | Coordenar a ordem: tirar do balanceador, atualizar, testar, devolver |

> [!sim] Bom para
>
> Servidores Linux e Windows, equipamentos de rede, tarefas repetidas e qualquer coisa que hoje mora num documento de “passo a passo”.

> [!nao] Pense duas vezes
>
> Para **criar** a nuvem inteira, com rede e máquinas, o [Terraform](/conceitos/ansible-ou-terraform) leva vantagem. E quem só usa contêineres num [Kubernetes](/conceitos/o-que-e-kubernetes) pronto quase não configura servidor.

> [!atencao] Uma receita errada também chega a todos
>
> A mesma força que conserta mil servidores pode estragar mil servidores. Por isso esta trilha ensina cedo a [ensaiar sem mudar nada](/conceitos/check-mode-no-ansible) e a [ir aos poucos](/conceitos/rolling-update-com-ansible).
