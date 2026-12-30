> [!definicao]
>
> O **Nuclei** é uma ferramenta livre que faz **verificações descritas em modelos** (*templates*). O modelo diz que pedido enviar e que resposta procurar. A comunidade mantém milhares. O melhor uso para a defesa são os **seus**.

> [!analogia] O caderno do recenseador
>
> “Tem água encanada? Quantos cômodos?” A mesma pergunta, com as mesmas palavras, em cada porta. Quem escreveu o caderno pensou bem uma vez. Quem anda pela rua só precisa ler e marcar.

```animacao
caderno-do-recenseador
```

## Ler um modelo

Este pergunta se o site manda o cabeçalho que obriga HTTPS:

```yaml sem-hsts.yaml
id: escola-sem-hsts
info:
  name: Site da escola sem HSTS
  author: escola
  severity: low
  description: Toda página da escola deve responder com Strict-Transport-Security.
  tags: escola,configuracao

http:
  - method: GET
    path:
      - "{{BaseURL}}/"
    matchers-condition: and
    matchers:
      - type: status
        status: [200]
      - type: word
        part: header
        words: ["strict-transport-security"]
        case-insensitive: true
        negative: true
```

De baixo para cima: **negativo**, ou seja, acusa quando a palavra **não** está nos cabeçalhos; e só se a página respondeu 200. O pedido é um GET comum, igual ao de um navegador.

Os campos que você sempre confere em um modelo dos outros:

| Campo | Pergunta |
| --- | --- |
| `method`, `path`, `body` | o que ele manda? Altera algo? |
| `matchers` | o que ele considera “achei”? |
| `severity` | combina com o seu caso? |
| `tags` | tem `intrusive`, `dos` ou `fuzz`? Não rode em produção |

## A mesma ideia, sem a ferramenta

Uma verificação é tão simples que cabe em poucas linhas. Este programa lê a parte principal do modelo e pergunta a dois servidores locais:

```py pergunta.py
import re
import urllib.request

from sites import ligar      # dois servidores de teste, em 127.0.0.1

modelo = open("sem-hsts.yaml").read()
ident = re.search(r"^id: (\S+)", modelo, re.M)[1]
palavra = re.search(r'words: \["([^"]+)"\]', modelo)[1]
negativo = "negative: true" in modelo

ligar()
for nome, porta in {"portal": 8101, "cantina": 8102, "biblioteca": 8103}.items():
    try:
        r = urllib.request.urlopen(f"http://127.0.0.1:{porta}/", timeout=2)
    except OSError:
        print(f"{nome:<11} SEM RESPOSTA: não foi verificado")
        continue
    tem = palavra in str(r.headers).lower()
    print(f"{nome:<11} {'ACHOU ' + ident if tem != negativo and r.status == 200 or (negativo and not tem) else 'ok'}")
```

O resultado:

```text saída
portal      ok
cantina     ACHOU escola-sem-hsts
biblioteca  SEM RESPOSTA: não foi verificado
```

A terceira linha é a mais importante. “Sem resposta” **não é** “ok”. Ferramentas costumam só listar os achados, e o que não respondeu some do relatório. Peça sempre a lista do que foi **de fato** verificado.

## Modelos da casa

Toda decisão de segurança pode virar uma pergunta permanente:

- painel de administração não abre de fora;
- página de erro não mostra versão;
- `/.env`, `/.git/` e cópias antigas respondem 404;
- `security.txt` existe e não venceu.

Guarde no Git, com revisão. É a mesma ideia de [detecção como código](/conceitos/deteccao-como-codigo). E teste cada modelo contra um caso **bom** e um **ruim**, como acima.

## Rodar com juízo

- [ ] Arquivo de alvos escrito à mão, só com o que é seu.
- [ ] Escolher por etiqueta (`-tags escola`), nunca o pacote inteiro.
- [ ] Limite de pedidos por segundo.
- [ ] Só modelos assinados ou lidos. Alguns executam código na **sua** máquina.
- [ ] Aviso ao time com horário e origem.
- [ ] Primeiro no ambiente de teste.

O quarto item surpreende. O modelo não é só uma pergunta: existe um tipo que roda programas locais. Trate como qualquer [código de fora](/conceitos/ler-uma-prova-de-conceito).

## Onde ele para

Ele faz perguntas conhecidas. Não descobre que [Rosa vê o boletim de Caio](/conceitos/quebra-de-controle-de-acesso-e-idor), porque para isso é preciso saber quem é Rosa. Boa ferramenta para **configuração** e falha conhecida, fraca para regra de negócio.

Do outro lado, no seu registro, o uso descuidado aparece como centenas de caminhos que não existem no seu sistema, em segundos. Acontece todo dia com qualquer site público.

> [!nao] O Nuclei não rodou
>
> O modelo segue a documentação, e quem fez as perguntas aqui foi o programa em Python, em servidores locais.

> [!atencao] Uma decisão, um modelo
>
> Na próxima correção, pergunte: “como saberemos se isso voltar?” Se a resposta for um GET, escreva o modelo na hora. Leva cinco minutos.

## Fontes

- [Nuclei: estrutura dos modelos](https://docs.projectdiscovery.io/templates/structure)
- [Nuclei: modelos da comunidade](https://github.com/projectdiscovery/nuclei-templates)
