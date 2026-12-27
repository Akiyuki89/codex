> [!definicao]
>
> Servidores parecidos precisam de valores diferentes: uma porta, um limite de memória, um nome de banco. O Ansible lê esses valores das pastas **`group_vars`**, uma ficha por **grupo**, e **`host_vars`**, uma ficha por **servidor**.

> [!analogia] O uniforme da turma
>
> A escola inteira usa camisa azul. O time de futebol usa a verde. O goleiro, só ele, usa a amarela. Para saber a camisa do goleiro, você vai do geral ao particular, e **a regra mais próxima dele vence**.

```animacao
camisa-do-goleiro-ansible
```

## As pastas

```arvore
projeto
├── inventario.yml
├── group_vars
│   ├── all.yml
│   ├── banco.yml
│   └── web.yml
└── host_vars
    └── web2.yml
```

O **nome do arquivo** liga a ficha ao dono: `web.yml` vale para o grupo `web`. Não é preciso importar nada. As pastas ficam ao lado do inventário ou do playbook.

```yaml group_vars/all.yml
camisa: azul
fuso: America/Recife
```

```yaml group_vars/web.yml
camisa: verde
```

```yaml host_vars/web2.yml
camisa: amarela
```

Pergunte a cada servidor que camisa ele veste:

```bash
ansible all -m ansible.builtin.debug -a "msg='{{ camisa }}, {{ fuso }}'"
```

```text
web1 | SUCCESS => {
    "msg": "verde, America/Recife"
}
web2 | SUCCESS => {
    "msg": "amarela, America/Recife"
}
db1 | SUCCESS => {
    "msg": "azul, America/Recife"
}
```

O `db1` ficou com o geral. O `web1` pegou a do grupo. O `web2` pegou a própria. O `fuso` ninguém trocou, então valeu para todos.

## Quem vence

Da mais fraca para a mais forte:

1. `group_vars/all`
2. grupo pai
3. grupo filho
4. `host_vars`

Isso é só o pedaço do inventário. A [lista inteira](/conceitos/precedencia-de-variaveis-no-ansible) tem 22 degraus.

## Dois grupos irmãos discordam

E se o servidor estiver em dois grupos do **mesmo nível**, cada um com um valor? Vence o **último em ordem alfabética**:

```yaml irmaos.yml
futebol:
  hosts:
    ana:
  vars:
    medalha: ouro
xadrez:
  hosts:
    ana:
  vars:
    medalha: prata
```

```bash
ansible-inventory -i irmaos.yml --host ana
```

```text
{
    "camisa": "azul",
    "fuso": "America/Recife",
    "medalha": "prata"
}
```

`xadrez` vem depois de `futebol`, e venceu. Decidir a medalha pelo alfabeto é receita de confusão. Evite definir a mesma variável em grupos irmãos ou desempate com `ansible_group_priority`, em que o maior número vence:

```yaml irmaos.yml
futebol:
  hosts:
    ana:
  vars:
    medalha: ouro
    ansible_group_priority: 10
xadrez:
  hosts:
    ana:
  vars:
    medalha: prata
```

```bash
ansible-inventory -i irmaos.yml --host ana
```

```text
{
    "camisa": "azul",
    "fuso": "America/Recife",
    "medalha": "ouro"
}
```

Um detalhe que pega muita gente: valor escrito em `vars:`, dentro do inventário, é **mais fraco** que qualquer arquivo de `group_vars`, inclusive o `all.yml`. Por isso, prefira sempre os arquivos.

## Um inventário por ambiente

```arvore
inventarios
├── homologacao
│   ├── hosts.yml
│   └── group_vars
│       └── all.yml
└── producao
    ├── hosts.yml
    └── group_vars
        └── all.yml
```

O mesmo playbook, com outra lista:

```bash
ansible-playbook -i inventarios/homologacao site.yml
ansible-playbook -i inventarios/producao site.yml
```

Como cada ambiente tem a sua pasta, **não há como** um valor de teste vazar para a produção. Dá para passar `-i` mais de uma vez: as listas se somam, e em caso de conflito vence a última.

> [!sim] Deixe a homologação como padrão
>
> No `ansible.cfg`, aponte `inventory` para o ambiente de teste. Assim, quem esquecer o `-i` erra no lugar barato.

> [!atencao] A pasta também vale
>
> Em vez de `group_vars/web.yml`, você pode criar a **pasta** `group_vars/web/` com vários arquivos dentro. Todos são lidos. É o jeito comum de separar os valores abertos dos [cifrados](/conceitos/ansible-vault): `vars.yml` e `vault.yml`.
