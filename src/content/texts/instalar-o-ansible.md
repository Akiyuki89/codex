> [!definicao]
>
> O Ansible é um programa em **Python**. Você o instala em **uma máquina**, o control node: o seu notebook, um servidor central ou o robô do CI. Nos servidores controlados não se instala nada do Ansible.

> [!analogia] O violão ou o kit completo
>
> Na loja há duas caixas. Uma tem **só o violão**. A outra tem o violão, a capa, o afinador, a correia e o livro de cifras. O violão é o mesmo. `ansible-core` é a primeira caixa, e `ansible` é a segunda.

```animacao
violao-ou-kit-ansible
```

## Dois pacotes, um motor

| Pacote | Traz | Para quem |
| --- | --- | --- |
| `ansible-core` 2.22 | O motor, os comandos e a collection `ansible.builtin` | Quem quer escolher cada peça |
| `ansible` 15 | O `ansible-core` 2.22 e dezenas de collections da comunidade | Quem está começando |

Os números são diferentes porque os dois pacotes contam versões separadamente. Quando um tutorial disser “Ansible 2.22”, ele fala do **core**.

O ansible-core 2.22 pede **Python 3.13 ou mais novo** na máquina que manda. Nos servidores, basta o Python 3.9.

## O jeito recomendado: pipx

O **pipx** instala programas de Python, cada um na sua caixa isolada (um *virtual environment*). Assim, atualizar um não quebra o outro.

```bash
pipx install --include-deps ansible
pipx inject --include-apps ansible ansible-lint
```

- **`--include-deps`** — os comandos `ansible` e `ansible-playbook` vêm do `ansible-core`, que é uma dependência. Sem essa opção, eles não aparecem no terminal.
- **`pipx inject`** — põe outro pacote **dentro da mesma caixa**. É assim que se acrescenta uma biblioteca de que um módulo precisa.

Para atualizar depois, use `pipx upgrade --include-injected ansible`.

## O jeito do projeto: ambiente virtual

Num time, todos devem usar a **mesma versão**. Escreva-a num arquivo e guarde no Git:

```text requirements.txt
ansible-core==2.22.1
ansible-lint==26.11.1
```

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -q --disable-pip-version-check -r requirements.txt
which ansible-playbook
```

```text
/projeto/.venv/bin/ansible-playbook
```

O `venv` é uma pasta com um Python só daquele projeto. O `activate` faz o terminal usar essa pasta.

## Conferir

```bash
ansible --version
```

```text
ansible [core 2.22.1]
  config file = /projeto/ansible.cfg
  configured module search path = ['/root/.ansible/plugins/modules', '/usr/share/ansible/p
  ansible python module location = /usr/local/lib/python3.14/site-packages/ansible
  ansible collection location = /root/.ansible/collections:/usr/share/ansible/collections
  executable location = /usr/local/bin/ansible
  python version = 3.14.11 (main, Dec 19 2026, 03:01:15) [GCC 14.2.0] (/usr/local/bin/pyth
  jinja version = 3.1.6
  pyyaml version = 6.0.5 (with libyaml v0.2.6)
```

Essa saída responde à maioria das dúvidas de instalação:

- **`config file`** — qual [ansible.cfg](/conceitos/ansible-cfg) está valendo agora.
- **`ansible collection location`** — onde ele procura as collections.
- **`python version`** — qual Python está por trás. É aqui que se descobre que há dois Ansibles instalados.

## E o apt, o dnf e o brew?

| Caminho | Vale a pena? |
| --- | --- |
| `apt install ansible` | Funciona, só que a versão costuma ser bem mais antiga |
| `sudo pip install ansible` | Não: as distribuições atuais bloqueiam, para proteger o Python do sistema |
| `brew install ansible` | Bom no macOS |
| Windows | Instale o WSL e, dentro dele, o pipx |

> [!nao] Um erro comum
>
> Ler um tutorial, rodar `pip install` com `sudo` e receber `externally-managed-environment`. A mensagem está certa: o Python do sistema pertence ao sistema. Use o pipx ou um ambiente virtual.

> [!atencao] Faltou biblioteca?
>
> Alguns módulos pedem bibliotecas a mais, como `boto3` para a AWS. Instale-as **na mesma caixa** do Ansible, com `pipx inject ansible boto3`. Instalar no Python do sistema não adianta, porque ele olha só para dentro da própria caixa.
