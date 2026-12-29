> [!definicao]
>
> Um **segredo** é qualquer valor que dá acesso: senha, token, chave de API, chave privada. **Fora do código** significa que ele não aparece no repositório, na imagem, no log nem na mensagem.

> [!analogia] A senha na camiseta da foto
>
> A turma tirou uma **foto** linda. Só depois alguém viu: na lousa, atrás, estava a **senha do Wi-Fi**. Apagaram a lousa. A foto **continua** no celular de trinta famílias. Dá para cortar a imagem e pedir que todos troquem, mas alguém já imprimiu. Só uma coisa resolve de verdade: **trocar a senha**. E, da próxima vez, olhar o fundo **antes** de clicar.

```animacao
senha-na-foto-cy
```

## Apagamos a chave, e ela continuou lá

Criamos um repositório com uma chave inventada em `app.py`. No segundo commit, trocamos por uma variável de ambiente. Aí procuramos com o Gitleaks. Primeiro, nos arquivos de hoje:

```text saída
$ gitleaks dir . --redact
INF no leaks found
```

Tudo limpo. Agora, no **histórico**:

```text saída
$ gitleaks git . --redact -v
Finding:     API_KEY = "REDACTED"
RuleID:      generic-api-key
File:        app.py
Line:        5
Author:      Ana

INF 2 commits scanned.
WRN leaks found: 1
```

Quem clonar o repositório tem a chave. O `--redact` esconde o valor no relatório: sem ele, o **relatório** vira outro vazamento.

## Vazou. E agora?

**Nesta ordem**

```fluxo
Revogue a chave no serviço
Gere outra e guarde no cofre
Veja no log o que fizeram com a antiga
Limpe o histórico, se valer a pena
Descubra por que passou
```

Limpar primeiro é o erro comum. Reescrever o histórico leva tempo, quebra o trabalho dos colegas e não alcança as cópias. Com a chave **morta**, a pressa acaba.

Há robôs que leem repositórios públicos sem parar. Considere usada uma chave que ficou exposta por **um minuto**.

## Onde guardar

| Lugar | Serve para | Cuidado |
| --- | --- | --- |
| Arquivo `.env`, fora do Git | Seu computador | Nunca o de produção |
| Segredos do pipeline | Testes e publicação | Só nos ambientes certos |
| **Cofre**: Vault, ou o da nuvem | Produção | Quem lê fica registrado |
| **Nenhum lugar** | Identidade da própria máquina | O ideal |

A última linha é o objetivo. Um servidor na nuvem ou um pipeline pode provar **quem é** e receber uma credencial que vence em minutos. Veja [contas de serviço](/conceitos/contas-de-servico-e-identidade-de-maquinas).

## Ler sem espalhar

```py config.py
import os


def segredo(nome):
    valor = os.environ.get(nome)
    if not valor:
        raise SystemExit(f"falta configurar {nome}")  # o nome, nunca o valor
    return valor
```

O programa para **na hora** se faltar algo, e a mensagem não entrega nada. Repare no que não existe ali: um valor padrão “de teste”, que um dia acaba em produção.

## Três barreiras

- [ ] **Antes do commit:** Gitleaks no computador de cada um
- [ ] **No servidor:** bloqueio de envio com segredo, que não depende de ninguém lembrar
- [ ] **Todo dia:** varredura do histórico, das imagens e da wiki
- [ ] Cada chave tem dono, serviço e data de troca
- [ ] Chaves diferentes para teste e produção
- [ ] Já **treinamos** trocar uma chave sem parar o serviço

> [!nao] Esconder em Base64
>
> [Base64](/conceitos/codificacoes-url-base64-e-html) é outra forma de escrever, e volta ao original com um comando. O mesmo vale para o `Secret` do Kubernetes sem criptografia ligada: quem lê o objeto, lê a senha.

> [!atencao] Repositório privado não é cofre
>
> Ele é clonado em notebooks, lido por integrações e, às vezes, tornado público por engano. Trate o privado como se fosse aberto amanhã.
