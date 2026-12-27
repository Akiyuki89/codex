> [!definicao]
>
> O **inventário** (*inventory*) é a lista dos servidores que o Ansible pode visitar, organizada em **grupos**. Cada servidor da lista é um ***host***. Uma receita nunca cita máquinas soltas: ela diz “no grupo `web`”, e o inventário responde quem está nele.

> [!analogia] A lista de chamada da escola
>
> A diretora não chama aluno por aluno. Ela diz “5º ano, no pátio”. A lista sabe quem é do 5º ano. A turma A e a turma B, juntas, formam o 5º ano, e um aluno pode estar também no time de futebol. Entrou aluno novo? Muda-se a lista, e não o aviso.

```animacao
lista-de-chamada-ansible
```

## Em YAML

```yaml inventario.yml
web:
  hosts:
    web1:
    web2:
banco:
  hosts:
    db1:
producao:
  children:
    web:
    banco:
```

- **`hosts`** — os servidores do grupo. Os dois-pontos no fim são obrigatórios: cada nome é uma chave, mesmo sem nada dentro.
- **`children`** — outros **grupos** que fazem parte deste. Aqui, `producao` contém `web` e `banco`.

Peça o desenho:

```bash
ansible-inventory --graph
```

```text
@all:
  |--@ungrouped:
  |--@producao:
  |  |--@web:
  |  |  |--web1
  |  |  |--web2
  |  |--@banco:
  |  |  |--db1
```

O `@` marca um grupo. `all` e `ungrouped` existem sempre, sem você escrever: o primeiro reúne todos, e o segundo, quem não está em grupo nenhum.

## A mesma lista em INI

```ini inventario.ini
[web]
web1
web2

[banco]
db1

[producao:children]
web
banco
```

```bash
ansible-inventory -i inventario.ini --graph
```

```text
@all:
  |--@ungrouped:
  |--@producao:
  |  |--@web:
  |  |  |--web1
  |  |  |--web2
  |  |--@banco:
  |  |  |--db1
```

Resultado idêntico. O INI é mais curto, e o YAML aguenta melhor listas e textos longos. Escolha **um** e use no projeto inteiro. Esta trilha usa YAML.

## Quando o nome não é o endereço

O nome que você dá pode ser um **apelido**. O endereço verdadeiro vai em `ansible_host`:

```yaml
web:
  hosts:
    loja-principal:
      ansible_host: 203.0.113.10
      ansible_port: 2222
      ansible_user: deploy
```

| Variável | Serve para |
| --- | --- |
| `ansible_host` | O endereço real, IP ou nome |
| `ansible_port` | A porta, quando não é a 22 |
| `ansible_user` | Com que usuário entrar |
| `ansible_connection` | O meio: `ssh`, `local`, `docker`, `psrp` |

O apelido aparece em toda saída. `loja-principal` diz muito mais que um número às três da manhã.

## Muitos servidores em sequência

```yaml frota.yml
web:
  hosts:
    web[01:04].exemplo.com:
```

```bash
ansible-inventory -i frota.yml --graph
```

```text
@all:
  |--@ungrouped:
  |--@web:
  |  |--web01.exemplo.com
  |  |--web02.exemplo.com
  |  |--web03.exemplo.com
  |  |--web04.exemplo.com
```

Uma linha, quatro servidores. Funciona também com letras: `db-[a:c]`.

## Como dividir os grupos

Um servidor pode estar em vários grupos ao mesmo tempo. Três perguntas costumam bastar:

- **O que ele faz?** `web`, `banco`, `cache`.
- **Onde ele fica?** `recife`, `sao_paulo`.
- **Em que etapa?** `producao`, `homologacao`.

```ramos
db1
banco -> o que faz
recife -> onde fica
producao -> em que etapa
```

> [!nao] Um erro comum
>
> Usar hífen em nome de **grupo**, como `sao-paulo`. O Ansible aceita com um aviso, só que o nome do grupo pode virar variável, e variável não aceita hífen. Use `sao_paulo`. Em nome de **host**, o hífen é bem-vindo.

> [!atencao] O localhost é especial
>
> `localhost` funciona mesmo sem estar no inventário, mas **não entra** no `all`. Assim, um `hosts: all` distraído não reconfigura a sua própria máquina.
