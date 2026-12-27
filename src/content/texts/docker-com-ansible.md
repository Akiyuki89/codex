> [!definicao]
>
> O Ansible instala o [Docker](/tecnologias/docker) no servidor e depois diz quais **contêineres** devem existir: com que imagem, que portas, que volumes. A collection **`community.docker`** compara com o que está rodando e só recria o que mudou.

> [!analogia] O porto e os contêineres
>
> Primeiro se constrói o **porto**: guindaste, pátio, energia (instalar o Docker). Depois chega o **manifesto**: “quero este contêiner, nesta vaga, ligado nesta tomada”. O fiscal olha o pátio. Se o contêiner certo já está na vaga, ninguém liga o guindaste.

```animacao
porto-e-guindaste-ansible
```

## Construir o porto

```yaml docker.yml
- name: Instalar o Docker Engine
  hosts: web1
  become: true
  tasks:
    - name: O repositório oficial está cadastrado
      ansible.builtin.deb822_repository:
        name: docker
        types: deb
        uris: https://download.docker.com/linux/debian
        suites: "{{ ansible_facts['distribution_release'] }}"
        components: stable
        signed_by: https://download.docker.com/linux/debian/gpg
        install_python_debian: true

    - name: O Docker está instalado
      ansible.builtin.apt:
        name:
          - docker-ce
          - docker-ce-cli
          - containerd.io
          - docker-buildx-plugin
          - docker-compose-plugin
          - python3-requests
        update_cache: true

    - name: O registro de cada contêiner tem limite de tamanho
      ansible.builtin.copy:
        content: |
          {
            "log-driver": "local",
            "log-opts": { "max-size": "10m", "max-file": "3" }
          }
        dest: /etc/docker/daemon.json
        mode: "0644"
      notify: Reiniciar o Docker

    - name: Está ligado
      ansible.builtin.systemd_service:
        name: docker
        state: started
        enabled: true

  handlers:
    - name: Reiniciar o Docker
      ansible.builtin.systemd_service:
        name: docker
        state: restarted
```

```bash
ansible-playbook docker.yml | grep ok=
ansible-playbook docker.yml | grep ok=
ansible web1 -b -a "docker info --format '{% raw %}{{ .LoggingDriver }}{% endraw %}'"
```

```text
web1                       : ok=6    changed=5    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
web1                       : ok=5    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
web1 | CHANGED | rc=0 >>
local
```

O `signed_by` baixa a chave e a prende **a este** repositório. É a forma atual. O antigo `apt_key` valia para todos os repositórios de uma vez.

O último pacote da lista, `python3-requests`, é para os **módulos** do Ansible. Eles rodam no servidor e usam essa biblioteca para conversar com o Docker. Sem ela, a receita seguinte para com `Failed to import the required Python library (requests)`.

O `{% raw %}` avisa o Ansible: “estas chaves não são suas, passe adiante”. O Docker usa o mesmo símbolo.

## Um contêiner

```yaml cardapio.yml
- name: Subir o cardápio
  hosts: web1
  become: true
  gather_facts: false
  vars:
    cardapio_imagem: nginx:1.30-alpine
  tasks:
    - name: A imagem está no servidor
      community.docker.docker_image_pull:
        name: "{{ cardapio_imagem }}"

    - name: A rede existe
      community.docker.docker_network:
        name: cantina

    - name: O cardápio está no ar e saudável
      community.docker.docker_container:
        name: cardapio
        image: "{{ cardapio_imagem }}"
        state: healthy
        restart_policy: unless-stopped
        networks:
          - name: cantina
        published_ports:
          - "127.0.0.1:8080:80"
        env:
          TZ: America/Recife
        memory: 128m
        healthcheck:
          test: ["CMD", "wget", "-q", "-O", "/dev/null", "http://127.0.0.1"]
          interval: 3s
          retries: 5
        healthy_wait_timeout: 60
```

```bash
ansible-playbook cardapio.yml
ansible-playbook cardapio.yml | grep ok=
```

```text
TASK [A imagem está no servidor] ***
changed: [web1]
TASK [A rede existe] ***
changed: [web1]
TASK [O cardápio está no ar e saudável] ***
changed: [web1]
web1                       : ok=3    changed=3    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
web1                       : ok=3    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
```

- **`state: healthy`** — só segue quando o [teste de saúde](/conceitos/healthcheck-no-docker) passa.
- **`127.0.0.1:8080:80`** — a porta abre só para o próprio servidor. Quem fala com a rua é o [nginx](/conceitos/nginx-e-tls-com-ansible).
- **`memory`** — sem limite, um contêiner guloso derruba os vizinhos.

Na segunda vez, nada mudou, e o contêiner **não foi recriado**.

## Imagem de registro privado

```yaml
- name: Entrar no registro da empresa
  community.docker.docker_login:
    registry_url: registro.exemplo.com
    username: "{{ registro_usuario }}"
    password: "{{ vault_registro_senha }}"
```

O Docker guarda esse login em `~/.docker/config.json`, quase aberto. Prefira um token **só de leitura** e apague com `state: absent` no fim. Na nuvem, use a identidade da própria máquina.

| Módulo | Cuida de |
| --- | --- |
| `docker_container` | Contêineres |
| `docker_image_pull`, `docker_image_build` | Baixar e construir imagens |
| `docker_network`, `docker_volume` | Redes e volumes |
| `docker_compose_v2` | Um projeto [Compose](/conceitos/deploy-com-docker-e-ansible) inteiro |
| `docker_prune` | Limpeza |

> [!nao] Um erro comum
>
> Usar `image: loja:latest`. O servidor já tem **uma** `latest`, então o Ansible não vê motivo para mudar, e a versão nova nunca sobe. Use a versão, ou o código do commit, na etiqueta.

> [!atencao] O grupo docker é root disfarçado
>
> Pôr um usuário no grupo `docker` dá a ele o servidor inteiro: basta montar a pasta `/` num contêiner. Trate como `sudo` sem senha. Nesta receita, ninguém entra no grupo: quem fala com o Docker é o `become`.
