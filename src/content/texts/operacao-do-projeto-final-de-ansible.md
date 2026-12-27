> [!definicao]
>
> Pôr no ar é metade. A outra metade é a **operação**: saber que algo quebrou antes do cliente ligar, ter como voltar e deixar escrito **o que fazer**. Cada item daqui é também uma receita.

> [!analogia] O livro do gerente da noite
>
> O hotel tem um livro no balcão. “Acabou a água: feche o registro B, ligue para o José, avise os quartos.” Às três da manhã, sozinho e com sono, o gerente novo **abre na página** e segue. Quem escreveu o livro estava descansado.

```animacao
gerente-da-noite-ansible
```

## Enxergar

Em toda máquina, o **node_exporter** publica números de disco, memória e processador. Uma máquina com o **Prometheus** os recolhe:

```yaml observar.yml
- name: Os números de cada máquina
  hosts: all
  become: true
  tasks:
    - name: O coletor está instalado
      ansible.builtin.apt:
        name: prometheus-node-exporter
        update_cache: true
        cache_valid_time: 3600

    - name: Ele só atende no endereço privado
      ansible.builtin.lineinfile:
        path: /etc/default/prometheus-node-exporter
        regexp: ^ARGS=
        line: ARGS="--web.listen-address={{ private_ip_address }}:9100"
      notify: Reiniciar o coletor

    - name: Ele está ligado
      ansible.builtin.systemd_service:
        name: prometheus-node-exporter
        state: started
        enabled: true

  handlers:
    - name: Reiniciar o coletor
      ansible.builtin.systemd_service:
        name: prometheus-node-exporter
        state: restarted
```

A lista de alvos do Prometheus é um template com `groups['all']`, igual ao `upstream` da borda. Painéis e alertas estão nas trilhas de [observabilidade](/dominios/observabilidade-e-qualidade).

| Alarme | Por que acorda alguém |
| --- | --- |
| A página não responde há 2 minutos | O cliente está vendo |
| Certificado vence em 14 dias | A renovação automática falhou |
| Disco acima de 85% | Ainda dá tempo |
| O backup desta noite não chegou | Ninguém nota até precisar dele |

## Guardar cópias

```yaml backup.yml
- name: A cópia da noite
  hosts: banco
  become: true
  gather_facts: false
  vars:
    copia_nome: "loja-{{ now(utc=true, fmt='%Y-%m-%d') }}.dump"
  tasks:
    - name: O banco está copiado para um arquivo
      ansible.builtin.shell: |
        set -e
        docker exec banco pg_dump -U loja -Fc loja > /var/backups/{{ copia_nome }}.parcial
        mv /var/backups/{{ copia_nome }}.parcial /var/backups/{{ copia_nome }}
      args:
        executable: /bin/bash
        creates: "/var/backups/{{ copia_nome }}"

    - name: A cópia veio para a máquina de controle
      ansible.builtin.fetch:
        src: "/var/backups/{{ copia_nome }}"
        dest: copias/
        flat: true

    - name: E foi para o armazenamento
      amazon.aws.s3_object:
        bucket: cantina-copias
        object: "banco/{{ copia_nome }}"
        src: "copias/{{ copia_nome }}"
        mode: put
      delegate_to: localhost
      become: false
```

O nome `.parcial` protege você: se o `pg_dump` falhar no meio, não sobra um arquivo com cara de cópia pronta. No depósito, ligue o versionamento e uma regra que apague cópias antigas. A conta que **grava** cópias não deve poder apagá-las.

E a parte que quase todo mundo pula, a **volta**, também é receita:

