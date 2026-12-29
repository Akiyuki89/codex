> [!definicao]
>
> **Segurança por projeto** é decidir as proteções **enquanto se desenha** o sistema. **Segurança por padrão** é entregar o produto com a opção segura **já ligada**. A primeira evita a falha. A segunda protege quem nunca vai abrir a tela de configurações, que é quase todo mundo.

> [!analogia] A tesoura sem ponta
>
> A **tesoura escolar** já vem sem ponta. Ninguém entrega uma tesoura afiada para uma criança de seis anos com um bilhete: “lembre-se de comprar o protetor”. Quem desenhou a tesoura pensou **em quem ia usar**. E o professor que precisa da pontuda vai ao armário, pega, e **sabe** que pegou.

```animacao
tesoura-sem-ponta-cy
```

## Depois custa mais

| Descoberto | O que custa |
| --- | --- |
| No desenho | Uma conversa e uma seta a mais |
| No código | Uma revisão |
| Com o portal no ar | Correção, migração de dados, aviso às famílias |
| Depois do vazamento | Tudo isso, e a confiança |

A [LGPD](/conceitos/lgpd) também pede isso: o artigo 46, no parágrafo 2º, manda observar as medidas de segurança **desde a concepção** do produto.

## A história com a segurança dentro

O pedido comum diz só o que deve funcionar. Acrescente **o que não pode acontecer**:

```text historia-214.md
Como responsável, quero ver o boletim do meu filho pelo portal.

Funciona quando:
  - vejo as notas do bimestre atual e dos anteriores

E também:
  - só vejo alunos ligados ao meu cadastro, conferido na API
  - trocar o número no endereço devolve 404, sem dizer que o aluno existe
  - a consulta fica registrada: quem, qual aluno, quando
  - a página não fica guardada no computador compartilhado (no-store)
  - separação dos pais: a secretaria corta o acesso no mesmo dia
```

A última linha não é técnica. Ela aparece quando alguém pergunta: “e na vida real, o que pode dar errado aqui?”

## Sair da caixa trancado

| Escolha | Padrão inseguro | Padrão seguro |
| --- | --- | --- |
| Conta do administrador | `admin` / `admin` | Senha criada na instalação |
| Cadastro | Aberto a todos | Só com convite |
| Perfil novo | Vê tudo, depois se corta | Não vê nada, depois se dá |
| Porta do serviço | `0.0.0.0` | `127.0.0.1` |
| Atualização | Manual | Automática, com aviso |
| Registro de acesso | “Módulo extra” | Incluído |

## Um programa que se recusa a subir

```py padrao.py (trecho)
def carrega(texto: str) -> dict:
    dado = json.loads(texto)
    padrao = {"cadastro_aberto": False, "sessao_minutos": 30, "modo_depuracao": False, "publico": False}
    estranhas = dado.keys() - padrao.keys()
    if estranhas:
        raise ConfigInvalida(f"opção desconhecida: {', '.join(sorted(estranhas))}")
    final = padrao | dado
    if final["publico"] and final["modo_depuracao"]:
        raise ConfigInvalida("depuração não pode ficar ligada em um site público")
    return final
```

Testamos três arquivos: um vazio, um com erro de digitação e um com uma combinação perigosa.

```text
{'cadastro_aberto': False, 'sessao_minutos': 30, 'modo_depuracao': False, 'publico': False}
não sobe: opção desconhecida: sessao_minuto
não sobe: depuração não pode ficar ligada em um site público
```

O vazio funciona, e **nasce seguro**. O segundo merece atenção: alguém escreveu `sessao_minuto`, sem o “s”. Um programa bonzinho ignoraria a linha, e a pessoa acharia que tinha mudado a sessão.

## Na dúvida, não

Quando a própria conferência quebra, o que acontece? O serviço de permissões não respondeu a tempo: abrir ou fechar?

- **Fechar** (*fail secure*) é o padrão para acesso a dados.
- **Abrir** pode ser o certo quando a **vida** depende disso, como a porta de incêndio.

Decida por escrito, para cada caso. O que não pode é descobrir no dia.

- [ ] Toda história nova tem um “não pode acontecer”
- [ ] A instalação limpa foi testada **sem** mexer em nada
- [ ] Erro na conferência de permissão resulta em negativa
- [ ] A opção insegura, se existe, tem um nome que assusta

> [!nao] Deixar a segurança para o cliente
>
> Uma página do manual chamada “como proteger a sua instalação” é a lista do que veio **aberto**. Transforme cada item dela em padrão, e a página encolhe.

> [!atencao] Seguro e irritante dura pouco
>
> Se o padrão atrapalha o trabalho comum, a primeira coisa que ensinam ao novato é desligá-lo. Observe alguém usando antes de decidir. Um bom padrão quase não se percebe.
