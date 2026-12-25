Automatize o que é repetitivo, o que as pessoas erram e o que precisa ser igual em várias máquinas. Configurar o décimo servidor à mão garante que ele será diferente dos outros nove.

## Cada ferramenta na sua camada

- **Terraform:** cria a infraestrutura: máquinas, redes e bancos.
- **cloud-init:** prepara a máquina no primeiro boot.
- **Ansible:** configura o sistema e mantém a configuração.
- **Shell script:** tarefas pequenas e locais.
- **Imagem pronta:** a máquina já nasce configurada, em vez de ser montada depois.

```fluxo
Terraform: cria a máquina
cloud-init: cria usuário e instala o básico
Ansible: configura serviços e aplicação
CI/CD: publica cada versão
```

## Idempotência — rodar duas vezes e dar no mesmo

> [!definicao]
>
> Uma automação é **idempotente** quando descreve o estado final. Se ele já existe, nada muda.

Compare os dois jeitos de acrescentar uma linha a um arquivo:

```bash Não idempotente
# cada execução acrescenta mais uma linha igual
echo "vm.swappiness=10" >> /etc/sysctl.d/90-app.conf
```

```bash Idempotente
# grava o arquivo inteiro: o resultado é sempre o mesmo
echo "vm.swappiness=10" > /etc/sysctl.d/90-app.conf
```

Outros exemplos: `mkdir -p`, `ln -sfn`, `install -m 600` e `id app || useradd app`.

O Ansible já trabalha assim. Você diz o estado, e ele só age se for preciso:

```yaml
- name: Instala o nginx
  ansible.builtin.package:
    name: nginx
    state: present

- name: Garante o nginx no ar
  ansible.builtin.service:
    name: nginx
    state: started
    enabled: true
```

O teste é simples: rode duas vezes. A segunda deve terminar com `changed=0`.

## Drift — quando a máquina foge do combinado

Alguém entrou por SSH e "ajustou só uma coisinha". O código diz uma coisa, e o servidor faz outra. Na próxima execução, o ajuste some, em geral no pior momento.

> [!sim] Regra da equipe
>
> Mudou à mão em uma emergência? Leve a mudança para o código no mesmo dia. E rode de tempos em tempos em modo de simulação: `ansible-playbook site.yml --check --diff`.

## Antes de rodar em tudo

- **Simule:** `--check`, `terraform plan`, `rsync -n`.
- **Aos poucos:** uma máquina, depois algumas, depois todas.
- **Volta:** saiba como desfazer antes de começar.
- **Segredos:** em um cofre, e nunca no repositório.

> [!nao] O script de 900 linhas
>
> Quando o shell script começa a ter funções para "verificar se já existe", você está reescrevendo o Ansible. Troque de ferramenta.
