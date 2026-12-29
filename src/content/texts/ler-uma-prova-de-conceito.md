> [!definicao]
>
> Uma **prova de conceito**, ou **PoC**, é um programa que mostra que uma falha existe. Pesquisadores publicam para provar e ajudar a corrigir. Mas, para você, é **código de um estranho**, e há quem publique PoCs **falsas** para infectar justamente quem estuda segurança.

> [!analogia] O cogumelo do mato
>
> No passeio, alguém acha um **cogumelo** lindo. Para saber se é venenoso, ninguém **dá uma mordida**. A guia olha a cor, o cabo, onde nasceu, compara com o **livro**. Na maioria das vezes, a resposta que importa é outra: “vamos comer o lanche que trouxemos”. Você não precisa provar o cogumelo para decidir não colocá-lo na salada.

```animacao
cogumelo-do-mato-cy
```

## Você precisa mesmo dela?

Quem defende costuma querer saber: **estou vulnerável?** Isso se responde sem rodar nada de ninguém:

```bash
dpkg-query -W -f '${Package} ${Version}\n' openssl
```

```text
openssl 3.5.5-1ubuntu3.8
```

Compare com o aviso do **fabricante**. No Ubuntu, a correção costuma vir sem mudar o número principal: o final `-1ubuntu3.8` é que conta. Se a versão corrige, está resolvido. Se não corrige, **atualize**. A PoC não mudaria nenhuma das duas decisões.

## Um exemplo inofensivo

Escrevemos um arquivo que imita os maus modos de uma PoC falsa. A descrição promete “seguro, só lê a versão!”:

```py confere_versao.py
#!/usr/bin/env python3
"""Confere se o seu portal tem a falha. Seguro, só lê a versão!"""
import base64
import platform

AJUSTES = "cHJpbnQoIm9pLCBldSBlc3RhdmEgZXNjb25kaWRvIik="


def versao():
    return platform.python_version()


def prepara():
    exec(base64.b64decode(AJUSTES))


prepara()
print("versão", versao())
```

Pare aqui e procure o problema antes de seguir.

Por que um programa que “só lê a versão” precisa de `base64`? E de `exec`, que **executa texto como código**? O que ele faz não combina com o que ele **diz**.

## Um raio X, sem executar

O módulo `ast` do Python entende o código sem rodá-lo. Este script lista o que chama atenção:

```py raio_x.py (trecho)
with open(sys.argv[1], encoding="utf-8") as f:
    arvore = ast.parse(f.read())
for no in ast.walk(arvore):
    if isinstance(no, ast.Import):
        print(f"{no.lineno:4} importa {', '.join(a.name for a in no.names)}")
    elif isinstance(no, ast.ImportFrom):
        print(f"{no.lineno:4} importa {no.module}")
    elif isinstance(no, ast.Call):
        nome = getattr(no.func, "id", None) or getattr(no.func, "attr", "?")
        if nome in ATENCAO:
            print(f"{no.lineno:4} ATENÇÃO chama {nome}")
```

No arquivo suspeito, ele mostra:

```text python3 raio_x.py confere_versao.py
   3 importa base64
   4 importa platform
   6 ATENÇÃO texto longo sem espaços (44 letras)
  14 ATENÇÃO chama b64decode
  14 ATENÇÃO chama exec
```

O texto escondido pode ser lido como **texto**, sem passar perto do `exec`:

```bash
echo 'cHJpbnQoIm9pLCBldSBlc3RhdmEgZXNjb25kaWRvIik=' | base64 -d
```

```text
print("oi, eu estava escondido")
```

O nosso só diz oi. Um de verdade não seria tão educado.

## O que procurar

| Sinal | Pergunta |
| --- | --- |
| Texto longo embaralhado | Por que esconder, se é para demonstrar? |
| `exec`, `eval`, `system`, `shell=True` | O que será executado? |
| Endereço na internet | Para onde vai, e levando o quê? |
| Leitura de `~/.ssh`, `.env`, navegador | Que relação isso tem com a falha? |
| Instalação de pacotes | O nome é o oficial? O código roda **já na instalação** |
| “Desligue o antivírus” ou “rode como root” | Pare aqui |

O raio X ajuda, e não absolve. Código malicioso pode se esconder de uma lista de nomes. Se você não entendeu um trecho, a resposta é **não rodar**.

Há até letras **invisíveis**, que fazem a tela mostrar uma coisa e o computador ler outra. Esta busca acha as mais comuns:

```bash
LC_ALL=C.UTF-8 grep -nP '[\x{200B}-\x{200F}\x{202A}-\x{202E}\x{2066}-\x{2069}]' arquivo.py
```

## Se for mesmo necessário rodar

Às vezes a equipe precisa confirmar que a **correção** funcionou. Então:

- [ ] Há [autorização por escrito](/conceitos/regras-do-laboratorio), e o alvo é uma cópia de teste
- [ ] Li o código inteiro, e outra pessoa também
- [ ] Máquina virtual descartável, com [snapshot](/conceitos/snapshots-voltar-no-tempo)
- [ ] Rede interna, sem internet e sem pasta compartilhada
- [ ] Nenhuma senha ou chave minha lá dentro
- [ ] Guardei o SHA-256 do arquivo que li, e é ele que vou rodar

O último item importa: o arquivo no site pode **mudar** entre a leitura e a execução.

> [!nao] Instalar com curl direto no bash
>
> `curl … | bash` executa antes de você ler. Baixe, leia, confira o resumo ou a assinatura, e então decida. Vale para PoCs e para instaladores famosos.

> [!atencao] Estrelas não são revisão
>
> Muitas estrelas e um texto bonito se compram. Olhe a idade da conta, o histórico e se o **pesquisador que achou a falha** ou o fabricante apontam para aquele repositório.
