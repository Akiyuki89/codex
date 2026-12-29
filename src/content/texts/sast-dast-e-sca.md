> [!definicao]
>
> São três jeitos de procurar falhas automaticamente. **SAST** lê o código parado. **SCA** confere as **bibliotecas** que você usa. **DAST** conversa com a aplicação **funcionando**, de fora.

> [!analogia] O carrinho de rolimã
>
> Antes da descida, três amigos conferem o **carrinho**. A Bia lê o **desenho**: “aqui falta um parafuso”. O Téo olha as **peças compradas**: “essa marca de rolamento foi recolhida”. A Nina **empurra** o carrinho no pátio: “ele puxa para a esquerda”. A Bia não veria o rolamento ruim. O Téo não veria a roda torta. E ninguém notou que o carrinho é **para dois** e só tem um banco.

```animacao
carrinho-de-rolima-cy
```

## Os três, lado a lado

| | SAST | SCA | DAST |
| --- | --- | --- | --- |
| Olha | O **seu** código | As peças dos **outros** | A aplicação **ligada** |
| Acha bem | Comando montado com texto, hash fraco | Versão com falha conhecida | Cabeçalho ausente, erro exposto |
| Não vê | Configuração do servidor | Falha que ninguém publicou | O arquivo e a linha |
| Engano | Comum | Raro na versão, comum no impacto | Médio |
| Quando | A cada mudança | A cada mudança **e todo dia** | No ambiente de teste |

O SCA precisa rodar mesmo sem mudança: a biblioteca é a mesma, e a **notícia** sobre ela é nova.

## SAST em um arquivo de quinze linhas

Escrevemos um arquivo com dois problemas de propósito e rodamos o Bandit:

```py app.py
def relatorio(nome):
    subprocess.run("gera-relatorio " + nome, shell=True)


def resumo(senha):
    return hashlib.md5(senha.encode()).hexdigest()
```

Ele respondeu:

```text saída
>> Issue: [B602:subprocess_popen_with_shell_equals_true] subprocess call with shell=True identified, security issue.
   Severity: High   Confidence: High
   CWE: CWE-78    Location: ./app.py:9:4
>> Issue: [B324:hashlib] Use of weak MD5 hash for security. Consider usedforsecurity=False
   Severity: High   Confidence: High
   CWE: CWE-327   Location: ./app.py:13:11
```

A correção: uma lista no lugar do texto, `["gera-relatorio", nome]`, sem `shell=True`, e [Argon2](/conceitos/argon2-scrypt-e-bcrypt) para a senha.

Repare na sugestão da segunda. Pôr `usedforsecurity=False` **cala** o aviso e deixa a senha fraca. A ferramenta não sabe que aquilo é uma senha. Você sabe.

## SCA, e por que os números não batem

O mesmo projeto tinha duas bibliotecas antigas. Perguntamos a duas ferramentas:

| | pip-audit | Grype |
| --- | --- | --- |
| Total informado | **16** | **8** |
| Falhas diferentes | 8 | 8 |

O pip-audit listou cada falha duas vezes. Um painel que só mostra o total diria que uma ferramenta é “o dobro” da outra. Compare **o que** foi achado, e não quantos.

A solução era uma só, para as oito: atualizar as duas bibliotecas.

## DAST com cuidado

Ele envia pedidos de verdade. Então:

- Só em ambiente de **teste**, seu e autorizado
- Com dados inventados e uma conta de teste
- Comece pelo modo **passivo**, que só observa as respostas
- Avise a equipe: vai parecer um ataque nos alertas

O [ZAP](https://www.zaproxy.org/) é gratuito e tem um modo básico para pipelines. Aqui, ele fica só citado.

## Tratar o que aparece

**Para cada achado**

```fluxo
É real no nosso caso?
Sim: corrija, ou marque prazo
Não: registre o motivo ao lado
Repetiu dez vezes? Ajuste a regra
```

- [ ] SCA ligado, com atualização automática de versões pequenas
- [ ] SAST com poucas regras de alta confiança
- [ ] Todo “ignorar” tem motivo e data
- [ ] DAST semanal no ambiente de teste
- [ ] Alguém revê os ignorados a cada semestre

> [!nao] Comprar os três e ligar tudo
>
> Dois mil achados na primeira manhã, e ninguém corrige nenhum. Comece pelo SCA, só com o que é grave **e tem correção**. Ganhe confiança e avance.

> [!atencao] O banco que falta no carrinho
>
> “Qualquer aluno pode ver o boletim do outro” não aparece em nenhuma das três. O código está correto, a biblioteca é nova e a página responde bem. Só alguém que conhece a **regra** percebe.
