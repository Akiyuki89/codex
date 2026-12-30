> [!definicao]
>
> Um **log de segurança** da aplicação conta as **decisões** do sistema: quem entrou, o que pediu, sobre qual objeto e o que foi respondido. O registro do servidor web só sabe o endereço e o código.

> [!analogia] O caderno da padaria e a pergunta do delegado
>
> O caderno anotava tudo: *forno ligou, forno desligou, forno ligou*. Um dia sumiu o dinheiro do caixa, e o delegado perguntou quem esteve ali depois das seis. Folhearam trezentas páginas. O forno estava com a consciência limpa.

```animacao
caderno-do-forno
```

## Comece pelas perguntas

No dia do ataque, alguém vai perguntar:

1. O que **esta conta** fez hoje?
2. **Quem** abriu a ficha 42?
3. **Quantas** pessoas foram afetadas?
4. Quando **começou**?
5. Ele **conseguiu**, ou só tentou?

Cada pergunta pede um campo. Se o campo não existe hoje, não vai existir naquele dia.

| Campo | Responde |
| --- | --- |
| `quando`, com fuso | 4 |
| `quem` (código da conta) e `sessao` (resumo) | 1 |
| `acao` e `objeto` | 2 |
| `titular` (de quem é o dado) | 3 |
| `resultado` e `motivo` | 5 |
| `pedido` (número único) | liga tudo |

## Uma função, e só ela

```py registro.py
import hashlib
import json
import sys

PROIBIDOS = {"senha", "token", "cookie", "cartao", "codigo"}

def resumo(v):
    return hashlib.sha256(v.encode()).hexdigest()[:10]

def registra(quando, quem, acao, resultado, **extra):
    limpo = {k: ("***" if k in PROIBIDOS else v) for k, v in extra.items()}
    linha = {"quando": quando, "quem": quem, "acao": acao, "resultado": resultado, **limpo}
    print(json.dumps(linha, ensure_ascii=False), file=sys.stdout)

if __name__ == "__main__":
    registra("2026-12-30T09:00:01-03:00", "u7", "entrar", "ok", sessao=resumo("s-123"), senha="x")
    registra("2026-12-30T09:00:05-03:00", "u7", "buscar", "ok", termo="Ana\n2026-12-30 u1 entrar ok")
```

O resultado:

```text saída
{"quando": "2026-12-30T09:00:01-03:00", "quem": "u7", "acao": "entrar", "resultado": "ok", "sessao": "bcf61dbb52", "senha": "***"}
{"quando": "2026-12-30T09:00:05-03:00", "quem": "u7", "acao": "buscar", "resultado": "ok", "termo": "Ana\n2026-12-30 u1 entrar ok"}
```

Três coisas aconteceram aí:

- a senha foi **mascarada** pela função, e não pela memória de quem chamou;
- a sessão virou um **resumo**: dá para seguir a pessoa sem poder usar a sessão. Se o valor real for curto, use HMAC com chave;
- o texto com quebra de linha tentou criar uma linha **falsa** no registro. O formato JSON escreveu `\n` e ela continuou sendo uma só. Quem grava texto solto cai nessa.

## Ensaiar as respostas

Um dia de registro inventado, com um caso dentro:

```bash perguntas.sh
echo "1. o que beto fez:"
jq -r 'select(.quem=="beto") | "\(.acao) \(.resultado)"' dia.jsonl | sort | uniq -c
echo "2. quem baixou ou viu a ficha 42, fora a secretaria:"
jq -r 'select(.objeto==42 and .resultado=="ok" and (.quem | IN("lia","davi","ana") | not)) | "\(.quando[11:16]) \(.quem) \(.acao)"' dia.jsonl
echo "3. pessoas afetadas:"
jq -r 'select(.quem=="beto" and .resultado=="ok") | .titular' dia.jsonl | sort -u | wc -l
echo "4. começou:"
jq -r 'select(.quem=="beto") | .quando' dia.jsonl | head -1
```

```text saída
1. o que beto fez:
     18 baixar_pdf ok
      6 ver_ficha negado
2. quem baixou ou viu a ficha 42, fora a secretaria:
11:30 rosa ver_ficha
12:26 beto baixar_pdf
3. pessoas afetadas:
18
4. começou:
2026-12-30T12:20:10-03:00
```

A história inteira em quatro comandos. A conta da cantina tentou ver fichas e ouviu **não**. Minutos depois, a rota do PDF disse **sim**. Dezoito famílias para avisar, com nome e horário, e uma rota para consertar.

Sem o `titular`, a resposta à terceira pergunta seria “não sabemos”. Aí a comunicação precisa supor **todos**.

## O que nunca vai para o registro

Senha, token, código de uso único, cartão, corpo inteiro do pedido, conteúdo de ficha de saúde. O registro costuma ser lido por mais gente, e guardado por mais tempo, que o próprio banco.

Guarde **que** a Lia abriu a ficha 42. Não guarde o que estava escrito nela.

## Fora do alcance

Quem invade um servidor apaga o que está nele. Mande os registros para [outro lugar](/conceitos/coletar-e-centralizar-logs), em segundos, onde a aplicação só pode **acrescentar**. E acerte os [relógios](/conceitos/relogios-certos-ntp-e-fusos).

- [ ] Entrar, sair, trocar senha, mudar permissão, exportar, apagar.
- [ ] Toda **negação** de acesso, com motivo.
- [ ] O número do pedido na tela de erro e no registro.
- [ ] Prazo de guarda definido com a pessoa encarregada dos dados.
- [ ] Alerta quando o registro **para** de chegar.

> [!nao] Dia inventado
>
> Contas, horários e fichas saíram de um programa. O filtro do comando 2 lista a secretaria à mão; no sistema real, o papel é um campo.

> [!atencao] O ensaio de quinze minutos
>
> Escolha uma conta de teste, use o sistema por cinco minutos e peça a um colega que conte, só pelos registros, o que você fez. O que ele não conseguir contar é o que falta gravar.

## Fontes

- [OWASP: registro de eventos](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)
- [OWASP: vocabulário de registros](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Vocabulary_Cheat_Sheet.html)