```yaml ensaiar-volta.yml
- name: A cópia serve?
  hosts: banco
  become: true
  gather_facts: false
  vars:
    copia: "/var/backups/loja-{{ now(utc=true, fmt='%Y-%m-%d') }}.dump"
  tasks:
    - name: Restaurar num banco de ensaio e conferir
      block:
        - name: O banco de ensaio existe, vazio
          ansible.builtin.command: docker exec banco createdb -U loja ensaio
          changed_when: true

        - name: A cópia abre
          ansible.builtin.shell: docker exec -i banco pg_restore -U loja -d ensaio --exit-on-error < {{ copia }}
          changed_when: true

        - name: Contar os pedidos
          ansible.builtin.command: docker exec banco psql -U loja -d ensaio -tAc "select count(*) from pedidos"
          register: pedidos
          changed_when: false

        - name: Há pedidos na cópia
          ansible.builtin.assert:
            that: pedidos.stdout | int > 0
      always:
        - name: O banco de ensaio some
          ansible.builtin.command: docker exec banco dropdb -U loja --if-exists ensaio
          changed_when: true
```

Agende o ensaio toda semana. Backup que nunca foi restaurado é um arquivo com esperança dentro.

## Publicar por pipeline

São dois repositórios e um combinado: o **número da versão**.

**Do código à produção**

```fluxo
Código: testes, imagem, envio ao registro com a versão 1.4.1
Infra: um pull request muda loja_versao para 1.4.1
Pipeline: lint, Molecule, ensaio com --check
Homologação: aplica e bate na porta
Produção: alguém aprova, e a troca vai de uma em uma
```

O pipeline é o [desta trilha](/conceitos/pipeline-do-ansible), com duas diferenças. Ele entra na AWS por [OIDC](/conceitos/oidc-no-github-actions), sem chave guardada. E as coleções vêm do `requirements.yml`. Voltar é reverter o commit: o Git passa a ser a história das versões.

## O botão para quem não programa

Se o suporte precisa agir sem você, ponha três receitas num [AWX](/conceitos/awx), ou no `workflow_dispatch` do GitHub: **reiniciar a loja**, **voltar a versão** e **pôr o aviso de manutenção**. Cada uma com permissão de executar, e não de editar.

## Os runbooks

Um **runbook** é o passo a passo de uma situação conhecida. Uma página, sempre com as mesmas partes:

| Parte | Exemplo: “o disco da app-1 encheu” |
| --- | --- |
| Sinal | Alarme de disco acima de 85% |
| Impacto | Se chegar a 100%, a loja para de gravar |
| Confirme | `ansible app-1 -a "df -h /"` |
| Aja | `ansible-playbook runbooks/limpar-disco.yml --limit app-1` |
| Confira | O mesmo `df -h`, abaixo de 70% |
| Não resolveu | Quem chamar, e com que informação |

E o “aja” é um playbook, testado de dia:

```yaml runbooks/limpar-disco.yml
- name: Abrir espaço sem perder nada importante
  hosts: "{{ alvo | default('app') }}"
  become: true
  gather_facts: false
  tasks:
    - name: Só ficam as imagens em uso ou recentes
      community.docker.docker_prune:
        images: true
        images_filters: { dangling: false, until: 168h }
        builder_cache: true
      register: limpeza

    - name: O registro do sistema cabe em 200 MB
      ansible.builtin.command: journalctl --vacuum-size=200M
      register: registro
      changed_when: "'Deleted' in registro.stderr"

    - name: Quanto liberou
      ansible.builtin.debug:
        msg: "Imagens: {{ (limpeza.images_space_reclaimed / 1048576) | round | int }} MB"
```

Os três primeiros a escrever: **a loja está fora**, **voltar a versão** e **restaurar o banco**.

## A lista final

- [ ] um alarme de mentira chega ao celular certo;
- [ ] o ensaio de volta do banco passou nesta semana;
- [ ] uma versão ruim foi publicada de propósito e voltou sozinha;
- [ ] outra pessoa seguiu um runbook sem ajuda;
- [ ] apagar tudo e recriar do zero já foi feito uma vez, com o tempo anotado.

> [!sim] Mostre no portfólio
>
> Um repositório com README, desenho do mapa, pipeline verde e um runbook conta mais que uma lista de certificados. Troque nomes e endereços reais e confira se nenhum segredo ficou no histórico.

> [!atencao] Depois de cada susto, uma página
>
> Quando algo quebrar, escreva sem procurar culpado: o que houve, como percebemos, o que resolveu e **qual receita ou alarme faltava**. Dali a um ano, esse caderno vale mais que o código.
