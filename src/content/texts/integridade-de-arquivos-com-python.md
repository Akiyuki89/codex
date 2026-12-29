> [!definicao]
>
> Verificar a **integridade** é responder: “isto ainda é o que eu deixei aqui?”. Você tira uma **foto** dos arquivos, com o resumo **SHA-256** de cada um, e compara depois. Ferramentas prontas chamam isso de **FIM**, *File Integrity Monitoring*.

> [!analogia] A foto da geladeira
>
> Sumiu o pudim, e ninguém sabe de nada. No dia seguinte, a avó tira uma **foto da geladeira** antes de dormir. De manhã, compara: o pudim **mudou**, o iogurte **sumiu**, e **apareceu** um pote que ninguém conhece. O neto esperto pensou em trocar a foto. Só que a avó **assinou no verso** e dormiu com a caneta.

```animacao
foto-da-geladeira-cy
```

## Tirar a foto

```py manifesto.py (trecho)
def fotografa(pasta: Path) -> dict[str, dict]:
    foto = {}
    for arq in sorted(pasta.rglob("*")):
        nome, info = arq.relative_to(pasta).as_posix(), arq.lstat()
        if arq.is_symlink():
            foto[nome] = {"atalho": os.readlink(arq)}
        elif arq.is_file():
            with arq.open("rb") as f:
                resumo = hashlib.file_digest(f, "sha256").hexdigest()
            foto[nome] = {"sha256": resumo, "modo": oct(info.st_mode & 0o7777)}
    return foto
```

O `file_digest` lê aos pedaços, então um arquivo enorme não enche a memória. Guardamos também o **modo**, as permissões: um arquivo pode ter o mesmo conteúdo e ter ficado aberto para todo mundo.

## Por que não olhar só data e tamanho

Trocamos `porta=9090` por `porta=9091` e devolvemos a data antiga ao arquivo:

| | Antes | Depois |
| --- | --- | --- |
| Tamanho | 11 bytes | 11 bytes |
| Hora | 02:21 | 02:21 |
| SHA-256 | `84173ef075f0a7c3…` | `d5689c87415c992a…` |

Só o resumo percebeu.

## O selo

Quem consegue mexer nos arquivos talvez mexa no manifesto também. Um resumo comum não ajuda, porque qualquer um calcula outro. O **HMAC** mistura uma **chave**: sem ela, ninguém produz o selo certo.

```py
def assina(corpo: str) -> str:
    chave = bytes.fromhex(os.environ["CHAVE_MANIFESTO"])
    return hmac.new(chave, corpo.encode(), "sha256").hexdigest()
```

Na conferência, compare com `hmac.compare_digest`, que leva o mesmo tempo acertando ou errando. Gere a chave com `openssl rand -hex 32`.

## Um dia de mudanças

Mudamos um arquivo de configuração, apagamos uma página, criamos outra e afrouxamos uma permissão:

```text python3 manifesto.py confere portal m.json
SUMIU ajuda.html
MUDOU conf/portal.ini sha256
NOVO  extra.html
MUDOU index.html modo
4 diferenças
```

Depois, tentamos esconder tudo editando o próprio `m.json`:

```text
SELO INVÁLIDO: não confie neste manifesto
```

O arquivo **novo** merece tanta atenção quanto o alterado. Quem confere só a lista antiga nunca vê a página que não devia existir.

## Onde rodar

**Modelo mental.** Se a chave mora na máquina vigiada, quem toma a máquina assina o que quiser. O mesmo vale para o próprio script.

**Um arranjo que resiste**

```fluxo
O servidor calcula a foto
Envia para outra máquina
A outra máquina tem a chave e o manifesto
Ela compara e avisa
```

No Linux, o **AIDE** faz isso pronto. Para os programas do sistema, o próprio gerenciador de pacotes tem as fotos. Acrescentamos uma linha de comentário a um arquivo do Bash:

```text dpkg --verify bash
??5?????? c /etc/bash.bashrc
```

O `5` diz que o resumo não bate, e o `c`, que é um arquivo de configuração, em que mudanças são comuns. Num programa em `/usr/bin`, a mesma linha seria motivo para parar tudo.

## Diferença não é invasão

A maioria das mudanças é uma atualização ou um colega. O valor está em **poder perguntar**: “isto bate com alguma mudança que combinamos?”

- [ ] Foto refeita depois de cada publicação, e **só** então
- [ ] Fora da lista: logs, cache e pastas temporárias
- [ ] Chave e manifesto em outra máquina
- [ ] Alguém lê o resultado

> [!nao] Usar MD5 ou SHA-1 aqui
>
> Já se sabe fabricar dois arquivos **diferentes** com o mesmo MD5, e também com o mesmo SHA-1. Use SHA-256. Para senhas, nenhum deles serve: ali se usa Argon2 ou bcrypt, que são lentos de propósito.

> [!atencao] A primeira foto precisa ser confiável
>
> Se você fotografa um servidor já alterado, a alteração vira o “normal”. Tire a foto logo depois da instalação, ou no servidor de construção, antes de publicar.
