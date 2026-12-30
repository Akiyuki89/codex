> [!definicao]
>
> **Dado pessoal**, na [LGPD](/conceitos/lgpd), é qualquer informação ligada a uma pessoa **identificada ou identificável**: nome, CPF, e-mail, telefone, endereço IP. Ninguém decide pôr isso na monitoração. Ele **escorrega** para lá, dentro de uma mensagem de erro.

> [!analogia] O tapete da entrada
>
> A lama não entra na casa de propósito: vem na **sola**. Limpar os cômodos todos os dias cansa. Mais fácil é pedir para tirar o sapato na porta e deixar um **tapete** para o que escapar. Depois que ela entrou, está na sala, no quarto e no sofá.

```animacao
tapete-da-entrada
```

## Por que é pior aqui

- **Mais gente vê.** O banco de clientes tem controle. O log, a equipe inteira abre.
- **Muitas cópias.** Arquivo, coletor, Loki, backup, print no chat.
- **Difícil de apagar.** São sistemas feitos para **acrescentar**.

E a LGPD vale igual: a pessoa pode pedir para eliminar, e um vazamento pode ter de ser comunicado.

## Por onde entram

| Lugar | Exemplo | No lugar |
| --- | --- | --- |
| label | `usuario="lia@exemplo.com"` | nenhum; use o plano ou a rota |
| rota | `/clientes/123.456.789-00` | o modelo, `/clientes/:id` |
| URL no log | `?email=lia@exemplo.com` | só o caminho, sem o que vem depois do `?` |
| erro | *“CPF 123… já cadastrado”* | *“documento já cadastrado”*, com o número do pedido |
| corpo do pedido | o JSON inteiro “para depurar” | os campos escolhidos |
| trace | consulta SQL com os valores | a consulta com `?` |

## Achar o que já está lá

No Prometheus, todos os valores de label estão a uma chamada de distância. Um pequeno auditor:

```py auditor.py
import json, re, urllib.request

BASE = "http://localhost:9090/api/v1"
SUSPEITOS = {
    "e-mail": re.compile(r"[\w.+-]+@[\w-]+\.\w+"),
    "CPF": re.compile(r"\d{3}\.?\d{3}\.?\d{3}-?\d{2}$"),
}

def ler(caminho):
    with urllib.request.urlopen(BASE + caminho) as resposta:
        return json.load(resposta)["data"]

for label in ler("/labels"):
    valores = ler(f"/label/{label}/values")
    for tipo, padrao in SUSPEITOS.items():
        achados = [v for v in valores if padrao.search(v)]
        if achados:
            print(f"{label}: {len(achados)} valores parecem {tipo}")
```

Em um laboratório com os dois erros da tabela:

```text saída
rota: 5 valores parecem CPF
usuario: 12 valores parecem e-mail
```

Rode uma vez por mês. Ele é simples, e erra para mais: um número de onze dígitos pode não ser CPF.

## Tirar no programa

É o único lugar onde se **sabe** o que cada campo significa. Prefira registrar um número interno:

```py
log.info("login", extra={"cliente_id": cliente.id})
```

Com o número, a equipe encontra a pessoa no sistema certo, que tem controle de acesso. Quem lê só o log, não.

Isso tem nome: **pseudonimização**. Continua sendo dado pessoal, porque dá para voltar. E embaralhar o CPF com um hash simples não resolve. São só 11 dígitos, e um computador testa todos.

## O tapete: mascarar no caminho

Para o que escapar, o [Alloy](/conceitos/grafana-alloy) troca o texto **antes** de guardar:

```hcl
loki.process "mascara" {
  forward_to = [loki.write.loki.receiver]

  stage.replace {
    expression = "(\\d{3}\\.?\\d{3}\\.?\\d{3}-?\\d{2})"
    replace    = "[cpf]"
  }

  stage.replace {
    expression = "([\\w.+-]+@[\\w-]+\\.[\\w.]+)"
    replace    = "[e-mail]"
  }
}
```

O arquivo original:

```text saída
pedido 881 recusado: CPF 000.000.000-00 sem cadastro
login de lia@exemplo.com
pedido 882 entregue em 31 min
```

O que chegou ao Loki:

```text saída
pedido 881 recusado: CPF [cpf] sem cadastro
login de [e-mail]
pedido 882 entregue em 31 min
```

O log continua útil. Só que o arquivo na máquina ainda tem o original. Por isso o filtro é a **segunda** barreira.

## Apagar o que já entrou

No Prometheus, com a API de administração ligada:

```bash
curl -X POST -g 'http://localhost:9090/api/v1/admin/tsdb/delete_series?match[]=logins_total'
curl -X POST http://localhost:9090/api/v1/admin/tsdb/clean_tombstones
```

```text saída
antes:  12 séries
apagar: 204
limpar: 204
depois: 0 séries
```

O primeiro comando **marca**. O segundo tira do disco. Conserte a origem antes, ou tudo volta na próxima coleta. E desligue a API depois.

No Loki, a exclusão existe e precisa ser ligada no *compactor*. Lembre-se das cópias: armazenamento remoto e backups.

## Guardar menos

- [ ] Prazo de guarda definido por escrito, e curto
- [ ] Logs de acesso separados dos logs do programa: o Marco Civil manda guardar os **de acesso** por seis meses, com sigilo
- [ ] Acesso ao Loki só para quem precisa
- [ ] Teste automático que grava um CPF falso e confere se saiu mascarado

> [!nao] Print no chat
>
> O dado sai do sistema em uma captura de tela, e nenhum filtro pega. Combine: corta-se o nome antes de colar.

> [!atencao] Dados falsos nos testes
>
> Use CPFs inventados e o domínio `exemplo.com` nos ambientes de teste. Dado real em teste é o vazamento mais fácil de evitar.
