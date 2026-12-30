> [!definicao]
>
> **Revisar com olhos de segurança** é ler uma mudança perguntando o que alguém mal-intencionado, ou só distraído, faria com ela. É uma camada a mais na [revisão comum](/conceitos/code-review), e cabe em dez minutos, se a mudança for pequena.

> [!analogia] A vistoria do apartamento alugado
>
> O corretor mostra a pintura nova, e você elogia. A vistoria boa procura o que **não** está lá: cadê o ralo da varanda? Esta porta não tem fechadura? Ninguém anuncia o que falta. Só percebe quem trouxe uma lista.

```animacao
vistoria-do-apartamento
```

## A mudança

*“Adiciona download do boletim em PDF.”* O pedido de revisão:

```diff mudanca.diff
--- a/portal/boletim.py
+++ b/portal/boletim.py
     return render("boletim.html", aluno=pedido.aluno)
+
+@rota("/boletim/pdf")
+def baixar_pdf(pedido):
+    aluno = pedido.args["aluno"]
+    linha = banco.execute(
+        f"SELECT nome, arquivo FROM boletins WHERE aluno = {aluno}"
+    ).fetchone()
+    caminho = "/srv/boletins/" + linha["arquivo"]
+    if pedido.args.get("marca"):
+        os.system(f"carimbar {caminho} {pedido.args['marca']}")
+    log.info(f"pdf baixado {linha['nome']} token={pedido.cookies['sessao']}")
+    return envia_arquivo(caminho)
```

Antes de continuar, leia e anote. Há cinco.

## Os cinco

| Onde | Problema | Conserto |
| --- | --- | --- |
| **não está lá** | ninguém confere se a pessoa **pode** ver aquele aluno | checar o vínculo antes da consulta |
| consulta | valor dentro do SQL | parâmetro |
| `os.system` | texto de fora vira comando | lista de argumentos, com valores permitidos |
| `log.info` | grava a **sessão** e o nome da criança | registrar o número do pedido |
| `caminho` | caminho montado sem conferir | resolver e checar que está dentro da pasta |

Ferramentas acham o segundo e o terceiro com facilidade. O **primeiro** é o mais grave, e quase nenhuma acha: o código está perfeito para uma regra que ninguém escreveu.

## A ordem de leitura

1. **Quem pode?** Há checagem de identidade e de **posse** do dado?
2. **De onde vem?** Marque tudo que chega de fora.
3. **Para onde vai?** Banco, comando, arquivo, página, registro, outro serviço.
4. **E se falhar?** O que a pessoa vê? Fica aberto ou [fechado](/conceitos/tratar-erros-sem-contar-segredos)?
5. **O que mais mudou?** Biblioteca, permissão, configuração da esteira.

## Chamar atenção para o que importa

Ninguém revisa tudo com o mesmo cuidado. Um programa pequeno, na esteira, marca as linhas que merecem um segundo par de olhos:

```py sensivel.py
import re

SINAIS = {
    "novo endereço": r"@rota\(",
    "comando do sistema": r"os\.system|subprocess|shell=True",
    "SQL com texto montado": r"f\"\s*(SELECT|INSERT|UPDATE|DELETE)",
    "sessão ou senha": r"cookies|senha|token",
    "caminho de arquivo": r"/srv/|open\(",
}

novas, tem_permissao = 0, False
for linha in open("mudanca.diff", encoding="utf-8"):
    if not linha.startswith("+") or linha.startswith("+++"):
        continue
    novas += 1
    tem_permissao |= bool(re.search(r"pode_ver|exige_", linha))
    for nome, padrao in SINAIS.items():
        if re.search(padrao, linha):
            print(f"{nome:<22} {linha[1:].strip()[:62]}")
print(f"{novas} linhas novas; checagem de permissão: {'sim' if tem_permissao else 'NÃO ENCONTRADA'}")
```

O resultado:

```text saída
novo endereço          @rota("/boletim/pdf")
SQL com texto montado  f"SELECT nome, arquivo FROM boletins WHERE aluno = {aluno}"
caminho de arquivo     caminho = "/srv/boletins/" + linha["arquivo"]
comando do sistema     os.system(f"carimbar {caminho} {pedido.args['marca']}")
sessão ou senha        log.info(f"pdf baixado {linha['nome']} token={pedido.cookies['
12 linhas novas; checagem de permissão: NÃO ENCONTRADA
```

A última linha procura uma **ausência**. É possível porque a casa usa nomes fixos, como `pode_ver`. Mais um motivo para ter [peças padrão](/conceitos/padroes-seguros-por-padrao).

## A versão corrigida

```py
@rota("/boletim/pdf", quem="responsavel vinculado")
def baixar_pdf(pedido):
    aluno = numero(pedido.args["aluno"])
    exige_vinculo(pedido.pessoa, aluno)                      # senão, 404
    linha = consulta("SELECT arquivo FROM boletins WHERE aluno = :a", a=aluno)[0]
    caminho = dentro_de("/srv/boletins", linha["arquivo"])
    if pedido.args.get("marca") == "copia":
        subprocess.run(["carimbar", caminho, "copia"], check=True, timeout=10)
    log.info("boletim.pdf", extra={"pedido": pedido.id, "aluno": aluno})
    return envia_arquivo(caminho)
```

## Como escrever o comentário

| Evite | Prefira |
| --- | --- |
| “Isso está inseguro.” | “Se eu trocar o número do aluno no endereço, vejo o boletim de outra criança. Falta `exige_vinculo` antes da consulta.” |
| “Por que você fez assim?” | “Aqui o texto vai para um comando. Que tal uma lista de argumentos? Exemplo: …” |
| dez comentários de estilo no meio | os de segurança **primeiro**, marcados |

Diga o que **aconteceria**, com um exemplo que qualquer um entenda. E elogie o que foi bem feito, com o mesmo detalhe.

## Limites

Passou de 400 linhas, a atenção despenca. Peça para dividir. E toda pessoa precisa de revisão, inclusive a mais experiente: ela erra em outros lugares.

- [ ] Quem pode, escrito no código
- [ ] Entradas seguidas até o fim
- [ ] Nada sensível no registro
- [ ] Teste de quem **não** pode
- [ ] Biblioteca e configuração olhadas

> [!nao] “Só mudou a configuração”
>
> Uma linha em um arquivo de permissão abre mais portas que mil linhas de código. Revise com o mesmo cuidado.

> [!atencao] Revise a sua
>
> Espere uma hora e leia a própria mudança, como se fosse de um estranho, antes de pedir a revisão dos outros. Metade dos problemas some ali.
